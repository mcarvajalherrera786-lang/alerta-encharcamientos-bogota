import { Coordenada } from '../domain/geodesia/Coordenada';

export type CategoriaCatalogo =
  | 'Estaciones TransMilenio'
  | 'Universidades'
  | 'Turismo y parques'
  | 'Movilidad y servicios';

export type CategoriaPunto = CategoriaCatalogo | 'Búsqueda' | 'Mapa';

export interface PuntoRutaGeo {
  readonly id: string;
  readonly nombre: string;
  readonly detalle: string;
  readonly categoria: CategoriaPunto;
  readonly coordenada: Coordenada;
}

export const CATEGORIAS_CATALOGO: readonly CategoriaCatalogo[] = [
  'Estaciones TransMilenio',
  'Universidades',
  'Turismo y parques',
  'Movilidad y servicios',
];

function punto(
  id: string,
  nombre: string,
  detalle: string,
  categoria: CategoriaCatalogo,
  latitud: number,
  longitud: number,
): PuntoRutaGeo {
  return {
    id,
    nombre,
    detalle,
    categoria,
    coordenada: new Coordenada(latitud, longitud),
  };
}

/**
 * Catálogo rápido de lugares reales de Bogotá. Incluye estaciones troncales,
 * universidades, parques, sitios turísticos y servicios de referencia.
 */
export const CATALOGO_PUNTOS: readonly PuntoRutaGeo[] = [
  // Estaciones TransMilenio
  punto('tm-ricaurte', 'Ricaurte', 'Troncal NQS · Av. Jiménez', 'Estaciones TransMilenio', 4.6118, -74.0835),
  punto('tm-calle-45', 'Calle 45', 'Troncal Av. Caracas', 'Estaciones TransMilenio', 4.6336, -74.0655),
  punto('tm-avenida-39', 'Avenida 39', 'Troncal Av. Caracas', 'Estaciones TransMilenio', 4.6280, -74.0660),
  punto('tm-marly', 'Marly', 'Troncal Av. Caracas', 'Estaciones TransMilenio', 4.6202, -74.0668),
  punto('tm-calle-26', 'Calle 26', 'Troncal Av. Caracas', 'Estaciones TransMilenio', 4.6176, -74.0748),
  punto('tm-calle-72', 'Calle 72', 'Troncal Av. Caracas', 'Estaciones TransMilenio', 4.6583, -74.0585),
  punto('tm-heroes', 'Héroes', 'Autopista Norte', 'Estaciones TransMilenio', 4.6675, -74.0565),
  punto('tm-jimenez', 'Av. Jiménez', 'Centro · Av. Jiménez', 'Estaciones TransMilenio', 4.6026, -74.0740),
  punto('tm-banderas', 'Banderas', 'Av. Américas', 'Estaciones TransMilenio', 4.6215, -74.1080),
  punto('tm-portal-americas', 'Portal Américas', 'Terminal sur occidental', 'Estaciones TransMilenio', 4.6280, -74.1530),
  punto('tm-portal-suba', 'Portal Suba', 'Av. Suba · Calle 145', 'Estaciones TransMilenio', 4.7445, -74.0905),
  punto('tm-portal-norte', 'Portal Norte', 'Autopista Norte', 'Estaciones TransMilenio', 4.7530, -74.0470),
  punto('tm-portal-80', 'Portal 80', 'Calle 80 · Av. 68', 'Estaciones TransMilenio', 4.7045, -74.1130),
  punto('tm-portal-eldorado', 'Portal El Dorado', 'Calle 26 · occidente', 'Estaciones TransMilenio', 4.6760, -74.1465),
  punto('tm-portal-tunal', 'Portal Tunal', 'Av. Ciudad de Cali', 'Estaciones TransMilenio', 4.5762, -74.1305),
  punto('tm-portal-usme', 'Portal Usme', 'Av. Caracas · sur', 'Estaciones TransMilenio', 4.5583, -74.1152),

  // Universidades
  punto('ud-macarena', 'Universidad Distrital · Macarena', 'Sede Macarena', 'Universidades', 4.6115, -74.0690),
  punto('ud-ingenieria', 'Universidad Distrital · Ingeniería', 'Sede Calle 40', 'Universidades', 4.6270, -74.0660),
  punto('ud-tecnologica', 'Universidad Distrital · Tecnológica', 'Sede Tecnológica', 'Universidades', 4.5970, -74.0810),
  punto('unal', 'Universidad Nacional', 'Ciudad Universitaria', 'Universidades', 4.6380, -74.0845),
  punto('javeriana', 'Universidad Javeriana', 'Cra 7 · Calle 40', 'Universidades', 4.6283, -74.0643),
  punto('andes', 'Universidad de los Andes', 'Centro · Las Aguas', 'Universidades', 4.6030, -74.0660),
  punto('rosario', 'Universidad del Rosario', 'Centro histórico', 'Universidades', 4.6000, -74.0720),
  punto('externado', 'Universidad Externado', 'La Candelaria', 'Universidades', 4.5960, -74.0690),

  // Turismo y parques
  punto('monserrate', 'Monserrate', 'Cerro de Monserrate', 'Turismo y parques', 4.6050, -74.0550),
  punto('plaza-bolivar', 'Plaza de Bolívar', 'Centro histórico', 'Turismo y parques', 4.5981, -74.0758),
  punto('candelaria', 'La Candelaria', 'Centro histórico', 'Turismo y parques', 4.5962, -74.0720),
  punto('parque-simon-bolivar', 'Parque Simón Bolívar', 'Salitre · Teusaquillo', 'Turismo y parques', 4.6580, -74.0940),
  punto('parque-virrey', 'Parque El Virrey', 'Chicó · Av. 87', 'Turismo y parques', 4.6740, -74.0470),
  punto('usaquen', 'Usaquén', 'Plaza y Mercado de las Pulgas', 'Turismo y parques', 4.6960, -74.0305),
  punto('zona-t', 'Zona T', 'Calle 82 · Cra 13', 'Turismo y parques', 4.6665, -74.0530),
  punto('corferias', 'Corferias', 'Recinto ferial · Teusaquillo', 'Turismo y parques', 4.6290, -74.0890),
  punto('aeropuerto-eldorado', 'Aeropuerto El Dorado', 'Terminal aéreo · Fontibón', 'Turismo y parques', 4.7005, -74.1470),
  punto('parque-93', 'Parque de la 93', 'Zona rosa · Chicó', 'Turismo y parques', 4.6765, -74.0490),
  punto('parque-nacional', 'Parque Nacional', 'Entre Calle 36 y 39', 'Turismo y parques', 4.6200, -74.0650),
  punto('jardin-botanico', 'Jardín Botánico', 'José Celestino Mutis', 'Turismo y parques', 4.6695, -74.0990),
  punto('biblioteca-virgilio', 'Biblioteca Virgilio Barco', 'Parque Simón Bolívar', 'Turismo y parques', 4.6560, -74.0930),
  punto('museo-oro', 'Museo del Oro', 'Centro · Parque Santander', 'Turismo y parques', 4.6018, -74.0718),
  punto('quinta-bolivar', 'Quinta de Bolívar', 'Centro · Monserrate', 'Turismo y parques', 4.6020, -74.0700),
  punto('planetario', 'Planetario de Bogotá', 'Calle 26 · Carrera 6', 'Turismo y parques', 4.6130, -74.0680),
  punto('campin', 'Estadio El Campín', 'Calle 57 · Cra 30', 'Turismo y parques', 4.6455, -74.0770),
  punto('movistar-arena', 'Movistar Arena', 'Parque Simón Bolívar', 'Turismo y parques', 4.6480, -74.0775),
  punto('maloka', 'Maloka', 'Ciencia y tecnología · Salitre', 'Turismo y parques', 4.6540, -74.1140),

  // Movilidad y servicios
  punto('biblioteca-tintal', 'Biblioteca El Tintal', 'Av. Américas · El Tintal', 'Movilidad y servicios', 4.6260, -74.1530),
  punto('unicentro', 'Centro Comercial Unicentro', 'Calle 127 · Av. 15', 'Movilidad y servicios', 4.7015, -74.0440),
  punto('andino', 'Centro Comercial Andino', 'Zona T · Cra 11', 'Movilidad y servicios', 4.6650, -74.0530),
  punto('santafe', 'Centro Comercial Santafé', 'Autopista Norte · Calle 183', 'Movilidad y servicios', 4.7430, -74.0440),
  punto('plaza-americas', 'Plaza de las Américas', 'Av. Américas · Kennedy', 'Movilidad y servicios', 4.6280, -74.1530),
  punto('titan', 'Centro Comercial Titán', 'Av. Boyacá · Calle 80', 'Movilidad y servicios', 4.6930, -74.1130),
  punto('terminal-salitre', 'Terminal Salitre', 'Transporte intermunicipal', 'Movilidad y servicios', 4.6570, -74.1090),
  punto('terminal-norte', 'Terminal Norte', 'Autopista Norte · Calle 174', 'Movilidad y servicios', 4.7520, -74.0470),
  punto('terminal-sur', 'Terminal Sur', 'Av. Ciudad de Cali · sur', 'Movilidad y servicios', 4.5750, -74.1280),
  punto('hospital-san-ignacio', 'Hospital San Ignacio', 'Cra 7 · Calle 40', 'Movilidad y servicios', 4.6283, -74.0640),
  punto('clinica-shaio', 'Clínica Shaio', 'Av. 9 · Calle 175', 'Movilidad y servicios', 4.7060, -74.0510),
  punto('gran-estacion', 'Centro Comercial Gran Estación', 'Calle 26 · Av. 68', 'Movilidad y servicios', 4.6440, -74.0920),
  punto('parque-tunal', 'Parque El Tunal', 'Av. Ciudad de Cali · sur', 'Movilidad y servicios', 4.5760, -74.1300),
];

export const CATALOGO_POR_CATEGORIA = CATEGORIAS_CATALOGO.map(
  (categoria) => ({
    categoria,
    puntos: CATALOGO_PUNTOS.filter((puntoItem) => puntoItem.categoria === categoria),
  }),
);

export function obtenerPuntoCatalogo(id: string): PuntoRutaGeo {
  const puntoEncontrado = CATALOGO_PUNTOS.find((puntoItem) => puntoItem.id === id);
  if (!puntoEncontrado) {
    throw new Error(`No existe un punto de catálogo con id ${id}.`);
  }
  return puntoEncontrado;
}

export const PUNTO_ORIGEN_DEFECTO = obtenerPuntoCatalogo('aeropuerto-eldorado');
export const PUNTO_DESTINO_DEFECTO = obtenerPuntoCatalogo('plaza-bolivar');

export function esPuntoDeCatalogo(puntoItem: PuntoRutaGeo): boolean {
  return CATALOGO_PUNTOS.some((item) => item.id === puntoItem.id);
}
