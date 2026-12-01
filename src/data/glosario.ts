/** Términos ciudadanos usados en la plataforma, explicados sin lenguaje técnico. */
export interface TerminoGlosario {
  readonly id: string;
  readonly termino: string;
  readonly categoria: 'Red vial' | 'Agua y riesgo' | 'Geodesia' | 'Datos' | 'Rutas';
  readonly definicion: string;
  readonly ejemplo: string;
}

export const GLOSARIO_CIUDADANO: readonly TerminoGlosario[] = [
  {
    id: 'nodo',
    termino: 'Nodo',
    categoria: 'Red vial',
    definicion:
      'Punto o intersección clave de una vía donde se unen dos o más calles.',
    ejemplo:
      'La intersección de la Av. Boyacá con la Calle 26 es un nodo que conecta varios corredores del occidente de Bogotá.',
  },
  {
    id: 'tramo-vial',
    termino: 'Tramo vial',
    categoria: 'Red vial',
    definicion:
      'Segmento de calle o avenida comprendido entre dos nodos.',
    ejemplo:
      'El tramo de la Av. Suba entre la Calle 100 y la Calle 116 tiene su propia longitud, pendiente y eventos asociados.',
  },
  {
    id: 'pendiente-longitudinal',
    termino: 'Pendiente longitudinal (%)',
    categoria: 'Agua y riesgo',
    definicion:
      'Grado de inclinación de una vía. Si es menor al 0.5 %, el agua lluvia corre muy lento y tiende a empozarse.',
    ejemplo:
      'Un tramo plano de la Calle 13 puede acumular agua aunque la lluvia sea moderada, porque el drenaje por gravedad es muy lento.',
  },
  {
    id: 'cota-ortometrica',
    termino: 'Cota ortométrica (m.s.n.m.)',
    categoria: 'Geodesia',
    definicion:
      'Altura de un punto medida en metros sobre el nivel del mar. En la zona urbana de Bogotá ronda entre 2.540 y 2.650 m.',
    ejemplo:
      'La Plaza de Bolívar está aproximadamente a 2.640 m.s.n.m.; un punto del sur de la ciudad puede estar a 2.700 m.s.n.m.',
  },
  {
    id: 'encharcamiento',
    termino: 'Encharcamiento en vía',
    categoria: 'Agua y riesgo',
    definicion:
      'Acumulación temporal de agua lluvia sobre la calzada que dificulta el paso de peatones, ciclistas y vehículos.',
    ejemplo:
      'Después de un aguacero, la Av. Américas puede presentar un encharcamiento que obliga a los carros a reducir la velocidad.',
  },
  {
    id: 'tirante-agua',
    termino: 'Tirante de agua (cm)',
    categoria: 'Agua y riesgo',
    definicion:
      'Profundidad o altura que alcanza el agua empozada sobre el pavimento.',
    ejemplo:
      'Un tirante de 30 cm puede cubrir la mitad de la llanta de un carro y ser peligroso para motociclistas y peatones.',
  },
  {
    id: 'sumidero-obstruido',
    termino: 'Sumidero obstruido',
    categoria: 'Agua y riesgo',
    definicion:
      'Rejilla de alcantarillado tapada por basura, hojas o sedimentos que impide el drenaje del agua lluvia.',
    ejemplo:
      'Una rejilla llena de hojas en la Av. 68 puede hacer que el agua se acumule varios metros antes de la esquina.',
  },
  {
    id: 'desbordamiento-canal',
    termino: 'Desbordamiento de canal',
    categoria: 'Agua y riesgo',
    definicion:
      'Salida del agua de un río, quebrada o canal pluvial hacia las vías cercanas.',
    ejemplo:
      'El desbordamiento del Canal Tintal, del Río Fucha o del Canal Salitre puede inundar las calles aledañas durante lluvias fuertes.',
  },
  {
    id: 'radio-afectacion',
    termino: 'Radio de afectación (m)',
    categoria: 'Agua y riesgo',
    definicion:
      'Distancia alrededor de un punto inundado dentro de la cual el tránsito se ve afectado.',
    ejemplo:
      'Si un encharcamiento tiene 40 m de radio, los vehículos deben desviarse o reducir la velocidad en ese entorno.',
  },
  {
    id: 'indice-vulnerabilidad',
    termino: 'Índice de vulnerabilidad',
    categoria: 'Agua y riesgo',
    definicion:
      'Calificación calculada por el sistema según la inclinación de la calle y los reportes activos de lluvia.',
    ejemplo:
      'Un tramo plano con varios encharcamientos activos recibe un índice alto y la ruta segura intenta evitarlo.',
  },
  {
    id: 'wgs84',
    termino: 'Coordenadas WGS84',
    categoria: 'Geodesia',
    definicion:
      'Sistema global de ubicación por latitud y longitud usado por los GPS y celulares.',
    ejemplo:
      'Cuando compartes una ubicación desde tu celular, normalmente se expresa en coordenadas WGS84 como 4.6255, -74.1100.',
  },
  {
    id: 'magna-sirgas',
    termino: 'MAGNA-SIRGAS (EPSG:9377)',
    categoria: 'Geodesia',
    definicion:
      'Sistema oficial de coordenadas planas de Colombia, usado por el IGAC y Catastro para medir distancias exactas en metros.',
    ejemplo:
      'El sistema proyecta cada punto de Bogotá a EPSG:9377 para calcular la longitud de un tramo en metros, no en grados.',
  },
  {
    id: 'geojson',
    termino: 'GeoJSON',
    categoria: 'Datos',
    definicion:
      'Formato estándar de archivo digital para guardar y compartir mapas, puntos y rutas geográficas.',
    ejemplo:
      'Puedes exportar los reportes y tramos de esta sesión como archivo .geojson y abrirlos en QGIS o en otro visor de mapas.',
  },
  {
    id: 'ruta-segura',
    termino: 'Ruta segura en lluvias',
    categoria: 'Rutas',
    definicion:
      'Camino calculado para evitar, en lo posible, calles planas y puntos con encharcamientos activos.',
    ejemplo:
      'En un aguacero, la ruta segura puede ser más larga que la tradicional, pero evita pasar por un tramo inundado de la Av. Américas.',
  },
  {
    id: 'dijkstra',
    termino: 'Algoritmo de Dijkstra',
    categoria: 'Rutas',
    definicion:
      'Método matemático que encuentra el camino de menor costo entre dos puntos de una red.',
    ejemplo:
      'El sistema lo usa para comparar la ruta más corta con la ruta que evita encharcamientos y tramos de pendiente plana.',
  },
  {
    id: 'malla-vial',
    termino: 'Malla vial',
    categoria: 'Red vial',
    definicion:
      'Conjunto de calles, avenidas y corredores conectados que forman la red de movilidad de la ciudad.',
    ejemplo:
      'La malla vial de Bogotá incluye la Av. Boyacá, la Av. Suba, la Calle 26 y la Autopista Sur, entre muchos otros corredores.',
  },
  {
    id: 'localidad',
    termino: 'Localidad',
    categoria: 'Datos',
    definicion:
      'División administrativa de Bogotá D.C. La ciudad tiene 20 localidades urbanas y rurales.',
    ejemplo:
      'Kennedy, Suba y Sumapaz son localidades de Bogotá; el filtro del mapa permite centrar la vista en cada una.',
  },
];
