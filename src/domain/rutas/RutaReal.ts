import type { Coordenada } from '../geodesia/Coordenada';
import type { EventoHidrico } from '../eventos/EventoHidrico';
import type { EstrategiaTransporte } from './EstrategiaTransporte';

export interface ConflictoHidrico {
  readonly evento: EventoHidrico;
  readonly distanciaMetros: number;
  /** `true` cuando el modo no puede cruzar el evento con seguridad. */
  readonly bloqueada: boolean;
}

const INSTRUCCIONES: Readonly<Record<string, string>> = {
  depart: 'Sal',
  arrive: 'Llega',
  turn: 'Gira',
  'new name': 'Continúa',
  continue: 'Continúa',
  merge: 'Incorpórate',
  fork: 'Toma la bifurcación',
  'end of road': 'Al final de la vía, gira',
  roundabout: 'Toma la rotonda',
  rotary: 'Toma la rotonda',
  'roundabout turn': 'Toma la rotonda',
  'exit roundabout': 'Sal de la rotonda',
  'exit rotary': 'Sal de la rotonda',
  notification: 'Atención',
};

function describirModificador(modificador: string): string {
  if (modificador === 'left' || modificador === 'slight left') {
    return 'a la izquierda';
  }
  if (modificador === 'right' || modificador === 'slight right') {
    return 'a la derecha';
  }
  if (modificador === 'sharp left') {
    return 'cerrado a la izquierda';
  }
  if (modificador === 'sharp right') {
    return 'cerrado a la derecha';
  }
  if (modificador === 'uturn') {
    return 'en U';
  }
  if (modificador === 'straight') {
    return 'recto';
  }
  return '';
}

/** Instrucción de conducción devuelta por OSRM, traducida al español. */
export class PasoRutaReal {
  private readonly _nombre: string;
  private readonly _distanciaMetros: number;
  private readonly _duracionSegundos: number;
  private readonly _tipoManiobra: string;
  private readonly _modificador: string;

  constructor(
    nombre: string,
    distanciaMetros: number,
    duracionSegundos: number,
    tipoManiobra: string,
    modificador: string,
  ) {
    this._nombre = nombre.trim();
    this._distanciaMetros = Math.max(0, distanciaMetros);
    this._duracionSegundos = Math.max(0, duracionSegundos);
    this._tipoManiobra = tipoManiobra;
    this._modificador = modificador;
  }

  public get nombre(): string {
    return this._nombre.length > 0 ? this._nombre : 'vía sin nombre';
  }

  public get distanciaMetros(): number {
    return this._distanciaMetros;
  }

  public get duracionMinutos(): number {
    return this._duracionSegundos / 60;
  }

  public get instruccion(): string {
    const base = INSTRUCCIONES[this._tipoManiobra] ?? 'Continúa';
    const direccion = describirModificador(this._modificador);

    if (this._tipoManiobra === 'depart') {
      return `${base} desde ${this.nombre}`;
    }
    if (this._tipoManiobra === 'arrive') {
      return `${base} a ${this.nombre}`;
    }
    if (direccion.length > 0) {
      return `${base} ${direccion} hacia ${this.nombre}`;
    }
    return `${base} por ${this.nombre}`;
  }
}

export interface ParametrosRutaReal {
  readonly geometria: Coordenada[];
  readonly distanciaMetros: number;
  readonly duracionSegundos: number;
  readonly estrategia: EstrategiaTransporte;
  readonly pasos: PasoRutaReal[];
  readonly conflictos: ConflictoHidrico[];
  readonly camino: 'tradicional' | 'segura';
  readonly waypoints?: Coordenada[];
  readonly advertencias?: string[];
  readonly usadaAlternativa?: boolean;
}

/**
 * Resultado de una ruta real por calles. Encapsula la polilínea GeoJSON,
 * las indicaciones, los conflictos hídricos detectados y el modo elegido.
 */
export class RutaReal {
  private readonly _geometria: readonly Coordenada[];
  private readonly _distanciaMetros: number;
  private readonly _duracionSegundos: number;
  private readonly _estrategia: EstrategiaTransporte;
  private readonly _pasos: readonly PasoRutaReal[];
  private readonly _conflictos: readonly ConflictoHidrico[];
  private readonly _camino: 'tradicional' | 'segura';
  private readonly _waypoints: readonly Coordenada[];
  private readonly _advertencias: readonly string[];
  private readonly _usadaAlternativa: boolean;

  constructor(parametros: ParametrosRutaReal) {
    if (parametros.geometria.length < 2) {
      throw new Error('Una ruta real requiere al menos dos vértices.');
    }
    if (!Number.isFinite(parametros.distanciaMetros) || parametros.distanciaMetros < 0) {
      throw new RangeError('La distancia de la ruta no es válida.');
    }

    this._geometria = [...parametros.geometria];
    this._distanciaMetros = parametros.distanciaMetros;
    this._duracionSegundos = Math.max(0, parametros.duracionSegundos);
    this._estrategia = parametros.estrategia;
    this._pasos = [...parametros.pasos];
    this._conflictos = [...parametros.conflictos];
    this._camino = parametros.camino;
    this._waypoints = [...(parametros.waypoints ?? [])];
    this._advertencias = [...(parametros.advertencias ?? [])];
    this._usadaAlternativa = parametros.usadaAlternativa ?? false;
  }

  public get geometria(): readonly Coordenada[] {
    return this._geometria;
  }

  /** Alias compatible con el componente del mapa. */
  public get nodosRuta(): readonly Coordenada[] {
    return this._geometria;
  }

  public get distanciaTotalMetros(): number {
    return this._distanciaMetros;
  }

  public get duracionOsrmMinutos(): number {
    return this._duracionSegundos / 60;
  }

  public get tiempoMinutos(): number {
    return this._estrategia.calcularTiempoMinutos(
      this._distanciaMetros,
      this._conflictos.length,
    );
  }

  public get estrategia(): EstrategiaTransporte {
    return this._estrategia;
  }

  public get pasos(): readonly PasoRutaReal[] {
    return this._pasos;
  }

  public get conflictos(): readonly ConflictoHidrico[] {
    return this._conflictos;
  }

  public get eventosActivos(): readonly EventoHidrico[] {
    return this._conflictos.map((conflicto) => conflicto.evento);
  }

  public get eventosBloqueantes(): readonly EventoHidrico[] {
    return this._conflictos
      .filter((conflicto) => conflicto.bloqueada)
      .map((conflicto) => conflicto.evento);
  }

  public get camino(): 'tradicional' | 'segura' {
    return this._camino;
  }

  public get color(): string {
    return this._camino === 'tradicional' ? '#94a3b8' : this._estrategia.color;
  }

  public get etiqueta(): string {
    return this._camino === 'tradicional'
      ? 'Ruta tradicional'
      : `Ruta segura · ${this._estrategia.etiqueta}`;
  }

  public get waypoints(): readonly Coordenada[] {
    return this._waypoints;
  }

  public get advertencias(): readonly string[] {
    return this._advertencias;
  }

  public get usadaAlternativa(): boolean {
    return this._usadaAlternativa;
  }

  public get firmaGeometria(): string {
    const paso = Math.max(1, Math.floor(this._geometria.length / 14));
    const muestra = this._geometria
      .filter((_, indice) => indice % paso === 0)
      .map(
        (coordenada) =>
          `${coordenada.latitud.toFixed(5)},${coordenada.longitud.toFixed(5)}`,
      )
      .join('|');

    return `${muestra}#${this._geometria.length}`;
  }
}
