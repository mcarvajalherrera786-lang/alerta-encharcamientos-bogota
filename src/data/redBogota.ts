import { Coordenada } from '../domain/geodesia/Coordenada';
import { TransformadorGeodesico } from '../domain/geodesia/TransformadorGeodesico';
import {
  DesbordamientoCanal,
  EncharcamientoVia,
  SumideroObstruido,
} from '../domain/eventos';
import type { EventoHidrico } from '../domain/eventos';
import { GrafoVialBogota } from '../domain/red/GrafoVialBogota';
import { TramoVial } from '../domain/red/TramoVial';

export interface PuntoInteres {
  readonly id: string;
  readonly nombre: string;
  readonly detalle: string;
  readonly coordenada: Coordenada;
}

export interface RedBogota {
  readonly grafo: GrafoVialBogota;
  readonly eventos: EventoHidrico[];
  readonly puntos: PuntoInteres[];
  readonly transformador: TransformadorGeodesico;
}

/**
 * Construye una red de demostración inspirada en la malla vial de Bogotá.
 * Los eventos se crean una sola vez y se comparten entre el catálogo y los
 * tramos, de modo que activar/desactivar un evento actualiza ambos.
 */
export function crearRedBogota(): RedBogota {
  const transformador = new TransformadorGeodesico();

  // Nodos de referencia (WGS84)
  const n01 = new Coordenada(4.598, -74.076, 2625); // Plaza de Bolívar
  const n02 = new Coordenada(4.648, -74.064, 2650); // Chapinero
  const n03 = new Coordenada(4.685, -74.048, 2660); // Usaquén
  const n04 = new Coordenada(4.705, -74.06, 2670); // Suba
  const n05 = new Coordenada(4.685, -74.085, 2605); // Simón Bolívar
  const n06 = new Coordenada(4.652, -74.104, 2600); // Salitre
  const n07 = new Coordenada(4.665, -74.12, 2592); // Engativá
  const n08 = new Coordenada(4.67, -74.15, 2570); // Fontibón
  const n09 = new Coordenada(4.628, -74.15, 2560); // Kennedy
  const n10 = new Coordenada(4.625, -74.115, 2575); // Puente Aranda
  const n11 = new Coordenada(4.635, -74.085, 2590); // Teusaquillo
  const n12 = new Coordenada(4.58, -74.1, 2610); // Restrepo
  const n13 = new Coordenada(4.615, -74.18, 2555); // Bosa
  const n14 = new Coordenada(4.596, -74.072, 2630); // La Candelaria
  const n15 = new Coordenada(4.698, -74.145, 2555); // Aeropuerto El Dorado

  // Catálogo de eventos hídricos
  const ev001 = new EncharcamientoVia(
    'EV-001',
    new Coordenada(4.623, -74.09, 2612),
    new Date(2026, 10, 30, 6, 42),
    3,
    42,
  );

  const ev002 = new SumideroObstruido(
    'EV-002',
    new Coordenada(4.623, -74.07, 2637),
    new Date(2026, 10, 30, 6, 15),
    2,
    87,
    'SUM-BOG-9821',
  );

  const ev003 = new DesbordamientoCanal(
    'EV-003',
    new Coordenada(4.6265, -74.1325, 2568),
    new Date(2026, 10, 30, 5, 58),
    3,
    'Canal El Tintal',
  );

  const ev004 = new EncharcamientoVia(
    'EV-004',
    new Coordenada(4.668, -74.0945, 2602),
    new Date(2026, 10, 30, 7, 5),
    1,
    22,
  );

  const ev005 = new SumideroObstruido(
    'EV-005',
    new Coordenada(4.61, -74.08, 2618),
    new Date(2026, 10, 30, 6, 50),
    3,
    96,
    'SUM-BOG-4412',
  );

  const ev006 = new DesbordamientoCanal(
    'EV-006',
    new Coordenada(4.6475, -74.1325, 2570),
    new Date(2026, 10, 30, 5, 35),
    3,
    'Río Fucha',
  );

  const ev007 = new EncharcamientoVia(
    'EV-007',
    new Coordenada(4.675, -74.1245, 2580),
    new Date(2026, 10, 30, 7, 12),
    2,
    28,
  );

  const eventos: EventoHidrico[] = [
    ev001,
    ev002,
    ev003,
    ev004,
    ev005,
    ev006,
    ev007,
  ];

  // Segmentos de la malla vial. La longitud y la pendiente se calculan solas.
  const tramos: TramoVial[] = [
    new TramoVial(
      'T-01',
      'Carrera Séptima (Centro – Chapinero)',
      n01,
      n02,
      'Arterial',
      [ev002],
      transformador,
    ),
    new TramoVial(
      'T-02',
      'Carrera Séptima (Chapinero – Usaquén)',
      n02,
      n03,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-03',
      'Carrera Séptima (Usaquén – Suba)',
      n03,
      n04,
      'Intermedia',
      [],
      transformador,
    ),
    new TramoVial(
      'T-04',
      'Calle 63 (Chapinero – Salitre)',
      n02,
      n06,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-05',
      'Calle 26 / Av. El Dorado (Centro – Salitre)',
      n01,
      n06,
      'Arterial',
      [ev001, ev005],
      transformador,
    ),
    new TramoVial(
      'T-06',
      'Av. 68 (Salitre – Engativá)',
      n06,
      n07,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-07',
      'Av. Boyacá (Engativá – Fontibón)',
      n07,
      n08,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-08',
      'Av. Esperanza (Fontibón – Aeropuerto)',
      n08,
      n15,
      'Intermedia',
      [],
      transformador,
    ),
    new TramoVial(
      'T-09',
      'Calle 26 (Salitre – Aeropuerto)',
      n06,
      n15,
      'Arterial',
      [ev007],
      transformador,
    ),
    new TramoVial(
      'T-10',
      'Av. 68 (Salitre – Simón Bolívar)',
      n06,
      n05,
      'Arterial',
      [ev004],
      transformador,
    ),
    new TramoVial(
      'T-11',
      'Av. Suba (Simón Bolívar – Suba)',
      n05,
      n04,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-12',
      'Carrera 30 / NQS (Chapinero – Simón Bolívar)',
      n02,
      n05,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-13',
      'Calle 63 (Teusaquillo – Chapinero)',
      n11,
      n02,
      'Intermedia',
      [],
      transformador,
    ),
    new TramoVial(
      'T-14',
      'Carrera 24 / NQS (Centro – Teusaquillo)',
      n01,
      n11,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-15',
      'Calle 13 (Puente Aranda – Salitre)',
      n10,
      n06,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-16',
      'Av. Las Américas (Centro – Puente Aranda)',
      n01,
      n10,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-17',
      'Av. Villavicencio (Puente Aranda – Kennedy)',
      n10,
      n09,
      'Arterial',
      [ev003],
      transformador,
    ),
    new TramoVial(
      'T-18',
      'Av. Primero de Mayo (Restrepo – Kennedy)',
      n12,
      n09,
      'Intermedia',
      [],
      transformador,
    ),
    new TramoVial(
      'T-19',
      'Av. Autosur (Kennedy – Bosa)',
      n09,
      n13,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-20',
      'Calle 26 Sur (Bosa – Fontibón)',
      n13,
      n08,
      'Intermedia',
      [],
      transformador,
    ),
    new TramoVial(
      'T-21',
      'Av. Calle 26 (Puente Aranda – Fontibón)',
      n10,
      n08,
      'Arterial',
      [ev006],
      transformador,
    ),
    new TramoVial(
      'T-22',
      'Carrera 10 (Centro – Restrepo)',
      n01,
      n12,
      'Arterial',
      [],
      transformador,
    ),
    new TramoVial(
      'T-23',
      'Carrera 7 (Centro – La Candelaria)',
      n01,
      n14,
      'Local',
      [],
      transformador,
    ),
    new TramoVial(
      'T-24',
      'Av. Circunvalar (La Candelaria – Chapinero)',
      n14,
      n02,
      'Intermedia',
      [],
      transformador,
    ),
    new TramoVial(
      'T-25',
      'Calle 80 (Simón Bolívar – Aeropuerto)',
      n05,
      n15,
      'Arterial',
      [],
      transformador,
    ),
  ];

  const grafo = new GrafoVialBogota(tramos, transformador);

  const puntos: PuntoInteres[] = [
    {
      id: 'plaza-bolivar',
      nombre: 'Plaza de Bolívar',
      detalle: 'Centro histórico',
      coordenada: n01,
    },
    {
      id: 'salitre',
      nombre: 'Salitre Plaza',
      detalle: 'Av. 68 · Calle 26',
      coordenada: n06,
    },
    {
      id: 'chapinero',
      nombre: 'Chapinero',
      detalle: 'Calle 63 · Cra. 7',
      coordenada: n02,
    },
    {
      id: 'usaquen',
      nombre: 'Usaquén',
      detalle: 'Calle 100 · Cra. 7',
      coordenada: n03,
    },
    {
      id: 'suba',
      nombre: 'Suba',
      detalle: 'Calle 116',
      coordenada: n04,
    },
    {
      id: 'simon-bolivar',
      nombre: 'Simón Bolívar',
      detalle: 'Av. 68 · Calle 63',
      coordenada: n05,
    },
    {
      id: 'engativa',
      nombre: 'Engativá',
      detalle: 'Álamos',
      coordenada: n07,
    },
    {
      id: 'fontibon',
      nombre: 'Fontibón',
      detalle: 'Av. Esperanza',
      coordenada: n08,
    },
    {
      id: 'kennedy',
      nombre: 'Kennedy',
      detalle: 'Av. Tintal',
      coordenada: n09,
    },
    {
      id: 'puente-aranda',
      nombre: 'Puente Aranda',
      detalle: 'Av. Américas · Calle 13',
      coordenada: n10,
    },
    {
      id: 'teusaquillo',
      nombre: 'Teusaquillo',
      detalle: 'Calle 63 · Cra. 24',
      coordenada: n11,
    },
    {
      id: 'restrepo',
      nombre: 'Restrepo',
      detalle: 'Av. Primero de Mayo',
      coordenada: n12,
    },
    {
      id: 'bosa',
      nombre: 'Bosa',
      detalle: 'Autosur',
      coordenada: n13,
    },
    {
      id: 'candelaria',
      nombre: 'La Candelaria',
      detalle: 'Centro histórico',
      coordenada: n14,
    },
    {
      id: 'aeropuerto',
      nombre: 'Aeropuerto El Dorado',
      detalle: 'Calle 26 · Av. 68',
      coordenada: n15,
    },
  ];

  return { grafo, eventos, puntos, transformador };
}
