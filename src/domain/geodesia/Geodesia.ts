import proj4 from 'proj4';

// Definición de proyecciones para Bogotá y Colombia
// EPSG:4326: WGS84 Geográficas
// EPSG:9377: MAGNA-SIRGAS / Origen Nacional (Colombia)
// EPSG:3116: MAGNA-SIRGAS / Bogotá zone
proj4.defs(
  'EPSG:9377',
  '+proj=tmerc +lat_0=4.596200416666667 +lon_0=-74.07750791666667 +k=0.9992 +x_0=500000 +y_0=1000000 +ellps=GRS80 +units=m +no_defs'
);
proj4.defs(
  'EPSG:3116',
  '+proj=lcc +lat_1=4.596200416666667 +lat_0=4.596200416666667 +lon_0=-74.07750791666667 +k_0=1.0 +x_0=1000000 +y_0=1000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs'
);

export class Coordenada {
  private _latitud: number;
  private _longitud: number;
  private _cotaOrto: number; // m.s.n.m.

  constructor(latitud: number, longitud: number, cotaOrto: number = 2600) {
    // Validar rango geográfico de Bogotá aproximadamente: lat 4.45 a 4.85, lon -74.25 a -73.98
    // Permitiendo un pequeño margen para tramos periféricos si es necesario, pero validando estrictamente o arrojando advertencia/error.
    if (latitud < 4.35 || latitud > 4.95 || longitud < -74.35 || longitud > -73.85) {
      console.warn(`Coordenada (${latitud}, ${longitud}) fuera del rectángulo estricto de Bogotá D.C.`);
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

  public toArray(): [number, number] {
    return [this._longitud, this._latitud]; // [lon, lat] para proj4 / geojson
  }

  public toLatLng(): [number, number] {
    return [this._latitud, this._longitud]; // [lat, lon] para Leaflet
  }
}

export class TransformadorGeodesico {
  /**
   * Transforma una Coordenada WGS84 (EPSG:4326) a MAGNA-SIRGAS Origen Nacional (EPSG:9377) [X, Y]
   */
  public static toMagnaOrigenNacional(coord: Coordenada): [number, number] {
    const [x, y] = proj4('EPSG:4326', 'EPSG:9377', coord.toArray());
    return [x, y];
  }

  /**
   * Transforma una Coordenada WGS84 (EPSG:4326) a MAGNA-SIRGAS Bogotá (EPSG:3116) [X, Y]
   */
  public static toMagnaBogota(coord: Coordenada): [number, number] {
    const [x, y] = proj4('EPSG:4326', 'EPSG:3116', coord.toArray());
    return [x, y];
  }

  /**
   * Calcula la distancia plana euclidiana en metros entre dos coordenadas usando proyección EPSG:9377
   */
  public static calcularDistanciaPlanaMetros(c1: Coordenada, c2: Coordenada): number {
    const p1 = this.toMagnaOrigenNacional(c1);
    const p2 = this.toMagnaOrigenNacional(c2);
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Calcula la diferencia altimétrica (Delta h) en metros entre dos coordenadas (|c2.cota - c1.cota|)
   */
  public static calcularDiferenciaAltimetrica(c1: Coordenada, c2: Coordenada): number {
    return Math.abs(c2.cotaOrto - c1.cotaOrto);
  }

  /**
   * Calcula la pendiente longitudinal en porcentaje (%) entre nodoInicio y nodoFin
   * Pendiente (%) = (Delta h / Distancia Horizontal) * 100
   */
  public static calcularPendientePorcentaje(nodoInicio: Coordenada, nodoFin: Coordenada): number {
    const distancia = this.calcularDistanciaPlanaMetros(nodoInicio, nodoFin);
    if (distancia === 0) return 0;
    const deltaH = nodoFin.cotaOrto - nodoInicio.cotaOrto; // con signo para saber si sube o baja, aunque para vulnerabilidad importa valor absoluto o pendiente real
    return (deltaH / distancia) * 100;
  }
}
