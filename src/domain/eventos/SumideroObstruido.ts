import { EventoHidrico } from './EventoHidrico';
import type { Coordenada } from '../geodesia/Coordenada';
import type { SeveridadEvento } from './EventoHidrico';

/** Sumidero de la red de alcantarillado con obstrucción parcial o total. */
export class SumideroObstruido extends EventoHidrico {
  private readonly _porcentajeObstruccion: number;
  private readonly _codigoSumideroIDECA: string;

  constructor(
    id: string,
    ubicacion: Coordenada,
    fechaReporte: Date,
    severidad: SeveridadEvento,
    porcentajeObstruccion: number,
    codigoSumideroIDECA: string,
    activo = true,
  ) {
    super(id, ubicacion, fechaReporte, severidad, activo);

    if (
      !Number.isFinite(porcentajeObstruccion) ||
      porcentajeObstruccion < 0 ||
      porcentajeObstruccion > 100
    ) {
      throw new RangeError('La obstrucción debe estar entre 0 y 100 %.');
    }
    if (codigoSumideroIDECA.trim().length === 0) {
      throw new Error('El código IDECA del sumidero es obligatorio.');
    }

    this._porcentajeObstruccion = porcentajeObstruccion;
    this._codigoSumideroIDECA = codigoSumideroIDECA.trim();
  }

  public get porcentajeObstruccion(): number {
    return this._porcentajeObstruccion;
  }

  public get codigoSumideroIDECA(): string {
    return this._codigoSumideroIDECA;
  }

  public calcularRadioAfectacionMetros(): number {
    return Math.min(
      180,
      18 + this._porcentajeObstruccion * 0.9 + this._severidad * 12,
    );
  }

  public calcularPenalizacionRuta(): number {
    if (!this._activo) {
      return 0;
    }

    return this._severidad * 70 + this._porcentajeObstruccion * 3;
  }

  public obtenerTipo(): string {
    return 'Sumidero obstruido';
  }
}
