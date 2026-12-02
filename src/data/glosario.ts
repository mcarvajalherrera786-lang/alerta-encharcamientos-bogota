/** Términos ciudadanos usados en la plataforma, explicados sin lenguaje técnico. */
export interface TerminoGlosario {
  readonly id: string;
  readonly termino: string;
  readonly categoria:
    | 'Red vial'
    | 'Agua y riesgo'
    | 'Geodesia'
    | 'Datos'
    | 'Rutas'
    | 'Arquitectura';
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
      'Puedes exportar los reportes y tramos de esta sesión como archivo .geojson y abrirlos en otro visor de mapas.',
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
      'Método matemático que analiza varias calles posibles y elige el camino de menor costo entre dos puntos. El sistema lo usa para comparar la ruta más corta con la ruta que evita zonas inundadas.',
    ejemplo:
      'Para ir de Kennedy a Usaquén, el sistema revisa muchos cruces y tramos, descarta los que tienen encharcamientos activos y propone el recorrido más seguro.',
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
  {
    id: 'latitud-longitud',
    termino: 'Latitud y Longitud',
    categoria: 'Geodesia',
    definicion:
      'Son las dos coordenadas que ubican cualquier punto del planeta. La latitud indica qué tan al norte o al sur está un lugar; la longitud indica qué tan al este o al oeste está.',
    ejemplo:
      'Bogotá está cerca de la latitud 4,6 y la longitud -74,1. Esas dos cifras permiten encontrar una esquina exacta, como la Plaza de Bolívar.',
  },
  {
    id: 'datum-geodesico',
    termino: 'Datum geodésico',
    categoria: 'Geodesia',
    definicion:
      'Modelo matemático que representa la forma de la Tierra y sirve como referencia para que los mapas y las coordenadas coincidan con la realidad.',
    ejemplo:
      'Colombia usa el datum MAGNA-SIRGAS. Gracias a él, la ubicación de un encharcamiento en el mapa coincide con la dirección real reportada por un ciudadano.',
  },
  {
    id: 'altimetria',
    termino: 'Altimetría',
    categoria: 'Geodesia',
    definicion:
      'Parte de la geografía que mide las alturas del terreno. En esta aplicación se expresa con la cota en metros sobre el nivel del mar.',
    ejemplo:
      'La altimetría permite saber que Usaquén está cerca de 2.568 m.s.n.m. y que el páramo de Sumapaz alcanza unos 3.500 m.s.n.m.',
  },
  {
    id: 'desnivel-acumulado',
    termino: 'Desnivel acumulado',
    categoria: 'Rutas',
    definicion:
      'Suma de todos los metros que una ruta sube o baja entre el origen y el destino. Sirve para saber si el recorrido es plano o exigente.',
    ejemplo:
      'Una ruta de Kennedy a Usaquén puede tener 47 m de desnivel acumulado: el vehículo sube y baja varias veces a lo largo del recorrido.',
  },
  {
    id: 'calzada',
    termino: 'Calzada',
    categoria: 'Red vial',
    definicion:
      'Parte de la calle por donde transitan los vehículos, separada normalmente de andenes y ciclorrutas.',
    ejemplo:
      'Cuando la calzada de la Av. Américas se inunda, los carros deben reducir la velocidad o buscar otra ruta.',
  },
  {
    id: 'microcuenca-urbana',
    termino: 'Microcuenca urbana',
    categoria: 'Agua y riesgo',
    definicion:
      'Sector de la ciudad donde toda el agua lluvia escurre hacia un mismo canal, río o punto bajo.',
    ejemplo:
      'La microcuenca del Canal Salitre recoge el agua de varios barrios y puede aumentar el riesgo de encharcamientos en las calles cercanas.',
  },
  {
    id: 'cartografia-base',
    termino: 'Cartografía base',
    categoria: 'Datos',
    definicion:
      'Mapa de fondo con calles, parques y barrios sobre el cual se dibujan las alertas, las rutas y los puntos de interés.',
    ejemplo:
      'La cartografía base de OpenStreetMap muestra la Av. Suba y el Parque Simón Bolívar; encima de ella aparecen los tramos amarillos y rojos del sistema.',
  },
  {
    id: 'poo',
    termino: 'Programación Orientada a Objetos (POO)',
    categoria: 'Arquitectura',
    definicion:
      'Forma de construir programas agrupando datos y acciones en piezas llamadas objetos. Así el código se parece más a las cosas reales y es más fácil de mantener.',
    ejemplo:
      'En este sistema, un encharcamiento, un tramo de vía y una ruta son objetos con sus propios datos y comportamientos.',
  },
  {
    id: 'clase',
    termino: 'Clase',
    categoria: 'Arquitectura',
    definicion:
      'Molde o plantilla que define qué datos y qué acciones tendrá un tipo de objeto.',
    ejemplo:
      'La clase EncharcamientoVia define que todo encharcamiento tiene un tirante de agua y una severidad; cada reporte concreto es un objeto creado a partir de ese molde.',
  },
  {
    id: 'herencia',
    termino: 'Herencia',
    categoria: 'Arquitectura',
    definicion:
      'Mecanismo por el cual una clase nueva reutiliza los datos y acciones de otra clase más general.',
    ejemplo:
      'Encharcamiento, sumidero y desbordamiento heredan de EventoHidrico las reglas comunes, como el radio de afectación y la penalización de la ruta.',
  },
  {
    id: 'polimorfismo',
    termino: 'Polimorfismo',
    categoria: 'Arquitectura',
    definicion:
      'Capacidad de que objetos distintos respondan de manera diferente a una misma orden.',
    ejemplo:
      'El sistema pide a cada evento hídrico que calcule su radio de afectación; un encharcamiento responde con una fórmula y un desbordamiento con otra.',
  },
  {
    id: 'encapsulamiento',
    termino: 'Encapsulamiento',
    categoria: 'Arquitectura',
    definicion:
      'Práctica de guardar los datos dentro de un objeto y permitir que solo se modifiquen mediante reglas seguras.',
    ejemplo:
      'Una coordenada no puede tener una latitud fuera de Bogotá: la clase Coordenada valida ese dato antes de aceptarlo.',
  },
  {
    id: 'abstraccion',
    termino: 'Abstracción',
    categoria: 'Arquitectura',
    definicion:
      'Técnica de quedarse con lo importante y ocultar los detalles que no hacen falta para entender o usar algo.',
    ejemplo:
      'Para calcular una ruta no necesitamos conocer toda la ingeniería del mapa; basta con pedirle al sistema el camino entre dos puntos.',
  },
  {
    id: 'composicion',
    termino: 'Composición',
    categoria: 'Arquitectura',
    definicion:
      'Forma de construir un objeto usando otros objetos más pequeños como partes.',
    ejemplo:
      'Un TramoVial se compone de dos nodos y de un medidor de distancias; juntos permiten calcular su longitud y su pendiente.',
  },
  {
    id: 'ideca',
    termino: 'IDECA',
    categoria: 'Datos',
    definicion:
      'Infraestructura de Datos Espaciales del Distrito Capital. Reúne información oficial de Bogotá, como direcciones, predios y elementos de la malla vial.',
    ejemplo:
      'El código IDECA de un sumidero permite identificarlo dentro de los datos oficiales de la ciudad y relacionarlo con su ubicación exacta.',
  },
  {
    id: 'epsg',
    termino: 'EPSG',
    categoria: 'Geodesia',
    definicion:
      'Código internacional que identifica un sistema de coordenadas o un datum. Sirve para que distintos programas interpreten los mismos números de la misma forma.',
    ejemplo:
      'EPSG:4326 identifica las coordenadas geográficas WGS84 y EPSG:9377 identifica la proyección plana MAGNA-SIRGAS usada en Colombia.',
  },
  {
    id: 'severidad',
    termino: 'Severidad',
    categoria: 'Agua y riesgo',
    definicion:
      'Nivel de gravedad de un evento hídrico. En el sistema se clasifica como baja, media o alta.',
    ejemplo:
      'Un encharcamiento con 70 cm de agua y severidad alta afecta más el tránsito y hace que la ruta segura lo evite con mayor prioridad.',
  },
  {
    id: 'penalizacion-ruta',
    termino: 'Penalización de ruta',
    categoria: 'Rutas',
    definicion:
      'Puntos extra que el sistema suma a una calle para desanimar su uso cuando tiene un evento activo. Cuanto más grave el evento, mayor la penalización.',
    ejemplo:
      'Un desbordamiento en la Calle 13 recibe una penalización alta, por eso la ruta segura prefiere dar una vuelta más larga antes que pasar por allí.',
  },
  {
    id: 'ruta-tradicional',
    termino: 'Ruta tradicional',
    categoria: 'Rutas',
    definicion:
      'Camino que solo busca la menor distancia entre el origen y el destino, sin importar si atraviesa zonas inundadas.',
    ejemplo:
      'La ruta tradicional entre el Aeropuerto y la Calle 26 puede ser más corta, pero pasar por un tramo con encharcamientos activos.',
  },
  {
    id: 'grafo-vial',
    termino: 'Grafo vial',
    categoria: 'Rutas',
    definicion:
      'Representación de la ciudad como puntos conectados por calles. Permite que el sistema calcule rutas como si uniera estaciones de una red.',
    ejemplo:
      'En el grafo vial, la Av. Boyacá y la Calle 26 son conexiones entre nodos; el sistema las recorre para encontrar el camino más conveniente.',
  },
  {
    id: 'arista',
    termino: 'Arista',
    categoria: 'Red vial',
    definicion:
      'Conexión entre dos nodos de una red. En esta aplicación, cada arista corresponde a un tramo de calle o avenida.',
    ejemplo:
      'El tramo de la Av. Suba entre la Calle 100 y la Calle 116 es una arista que une dos nodos del mapa.',
  },
  {
    id: 'objeto',
    termino: 'Objeto',
    categoria: 'Arquitectura',
    definicion:
      'Pieza de un programa que reúne datos y acciones relacionadas. Se crea a partir de una clase.',
    ejemplo:
      'Cada reporte ciudadano es un objeto con su ubicación, su severidad y la capacidad de calcular cuánto afecta a una ruta.',
  },
  {
    id: 'instancia',
    termino: 'Instancia',
    categoria: 'Arquitectura',
    definicion:
      'Objeto concreto creado a partir de una clase. La clase es el molde y la instancia es la pieza construida con ese molde.',
    ejemplo:
      'La clase EncharcamientoVia es el molde; el encharcamiento reportado hoy en la Av. Américas es una instancia con sus propios datos.',
  },
  {
    id: 'subclase',
    termino: 'Subclase',
    categoria: 'Arquitectura',
    definicion:
      'Clase que hereda de otra clase más general y añade o especializa su comportamiento.',
    ejemplo:
      'EncharcamientoVia es una subclase de EventoHidrico: comparte sus reglas generales y añade el tirante de agua.',
  },
  {
    id: 'proyeccion-cartografica',
    termino: 'Proyección cartográfica',
    categoria: 'Geodesia',
    definicion:
      'Operación matemática que pasa las coordenadas curvas de la Tierra a un plano, para poder medir distancias en metros sobre un mapa.',
    ejemplo:
      'El sistema proyecta cada punto de Bogotá a MAGNA-SIRGAS EPSG:9377 para calcular la longitud de un tramo sin usar grados.',
  },
  {
    id: 'persistencia',
    termino: 'Persistencia',
    categoria: 'Datos',
    definicion:
      'Capacidad de guardar la información para que siga disponible después de cerrar o recargar la página.',
    ejemplo:
      'Los reportes y cambios de estado se guardan en el navegador, así que siguen allí cuando vuelves a abrir la aplicación en el mismo equipo.',
  },
  {
    id: 'geodesia',
    termino: 'Geodesia',
    categoria: 'Geodesia',
    definicion:
      'Ciencia que mide la forma de la Tierra y define cómo ubicar puntos sobre ella con coordenadas precisas.',
    ejemplo:
      'La geodesia permite que la ubicación de un sumidero en la Av. Caracas coincida con la dirección exacta que reporta un ciudadano.',
  },
  {
    id: 'evento-hidrico',
    termino: 'Evento hídrico',
    categoria: 'Agua y riesgo',
    definicion:
      'Situación relacionada con el agua que afecta la vía, como un encharcamiento, un sumidero obstruido o un desbordamiento de canal.',
    ejemplo:
      'Una lluvia fuerte puede generar varios eventos hídricos al mismo tiempo en distintos puntos de la ciudad.',
  },
  {
    id: 'atributo',
    termino: 'Atributo',
    categoria: 'Arquitectura',
    definicion:
      'Dato que describe a un objeto. Por ejemplo, la latitud, la longitud o el tirante de agua.',
    ejemplo:
      'La latitud y la longitud son atributos de una coordenada; la severidad y el tirante son atributos de un encharcamiento.',
  },
  {
    id: 'metodo',
    termino: 'Método',
    categoria: 'Arquitectura',
    definicion:
      'Acción que puede realizar un objeto usando sus propios datos.',
    ejemplo:
      'El método calcularRadioAfectacionMetros devuelve el tamaño de la zona que debe evitar una ruta alrededor de un evento.',
  },
  {
    id: 'clase-abstracta',
    termino: 'Clase abstracta',
    categoria: 'Arquitectura',
    definicion:
      'Clase general que no se usa para crear objetos directamente; sirve como base para que otras clases hereden sus reglas.',
    ejemplo:
      'EventoHidrico es una clase abstracta: no se reporta un “evento genérico”, sino un encharcamiento, un sumidero o un desbordamiento.',
  },
  {
    id: 'patron-diseno',
    termino: 'Patrón de diseño',
    categoria: 'Arquitectura',
    definicion:
      'Solución general y reutilizable para un problema frecuente al construir programas.',
    ejemplo:
      'El patrón Estrategia permite que la ruta tradicional y la ruta segura usen la misma búsqueda de caminos, pero con costos diferentes.',
  },
  {
    id: 'transversa-mercator',
    termino: 'Proyección Transversa de Mercator (CTM12)',
    categoria: 'Geodesia',
    definicion:
      'Proyección cartográfica oficial de Colombia que permite representar el país en un plano y medir distancias en metros.',
    ejemplo:
      'MAGNA-SIRGAS Origen Nacional usa CTM12 para que la longitud de un tramo de la Av. Boyacá se calcule en metros comparables.',
  },
  {
    id: 'distancia-euclidiana',
    termino: 'Distancia euclidiana',
    categoria: 'Geodesia',
    definicion:
      'Distancia en línea recta entre dos puntos de un plano, calculada con sus coordenadas X e Y.',
    ejemplo:
      'Después de proyectar dos nodos a EPSG:9377, el sistema usa la distancia euclidiana para obtener la longitud del tramo en metros.',
  },
  {
    id: 'costo-ruta',
    termino: 'Costo de ruta',
    categoria: 'Rutas',
    definicion:
      'Valor numérico que el sistema asigna a un recorrido. Cuanto menor sea el costo, más conveniente es la ruta según el criterio elegido.',
    ejemplo:
      'La ruta segura suma la longitud, la penalización por pendiente plana y la penalización por eventos activos para elegir el camino de menor costo.',
  },
  {
    id: 'factor-pendiente',
    termino: 'Factor de pendiente',
    categoria: 'Rutas',
    definicion:
      'Multiplicador que aumenta el costo de un tramo cuando su pendiente es tan baja que el agua lluvia puede empozarse.',
    ejemplo:
      'Un tramo plano de la Calle 13 puede recibir un factor de pendiente de 1,8, por eso la ruta segura lo evita si hay una alternativa.',
  },
  {
    id: 'enrutamiento-osrm',
    termino: 'Enrutamiento vial real (OSRM)',
    categoria: 'Rutas',
    definicion:
      'Cálculo de una ruta que sigue las calles y sentidos viales reales de OpenStreetMap, en lugar de unir dos puntos con una línea recta.',
    ejemplo:
      'La ruta entre el Aeropuerto El Dorado y la Plaza de Bolívar rodea manzanas y usa la Avenida Calle 26 y la Carrera 7 gracias a OSRM.',
  },
  {
    id: 'geocodificacion-inversa',
    termino: 'Geocodificación y geocodificación inversa',
    categoria: 'Datos',
    definicion:
      'La geocodificación convierte una dirección en coordenadas; la inversa hace lo contrario y traduce una latitud y longitud en una dirección legible.',
    ejemplo:
      'El buscador de origen y destino usa Nominatim para encontrar “Monserrate”, y un clic en el mapa usa la geocodificación inversa para mostrar la dirección de ese punto.',
  },
  {
    id: 'waypoint-desvio',
    termino: 'Punto de desvío (Waypoint)',
    categoria: 'Rutas',
    definicion:
      'Punto intermedio que se obliga a pasar para que la ruta bordee una zona inundada o bloqueada en vez de cruzarla.',
    ejemplo:
      'Si todas las alternativas cruzan un encharcamiento en la Calle 26, el sistema calcula un waypoint a un costado y vuelve a pedir la ruta a OSRM.',
  },
  {
    id: 'troncal-transmilenio',
    termino: 'Troncal de TransMilenio',
    categoria: 'Rutas',
    definicion:
      'Corredor exclusivo por donde circulan los buses articulados del sistema. El modo TransMilenio / SITP prefiere las rutas que pasan cerca de estas troncales.',
    ejemplo:
      'Una ruta por la Avenida Caracas o la Autopista Norte tiene más posibilidades de usar una troncal que una ruta por calles locales.',
  },
  {
    id: 'polilinea-geojson',
    termino: 'Polilínea GeoJSON',
    categoria: 'Datos',
    definicion:
      'Lista ordenada de coordenadas que forma una línea en el mapa. Cada vértice de la polilínea representa un punto real de la calle devuelto por OSRM.',
    ejemplo:
      'La ruta segura se dibuja como una polilínea GeoJSON de cientos de vértices que sigue el borde de las calles y no atraviesa edificios.',
  },
];
