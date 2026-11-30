import type { Coordenada } from '../geodesia/Coordenada';
import { TransformadorGeodesico } from '../geodesia/TransformadorGeodesico';
import type { EventoHidrico } from '../eventos/EventoHidrico';

export type TipoVia = 'Arterial' | 'Intermedia' | 'Local';

/**
 * Segmento de la malla vial de Bogotá. Compone un TransformadorGeodesico para
 * calcular longitud y pendiente, y mantiene los eventos hídricos asociados.
 */
export class TramoVial {
  private readonly _id: string;
  private readonly _nombreVia: string;
  private readonly _nodoInicio: Coordenada;
  private readonly _nodoFin: Coordenada;
  private readonly _tipoVia: TipoVia;
  private readonly _transformador: TransformadorGeodesico;
  private _eventosAsociados: EventoHidrico[];
  private readonly _longitudMetros: number;
  private readonly _pendientePorcentaje: number;

  constructor(
    id: string,
    nombreVia: string,
    nodoInicio: Coordenada,
    nodoFin: Coordenada,
    tipoVia: TipoVia,
    eventosAsociados: EventoHidrico[] = [],
    transformador: TransformadorGeodesico = new TransformadorGeodesico(),
  ) {
    if (id.trim().length === 0 || nombreVia.trim().length === 0) {
      throw new Error('El tramo requiere id y nombre de vía.');
    }

    this._id = id;
    this._nombreVia = nombreVia;
    this._nodoInicio = nodoInicio;
    this._nodoFin = nodoFin;
    this._tipoVia = tipoVia;
    this._transformador = transformador;
    this._eventosAsociados = [...eventosAsociados];

    this._longitudMetros = this._transformador.calcularDistanciaPlanaMetros(
      nodoInicio,
      nodoFin,
    );
    this._pendientePorcentaje =
      this._transformador.calcularPendienteLongitudinal(nodoInicio, nodoFin);
  }

  public get id(): string {
    return this._id;
  }

  public get nombreVia(): string {
    return this._nombreVia;
  }

  public get nodoInicio(): Coordenada {
    return this._nodoInicio;
  }

  public get nodoFin(): Coordenada {
    return this._nodoFin;
  }

  public get tipoVia(): TipoVia {
    return this._tipoVia;
  }

  public get longitudMetros(): number {
    return this._longitudMetros;
  }

  public get pendientePorcentaje(): number {
    return this._pendientePorcentaje;
  }

  public get eventosAsociados(): EventoHidrico[] {
    return [...this._eventosAsociados];
  }

  public get eventosActivos(): EventoHidrico[] {
    return this._eventosAsociados.filter((evento) => evento.activo);
  }

  public agregarEvento(evento: EventoHidrico): void {
    const yaExiste = this._eventosAsociados.some(
      (existente) => existente.id === evento.id,
    );

    if (!yaExiste) {
      this._eventosAsociados.push(evento);
    }
  }

  public removerEvento(idEvento: string): void {
    this._eventosAsociados = this._eventosAsociados.filter(
      (evento) => evento.id !== idEvento,
    );
  }

  public tieneEventosActivos(): boolean {
    return this._eventosAsociados.some((evento) => evento.activo);
  }

  /**
   * Distancia aproximada del punto al segmento, calculada en EPSG:9377.
   * Se usa para asociar un reporte con la vía más cercana.
   */
  public distanciaAPuntoMetros(punto: Coordenada): number {
    const p = this._transformador.aOrigenNacional(punto);
    const a = this._transformador.aOrigenNacional(this._nodoInicio);
    const b = this._transformador.aOrigenNacional(this._nodoFin);

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const longitudCuadrada = dx * dx + dy * dy;

    if (longitudCuadrada < 1e-9) {
      return Math.hypot(p.x - a.x, p.y - a.y);
    }

    const t = Math.max(
      0,
      Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / longitudCuadrada),
    );
    const proyeccionX = a.x + t * dx;
    const proyeccionY = a.y + t * dy;

    return Math.hypot(p.x - proyeccionX, p.y - proyeccionY);
  }

  /**
   * Índice de vulnerabilidad hídrica (0–100).
   * Combina baja pendiente, eventos activos y jerarquía de la vía.
   */
  public calcularIndiceVulnerabilidad(): number {
    let indice = 0;
    const pendienteAbsoluta = Math.abs(this._pendientePorcentaje);

    if (pendienteAbsoluta < 0.5) {
      indice += 42;
    } else if (pendienteAbsoluta < 1) {
      indice += 24;
    } else if (pendienteAbsoluta < 2) {
      indice += 10;
    }

    if (this._tipoVia === 'Arterial') {
      indice += 6;
    } else if (this._tipoVia === 'Intermedia') {
      indice += 3;
    }

    for (const evento of this.eventosActivos) {
      indice += evento.severidad * 9;
      indice += Math.min(22, evento.calcularPenalizacionRuta() / 30);
    }

    return Math.min(100, Math.max(0, Math.round(indice)));
  }
}
