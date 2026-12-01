import { Coordenada } from '../domain/geodesia/Coordenada';
import { TransformadorGeodesico } from '../domain/geodesia/TransformadorGeodesico';
import {
  DesbordamientoCanal,
  EncharcamientoVia,
  SumideroObstruido,
} from '../domain/eventos';
import type { EventoHidrico, SeveridadEvento } from '../domain/eventos';
import { GrafoVialBogota } from '../domain/red/GrafoVialBogota';
import { NodoVial } from '../domain/red/NodoVial';
import { TramoVial } from '../domain/red/TramoVial';
import type { TipoVia } from '../domain/red/TramoVial';

/** Pendiente máxima (en valor absoluto) exigida a los tramos críticos. */
export const PENDIENTE_CRITICA_PORCENTAJE = 0.4;

/** Clave usada por defecto para persistir el estado en localStorage. */
export const CLAVE_ALMACENAMIENTO_GEOESPACIAL =
  'encharcamientos.bogota.geoespacial.v2';

export interface PuntoInteresGeo {
  readonly id: string;
  readonly nombre: string;
  readonly detalle: string;
  readonly coordenada: Coordenada;
}

export interface LocalidadGeo {
  readonly id: string;
  readonly nombre: string;
  readonly latitud: number;
  readonly longitud: number;
  readonly zoom: number;
}

/** Centro de la vista general: cubre la ciudad urbana y la zona rural de Sumapaz. */
export const LOCALIDAD_TODAS: LocalidadGeo = {
  id: 'todas',
  nombre: 'Todas',
  latitud: 4.55,
  longitud: -74.12,
  zoom: 10,
};

/** Las 20 localidades oficiales de Bogotá D.C. con su centro aproximado. */
export const LOCALIDADES_BOGOTA: readonly LocalidadGeo[] = [
  LOCALIDAD_TODAS,
  {
    id: 'usaquen',
    nombre: 'Usaquén',
    latitud: 4.695,
    longitud: -74.031,
    zoom: 14,
  },
  {
    id: 'chapinero',
    nombre: 'Chapinero',
    latitud: 4.648,
    longitud: -74.057,
    zoom: 14,
  },
  {
    id: 'santa-fe',
    nombre: 'Santa Fe',
    latitud: 4.606,
    longitud: -74.067,
    zoom: 14,
  },
  {
    id: 'san-cristobal',
    nombre: 'San Cristóbal',
    latitud: 4.575,
    longitud: -74.083,
    zoom: 14,
  },
  {
    id: 'usme',
    nombre: 'Usme',
    latitud: 4.505,
    longitud: -74.11,
    zoom: 13,
  },
  {
    id: 'tunjuelito',
    nombre: 'Tunjuelito',
    latitud: 4.577,
    longitud: -74.13,
    zoom: 14,
  },
  {
    id: 'bosa',
    nombre: 'Bosa',
    latitud: 4.617,
    longitud: -74.19,
    zoom: 14,
  },
  {
    id: 'kennedy',
    nombre: 'Kennedy',
    latitud: 4.628,
    longitud: -74.135,
    zoom: 14,
  },
  {
    id: 'fontibon',
    nombre: 'Fontibón',
    latitud: 4.676,
    longitud: -74.145,
    zoom: 14,
  },
  {
    id: 'engativa',
    nombre: 'Engativá',
    latitud: 4.69,
    longitud: -74.11,
    zoom: 14,
  },
  {
    id: 'suba',
    nombre: 'Suba',
    latitud: 4.735,
    longitud: -74.07,
    zoom: 13,
  },
  {
    id: 'barrios-unidos',
    nombre: 'Barrios Unidos',
    latitud: 4.68,
    longitud: -74.065,
    zoom: 14,
  },
  {
    id: 'teusaquillo',
    nombre: 'Teusaquillo',
    latitud: 4.64,
    longitud: -74.08,
    zoom: 14,
  },
  {
    id: 'los-martires',
    nombre: 'Los Mártires',
    latitud: 4.605,
    longitud: -74.085,
    zoom: 14,
  },
  {
    id: 'antonio-narino',
    nombre: 'Antonio Nariño',
    latitud: 4.59,
    longitud: -74.1,
    zoom: 14,
  },
  {
    id: 'puente-aranda',
    nombre: 'Puente Aranda',
    latitud: 4.63,
    longitud: -74.11,
    zoom: 14,
  },
  {
    id: 'la-candelaria',
    nombre: 'La Candelaria',
    latitud: 4.596,
    longitud: -74.073,
    zoom: 15,
  },
  {
    id: 'rafael-uribe',
    nombre: 'Rafael Uribe Uribe',
    latitud: 4.57,
    longitud: -74.1,
    zoom: 14,
  },
  {
    id: 'ciudad-bolivar',
    nombre: 'Ciudad Bolívar',
    latitud: 4.49,
    longitud: -74.14,
    zoom: 13,
  },
  {
    id: 'sumapaz',
    nombre: 'Sumapaz',
    latitud: 4.26,
    longitud: -74.18,
    zoom: 12,
  },
];

export interface RedGeoespacial {
  readonly grafo: GrafoVialBogota;
  readonly tramos: TramoVial[];
  readonly eventos: EventoHidrico[];
  readonly puntos: PuntoInteresGeo[];
  readonly transformador: TransformadorGeodesico;
}

export type TipoEventoGeo =
  | 'encharcamiento'
  | 'sumidero'
  | 'desbordamiento';

interface ReporteBase {
  readonly id?: string;
  readonly latitud: number;
  readonly longitud: number;
  readonly cota?: number;
  readonly severidad: SeveridadEvento;
  readonly fechaReporte?: Date;
  readonly activo?: boolean;
}

export type NuevoReporteCiudadano =
  | (ReporteBase & {
      readonly tipo: 'encharcamiento';
      readonly tiranteAguaCm: number;
    })
  | (ReporteBase & {
      readonly tipo: 'sumidero';
      readonly porcentajeObstruccion: number;
      readonly codigoSumideroIDECA: string;
    })
  | (ReporteBase & {
      readonly tipo: 'desbordamiento';
      readonly cuerpoAgua: string;
    });

export interface ReporteRegistrado {
  readonly evento: EventoHidrico;
  readonly tramo: TramoVial;
}

export type GeometriaGeoJSON =
  | { readonly type: 'Point'; readonly coordinates: [number, number] }
  | {
      readonly type: 'LineString';
      readonly coordinates: Array<[number, number]>;
    };

export interface FeatureGeoJSON {
  readonly type: 'Feature';
  readonly geometry: GeometriaGeoJSON;
  readonly properties: Record<string, unknown>;
}

export interface FeatureColeccionGeoJSON {
  readonly type: 'FeatureCollection';
  readonly features: FeatureGeoJSON[];
}

/** Alias en inglés para quien consuma la API desde fuera del proyecto. */
export type FeatureCollectionGeoJSON = FeatureColeccionGeoJSON;

export interface ResultadoImportacion {
  readonly nodos: number;
  readonly tramos: number;
  readonly eventos: number;
  readonly puntos: number;
}

export interface OpcionesRepositorio {
  /** Si es false, el repositorio trabaja sólo en memoria. */
  readonly usarPersistencia?: boolean;
  /** Permite aislar pruebas o varias instancias. */
  readonly claveAlmacenamiento?: string;
}

// ---------------------------------------------------------------------------
// Red inicial: las 20 localidades de Bogotá D.C.
// ---------------------------------------------------------------------------

/**
 * Construye la red geoespacial de demostración conectando las 20 localidades
 * de Bogotá D.C. sobre corredores reales del norte, sur, oriente, occidente,
 * centro y la zona rural de Sumapaz.
 *
 * Las cotas urbanas se mantienen entre 2545 y 2705 m.s.n.m.; Sumapaz alcanza
 * 3500 m.s.n.m. Los eventos iniciales se asocian únicamente a tramos con
 * pendiente absoluta menor a 0.4 %, que son los puntos críticos de acumulación.
 */
export function crearRedGeoespacialBogota(): RedGeoespacial {
  const transformador = new TransformadorGeodesico();

  // --- Nodos viales ---------------------------------------------------------
  // Corredor Av. Suba (noroccidente)
  const suba63 = new Coordenada(4.666, -74.063, 2559);
  const suba80 = new Coordenada(4.686, -74.07, 2563);
  const suba100 = new Coordenada(4.712, -74.079, 2569);
  const suba116 = new Coordenada(4.73, -74.086, 2580);
  const suba127 = new Coordenada(4.745, -74.092, 2578);

  // Corredor Calle 80
  const calle80Boyaca = new Coordenada(4.688, -74.113, 2557);
  const calle80Setenta = new Coordenada(4.687, -74.096, 2558);
  const calle80Nqs = new Coordenada(4.685, -74.052, 2566);

  // Corredor Av. Boyacá
  const boyaca63 = new Coordenada(4.673, -74.116, 2556);
  const boyaca53 = new Coordenada(4.66, -74.118, 2555);
  const boyaca26 = new Coordenada(4.647, -74.121, 2553);
  const boyaca13 = new Coordenada(4.636, -74.123, 2551);
  const boyacaAmericas = new Coordenada(4.626, -74.125, 2550);
  const boyaca38Sur = new Coordenada(4.615, -74.128, 2549);

  // Corredor Av. Ciudad de Cali
  const cali26 = new Coordenada(4.656, -74.141, 2552);
  const cali13 = new Coordenada(4.64, -74.143, 2550);
  const caliAmericas = new Coordenada(4.629, -74.145, 2549);
  const caliPrimeroMayo = new Coordenada(4.617, -74.147, 2548);
  const cali38Sur = new Coordenada(4.605, -74.149, 2545);

  // Fontibón y Aeropuerto El Dorado
  const fontibon = new Coordenada(4.673, -74.146, 2554);
  const esperanza = new Coordenada(4.662, -74.149, 2552);
  const aeropuerto = new Coordenada(4.701, -74.146, 2549);
  const calle26Cien = new Coordenada(4.658, -74.143, 2551);

  // Corredor Av. Las Américas
  const americasTintal = new Coordenada(4.628, -74.14, 2549);
  const americas68 = new Coordenada(4.628, -74.107, 2549);
  const americas50 = new Coordenada(4.625, -74.095, 2550);
  const americasNqs = new Coordenada(4.624, -74.083, 2552);

  // Corredor Calle 13 y Av. 68
  const calle13_68 = new Coordenada(4.642, -74.107, 2551);
  const calle13_50 = new Coordenada(4.635, -74.095, 2552);
  const calle13Nqs = new Coordenada(4.63, -74.083, 2553);

  // Calle 26, NQS y centro
  const salitre = new Coordenada(4.652, -74.107, 2560);
  const calle26Nqs = new Coordenada(4.648, -74.083, 2559);
  const centro = new Coordenada(4.598, -74.076, 2580);

  // Nodos de las 20 localidades (centros aproximados)
  const usaquenLoc = new Coordenada(4.695, -74.031, 2568);
  const chapineroLoc = new Coordenada(4.648, -74.057, 2575);
  const santaFeLoc = new Coordenada(4.606, -74.067, 2600);
  const sanCristobalLoc = new Coordenada(4.575, -74.083, 2680);
  const usmeLoc = new Coordenada(4.505, -74.11, 2705);
  const tunjuelitoLoc = new Coordenada(4.577, -74.13, 2565);
  const bosaLoc = new Coordenada(4.617, -74.19, 2548);
  const kennedyLoc = new Coordenada(4.625, -74.15, 2552);
  const fontibonLoc = new Coordenada(4.67, -74.145, 2554);
  const engativaLoc = new Coordenada(4.69, -74.11, 2558);
  const subaLoc = new Coordenada(4.735, -74.07, 2580);
  const barriosUnidosLoc = new Coordenada(4.68, -74.065, 2565);
  const teusaquilloLoc = new Coordenada(4.64, -74.08, 2568);
  const losMartiresLoc = new Coordenada(4.605, -74.085, 2600);
  const antonioNarinoLoc = new Coordenada(4.59, -74.1, 2585);
  const puenteArandaLoc = new Coordenada(4.63, -74.11, 2555);
  const candelariaLoc = new Coordenada(4.596, -74.073, 2620);
  const rafaelUribeLoc = new Coordenada(4.57, -74.1, 2600);
  const ciudadBolivarLoc = new Coordenada(4.49, -74.14, 2700);
  const sumapazLoc = new Coordenada(4.26, -74.18, 3500);
  const sumapazParamo = new Coordenada(4.258, -74.176, 3500);

  // --- Tramos viales --------------------------------------------------------
  const tramos: TramoVial[] = [];
  const tramosPorId = new Map<string, TramoVial>();

  const agregarTramo = (
    id: string,
    nombreVia: string,
    inicio: Coordenada,
    fin: Coordenada,
    tipoVia: TipoVia,
  ): TramoVial => {
    const tramo = new TramoVial(
      id,
      nombreVia,
      inicio,
      fin,
      tipoVia,
      [],
      transformador,
    );
    tramos.push(tramo);
    tramosPorId.set(id, tramo);
    return tramo;
  };

  // Av. Suba
  agregarTramo(
    'T-SUBA-63-80',
    'Av. Suba (Calle 63 – Calle 80)',
    suba63,
    suba80,
    'Intermedia',
  );
  agregarTramo(
    'T-SUBA-80-100',
    'Av. Suba (Calle 80 – Calle 100)',
    suba80,
    suba100,
    'Arterial',
  );
  agregarTramo(
    'T-SUBA-100-116',
    'Av. Suba (Calle 100 – Calle 116)',
    suba100,
    suba116,
    'Arterial',
  );
  agregarTramo(
    'T-SUBA-116-127',
    'Av. Suba (Calle 116 – Calle 127)',
    suba116,
    suba127,
    'Intermedia',
  );

  // Calle 80
  agregarTramo(
    'T-C80-SUBA-68',
    'Calle 80 (Av. Suba – Av. 68)',
    suba80,
    calle80Setenta,
    'Arterial',
  );
  agregarTramo(
    'T-C80-68-BOYACA',
    'Calle 80 (Av. 68 – Av. Boyacá)',
    calle80Setenta,
    calle80Boyaca,
    'Arterial',
  );
  agregarTramo(
    'T-C80-BOYACA-NQS',
    'Calle 80 (Av. Boyacá – NQS)',
    calle80Boyaca,
    calle80Nqs,
    'Arterial',
  );

  // Av. Boyacá
  agregarTramo(
    'T-BOYACA-80-63',
    'Av. Boyacá (Calle 80 – Calle 63)',
    calle80Boyaca,
    boyaca63,
    'Arterial',
  );
  agregarTramo(
    'T-BOYACA-63-53',
    'Av. Boyacá (Calle 63 – Calle 53)',
    boyaca63,
    boyaca53,
    'Arterial',
  );
  agregarTramo(
    'T-BOYACA-53-26',
    'Av. Boyacá (Calle 53 – Calle 26)',
    boyaca53,
    boyaca26,
    'Arterial',
  );
  agregarTramo(
    'T-BOYACA-26-13',
    'Av. Boyacá (Calle 26 – Calle 13)',
    boyaca26,
    boyaca13,
    'Arterial',
  );
  agregarTramo(
    'T-BOYACA-13-AMERICAS',
    'Av. Boyacá (Calle 13 – Av. Américas)',
    boyaca13,
    boyacaAmericas,
    'Arterial',
  );
  agregarTramo(
    'T-BOYACA-AMERICAS-38S',
    'Av. Boyacá (Av. Américas – Calle 38 Sur)',
    boyacaAmericas,
    boyaca38Sur,
    'Arterial',
  );

  // Av. Ciudad de Cali
  agregarTramo(
    'T-CALI-26-13',
    'Av. Ciudad de Cali (Calle 26 – Calle 13)',
    cali26,
    cali13,
    'Arterial',
  );
  agregarTramo(
    'T-CALI-13-AMERICAS',
    'Av. Ciudad de Cali (Calle 13 – Av. Américas)',
    cali13,
    caliAmericas,
    'Arterial',
  );
  agregarTramo(
    'T-CALI-AMERICAS-PRIMERO',
    'Av. Ciudad de Cali (Av. Américas – Primero de Mayo)',
    caliAmericas,
    caliPrimeroMayo,
    'Intermedia',
  );
  agregarTramo(
    'T-CALI-PRIMERO-38S',
    'Av. Ciudad de Cali (Primero de Mayo – Calle 38 Sur)',
    caliPrimeroMayo,
    cali38Sur,
    'Intermedia',
  );

  // Fontibón y Aeropuerto
  agregarTramo(
    'T-FONTIBON-AEROPUERTO',
    'Av. Esperanza (Fontibón – Aeropuerto)',
    fontibon,
    aeropuerto,
    'Arterial',
  );
  agregarTramo(
    'T-FONTIBON-ESPERANZA',
    'Calle 17 (Fontibón – Av. Esperanza)',
    fontibon,
    esperanza,
    'Intermedia',
  );
  agregarTramo(
    'T-ESPERANZA-C26-100',
    'Av. Esperanza (Cra 100 – Calle 26)',
    esperanza,
    calle26Cien,
    'Intermedia',
  );
  agregarTramo(
    'T-C26-100-CALI26',
    'Calle 26 (Cra 100 – Av. Ciudad de Cali)',
    calle26Cien,
    cali26,
    'Arterial',
  );
  agregarTramo(
    'T-CALI26-FONTIBON',
    'Calle 26 (Av. Ciudad de Cali – Fontibón)',
    cali26,
    fontibon,
    'Intermedia',
  );

  // Av. Las Américas
  agregarTramo(
    'T-CALI-AMERICAS-TINTAL',
    'Av. Américas (Av. Ciudad de Cali – El Tintal)',
    caliAmericas,
    americasTintal,
    'Arterial',
  );
  agregarTramo(
    'T-TINTAL-AMER68',
    'Av. Américas (El Tintal – Av. 68)',
    americasTintal,
    americas68,
    'Arterial',
  );
  agregarTramo(
    'T-AMER68-BOYACA',
    'Av. Américas (Av. 68 – Av. Boyacá)',
    americas68,
    boyacaAmericas,
    'Arterial',
  );
  agregarTramo(
    'T-AMER-BOYACA-50',
    'Av. Américas (Av. Boyacá – Cra 50)',
    boyacaAmericas,
    americas50,
    'Arterial',
  );
  agregarTramo(
    'T-AMER-50-NQS',
    'Av. Américas (Cra 50 – NQS)',
    americas50,
    americasNqs,
    'Arterial',
  );

  // Calle 13
  agregarTramo(
    'T-CALI13-C13-68',
    'Calle 13 (Av. Ciudad de Cali – Av. 68)',
    cali13,
    calle13_68,
    'Arterial',
  );
  agregarTramo(
    'T-C13-68-50',
    'Calle 13 (Av. 68 – Cra 50)',
    calle13_68,
    calle13_50,
    'Arterial',
  );
  agregarTramo(
    'T-C13-50-NQS',
    'Calle 13 (Cra 50 – NQS)',
    calle13_50,
    calle13Nqs,
    'Arterial',
  );
  agregarTramo(
    'T-C13-50-AMER50',
    'Cra 50 (Calle 13 – Av. Américas)',
    calle13_50,
    americas50,
    'Intermedia',
  );

  // Av. 68, Calle 26 y conexiones
  agregarTramo(
    'T-SALITRE-C13-68',
    'Av. 68 (Calle 26 – Calle 13)',
    salitre,
    calle13_68,
    'Intermedia',
  );
  agregarTramo(
    'T-SALITRE-AMER68',
    'Av. 68 (Calle 26 – Av. Américas)',
    salitre,
    americas68,
    'Arterial',
  );
  agregarTramo(
    'T-SALITRE-BOY26',
    'Calle 26 (Av. Boyacá – Av. 68)',
    boyaca26,
    salitre,
    'Arterial',
  );
  agregarTramo(
    'T-SALITRE-CALI26',
    'Calle 26 (Av. Ciudad de Cali – Av. 68)',
    cali26,
    salitre,
    'Arterial',
  );
  agregarTramo(
    'T-SALITRE-C26-NQS',
    'Calle 26 (Av. 68 – NQS)',
    salitre,
    calle26Nqs,
    'Arterial',
  );

  // NQS y centro
  agregarTramo(
    'T-C13-NQS-AMER-NQS',
    'NQS (Calle 13 – Av. Américas)',
    calle13Nqs,
    americasNqs,
    'Arterial',
  );
  agregarTramo(
    'T-AMER-NQS-C26-NQS',
    'NQS (Av. Américas – Calle 26)',
    americasNqs,
    calle26Nqs,
    'Arterial',
  );
  agregarTramo(
    'T-C26-NQS-CENTRO',
    'Calle 26 (NQS – Centro)',
    calle26Nqs,
    centro,
    'Arterial',
  );
  agregarTramo(
    'T-C13-NQS-CENTRO',
    'Calle 13 (NQS – Centro)',
    calle13Nqs,
    centro,
    'Intermedia',
  );
  agregarTramo(
    'T-C26-NQS-C80-NQS',
    'NQS (Calle 26 – Calle 80)',
    calle26Nqs,
    calle80Nqs,
    'Arterial',
  );

  // Conexión transversal Calle 63
  agregarTramo(
    'T-SUBA63-BOY63',
    'Calle 63 (Av. Suba – Av. Boyacá)',
    suba63,
    boyaca63,
    'Arterial',
  );

  // Red troncal de las 20 localidades
  agregarTramo(
    'T-LOC-USAQUEN-CHAPINERO',
    'Autopista Norte (Usaquén – Chapinero)',
    usaquenLoc,
    chapineroLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-CHAPINERO-TEUSAQUILLO',
    'Carrera 7 (Chapinero – Teusaquillo)',
    chapineroLoc,
    teusaquilloLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-SUBA-USAQUEN',
    'Carrera 15 (Suba – Usaquén)',
    subaLoc,
    usaquenLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-SUBA-BARRIOS',
    'Av. Suba (Suba – Barrios Unidos)',
    subaLoc,
    barriosUnidosLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-BARRIOS-ENGATIVA',
    'Calle 80 (Barrios Unidos – Engativá)',
    barriosUnidosLoc,
    engativaLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-ENGATIVA-FONTIBON',
    'Av. 68 (Engativá – Fontibón)',
    engativaLoc,
    fontibonLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-FONTIBON-BOSA',
    'Av. Ciudad de Cali (Fontibón – Bosa)',
    fontibonLoc,
    bosaLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-BOSA-KENNEDY',
    'Av. Bosa (Bosa – Kennedy)',
    bosaLoc,
    kennedyLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-KENNEDY-PUENTE',
    'Av. Boyacá (Kennedy – Puente Aranda)',
    kennedyLoc,
    puenteArandaLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-PUENTE-TUNJUELITO',
    'Av. 68 (Puente Aranda – Tunjuelito)',
    puenteArandaLoc,
    tunjuelitoLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-TUNJUELITO-CIUDAD',
    'Autopista Sur (Tunjuelito – Ciudad Bolívar)',
    tunjuelitoLoc,
    ciudadBolivarLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-CIUDAD-USME',
    'Av. Boyacá (Ciudad Bolívar – Usme)',
    ciudadBolivarLoc,
    usmeLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-USME-SUMAPAZ',
    'Vía Usme – Sumapaz',
    usmeLoc,
    sumapazLoc,
    'Local',
  );
  agregarTramo(
    'T-LOC-SUMAPAZ-PARAMO',
    'Vía al Páramo de Sumapaz',
    sumapazLoc,
    sumapazParamo,
    'Local',
  );
  agregarTramo(
    'T-LOC-USME-SANCRISTOBAL',
    'Av. Boyacá (Usme – San Cristóbal)',
    usmeLoc,
    sanCristobalLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-SANCRISTOBAL-RAFAEL',
    'Carrera 10 (San Cristóbal – Rafael Uribe Uribe)',
    sanCristobalLoc,
    rafaelUribeLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-RAFAEL-ANTONIO',
    'Calle 13 Sur (Rafael Uribe Uribe – Antonio Nariño)',
    rafaelUribeLoc,
    antonioNarinoLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-ANTONIO-PUENTE',
    'Av. 68 (Antonio Nariño – Puente Aranda)',
    antonioNarinoLoc,
    puenteArandaLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-LOSMARTIRES-ANTONIO',
    'Carrera 30 (Los Mártires – Antonio Nariño)',
    losMartiresLoc,
    antonioNarinoLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-LOSMARTIRES-CANDELARIA',
    'Calle 13 (Los Mártires – La Candelaria)',
    losMartiresLoc,
    candelariaLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-CANDELARIA-SANTAFE',
    'Carrera 7 (La Candelaria – Santa Fe)',
    candelariaLoc,
    santaFeLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-SANTAFE-LOSMARTIRES',
    'Calle 19 (Santa Fe – Los Mártires)',
    santaFeLoc,
    losMartiresLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-TEUSAQUILLO-SANTAFE',
    'Carrera 7 (Teusaquillo – Santa Fe)',
    teusaquilloLoc,
    santaFeLoc,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-TEUSAQUILLO-LOSMARTIRES',
    'Calle 26 (Teusaquillo – Los Mártires)',
    teusaquilloLoc,
    losMartiresLoc,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-CANDELARIA-CENTRO',
    'Carrera 7 (La Candelaria – Centro)',
    candelariaLoc,
    centro,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-PUENTE-CENTRO',
    'Calle 13 (Puente Aranda – Centro)',
    puenteArandaLoc,
    centro,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-USAQUEN-SUBA127',
    'Carrera 7 (Usaquén – Av. Suba)',
    usaquenLoc,
    suba127,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-BARRIOS-CALLE80',
    'Calle 80 (Barrios Unidos – Av. 68)',
    barriosUnidosLoc,
    calle80Nqs,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-ENGATIVA-CALLE80',
    'Calle 80 (Engativá – Av. Boyacá)',
    engativaLoc,
    calle80Boyaca,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-FONTIBON-C26',
    'Calle 26 (Fontibón – Cra 100)',
    fontibonLoc,
    calle26Cien,
    'Arterial',
  );
  agregarTramo(
    'T-LOC-KENNEDY-AMERICAS',
    'Av. Américas (Kennedy – El Tintal)',
    kennedyLoc,
    americasTintal,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-PUENTE-C13',
    'Calle 13 (Puente Aranda – Cra 50)',
    puenteArandaLoc,
    calle13_50,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-TEUSAQUILLO-SALITRE',
    'Calle 26 (Teusaquillo – Salitre)',
    teusaquilloLoc,
    salitre,
    'Intermedia',
  );
  agregarTramo(
    'T-LOC-SANCRISTOBAL-CENTRO',
    'Carrera 10 (San Cristóbal – Centro)',
    sanCristobalLoc,
    centro,
    'Intermedia',
  );

  // --- Eventos iniciales ----------------------------------------------------
  const eventos: EventoHidrico[] = [];

  const asociarEnTramoCritico = (
    tramoId: string,
    evento: EventoHidrico,
  ): EventoHidrico => {
    const tramo = tramosPorId.get(tramoId);

    if (!tramo) {
      throw new Error(`No existe el tramo ${tramoId} para el evento ${evento.id}.`);
    }

    if (Math.abs(tramo.pendientePorcentaje) >= PENDIENTE_CRITICA_PORCENTAJE) {
      throw new Error(
        `El evento ${evento.id} exige pendiente < ${PENDIENTE_CRITICA_PORCENTAJE} %; ` +
          `el tramo ${tramo.id} tiene ${tramo.pendientePorcentaje.toFixed(3)} %.`,
      );
    }

    tramo.agregarEvento(evento);
    eventos.push(evento);
    return evento;
  };

  asociarEnTramoCritico(
    'T-AMER-BOYACA-50',
    new EncharcamientoVia(
      'EV-101',
      new Coordenada(4.6255, -74.11, 2550),
      new Date('2026-11-30T06:42:00-05:00'),
      3,
      45,
    ),
  );

  asociarEnTramoCritico(
    'T-TINTAL-AMER68',
    new SumideroObstruido(
      'EV-102',
      new Coordenada(4.628, -74.1235, 2549),
      new Date('2026-11-30T06:18:00-05:00'),
      3,
      92,
      'SUM-BOG-11024',
    ),
  );

  asociarEnTramoCritico(
    'T-CALI-13-AMERICAS',
    new DesbordamientoCanal(
      'EV-103',
      new Coordenada(4.6295, -74.1445, 2549),
      new Date('2026-11-30T05:54:00-05:00'),
      3,
      'Canal El Tintal',
    ),
  );

  asociarEnTramoCritico(
    'T-BOYACA-26-13',
    new EncharcamientoVia(
      'EV-104',
      new Coordenada(4.636, -74.123, 2551),
      new Date('2026-11-30T07:05:00-05:00'),
      2,
      38,
    ),
  );

  asociarEnTramoCritico(
    'T-CALI-26-13',
    new SumideroObstruido(
      'EV-105',
      new Coordenada(4.64, -74.143, 2550),
      new Date('2026-11-30T06:33:00-05:00'),
      2,
      85,
      'SUM-BOG-20731',
    ),
  );

  asociarEnTramoCritico(
    'T-ESPERANZA-C26-100',
    new DesbordamientoCanal(
      'EV-106',
      new Coordenada(4.662, -74.149, 2552),
      new Date('2026-11-30T05:31:00-05:00'),
      2,
      'Canal Fontibón',
    ),
  );

  asociarEnTramoCritico(
    'T-C80-SUBA-68',
    new EncharcamientoVia(
      'EV-107',
      new Coordenada(4.6865, -74.083, 2560),
      new Date('2026-11-30T07:12:00-05:00'),
      2,
      31,
    ),
  );

  asociarEnTramoCritico(
    'T-SUBA-80-100',
    new SumideroObstruido(
      'EV-108',
      new Coordenada(4.712, -74.079, 2569),
      new Date('2026-11-30T06:49:00-05:00'),
      2,
      78,
      'SUM-BOG-33910',
    ),
  );

  asociarEnTramoCritico(
    'T-SALITRE-C26-NQS',
    new DesbordamientoCanal(
      'EV-109',
      new Coordenada(4.65, -74.095, 2556),
      new Date('2026-11-30T05:47:00-05:00'),
      2,
      'Canal Salitre',
    ),
  );

  asociarEnTramoCritico(
    'T-C13-50-NQS',
    new EncharcamientoVia(
      'EV-110',
      new Coordenada(4.63, -74.083, 2553),
      new Date('2026-11-30T07:24:00-05:00'),
      1,
      24,
    ),
  );

  asociarEnTramoCritico(
    'T-BOYACA-53-26',
    new SumideroObstruido(
      'EV-111',
      new Coordenada(4.66, -74.118, 2555),
      new Date('2026-11-30T06:11:00-05:00'),
      3,
      90,
      'SUM-BOG-40877',
    ),
  );

  asociarEnTramoCritico(
    'T-AMER-50-NQS',
    new DesbordamientoCanal(
      'EV-112',
      new Coordenada(4.6245, -74.089, 2551),
      new Date('2026-11-30T05:39:00-05:00'),
      3,
      'Río Fucha',
    ),
  );

  asociarEnTramoCritico(
    'T-CALI-AMERICAS-PRIMERO',
    new EncharcamientoVia(
      'EV-113',
      new Coordenada(4.623, -74.146, 2548),
      new Date('2026-11-30T07:31:00-05:00'),
      2,
      34,
    ),
  );

  asociarEnTramoCritico(
    'T-FONTIBON-ESPERANZA',
    new SumideroObstruido(
      'EV-114',
      new Coordenada(4.673, -74.146, 2554),
      new Date('2026-11-30T06:27:00-05:00'),
      2,
      82,
      'SUM-BOG-51208',
    ),
  );

  asociarEnTramoCritico(
    'T-CALI13-C13-68',
    new DesbordamientoCanal(
      'EV-115',
      new Coordenada(4.641, -74.12, 2551),
      new Date('2026-11-30T05:26:00-05:00'),
      3,
      'Canal San Francisco',
    ),
  );

  asociarEnTramoCritico(
    'T-C13-68-50',
    new EncharcamientoVia(
      'EV-116',
      new Coordenada(4.6385, -74.101, 2551),
      new Date('2026-11-30T07:38:00-05:00'),
      2,
      40,
    ),
  );

  // Eventos de ejemplo en las 20 localidades
  asociarEnTramoCritico(
    'T-LOC-USAQUEN-CHAPINERO',
    new EncharcamientoVia(
      'EV-201',
      new Coordenada(4.672, -74.044, 2571),
      new Date('2026-11-30T06:10:00-05:00'),
      2,
      32,
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-CHAPINERO-TEUSAQUILLO',
    new SumideroObstruido(
      'EV-202',
      new Coordenada(4.644, -74.068, 2571),
      new Date('2026-11-30T06:22:00-05:00'),
      2,
      76,
      'SUM-BOG-60021',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-SUBA-BARRIOS',
    new DesbordamientoCanal(
      'EV-203',
      new Coordenada(4.708, -74.068, 2572),
      new Date('2026-11-30T05:58:00-05:00'),
      2,
      'Canal Córdoba',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-BARRIOS-ENGATIVA',
    new EncharcamientoVia(
      'EV-204',
      new Coordenada(4.685, -74.087, 2561),
      new Date('2026-11-30T06:35:00-05:00'),
      2,
      36,
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-ENGATIVA-FONTIBON',
    new SumideroObstruido(
      'EV-205',
      new Coordenada(4.68, -74.128, 2556),
      new Date('2026-11-30T06:48:00-05:00'),
      2,
      88,
      'SUM-BOG-60022',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-FONTIBON-BOSA',
    new DesbordamientoCanal(
      'EV-206',
      new Coordenada(4.643, -74.168, 2551),
      new Date('2026-11-30T05:42:00-05:00'),
      3,
      'Canal Tintal',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-BOSA-KENNEDY',
    new EncharcamientoVia(
      'EV-207',
      new Coordenada(4.621, -74.17, 2550),
      new Date('2026-11-30T07:02:00-05:00'),
      3,
      42,
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-KENNEDY-PUENTE',
    new SumideroObstruido(
      'EV-208',
      new Coordenada(4.628, -74.13, 2553),
      new Date('2026-11-30T06:15:00-05:00'),
      2,
      81,
      'SUM-BOG-60023',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-PUENTE-TUNJUELITO',
    new DesbordamientoCanal(
      'EV-209',
      new Coordenada(4.604, -74.12, 2560),
      new Date('2026-11-30T05:50:00-05:00'),
      3,
      'Río Fucha',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-CIUDAD-USME',
    new EncharcamientoVia(
      'EV-210',
      new Coordenada(4.498, -74.125, 2703),
      new Date('2026-11-30T06:28:00-05:00'),
      2,
      30,
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-SUMAPAZ-PARAMO',
    new DesbordamientoCanal(
      'EV-211',
      new Coordenada(4.259, -74.178, 3500),
      new Date('2026-11-30T05:35:00-05:00'),
      2,
      'Río Sumapaz',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-USAQUEN-SUBA127',
    new SumideroObstruido(
      'EV-212',
      new Coordenada(4.72, -74.061, 2573),
      new Date('2026-11-30T06:52:00-05:00'),
      2,
      73,
      'SUM-BOG-60024',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-BARRIOS-CALLE80',
    new EncharcamientoVia(
      'EV-213',
      new Coordenada(4.682, -74.059, 2566),
      new Date('2026-11-30T07:10:00-05:00'),
      2,
      28,
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-ENGATIVA-CALLE80',
    new DesbordamientoCanal(
      'EV-214',
      new Coordenada(4.688, -74.081, 2557),
      new Date('2026-11-30T05:46:00-05:00'),
      2,
      'Canal Boyacá',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-FONTIBON-C26',
    new SumideroObstruido(
      'EV-215',
      new Coordenada(4.664, -74.145, 2552),
      new Date('2026-11-30T06:40:00-05:00'),
      2,
      86,
      'SUM-BOG-60025',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-KENNEDY-AMERICAS',
    new EncharcamientoVia(
      'EV-216',
      new Coordenada(4.627, -74.137, 2550),
      new Date('2026-11-30T07:22:00-05:00'),
      2,
      37,
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-PUENTE-C13',
    new DesbordamientoCanal(
      'EV-217',
      new Coordenada(4.632, -74.102, 2553),
      new Date('2026-11-30T05:38:00-05:00'),
      2,
      'Canal San Francisco',
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-TEUSAQUILLO-SALITRE',
    new EncharcamientoVia(
      'EV-218',
      new Coordenada(4.646, -74.093, 2564),
      new Date('2026-11-30T06:58:00-05:00'),
      2,
      33,
    ),
  );
  asociarEnTramoCritico(
    'T-LOC-SANTAFE-LOSMARTIRES',
    new SumideroObstruido(
      'EV-219',
      new Coordenada(4.6055, -74.076, 2600),
      new Date('2026-11-30T06:30:00-05:00'),
      2,
      79,
      'SUM-BOG-60026',
    ),
  );

  // --- Grafo y puntos de interés -------------------------------------------
  const grafo = new GrafoVialBogota(tramos, transformador);

  const puntos: PuntoInteresGeo[] = [
    {
      id: 'plaza-bolivar',
      nombre: 'Plaza de Bolívar',
      detalle: 'Centro histórico',
      coordenada: centro,
    },
    {
      id: 'salitre',
      nombre: 'Salitre Plaza',
      detalle: 'Calle 26 · Av. 68',
      coordenada: salitre,
    },
    {
      id: 'suba',
      nombre: 'Portal Suba',
      detalle: 'Av. Suba · Calle 127',
      coordenada: suba127,
    },
    {
      id: 'suba-100',
      nombre: 'Av. Suba · Calle 100',
      detalle: 'Suba',
      coordenada: suba100,
    },
    {
      id: 'tintal',
      nombre: 'Biblioteca El Tintal',
      detalle: 'Av. Américas · El Tintal',
      coordenada: americasTintal,
    },
    {
      id: 'fontibon',
      nombre: 'Fontibón Centro',
      detalle: 'Calle 17 · Cra 99',
      coordenada: fontibon,
    },
    {
      id: 'aeropuerto',
      nombre: 'Aeropuerto El Dorado',
      detalle: 'Av. Esperanza · Cra 100',
      coordenada: aeropuerto,
    },
    {
      id: 'puente-aranda',
      nombre: 'Puente Aranda',
      detalle: 'Calle 13 · Cra 50',
      coordenada: calle13_50,
    },
    {
      id: 'kennedy',
      nombre: 'Kennedy Central',
      detalle: 'Av. Boyacá · Calle 38 Sur',
      coordenada: boyaca38Sur,
    },
    {
      id: 'boyaca-americas',
      nombre: 'Av. Boyacá · Américas',
      detalle: 'Kennedy',
      coordenada: boyacaAmericas,
    },
    {
      id: 'cali-13',
      nombre: 'Av. Ciudad de Cali · Calle 13',
      detalle: 'Puente Aranda',
      coordenada: cali13,
    },
    {
      id: 'calle80-68',
      nombre: 'Calle 80 · Av. 68',
      detalle: 'Fontibón',
      coordenada: calle80Setenta,
    },
    {
      id: 'boyaca-13',
      nombre: 'Av. Boyacá · Calle 13',
      detalle: 'Puente Aranda',
      coordenada: boyaca13,
    },
    {
      id: 'calle26-100',
      nombre: 'Calle 26 · Cra 100',
      detalle: 'Fontibón',
      coordenada: calle26Cien,
    },
    {
      id: 'americas-50',
      nombre: 'Av. Américas · Cra 50',
      detalle: 'Puente Aranda',
      coordenada: americas50,
    },
    {
      id: 'loc-usaquen',
      nombre: 'Usaquén',
      detalle: 'Localidad 1 · norte',
      coordenada: usaquenLoc,
    },
    {
      id: 'loc-chapinero',
      nombre: 'Chapinero',
      detalle: 'Localidad 2 · nororiente',
      coordenada: chapineroLoc,
    },
    {
      id: 'loc-santa-fe',
      nombre: 'Santa Fe',
      detalle: 'Localidad 3 · centro-oriente',
      coordenada: santaFeLoc,
    },
    {
      id: 'loc-san-cristobal',
      nombre: 'San Cristóbal',
      detalle: 'Localidad 4 · suroriente',
      coordenada: sanCristobalLoc,
    },
    {
      id: 'loc-usme',
      nombre: 'Usme',
      detalle: 'Localidad 5 · sur',
      coordenada: usmeLoc,
    },
    {
      id: 'loc-tunjuelito',
      nombre: 'Tunjuelito',
      detalle: 'Localidad 6 · sur',
      coordenada: tunjuelitoLoc,
    },
    {
      id: 'loc-bosa',
      nombre: 'Bosa',
      detalle: 'Localidad 7 · suroccidente',
      coordenada: bosaLoc,
    },
    {
      id: 'loc-kennedy',
      nombre: 'Kennedy',
      detalle: 'Localidad 8 · suroccidente',
      coordenada: kennedyLoc,
    },
    {
      id: 'loc-fontibon',
      nombre: 'Fontibón',
      detalle: 'Localidad 9 · occidente',
      coordenada: fontibonLoc,
    },
    {
      id: 'loc-engativa',
      nombre: 'Engativá',
      detalle: 'Localidad 10 · noroccidente',
      coordenada: engativaLoc,
    },
    {
      id: 'loc-suba',
      nombre: 'Suba',
      detalle: 'Localidad 11 · noroccidente',
      coordenada: subaLoc,
    },
    {
      id: 'loc-barrios-unidos',
      nombre: 'Barrios Unidos',
      detalle: 'Localidad 12 · norte',
      coordenada: barriosUnidosLoc,
    },
    {
      id: 'loc-teusaquillo',
      nombre: 'Teusaquillo',
      detalle: 'Localidad 13 · centro',
      coordenada: teusaquilloLoc,
    },
    {
      id: 'loc-los-martires',
      nombre: 'Los Mártires',
      detalle: 'Localidad 14 · centro',
      coordenada: losMartiresLoc,
    },
    {
      id: 'loc-antonio-narino',
      nombre: 'Antonio Nariño',
      detalle: 'Localidad 15 · centro-sur',
      coordenada: antonioNarinoLoc,
    },
    {
      id: 'loc-puente-aranda',
      nombre: 'Puente Aranda',
      detalle: 'Localidad 16 · centro-occidente',
      coordenada: puenteArandaLoc,
    },
    {
      id: 'loc-la-candelaria',
      nombre: 'La Candelaria',
      detalle: 'Localidad 17 · centro histórico',
      coordenada: candelariaLoc,
    },
    {
      id: 'loc-rafael-uribe',
      nombre: 'Rafael Uribe Uribe',
      detalle: 'Localidad 18 · sur',
      coordenada: rafaelUribeLoc,
    },
    {
      id: 'loc-ciudad-bolivar',
      nombre: 'Ciudad Bolívar',
      detalle: 'Localidad 19 · sur',
      coordenada: ciudadBolivarLoc,
    },
    {
      id: 'loc-sumapaz',
      nombre: 'Sumapaz',
      detalle: 'Localidad 20 · zona rural y páramo',
      coordenada: sumapazLoc,
    },
  ];

  return { grafo, tramos, eventos, puntos, transformador };
}

// ---------------------------------------------------------------------------
// Conversión GeoJSON
// ---------------------------------------------------------------------------

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function leerPropiedades(feature: Record<string, unknown>): Record<string, unknown> {
  return esObjeto(feature.properties) ? feature.properties : {};
}

function leerPunto(feature: Record<string, unknown>): [number, number] | null {
  const geometry = feature.geometry;

  if (
    !esObjeto(geometry) ||
    geometry.type !== 'Point' ||
    !Array.isArray(geometry.coordinates)
  ) {
    return null;
  }

  const [longitud, latitud] = geometry.coordinates;

  if (
    typeof longitud !== 'number' ||
    typeof latitud !== 'number' ||
    !Number.isFinite(longitud) ||
    !Number.isFinite(latitud)
  ) {
    return null;
  }

  return [longitud, latitud];
}

function leerLinea(
  feature: Record<string, unknown>,
): Array<[number, number]> | null {
  const geometry = feature.geometry;

  if (
    !esObjeto(geometry) ||
    geometry.type !== 'LineString' ||
    !Array.isArray(geometry.coordinates) ||
    geometry.coordinates.length < 2
  ) {
    return null;
  }

  const coordenadas: Array<[number, number]> = [];

  for (const par of geometry.coordinates) {
    if (!Array.isArray(par) || par.length < 2) {
      return null;
    }

    const [longitud, latitud] = par;

    if (
      typeof longitud !== 'number' ||
      typeof latitud !== 'number' ||
      !Number.isFinite(longitud) ||
      !Number.isFinite(latitud)
    ) {
      return null;
    }

    coordenadas.push([longitud, latitud]);
  }

  return coordenadas;
}

function texto(valor: unknown, defecto = ''): string {
  return typeof valor === 'string' && valor.trim().length > 0
    ? valor
    : defecto;
}

function numero(valor: unknown, defecto: number): number {
  if (typeof valor === 'number' && Number.isFinite(valor)) {
    return valor;
  }

  if (typeof valor === 'string' && valor.trim().length > 0) {
    const parseado = Number(valor);
    return Number.isFinite(parseado) ? parseado : defecto;
  }

  return defecto;
}

function severidadDesde(valor: unknown): SeveridadEvento {
  const nivel = numero(valor, 2);
  return nivel === 1 || nivel === 2 || nivel === 3 ? nivel : 2;
}

function tipoViaDesde(valor: unknown): TipoVia {
  return valor === 'Arterial' || valor === 'Intermedia' || valor === 'Local'
    ? valor
    : 'Intermedia';
}

function fechaDesde(valor: unknown): Date {
  if (typeof valor === 'string') {
    const fecha = new Date(valor);

    if (!Number.isNaN(fecha.getTime())) {
      return fecha;
    }
  }

  if (typeof valor === 'number' && Number.isFinite(valor)) {
    const fecha = new Date(valor);

    if (!Number.isNaN(fecha.getTime())) {
      return fecha;
    }
  }

  return new Date();
}

const TIPOS_EVENTO_VALIDOS: ReadonlySet<string> = new Set([
  'encharcamiento',
  'sumidero',
  'desbordamiento',
]);

/**
 * Además de nuestro formato con `kind`, acepta GeoJSON estándar: cualquier
 * LineString se interpreta como tramo y los Point con `tipo` como evento.
 */
function esFeatureTramo(
  feature: Record<string, unknown>,
  props: Record<string, unknown>,
): boolean {
  if (props.kind === 'tramo') {
    return true;
  }

  if (props.kind !== undefined) {
    return false;
  }

  const geometry = feature.geometry;
  return esObjeto(geometry) && geometry.type === 'LineString';
}

function esFeatureEvento(
  feature: Record<string, unknown>,
  props: Record<string, unknown>,
): boolean {
  if (props.kind === 'evento') {
    return true;
  }

  if (props.kind !== undefined) {
    return false;
  }

  const geometry = feature.geometry;
  return (
    esObjeto(geometry) &&
    geometry.type === 'Point' &&
    typeof props.tipo === 'string' &&
    TIPOS_EVENTO_VALIDOS.has(props.tipo)
  );
}

function esFeaturePunto(
  feature: Record<string, unknown>,
  props: Record<string, unknown>,
): boolean {
  if (props.kind === 'punto-interes') {
    return true;
  }

  if (props.kind !== undefined) {
    return false;
  }

  const geometry = feature.geometry;
  return (
    esObjeto(geometry) &&
    geometry.type === 'Point' &&
    typeof props.nombre === 'string' &&
    !(typeof props.tipo === 'string' && TIPOS_EVENTO_VALIDOS.has(props.tipo))
  );
}

function claveCoordenada(latitud: number, longitud: number): string {
  return `${latitud.toFixed(6)},${longitud.toFixed(6)}`;
}

function cotaCercana(
  latitud: number,
  longitud: number,
  nodos: readonly Coordenada[],
): number {
  let menorDistancia = Number.POSITIVE_INFINITY;
  let cota = Coordenada.COTA_POR_DEFECTO;

  for (const nodo of nodos) {
    const dLat = nodo.latitud - latitud;
    const dLon = nodo.longitud - longitud;
    const distancia = dLat * dLat + dLon * dLon;

    if (distancia < menorDistancia) {
      menorDistancia = distancia;
      cota = nodo.cotaOrto;
    }
  }

  return cota;
}

function tipoEvento(evento: EventoHidrico): TipoEventoGeo {
  if (evento instanceof EncharcamientoVia) {
    return 'encharcamiento';
  }
  if (evento instanceof SumideroObstruido) {
    return 'sumidero';
  }
  return 'desbordamiento';
}

function crearEventoDesdeProps(
  id: string,
  coordenada: Coordenada,
  props: Record<string, unknown>,
): EventoHidrico {
  const fecha = fechaDesde(props.fechaReporte);
  const severidad = severidadDesde(props.severidad);
  const activo = props.activo !== false;
  const tipo = texto(props.tipo);

  if (tipo === 'encharcamiento') {
    return new EncharcamientoVia(
      id,
      coordenada,
      fecha,
      severidad,
      numero(props.tiranteAguaCm, 0),
      activo,
    );
  }

  if (tipo === 'sumidero') {
    return new SumideroObstruido(
      id,
      coordenada,
      fecha,
      severidad,
      numero(props.porcentajeObstruccion, 0),
      texto(props.codigoSumideroIDECA, 'SUM-IMPORTADO'),
      activo,
    );
  }

  if (tipo === 'desbordamiento') {
    return new DesbordamientoCanal(
      id,
      coordenada,
      fecha,
      severidad,
      texto(props.cuerpoAgua, 'Cuerpo de agua sin nombre'),
      activo,
    );
  }

  throw new Error(`Tipo de evento desconocido en GeoJSON: "${tipo}".`);
}

/** Convierte una red de objetos de dominio a una FeatureCollection estándar. */
export function exportarRedAGeoJSON(
  red: RedGeoespacial,
): FeatureColeccionGeoJSON {
  const features: FeatureGeoJSON[] = [];
  const tramoPorEvento = new Map<string, string>();

  for (const tramo of red.tramos) {
    for (const evento of tramo.eventosAsociados) {
      tramoPorEvento.set(evento.id, tramo.id);
    }
  }

  for (const nodo of red.grafo.obtenerNodos()) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [nodo.longitud, nodo.latitud],
      },
      properties: {
        kind: 'nodo',
        id: nodo.id,
        cota: nodo.coordenada.cotaOrto,
      },
    });
  }

  for (const tramo of red.tramos) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [tramo.nodoInicio.toArray(), tramo.nodoFin.toArray()],
      },
      properties: {
        kind: 'tramo',
        id: tramo.id,
        nombreVia: tramo.nombreVia,
        tipoVia: tramo.tipoVia,
        nodoInicio: NodoVial.generarId(tramo.nodoInicio),
        nodoFin: NodoVial.generarId(tramo.nodoFin),
        cotaInicio: tramo.nodoInicio.cotaOrto,
        cotaFin: tramo.nodoFin.cotaOrto,
        longitudMetros: tramo.longitudMetros,
        pendientePorcentaje: tramo.pendientePorcentaje,
      },
    });
  }

  for (const evento of red.eventos) {
    const propiedades: Record<string, unknown> = {
      kind: 'evento',
      id: evento.id,
      tipo: tipoEvento(evento),
      severidad: evento.severidad,
      activo: evento.activo,
      fechaReporte: evento.fechaReporte.toISOString(),
      cota: evento.ubicacion.cotaOrto,
      radioAfectacionMetros: evento.calcularRadioAfectacionMetros(),
      penalizacionRuta: evento.calcularPenalizacionRuta(),
      tramoId: tramoPorEvento.get(evento.id) ?? '',
    };

    if (evento instanceof EncharcamientoVia) {
      propiedades.tiranteAguaCm = evento.tiranteAguaCm;
    } else if (evento instanceof SumideroObstruido) {
      propiedades.porcentajeObstruccion = evento.porcentajeObstruccion;
      propiedades.codigoSumideroIDECA = evento.codigoSumideroIDECA;
    } else if (evento instanceof DesbordamientoCanal) {
      propiedades.cuerpoAgua = evento.cuerpoAgua;
    }

    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [
          evento.ubicacion.longitud,
          evento.ubicacion.latitud,
        ],
      },
      properties: propiedades,
    });
  }

  for (const punto of red.puntos) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [
          punto.coordenada.longitud,
          punto.coordenada.latitud,
        ],
      },
      properties: {
        kind: 'punto-interes',
        id: punto.id,
        nombre: punto.nombre,
        detalle: punto.detalle,
        cota: punto.coordenada.cotaOrto,
      },
    });
  }

  return { type: 'FeatureCollection', features };
}

/** Reconstruye la red (objetos reales) desde una FeatureCollection. */
export function crearRedDesdeGeoJSON(entrada: unknown): RedGeoespacial {
  if (
    !esObjeto(entrada) ||
    entrada.type !== 'FeatureCollection' ||
    !Array.isArray(entrada.features)
  ) {
    throw new Error(
      'El GeoJSON debe ser una FeatureCollection con un arreglo "features".',
    );
  }

  const transformador = new TransformadorGeodesico();
  const features = entrada.features.filter(esObjeto);
  const nodosPorId = new Map<string, Coordenada>();
  const nodosPorClave = new Map<string, Coordenada>();
  const nodos: Coordenada[] = [];

  const registrarNodo = (id: string, coordenada: Coordenada): void => {
    nodosPorId.set(id, coordenada);
    nodosPorClave.set(
      claveCoordenada(coordenada.latitud, coordenada.longitud),
      coordenada,
    );
    nodos.push(coordenada);
  };

  for (const feature of features) {
    const props = leerPropiedades(feature);

    if (props.kind !== 'nodo') {
      continue;
    }

    const punto = leerPunto(feature);
    const id = texto(props.id);

    if (!punto || !id) {
      continue;
    }

    registrarNodo(
      id,
      new Coordenada(punto[1], punto[0], numero(props.cota, 2560)),
    );
  }

  const resolverCoordenada = (
    id: string,
    punto: [number, number],
    cota: unknown,
  ): Coordenada => {
    const porId = nodosPorId.get(id);
    if (porId) {
      return porId;
    }

    const clave = claveCoordenada(punto[1], punto[0]);
    const porClave = nodosPorClave.get(clave);
    if (porClave) {
      return porClave;
    }

    const cotaFinal = numero(cota, cotaCercana(punto[1], punto[0], nodos));
    const coordenada = new Coordenada(punto[1], punto[0], cotaFinal);
    registrarNodo(id || clave, coordenada);
    return coordenada;
  };

  const tramos: TramoVial[] = [];
  const tramosPorId = new Map<string, TramoVial>();

  for (const feature of features) {
    const props = leerPropiedades(feature);

    if (!esFeatureTramo(feature, props)) {
      continue;
    }

    const id = texto(props.id, `T-IMPORT-${tramos.length + 1}`);
    const linea = leerLinea(feature);

    if (!linea) {
      continue;
    }

    const inicio = resolverCoordenada(
      texto(props.nodoInicio),
      linea[0],
      props.cotaInicio,
    );
    const fin = resolverCoordenada(
      texto(props.nodoFin),
      linea[linea.length - 1],
      props.cotaFin,
    );

    const tramo = new TramoVial(
      id,
      texto(props.nombreVia, 'Vía importada'),
      inicio,
      fin,
      tipoViaDesde(props.tipoVia),
      [],
      transformador,
    );

    tramos.push(tramo);
    tramosPorId.set(id, tramo);
  }

  if (tramos.length === 0) {
    throw new Error('La FeatureCollection no contiene tramos viales (LineString).');
  }

  const grafo = new GrafoVialBogota(tramos, transformador);
  const eventos: EventoHidrico[] = [];
  const eventosPorId = new Set<string>();

  for (const feature of features) {
    const props = leerPropiedades(feature);

    if (!esFeatureEvento(feature, props)) {
      continue;
    }

    const punto = leerPunto(feature);
    const id = texto(props.id, `EV-IMPORT-${eventos.length + 1}`);

    if (!punto || eventosPorId.has(id)) {
      continue;
    }

    const cota = numero(props.cota, cotaCercana(punto[1], punto[0], nodos));
    const coordenada = new Coordenada(punto[1], punto[0], cota);
    const evento = crearEventoDesdeProps(id, coordenada, props);
    const tramo = tramosPorId.get(texto(props.tramoId));

    if (tramo) {
      tramo.agregarEvento(evento);
    } else {
      grafo.asociarEventoAlTramoMasCercano(evento);
    }

    eventos.push(evento);
    eventosPorId.add(id);
  }

  const puntos: PuntoInteresGeo[] = [];

  for (const feature of features) {
    const props = leerPropiedades(feature);

    if (!esFeaturePunto(feature, props)) {
      continue;
    }

    const punto = leerPunto(feature);

    if (!punto) {
      continue;
    }

    const cota = numero(props.cota, cotaCercana(punto[1], punto[0], nodos));

    puntos.push({
      id: texto(props.id, `punto-${puntos.length + 1}`),
      nombre: texto(props.nombre, 'Punto de interés'),
      detalle: texto(props.detalle),
      coordenada: new Coordenada(punto[1], punto[0], cota),
    });
  }

  return { grafo, tramos, eventos, puntos, transformador };
}

// ---------------------------------------------------------------------------
// Repositorio con persistencia y notificaciones en tiempo real
// ---------------------------------------------------------------------------

/** Servicio (con instancia Singleton opcional) que administra la red. */
export class RepositorioGeoespacial {
  private static _instancia: RepositorioGeoespacial | null = null;

  private readonly _usarPersistencia: boolean;
  private readonly _claveAlmacenamiento: string;
  private readonly _suscriptores = new Set<() => void>();

  private _grafo: GrafoVialBogota;
  private _tramos: TramoVial[];
  private _eventos: EventoHidrico[];
  private _puntos: PuntoInteresGeo[];
  private _transformador: TransformadorGeodesico;

  constructor(opciones: OpcionesRepositorio = {}) {
    this._usarPersistencia = opciones.usarPersistencia ?? true;
    this._claveAlmacenamiento =
      opciones.claveAlmacenamiento ?? CLAVE_ALMACENAMIENTO_GEOESPACIAL;

    const inicial = crearRedGeoespacialBogota();
    this._grafo = inicial.grafo;
    this._tramos = inicial.tramos;
    this._eventos = inicial.eventos;
    this._puntos = inicial.puntos;
    this._transformador = inicial.transformador;

    const guardado = this._leerAlmacenamiento();

    if (guardado) {
      try {
        this._aplicarRed(crearRedDesdeGeoJSON(JSON.parse(guardado) as unknown));
      } catch (error) {
        console.warn(
          '[RepositorioGeoespacial] No se pudo cargar el estado guardado; se usa la red inicial.',
          error,
        );
      }
    }
  }

  /** Instancia compartida por la aplicación. */
  public static obtenerInstancia(
    opciones: OpcionesRepositorio = {},
  ): RepositorioGeoespacial {
    if (!RepositorioGeoespacial._instancia) {
      RepositorioGeoespacial._instancia =
        new RepositorioGeoespacial(opciones);
    }

    return RepositorioGeoespacial._instancia;
  }

  /** Útil en pruebas: obliga a recrear el Singleton en la próxima llamada. */
  public static reiniciarInstancia(): void {
    RepositorioGeoespacial._instancia = null;
  }

  public obtenerRed(): RedGeoespacial {
    return {
      grafo: this._grafo,
      tramos: [...this._tramos],
      eventos: [...this._eventos],
      puntos: [...this._puntos],
      transformador: this._transformador,
    };
  }

  public obtenerGrafo(): GrafoVialBogota {
    return this._grafo;
  }

  public obtenerTramos(): TramoVial[] {
    return [...this._tramos];
  }

  public obtenerEventos(): EventoHidrico[] {
    return [...this._eventos];
  }

  public obtenerPuntos(): PuntoInteresGeo[] {
    return [...this._puntos];
  }

  public buscarEvento(id: string): EventoHidrico | undefined {
    return this._eventos.find((evento) => evento.id === id);
  }

  /** Agrega un reporte ciudadano y lo asocia al tramo más cercano. */
  public agregarReporteCiudadano(
    reporte: NuevoReporteCiudadano,
  ): ReporteRegistrado {
    const coordenada = new Coordenada(
      reporte.latitud,
      reporte.longitud,
      reporte.cota ?? Coordenada.COTA_POR_DEFECTO,
    );
    const evento = this._crearEvento(reporte, coordenada);
    const tramo = this._grafo.asociarEventoAlTramoMasCercano(evento);

    if (!tramo) {
      throw new Error(
        'La red vial no tiene tramos disponibles para asociar el reporte.',
      );
    }

    this._eventos = [evento, ...this._eventos];
    this._persistir();
    this._notificar();
    return { evento, tramo };
  }

  /** Resuelve o reactiva un evento existente. Devuelve null si no existe. */
  public alternarEvento(id: string): EventoHidrico | null {
    const evento = this.buscarEvento(id);

    if (!evento) {
      return null;
    }

    evento.alternarActivo();
    this._persistir();
    this._notificar();
    return evento;
  }

  /** Fija explícitamente el estado de un evento (true = activo). */
  public establecerActivo(id: string, activo: boolean): EventoHidrico | null {
    const evento = this.buscarEvento(id);

    if (!evento) {
      return null;
    }

    evento.activo = activo;
    this._persistir();
    this._notificar();
    return evento;
  }

  /** Restaura la red inicial y descarta los cambios de la sesión. */
  public reiniciar(): void {
    this._aplicarRed(crearRedGeoespacialBogota());
    this._persistir();
    this._notificar();
  }

  public exportarGeoJSON(): FeatureColeccionGeoJSON {
    return exportarRedAGeoJSON(this.obtenerRed());
  }

  public exportarGeoJSONTexto(espaciado = 2): string {
    return JSON.stringify(this.exportarGeoJSON(), null, espaciado);
  }

  /** Importa un FeatureCollection y reemplaza por completo el estado actual. */
  public importarGeoJSON(
    entrada: string | FeatureColeccionGeoJSON | unknown,
  ): ResultadoImportacion {
    const coleccion =
      typeof entrada === 'string' ? (JSON.parse(entrada) as unknown) : entrada;
    const red = crearRedDesdeGeoJSON(coleccion);

    this._aplicarRed(red);
    this._persistir();
    this._notificar();

    return {
      nodos: red.grafo.obtenerNodos().length,
      tramos: red.tramos.length,
      eventos: red.eventos.length,
      puntos: red.puntos.length,
    };
  }

  /** Permite que una interfaz se suscriba a los cambios en tiempo real. */
  public suscribir(suscriptor: () => void): () => void {
    this._suscriptores.add(suscriptor);
    return () => {
      this._suscriptores.delete(suscriptor);
    };
  }

  public guardar(): void {
    this._persistir();
  }

  public olvidarEstadoGuardado(): void {
    try {
      this._obtenerAlmacenamiento()?.removeItem(this._claveAlmacenamiento);
    } catch {
      // localStorage puede estar bloqueado en modo privado.
    }
  }

  private _crearEvento(
    reporte: NuevoReporteCiudadano,
    coordenada: Coordenada,
  ): EventoHidrico {
    const id = reporte.id ?? this._generarIdEvento();
    const fecha = reporte.fechaReporte ?? new Date();
    const activo = reporte.activo ?? true;

    if (reporte.tipo === 'encharcamiento') {
      return new EncharcamientoVia(
        id,
        coordenada,
        fecha,
        reporte.severidad,
        reporte.tiranteAguaCm,
        activo,
      );
    }

    if (reporte.tipo === 'sumidero') {
      return new SumideroObstruido(
        id,
        coordenada,
        fecha,
        reporte.severidad,
        reporte.porcentajeObstruccion,
        reporte.codigoSumideroIDECA,
        activo,
      );
    }

    return new DesbordamientoCanal(
      id,
      coordenada,
      fecha,
      reporte.severidad,
      reporte.cuerpoAgua,
      activo,
    );
  }

  private _generarIdEvento(): string {
    const marca = Date.now().toString(36).toUpperCase();
    const azar = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `EV-${marca}-${azar}`;
  }

  private _aplicarRed(red: RedGeoespacial): void {
    this._grafo = red.grafo;
    this._tramos = red.tramos;
    this._eventos = red.eventos;
    this._puntos = red.puntos;
    this._transformador = red.transformador;
  }

  private _notificar(): void {
    for (const suscriptor of this._suscriptores) {
      suscriptor();
    }
  }

  private _obtenerAlmacenamiento(): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  private _leerAlmacenamiento(): string | null {
    if (!this._usarPersistencia) {
      return null;
    }

    try {
      return this._obtenerAlmacenamiento()?.getItem(
        this._claveAlmacenamiento,
      ) ?? null;
    } catch {
      return null;
    }
  }

  private _persistir(): void {
    if (!this._usarPersistencia) {
      return;
    }

    try {
      this._obtenerAlmacenamiento()?.setItem(
        this._claveAlmacenamiento,
        this.exportarGeoJSONTexto(0),
      );
    } catch {
      // Se ignora una posible cuota llena o un localStorage bloqueado.
    }
  }
}

/** Atajo para obtener el Singleton desde componentes o servicios. */
export function obtenerRepositorioGeoespacial(): RepositorioGeoespacial {
  return RepositorioGeoespacial.obtenerInstancia();
}
