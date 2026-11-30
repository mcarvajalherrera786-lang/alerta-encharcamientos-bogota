import { EventoHidrico } from './EventoHidrico';
import type { Coordenada } from '../geodesia/Coordenada';
import type { SeveridadEvento } from './EventoHidrico';

/** Desbordamiento de un canal, río o cuerpo de agua de Bogotá. */
export class DesbordamientoCanal extends EventoHidrico {
  private readonly _cuerpoAgua: string;

  constructor(
    id: string,
    ubicacion: Coordenada,
    fechaReporte: Date,
    severidad: SeveridadEvento,
    cuerpoAgua: string,
    activo = true,
  ) {
    super(id, ubicacion, fechaReporte, severidad, activo);

    if (cuerpoAgua.trim().length === 0) {
      throw new Error('El cuerpo de agua es obligatorio.');
    }

    this._cuerpoAgua = cuerpoAgua.trim();
  }

  public get cuerpoAgua(): string {
    return this._cuerpoAgua;
  }

  public calcularRadioAfectacionMetros(): number {
    return Math.min(520, 90 + this._severidad * 95);
  }

  public calcularPenalizacionRuta(): number {
    if (!this._activo) {
      return 0;
    }

    return this._severidad * 180 + 120;
  }

  public obtenerTipo(): string {
    return 'Desbordamiento de canal';
  }
}
