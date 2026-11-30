import proj4 from 'proj4';
import type { Coordenada } from './Coordenada';

const EPSG_WGS84 = 'EPSG:4326';
const EPSG_ORIGEN_NACIONAL = 'EPSG:9377';
const EPSG_BOGOTA = 'EPSG:3116';

/**
 * MAGNA-SIRGAS / Origen Nacional (CTM12).
 * Proyección Transversa de Mercator oficial de Colombia.
 */
proj4.defs(
  EPSG_ORIGEN_NACIONAL,
  '+proj=tmerc +lat_0=4 +lon_0=-73 +k=0.9992 +x_0=5000000 +y_0=2000000 ' +
    '+ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs',
);

/**
 * MAGNA-SIRGAS / Bogotá zone.
 * Proyección local usada históricamente por la ciudad.
 */
proj4.defs(
  EPSG_BOGOTA,
  '+proj=tmerc +lat_0=4.59620041666667 +lon_0=-74.0775079166667 +k=1 ' +
    '+x_0=1000000 +y_0=1000000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 ' +
    '+units=m +no_defs +type=crs',
);

export interface PuntoProyectado {
  readonly x: number;
  readonly y: number;
}

export type SistemaProyeccion = 'ORIGEN_NACIONAL' | 'BOGOTA';

/**
 * Servicio de geodesia. Transforma coordenadas geográficas a los dos sistemas
 * planos usados en el proyecto y calcula distancias, desniveles y pendientes.
 */
export class TransformadorGeodesico {
  public proyectar(
    coordenada: Coordenada,
    sistema: SistemaProyeccion = 'ORIGEN_NACIONAL',
  ): PuntoProyectado {
    const epsgDestino =
      sistema === 'BOGOTA' ? EPSG_BOGOTA : EPSG_ORIGEN_NACIONAL;

    const [x, y] = proj4(EPSG_WGS84, epsgDestino, coordenada.toArray());

    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      throw new Error(
        `No fue posible proyectar la coordenada (${coordenada.latitud}, ` +
          `${coordenada.longitud}) en ${epsgDestino}.`,
      );
    }

    return { x, y };
  }

  /** MAGNA-SIRGAS Origen Nacional (EPSG:9377). */
  public aOrigenNacional(coordenada: Coordenada): PuntoProyectado {
    return this.proyectar(coordenada, 'ORIGEN_NACIONAL');
  }

  /** MAGNA-SIRGAS Bogotá (EPSG:3116). */
  public aMagnaBogota(coordenada: Coordenada): PuntoProyectado {
    return this.proyectar(coordenada, 'BOGOTA');
  }

  /** Distancia euclidiana plana en metros (EPSG:9377). */
  public calcularDistanciaPlanaMetros(
    origen: Coordenada,
    destino: Coordenada,
  ): number {
    const p1 = this.aOrigenNacional(origen);
    const p2 = this.aOrigenNacional(destino);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.hypot(dx, dy);
  }

  /** Desnivel Δh = cotaDestino - cotaOrigen, en metros (con signo). */
  public calcularDiferenciaAltimetrica(
    origen: Coordenada,
    destino: Coordenada,
  ): number {
    return destino.cotaOrto - origen.cotaOrto;
  }

  /** Pendiente longitudinal en porcentaje. Positiva si el tramo asciende. */
  public calcularPendienteLongitudinal(
    origen: Coordenada,
    destino: Coordenada,
  ): number {
    const distancia = this.calcularDistanciaPlanaMetros(origen, destino);

    if (distancia < 1e-6) {
      return 0;
    }

    return (
      (this.calcularDiferenciaAltimetrica(origen, destino) / distancia) * 100
    );
  }
}
