import type { Coordenada } from '../geodesia/Coordenada';

export type SeveridadEvento = 1 | 2 | 3;

const ETIQUETAS_SEVERIDAD: Readonly<Record<SeveridadEvento, string>> = {
  1: 'Baja',
  2: 'Media',
  3: 'Alta',
};

/**
 * Clase abstracta que define el contrato de cualquier evento hídrico.
 *
 * Los atributos son protegidos para que las subclases puedan consultarlos,
 * mientras el resto del sistema accede mediante getters de solo lectura.
 */
export abstract class EventoHidrico {
  protected readonly _id: string;
  protected readonly _ubicacion: Coordenada;
  protected readonly _fechaReporte: Date;
  protected readonly _severidad: SeveridadEvento;
  protected _activo: boolean;

  protected constructor(
    id: string,
    ubicacion: Coordenada,
    fechaReporte: Date,
    severidad: SeveridadEvento,
    activo = true,
  ) {
    if (id.trim().length === 0) {
      throw new Error('El identificador del evento no puede estar vacío.');
    }
    if (!Number.isFinite(fechaReporte.getTime())) {
      throw new Error('La fecha de reporte no es válida.');
    }
    if (![1, 2, 3].includes(severidad)) {
      throw new RangeError('La severidad debe ser 1, 2 o 3.');
    }

    this._id = id;
    this._ubicacion = ubicacion;
    this._fechaReporte = fechaReporte;
    this._severidad = severidad;
    this._activo = activo;
  }

  public get id(): string {
    return this._id;
  }

  public get ubicacion(): Coordenada {
    return this._ubicacion;
  }

  public get fechaReporte(): Date {
    return this._fechaReporte;
  }

  public get severidad(): SeveridadEvento {
    return this._severidad;
  }

  public get activo(): boolean {
    return this._activo;
  }

  public set activo(estado: boolean) {
    this._activo = estado;
  }

  public get etiquetaSeveridad(): string {
    return ETIQUETAS_SEVERIDAD[this._severidad];
  }

  public alternarActivo(): void {
    this._activo = !this._activo;
  }

  /** Radio aproximado de afectación sobre la malla vial, en metros. */
  public abstract calcularRadioAfectacionMetros(): number;

  /** Costo adicional (metros equivalentes) que aporta el evento al enrutar. */
  public abstract calcularPenalizacionRuta(): number;

  /** Tipo legible del evento, útil para la interfaz y los reportes. */
  public abstract obtenerTipo(): string;
}
