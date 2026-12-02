import type { Coordenada } from '../geodesia/Coordenada';
import type { TransformadorGeodesico } from '../geodesia/TransformadorGeodesico';
import { EncharcamientoVia } from '../eventos/EncharcamientoVia';
import type { EventoHidrico } from '../eventos/EventoHidrico';

/**
 * Modos de transporte disponibles. Se usa una unión de strings para mantener
 * compatibilidad con `erasableSyntaxOnly` (sin `enum`).
 */
export type ModoTransporteId =
  | 'carro'
  | 'moto'
  | 'bicicleta'
  | 'transporte-publico'
  | 'peaton';

export type PerfilOSRM = 'driving' | 'cycling' | 'foot';

export interface CorredorTroncal {
  readonly nombre: string;
  readonly latitud: number;
  readonly longitud: number;
}

export interface ParametrosEstrategia {
  readonly id: ModoTransporteId;
  readonly etiqueta: string;
  readonly descripcion: string;
  readonly perfilOSRM: PerfilOSRM;
  readonly velocidadPromedioKmh: number;
  readonly tiranteMaximoCm: number;
  readonly color: string;
  readonly factorTransito: number;
  readonly minutosPorEvento: number;
  readonly priorizaTroncales: boolean;
}

/**
 * Clase abstracta del patrón Strategy para el enrutamiento.
 *
 * Cada subclase representa un modo de transporte y encapsula sus reglas:
 * perfil vial de OSRM, velocidad promedio, tolerancia al agua y preferencia
 * por corredores troncales. `EnrutadorVialReal` depende solo de esta
 * abstracción, nunca de las cinco subclases concretas.
 */
export abstract class EstrategiaTransporte {
  private readonly _id: ModoTransporteId;
  private readonly _etiqueta: string;
  private readonly _descripcion: string;
  private readonly _perfilOSRM: PerfilOSRM;
  private readonly _velocidadPromedioKmh: number;
  private readonly _tiranteMaximoCm: number;
  private readonly _color: string;
  private readonly _factorTransito: number;
  private readonly _minutosPorEvento: number;
  private readonly _priorizaTroncales: boolean;

  protected constructor(parametros: ParametrosEstrategia) {
    if (parametros.velocidadPromedioKmh <= 0) {
      throw new RangeError('La velocidad promedio debe ser mayor que cero.');
    }
    if (parametros.tiranteMaximoCm < 0) {
      throw new RangeError('La tolerancia al tirante no puede ser negativa.');
    }

    this._id = parametros.id;
    this._etiqueta = parametros.etiqueta;
    this._descripcion = parametros.descripcion;
    this._perfilOSRM = parametros.perfilOSRM;
    this._velocidadPromedioKmh = parametros.velocidadPromedioKmh;
    this._tiranteMaximoCm = parametros.tiranteMaximoCm;
    this._color = parametros.color;
    this._factorTransito = parametros.factorTransito;
    this._minutosPorEvento = parametros.minutosPorEvento;
    this._priorizaTroncales = parametros.priorizaTroncales;
  }

  public get id(): ModoTransporteId {
    return this._id;
  }

  public get etiqueta(): string {
    return this._etiqueta;
  }

  public get descripcion(): string {
    return this._descripcion;
  }

  public get perfilOSRM(): PerfilOSRM {
    return this._perfilOSRM;
  }

  public get velocidadPromedioKmh(): number {
    return this._velocidadPromedioKmh;
  }

  /** Profundidad máxima de agua que este modo tolera en la calzada. */
  public get tiranteMaximoCm(): number {
    return this._tiranteMaximoCm;
  }

  public get color(): string {
    return this._color;
  }

  public get priorizaTroncales(): boolean {
    return this._priorizaTroncales;
  }

  /** Corredores que este modo intenta privilegiar, si aplica. */
  public get corredoresTroncales(): readonly CorredorTroncal[] {
    return [];
  }

  /**
   * Indica si el modo puede atravesar un evento hídrico activo.
   * Los sumideros y desbordamientos se consideran bloqueos para todos los
   * modos; los encharcamientos se comparan con el tirante tolerado.
   */
  public puedeTransitarEvento(evento: EventoHidrico): boolean {
    if (!evento.activo) {
      return true;
    }

    if (evento instanceof EncharcamientoVia) {
      return evento.tiranteAguaCm <= this._tiranteMaximoCm;
    }

    return false;
  }

  /** Tiempo estimado según la velocidad real del modo y sus demoras. */
  public calcularTiempoMinutos(
    distanciaMetros: number,
    eventosCruzados = 0,
  ): number {
    const distancia = Math.max(0, distanciaMetros);
    const minutosBase =
      distancia / ((this._velocidadPromedioKmh * 1000) / 60);
    const total =
      minutosBase * this._factorTransito + eventosCruzados * this._minutosPorEvento;

    return Math.max(1, Math.round(total));
  }

  /**
   * Puntaje entre 0 y 1 que mide qué tanto una geometría usa los corredores
   * preferidos del modo. Por defecto no hay preferencia.
   */
  public puntajePreferencia(
    _geometria: readonly Coordenada[],
    _transformador: TransformadorGeodesico,
  ): number {
    return 0;
  }
}
