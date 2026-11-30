import { EventoHidrico } from './EventoHidrico';
import type { Coordenada } from '../geodesia/Coordenada';
import type { SeveridadEvento } from './EventoHidrico';

/** Encharcamiento sobre la calzada, caracterizado por el tirante de agua. */
export class EncharcamientoVia extends EventoHidrico {
  private readonly _tiranteAguaCm: number;

  constructor(
    id: string,
    ubicacion: Coordenada,
    fechaReporte: Date,
    severidad: SeveridadEvento,
    tiranteAguaCm: number,
    activo = true,
  ) {
    super(id, ubicacion, fechaReporte, severidad, activo);

    if (!Number.isFinite(tiranteAguaCm) || tiranteAguaCm < 0) {
      throw new RangeError('El tirante de agua debe ser un número positivo.');
    }

    this._tiranteAguaCm = tiranteAguaCm;
  }

  public get tiranteAguaCm(): number {
    return this._tiranteAguaCm;
  }

  public calcularRadioAfectacionMetros(): number {
    return Math.min(220, 18 + this._tiranteAguaCm * 2.4 + this._severidad * 14);
  }

  public calcularPenalizacionRuta(): number {
    if (!this._activo) {
      return 0;
    }

    const factorSeveridad = this._severidad * 60;
    const factorTirante = this._tiranteAguaCm * 16;
    return factorSeveridad + factorTirante;
  }

  public obtenerTipo(): string {
    return 'Encharcamiento en vía';
  }
}
