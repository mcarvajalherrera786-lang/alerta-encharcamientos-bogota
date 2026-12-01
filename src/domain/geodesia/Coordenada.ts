/**
 * Coordenada geográfica WGS84 (EPSG:4326) con cota ortométrica.
 *
 * Se encapsulan los tres valores: no se pueden modificar después de crear la
 * instancia, de modo que una coordenada siempre representa un punto válido.
 */
export class Coordenada {
  // Límites que cubren el área urbana y rural de Bogotá D.C., incluida Sumapaz.
  public static readonly LATITUD_MINIMA_BOGOTA = 3.95;
  public static readonly LATITUD_MAXIMA_BOGOTA = 4.9;
  public static readonly LONGITUD_MINIMA_BOGOTA = -74.35;
  public static readonly LONGITUD_MAXIMA_BOGOTA = -73.95;
  public static readonly COTA_POR_DEFECTO = 2600;

  private readonly _latitud: number;
  private readonly _longitud: number;
  private readonly _cotaOrto: number;

  constructor(
    latitud: number,
    longitud: number,
    cotaOrto: number = Coordenada.COTA_POR_DEFECTO,
  ) {
    this.validarNumeroFinito(latitud, 'latitud');
    this.validarNumeroFinito(longitud, 'longitud');
    this.validarNumeroFinito(cotaOrto, 'cotaOrto');

    if (
      latitud < Coordenada.LATITUD_MINIMA_BOGOTA ||
      latitud > Coordenada.LATITUD_MAXIMA_BOGOTA
    ) {
      throw new RangeError(
        `Latitud ${latitud} fuera del rango de Bogotá D.C. ` +
          `[${Coordenada.LATITUD_MINIMA_BOGOTA}, ${Coordenada.LATITUD_MAXIMA_BOGOTA}].`,
      );
    }

    if (
      longitud < Coordenada.LONGITUD_MINIMA_BOGOTA ||
      longitud > Coordenada.LONGITUD_MAXIMA_BOGOTA
    ) {
      throw new RangeError(
        `Longitud ${longitud} fuera del rango de Bogotá D.C. ` +
          `[${Coordenada.LONGITUD_MINIMA_BOGOTA}, ${Coordenada.LONGITUD_MAXIMA_BOGOTA}].`,
      );
    }

    this._latitud = latitud;
    this._longitud = longitud;
    this._cotaOrto = cotaOrto;
  }

  public get latitud(): number {
    return this._latitud;
  }

  public get longitud(): number {
    return this._longitud;
  }

  public get cotaOrto(): number {
    return this._cotaOrto;
  }

  /** Formato [longitud, latitud], el esperado por proj4 y GeoJSON. */
  public toArray(): [number, number] {
    return [this._longitud, this._latitud];
  }

  /** Formato [latitud, longitud], el esperado por Leaflet. */
  public toLatLng(): [number, number] {
    return [this._latitud, this._longitud];
  }

  private validarNumeroFinito(valor: number, nombre: string): void {
    if (!Number.isFinite(valor)) {
      throw new TypeError(`La ${nombre} debe ser un número finito.`);
    }
  }
}
