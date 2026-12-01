# Sistema de Alerta de Encharcamientos y Rutas Seguras — Bogotá D.C.

Aplicación web para visualizar eventos hídricos de Bogotá y calcular dos rutas
alternativas entre cualquier par de puntos de la ciudad: la **ruta más corta** y
la **ruta segura en época de lluvias**. El sistema combina un modelo de dominio
orientado a objetos, geodesia MAGNA-SIRGAS y el algoritmo de Dijkstra.

[![GitHub](https://img.shields.io/badge/GitHub-alerta--encharcamientos--bogota-181717?logo=github)](https://github.com/mcarvajalherrera786-lang/alerta-encharcamientos-bogota)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![Estado](https://img.shields.io/badge/build-passing-2ea043)](#verificación)

> **Alcance:** aplicación *frontend-only*. La red vial, los eventos y los
> reportes ciudadanos se administran en el navegador y se persisten en
> `localStorage`; no requiere backend ni base de datos.

---

## Tabla de contenido

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Inicio rápido](#inicio-rápido)
- [Uso de la interfaz](#uso-de-la-interfaz)
- [Diccionario ciudadano](#diccionario-ciudadano)
- [Arquitectura](#arquitectura)
- [Modelo de dominio](#modelo-de-dominio)
- [Modelo de eventos hídricos](#modelo-de-eventos-hídricos)
- [Cálculo de rutas](#cálculo-de-rutas)
- [Geodesia](#geodesia)
- [Red geoespacial](#red-geoespacial)
- [Persistencia y GeoJSON](#persistencia-y-geojson)
- [Scripts](#scripts)
- [Verificación](#verificación)
- [Limitaciones y hoja de ruta](#limitaciones-y-hoja-de-ruta)
- [Documentación adicional](#documentación-adicional)

---

## Características

### Interfaz para el ciudadano

- Guía rápida colapsable **Cómo usar este sistema** con tres pasos: consultar
  puntos críticos, calcular la ruta segura en lluvias y reportar un evento
  haciendo clic en el mapa.
- Leyenda cartográfica **Convenciones** siempre visible en el mapa: explica los
  colores de los tramos viales y los iconos de cada evento hídrico.
- Filtro rápido por localidad con **Todas** y las **20 localidades oficiales de
  Bogotá D.C.** (incluida Sumapaz), que centra el mapa automáticamente en la
  zona elegida. La barra incluye flechas de desplazamiento, centra el botón
  activo y ofrece el selector **Ir a localidad...** para saltar directamente.
- **Diccionario ciudadano** buscable con 53 términos hídricos, geodésicos, de
  movilidad y de programación, cada uno con definición y ejemplo en Bogotá. Los
  términos clave de los popups y formularios incluyen una ayuda contextual `?`.
- Botón **Calcular ruta** con confirmación visual del resultado, encuadre
  automático de ambas rutas y avisos amigables cuando el origen y el destino son
  iguales o no existe un camino posible.
- Acciones **Restaurar datos iniciales de Bogotá** y **Exportar reportes
  .geojson** en un panel de datos abiertos, además del modal académico.
- Diseño responsivo para escritorio y celular, con botones de tamaño táctil y
  notificaciones de confirmación al crear un reporte o calcular una ruta.
- Interfaz completamente en español: textos, botones, tooltips, mensajes de
  error, controles de zoom y ventanas emergentes del mapa.

### Visualización geoespacial

- Mapa interactivo Leaflet centrado en Bogotá con teselas gratuitas de
  **OpenStreetMap** (sin API key) y un filtro CSS oscuro que conserva la
  estética de la aplicación. La atribución a los colaboradores de
  OpenStreetMap permanece visible.
- Malla vial coloreada según su vulnerabilidad hídrica:
  - **Verde:** pendiente adecuada y sin eventos activos.
  - **Amarillo:** pendiente plana (`|m| < 0.5 %`), propensa a acumulación.
  - **Rojo:** tramo con uno o más eventos hídricos activos.
- Marcadores diferenciados por subclase de evento, con color e icono propios.
- Popups con coordenadas **WGS84 (EPSG:4326)**, **MAGNA-SIRGAS Origen Nacional
  (EPSG:9377)**, cota ortométrica, longitud, pendiente longitudinal, radio de
  afectación, severidad y penalización de enrutamiento. Los tramos muestran los
  datos de sus dos nodos y los eventos su cota y radio.
- Puntos de interés (POI) de referencia: Aeropuerto El Dorado, Portal Suba,
  Salitre Plaza, Plaza de Bolívar, El Tintal, Fontibón, Kennedy y Puente
  Aranda, además de un punto por cada una de las 20 localidades para calcular
  rutas entre cualquier par de ellas.

### Enrutamiento comparado

- Selección de origen y destino mediante listas de nodos o puntos de interés.
- Dibujo **simultáneo** de dos rutas:
  - **Tradicional:** gris punteada, minimiza únicamente la longitud.
  - **Segura de lluvia:** azul/esmeralda continua, evita tramos planos y
    eventos activos.
- Tarjeta comparativa con:
  - distancia total en metros,
  - desnivel acumulado,
  - cantidad de puntos críticos evitados,
  - tiempo estimado de recorrido.
- Recálculo automático al reportar, resolver o reactivar un evento.

### Reporte ciudadano

- Clic en cualquier punto del mapa para abrir el formulario de reporte.
- La latitud, la longitud y una cota estimada se precargan desde el mapa.
- Selección del tipo de evento:
  - `EncharcamientoVia` → tirante de agua en centímetros.
  - `SumideroObstruido` → porcentaje de obstrucción y código IDECA.
  - `DesbordamientoCanal` → nombre del cuerpo de agua.
- Validación de coordenadas dentro de Bogotá y de los parámetros propios de
  cada subclase.
- Asociación automática del reporte al tramo vial más cercano.
- Persistencia inmediata y notificación a todos los componentes suscritos.

### Panel académico

- Modal **Arquitectura POO y geodesia** con:
  - explicación de encapsulamiento, abstracción, herencia, polimorfismo y
    composición;
  - fórmulas de transformación de datum, distancia plana y pendiente
    longitudinal;
  - descarga del estado actual como archivo `.geojson`;
  - restauración de la red inicial.
- Documento [`ARQUITECTURA_POO.md`](./ARQUITECTURA_POO.md) con el diagrama de
  clases completo en Mermaid.js.

---

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| Interfaz | React 19 + TypeScript (`strict`) |
| Build | Vite 8 + Rolldown |
| Mapas | Leaflet 1.9 + OpenStreetMap (teselas gratuitas, filtro oscuro) |
| Geodesia | `proj4` (EPSG:4326, EPSG:9377, EPSG:3116) |
| Iconografía | `lucide-react` |
| Estilos | CSS propio con variables de tema |
| Lint | `oxlint` |
| Persistencia | `localStorage` + GeoJSON |

---

## Inicio rápido

### Requisitos

- Node.js **20.19+** o **22.12+** (requisito de Vite 8).
- npm 10+.

### Instalación y desarrollo

```bash
npm install
npm run dev
```

Abre <http://127.0.0.1:5173>.

> **Windows / PowerShell:** si la política de ejecución bloquea `npm.ps1`, usa
> `npm.cmd`:
>
> ```powershell
> npm.cmd install
> npm.cmd run dev
> npm.cmd run build
> ```

### Build de producción

```bash
npm run build
npm run preview
```

El build ejecuta primero `tsc -b` (chequeo estricto de tipos) y luego
`vite build`. El límite de advertencia de tamaño de chunk está ajustado a
**700 kB** porque Leaflet, `proj4` y React se empaquetan juntos.

---

## Uso de la interfaz

1. **Lee la guía, las convenciones y el diccionario.** La guía rápida del panel
   lateral resume los tres pasos; la leyenda del mapa explica los colores de los
   tramos y los iconos de los eventos; el botón **Diccionario** abre la búsqueda
   de términos ciudadanos.
2. **Explora el mapa.** Cada tramo muestra su color de vulnerabilidad; al
   pasar el cursor se resalta y al hacer clic se abre su popup con coordenadas,
   cota, longitud y pendiente.
3. **Consulta un evento.** Los marcadores violeta, ámbar y rojo identifican
   encharcamientos, sumideros y desbordamientos. El popup incluye las
   coordenadas en ambos sistemas, la cota y el radio de afectación.
4. **Elige una localidad.** Usa las flechas laterales para recorrer la barra,
   el selector **Ir a localidad...** o un botón de la lista. El botón activo se
   centra solo y el mapa se mueve a esa zona. Sumapaz también está disponible y
   el mapa se aleja para abarcar la zona rural.
5. **Calcula una ruta.** Elige origen y destino en el panel lateral. La ruta
   tradicional y la segura se dibujan al mismo tiempo; pulsa **Calcular ruta**
   para recibir una confirmación con las distancias y ajustar el encuadre del
   mapa para ver completas ambas alternativas.
6. **Compara.** La tarjeta inferior muestra distancia, desnivel acumulado,
   eventos evitados y tiempo estimado para cada alternativa. Si no hay camino
   o los puntos son iguales, verás un aviso en español.
7. **Reporta un evento.** Haz clic en el mapa, elige la subclase y completa sus
   parámetros. El reporte se asocia al tramo más cercano y se guarda con una
   notificación de confirmación.
8. **Gestiona eventos.** Desde la lista puedes marcar un evento como resuelto o
   reactivarlo; las rutas se recalculan automáticamente.
9. **Exporta o restaura.** En el panel **Reportes y respaldo** (o en el modal de
   arquitectura) descarga el estado completo como `.geojson` o recupera los
   datos iniciales de Bogotá si el almacenamiento local se borró o quedó con
   pruebas.

---

## Diccionario ciudadano

El botón **Diccionario** de la cabecera abre un modal buscable con **53
términos** explicados sin lenguaje técnico. Cada ficha incluye una categoría,
una definición y un ejemplo práctico en Bogotá. La búsqueda ignora tildes y
mayúsculas.

Categorías y ejemplos de términos:

- **Agua y riesgo:** evento hídrico, encharcamiento, tirante de agua, sumidero,
  desbordamiento, microcuenca urbana, severidad.
- **Red vial:** nodo, tramo vial, calzada, arista, pendiente longitudinal, cota
  ortométrica, malla vial.
- **Geodesia:** geodesia, latitud y longitud, datum geodésico, altimetría,
  proyección cartográfica, Transversa de Mercator, distancia euclidiana,
  MAGNA-SIRGAS, EPSG:9377, coordenadas WGS84.
- **Datos:** cartografía base, GeoJSON, IDECA, persistencia, índice de
  vulnerabilidad.
- **Rutas:** ruta segura en lluvias, ruta tradicional, algoritmo de Dijkstra,
  grafo vial, costo de ruta, factor de pendiente, penalización de ruta, radio
  de afectación, desnivel acumulado, localidad.
- **Arquitectura:** POO, clase, objeto, instancia, atributo, método, clase
  abstracta, patrón de diseño, herencia, subclase, polimorfismo,
  encapsulamiento, abstracción y composición.

Además, los términos clave de los popups y formularios muestran una ayuda
contextual `?` con la misma explicación al pasar el cursor o enfocar el icono.

---

## Arquitectura

El proyecto separa el **dominio** (reglas de negocio y geodesia) de la
**infraestructura de datos** y de la **interfaz**.

```text
src/
├── domain/                         # Núcleo POO, sin dependencias de React
│   ├── geodesia/
│   │   ├── Coordenada.ts           # Value Object inmutable y validado
│   │   ├── TransformadorGeodesico.ts
│   │   └── Geodesia.ts             # módulo legado (no importado)
│   ├── eventos/
│   │   ├── EventoHidrico.ts        # clase abstracta base
│   │   ├── EncharcamientoVia.ts
│   │   ├── SumideroObstruido.ts
│   │   └── DesbordamientoCanal.ts
│   └── red/
│       ├── NodoVial.ts
│       ├── TramoVial.ts            # longitud, pendiente y vulnerabilidad
│       ├── GrafoVialBogota.ts      # grafo no dirigido + Dijkstra
│       ├── ModoRuta.ts             # unión de strings + const object
│       └── estrategias/
│           └── EstrategiaCostoRuta.ts  # patrón Strategy
├── data/
│   ├── bogotaGeoData.ts            # red de la app + RepositorioGeoespacial
│   ├── glosario.ts                 # 53 términos del diccionario ciudadano
│   ├── redBogota.ts                # red ligera de ejemplo
│   └── mockBogota.ts               # re-export de compatibilidad
├── components/
│   └── MapView.tsx                 # capa Leaflet
├── App.tsx                         # composición de la interfaz
├── App.css
├── index.css
└── main.tsx
```

### Capas

```mermaid
flowchart TB
    UI["Presentación<br/>App.tsx · MapView.tsx"]
    APP["Aplicación<br/>RepositorioGeoespacial<br/>suscripción y persistencia"]
    DOM["Dominio<br/>Coordenada · EventoHidrico · TramoVial<br/>GrafoVialBogota · Estrategias"]
    GEO["Geodesia<br/>proj4 · EPSG:4326 → EPSG:9377/3116"]
    STORE[("localStorage<br/>GeoJSON")]

    UI --> APP
    APP --> DOM
    DOM --> GEO
    APP <--> STORE
```

El detalle de clases, atributos privados/protegidos, métodos, relaciones y
decisiones de diseño está en **[`ARQUITECTURA_POO.md`](./ARQUITECTURA_POO.md)**.

---

## Modelo de dominio

| Clase | Rol | Responsabilidad principal |
| --- | --- | --- |
| `Coordenada` | Value Object | Encapsula latitud, longitud y cota; valida el rectángulo de Bogotá. |
| `TransformadorGeodesico` | Servicio | Proyecta a EPSG:9377/3116 y calcula distancias y pendientes. |
| `EventoHidrico` | Clase abstracta | Contrato común de todo evento hídrico; define radio y penalización. |
| `EncharcamientoVia` | Subclase | Agua sobre la calzada; depende del tirante. |
| `SumideroObstruido` | Subclase | Drenaje obstruido; depende del porcentaje y del código IDECA. |
| `DesbordamientoCanal` | Subclase | Desbordamiento de un cuerpo de agua. |
| `NodoVial` | Entidad | Punto de la malla vial con identidad derivada de su coordenada. |
| `TramoVial` | Entidad | Segmento con longitud, pendiente, eventos e índice de vulnerabilidad. |
| `GrafoVialBogota` | Servicio | Grafo no dirigido y resolución de rutas con Dijkstra. |
| `EstrategiaCostoRuta` | Interfaz | Contrato del patrón Strategy para valorar aristas. |
| `RepositorioGeoespacial` | Servicio | Singleton opcional con persistencia, observadores e import/export. |

### Principios POO aplicados

| Principio | Dónde se evidencia |
| --- | --- |
| **Encapsulamiento** | Campos `private`/`protected` y getters de solo lectura en `Coordenada`, `EventoHidrico` y `TramoVial`. |
| **Abstracción** | `EventoHidrico` y `EstrategiaCostoRuta` exponen contratos sin revelar la implementación. |
| **Herencia** | Las tres subclases de evento extienden `EventoHidrico`. |
| **Polimorfismo** | `calcularPenalizacionRuta()` y `calcularRadioAfectacionMetros()` se resuelven en tiempo de ejecución según la subclase. |
| **Composición** | `TramoVial` compone un `TransformadorGeodesico`; `GrafoVialBogota` compone nodos, tramos y transformador. |

Patrones adicionales: **Strategy** (costos de ruta), **Singleton opcional**
(repositorio), **Observer** (`suscribir`) y **Value Object** (`Coordenada`).

---

## Modelo de eventos hídricos

`EventoHidrico` es abstracta y declara tres operaciones polimórficas:

```ts
abstract calcularRadioAfectacionMetros(): number;
abstract calcularPenalizacionRuta(): number;
abstract obtenerTipo(): string;
```

| Evento | Dato propio | Radio de afectación (m) | Penalización de ruta |
| --- | --- | --- | --- |
| `EncharcamientoVia` | tirante de agua (cm) | `min(220, 18 + 2.4·tirante + 14·severidad)` | `60·severidad + 16·tirante` |
| `SumideroObstruido` | % de obstrucción y código IDECA | `min(180, 18 + 0.9·obstrucción + 12·severidad)` | `70·severidad + 3·obstrucción` |
| `DesbordamientoCanal` | cuerpo de agua | `min(520, 90 + 95·severidad)` | `180·severidad + 120` |

La penalización solo se aplica cuando el evento está activo. La severidad es
`1` (baja), `2` (media) o `3` (alta).

---

## Cálculo de rutas

1. Cada `Coordenada` se proyecta a **EPSG:9377** y se calcula la distancia
   euclidiana plana en metros.
2. Cada `TramoVial` obtiene automáticamente su longitud, desnivel y pendiente
   longitudinal al construirse.
3. `GrafoVialBogota` registra nodos y aristas bidireccionales y ejecuta
   **Dijkstra** desde el nodo más cercano al origen hasta el más cercano al
   destino.
4. El peso de cada arista lo calcula una estrategia intercambiable.

### Costos

```text
RUTA_MAS_CORTA:
    costo = longitudMetros

RUTA_SEGURA_LLUVIA:
    factor = 1.8   si |pendiente| < 0.5 %
             1.2   si |pendiente| < 1.0 %
             1.0   en otro caso

    costo = longitudMetros · factor
            + Σ penalización(evento activo del tramo)
```

### Ejemplos verificados

| Trayecto | Ruta más corta | Ruta segura |
| --- | --- | --- |
| Aeropuerto → Calle 26 · Cra 100 | 5.154 m · 2 eventos críticos | 5.366 m · 0 eventos |
| Calle 26 · Cra 100 → Fontibón | 2.060 m · 2 eventos críticos | 2.270 m · 0 eventos |

Cuando no existe un corredor alternativo razonable, ambas estrategias pueden
coincidir; en ese caso la ruta segura conserva los eventos activos y lo indica
en el comparador.

### Tiempo estimado

El comparador usa una velocidad base de **22 km/h** y suma **2 minutos por cada
evento activo**:

```text
tiempoMin = (distanciaMetros / 1000) / 22 · 60 + 2 · eventosActivos
```

---

## Geodesia

| Sistema | Uso |
| --- | --- |
| `EPSG:4326` | Coordenadas geográficas WGS84 que consume Leaflet. |
| `EPSG:9377` | MAGNA-SIRGAS / Origen Nacional (CTM12), usado para distancias planas. |
| `EPSG:3116` | MAGNA-SIRGAS / zona Bogotá, disponible para proyecciones locales. |

Definiciones PROJ registradas en `TransformadorGeodesico.ts`:

```text
EPSG:9377
+proj=tmerc +lat_0=4 +lon_0=-73 +k=0.9992
+x_0=5000000 +y_0=2000000 +ellps=GRS80
+towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs

EPSG:3116
+proj=tmerc +lat_0=4.59620041666667 +lon_0=-74.0775079166667 +k=1
+x_0=1000000 +y_0=1000000 +ellps=GRS80
+towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs
```

### Fórmulas

```text
Distancia plana (EPSG:9377):
    d = √((x₂ − x₁)² + (y₂ − y₁)²)

Desnivel:
    Δh = cotaDestino − cotaOrigen

Pendiente longitudinal:
    m (%) = (Δh / d) · 100

Índice de vulnerabilidad (0–100):
    base por |m|:  +42 si |m| < 0.5 %
                   +24 si 0.5 % ≤ |m| < 1 %
                   +10 si 1 % ≤ |m| < 2 %
    jerarquía:     +6 Arterial · +3 Intermedia
    eventos:       +9·severidad + min(22, penalización / 30)
```

La cota se conserva como atributo de `Coordenada` y no se altera durante la
proyección; el desnivel se calcula directamente entre cotas ortométricas.

---

## Red geoespacial

La red de la interfaz vive en `src/data/bogotaGeoData.ts` y se construye con las
mismas clases del dominio sobre corredores reales de Bogotá. Cubre el
occidente, el centro y las conexiones hacia las 20 localidades:

- **54 nodos** y **76 tramos** bidireccionales.
- **35 eventos** precargados: 13 `EncharcamientoVia`, 12 `SumideroObstruido` y
  10 `DesbordamientoCanal`.
- **35 puntos de interés**: 15 hitos urbanos y un punto por cada localidad.
- Cotas urbanas entre **2545 y 2705 m.s.n.m.**; Sumapaz alcanza
  **3500 m.s.n.m.**
- Todos los eventos están asociados a tramos de pendiente plana
  (`|m| < 0.4 %`), que son los puntos críticos de acumulación.
- Corredores: Av. Suba, Calle 80, Av. Boyacá, Av. Ciudad de Cali, Av. Las
  Américas, Calle 13, Av. 68, NQS, Fontibón, El Tintal, Aeropuerto El Dorado y
  las vías de acceso a Usme y Sumapaz.

`src/data/redBogota.ts` se conserva como red ligera de ejemplo (**15 nodos**,
**25 tramos** y **7 eventos**) para pruebas aisladas del dominio; la interfaz
no la utiliza.

---

## Persistencia y GeoJSON

`RepositorioGeoespacial` carga la red inicial, persiste cada cambio en
`localStorage` (clave `encharcamientos.bogota.geoespacial.v2`), notifica a sus
suscriptores y permite importar/exportar el estado completo como
**FeatureCollection** estándar.

```ts
import { RepositorioGeoespacial } from './data/bogotaGeoData';

const repo = RepositorioGeoespacial.obtenerInstancia();

// Reporte ciudadano
const { evento, tramo } = repo.agregarReporteCiudadano({
  tipo: 'encharcamiento',
  latitud: 4.628,
  longitud: -74.135,
  cota: 2549,
  severidad: 3,
  tiranteAguaCm: 42,
});

// Resolver o reactivar
repo.alternarEvento(evento.id);
repo.establecerActivo(evento.id, false);

// Observadores: la UI recalcula rutas al recibir la notificación
const desuscribir = repo.suscribir(() => {
  const eventos = repo.obtenerEventos();
  // actualizar estado de React...
});

// GeoJSON de ida y vuelta
const geojson = repo.exportarGeoJSON();
const texto = repo.exportarGeoJSONTexto();
repo.importarGeoJSON(texto);

// Restaurar la red original
repo.reiniciar();
```

El GeoJSON incluye cuatro tipos de `feature` identificados por `properties.kind`:

| `kind` | Geometría | Contenido |
| --- | --- | --- |
| `nodo` | `Point` | id y cota |
| `tramo` | `LineString` | vía, tipo, nodos, cotas, longitud y pendiente |
| `evento` | `Point` | subclase, severidad, estado, radio, penalización y tramo asociado |
| `punto-interes` | `Point` | nombre, detalle y cota |

Para pruebas aisladas se puede crear una instancia con otra clave:

```ts
const repoPruebas = new RepositorioGeoespacial({
  claveAlmacenamiento: 'mi-clave-de-prueba',
  usarPersistencia: false,
});
```

---

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con HMR. |
| `npm run build` | `tsc -b` + build de producción en `dist/`. |
| `npm run lint` | Análisis estático con `oxlint`. |
| `npm run preview` | Sirve el build de producción. |

---

## Verificación

| Comprobación | Resultado |
| --- | --- |
| `npm run build` | ✅ Sin errores de TypeScript ni advertencias. |
| `npm run lint` | ✅ 0 errores, 0 advertencias. |
| Mapa base | ✅ Teselas de OpenStreetMap cargadas sin API key ni mensajes de clave. |
| Filtro de localidades | ✅ 21 opciones: Todas + las 20 localidades oficiales. |
| Navegación de localidades | ✅ Flechas desplazan la barra; el botón activo se centra y el selector «Ir a localidad...» salta a cualquiera de las 21 opciones. |
| Diccionario | ✅ 53 términos; la búsqueda «polimorfismo» filtra a 1 ficha. |
| Ayudas contextuales | ✅ Iconos `?` con `title` y `aria-label` en nodos, pendiente, cota, tirante y MAGNA-SIRGAS. |
| Rutas entre localidades | ✅ Sumapaz ↔ Usaquén calcula 53.474 m y dibuja ambas alternativas. |
| Encuadre de rutas | ✅ Al calcular, `fitBounds` muestra completas la ruta tradicional y la segura. |
| Consola del navegador | ✅ Sin errores ni advertencias en carga, rutas, reportes y exportación. |
| Responsive | ✅ Sin desbordamiento horizontal; mapa arriba y panel abajo en móvil. |
| Persistencia | ✅ Reporte y resolución sobreviven a la recarga (`v2`). |
| GeoJSON | ✅ Exportación e importación con nodos, tramos, eventos y POI. |

---

## Limitaciones y hoja de ruta

- No hay backend ni autenticación: los reportes son locales al navegador.
- La red es una demostración académica sobre corredores principales; no cubre
  toda la malla vial de Bogotá.
- El tiempo estimado es una aproximación, no incorpora tráfico en tiempo real.
- La cota de un reporte nuevo se estima con el nodo más cercano; no proviene de
  un Modelo Digital de Elevación.
- Próximos pasos posibles: API REST/PostGIS, autenticación de reportantes,
  integración con el IDECA, tiles vectoriales y pruebas automatizadas.

---

## Documentación adicional

- **[ARQUITECTURA_POO.md](./ARQUITECTURA_POO.md)** — diagrama de clases completo
  en Mermaid.js, relaciones, invariantes, fórmulas y decisiones de diseño.
- Repositorio:
  <https://github.com/mcarvajalherrera786-lang/alerta-encharcamientos-bogota>

---

Proyecto académico de ingeniería de software — Bogotá D.C., Colombia.
