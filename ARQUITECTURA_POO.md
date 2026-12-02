# Arquitectura POO y Geodesia

Documento técnico del **Sistema de Alerta de Encharcamientos y Rutas Seguras —
Bogotá D.C.** Describe con precisión las clases del dominio, sus atributos
privados y protegidos, sus métodos, las relaciones de herencia, composición y
dependencia, y las fórmulas geodésicas y de enrutamiento implementadas.

> **Fuente de verdad:** el código de `src/domain/` y la capa de aplicación
> `src/data/bogotaGeoData.ts`. Si este documento y el código difieren, el código
> prevalece.

---

## Tabla de contenido

- [1. Vista general](#1-vista-general)
- [2. Diagrama de clases del dominio](#2-diagrama-de-clases-del-dominio)
- [3. Catálogo de clases del dominio](#3-catálogo-de-clases-del-dominio)
- [4. Relaciones entre clases](#4-relaciones-entre-clases)
- [5. Principios POO y patrones](#5-principios-poo-y-patrones)
- [6. Geodesia y fórmulas](#6-geodesia-y-fórmulas)
- [7. Enrutamiento con Dijkstra y OSRM](#7-enrutamiento-con-dijkstra-y-osrm)
- [8. Capa de aplicación y persistencia](#8-capa-de-aplicación-y-persistencia)
- [9. Flujos dinámicos](#9-flujos-dinámicos)
- [10. Decisiones de diseño](#10-decisiones-de-diseño)
- [11. Guía de extensión](#11-guía-de-extensión)
- [12. Verificación](#12-verificación)

---

## 1. Vista general

El sistema se organiza en tres capas con dependencias unidireccionales:

```mermaid
flowchart TB
    subgraph P["Presentación"]
        App["App.tsx"]
        Map["MapView.tsx"]
        CSS["App.css · index.css"]
    end

    subgraph A["Aplicación / infraestructura"]
        Repo["RepositorioGeoespacial"]
        GeoJSON["exportarRedAGeoJSON<br/>crearRedDesdeGeoJSON"]
        Storage[("localStorage")]
    end

    subgraph D["Dominio"]
        Geo["Coordenada<br/>TransformadorGeodesico"]
        Ev["EventoHidrico<br/>EncharcamientoVia<br/>SumideroObstruido<br/>DesbordamientoCanal"]
        Red["NodoVial · TramoVial<br/>GrafoVialBogota"]
        Str["EstrategiaCostoRuta<br/>EstrategiaRutaMasCorta<br/>EstrategiaRutaSeguraLluvia"]
        Rut["EstrategiaTransporte<br/>ModoCarro · ModoMoto · ModoBicicleta<br/>ModoTransportePublico · ModoPeaton"]
        Enr["EnrutadorVialReal"]
        Ruta["RutaReal<br/>PasoRutaReal"]
        GeoNom["GeocodificadorNominatim"]
    end

    App --> Repo
    Map --> App
    App --> Enr
    App --> GeoNom
    Enr --> Rut
    Enr --> Ruta
    Enr --> Ev
    Enr --> Geo
    Repo --> GeoJSON
    Repo --> Red
    Repo --> Ev
    Repo --> Geo
    Repo <--> Storage
    Red --> Str
    Red --> Ev
    Ev --> Geo
    Red --> Geo
```

**Regla de dependencia:** el dominio no importa React, Leaflet ni
`localStorage`. La interfaz y el repositorio dependen del dominio, nunca al
contrario.

> `src/domain/geodesia/Geodesia.ts` es un módulo legado que no se importa en
> ninguna parte del proyecto y no forma parte del modelo activo. Las clases
> vigentes son las de `Coordenada.ts` y `TransformadorGeodesico.ts`.

---

## 2. Diagrama de clases del dominio

### 2.1 Leyenda

| Símbolo | Significado |
| --- | --- |
| `+` | `public` |
| `-` | `private` |
| `#` | `protected` |
| `$` | miembro estático |
| `<<abstract>>` | clase abstracta no instanciable |
| `<<interface>>` | contrato implementado por clases concretas |
| `*--` | composición (el todo controla el ciclo de vida de la parte) |
| `o--` | agregación / asociación (la parte puede existir sin el todo) |
| `<|--` | herencia |
| `<|..` | implementación de interfaz |
| `..>` | dependencia de uso |

### 2.2 Diagrama principal

```mermaid
classDiagram
    direction LR

    class Coordenada {
        <<Value Object>>
        +LATITUD_MINIMA_BOGOTA number$
        +LATITUD_MAXIMA_BOGOTA number$
        +LONGITUD_MINIMA_BOGOTA number$
        +LONGITUD_MAXIMA_BOGOTA number$
        +COTA_POR_DEFECTO number$
        -_latitud number
        -_longitud number
        -_cotaOrto number
        +Coordenada(latitud number, longitud number, cotaOrto number)
        +latitud number
        +longitud number
        +cotaOrto number
        +toArray() number[]
        +toLatLng() number[]
        -validarNumeroFinito(valor number, nombre string) void
    }

    class TransformadorGeodesico {
        +proyectar(coordenada Coordenada, sistema SistemaProyeccion) PuntoProyectado
        +aOrigenNacional(coordenada Coordenada) PuntoProyectado
        +aMagnaBogota(coordenada Coordenada) PuntoProyectado
        +calcularDistanciaPlanaMetros(origen Coordenada, destino Coordenada) number
        +calcularDiferenciaAltimetrica(origen Coordenada, destino Coordenada) number
        +calcularPendienteLongitudinal(origen Coordenada, destino Coordenada) number
    }

    class EventoHidrico {
        <<abstract>>
        #_id string
        #_ubicacion Coordenada
        #_fechaReporte Date
        #_severidad SeveridadEvento
        #_activo boolean
        #EventoHidrico(id string, ubicacion Coordenada, fechaReporte Date, severidad SeveridadEvento, activo boolean)
        +id string
        +ubicacion Coordenada
        +fechaReporte Date
        +severidad SeveridadEvento
        +activo boolean
        +etiquetaSeveridad string
        +alternarActivo() void
        +calcularRadioAfectacionMetros() number
        +calcularPenalizacionRuta() number
        +obtenerTipo() string
    }

    class EncharcamientoVia {
        -_tiranteAguaCm number
        +EncharcamientoVia(id string, ubicacion Coordenada, fechaReporte Date, severidad SeveridadEvento, tiranteAguaCm number, activo boolean)
        +tiranteAguaCm number
        +calcularRadioAfectacionMetros() number
        +calcularPenalizacionRuta() number
        +obtenerTipo() string
    }

    class SumideroObstruido {
        -_porcentajeObstruccion number
        -_codigoSumideroIDECA string
        +SumideroObstruido(id string, ubicacion Coordenada, fechaReporte Date, severidad SeveridadEvento, porcentajeObstruccion number, codigoSumideroIDECA string, activo boolean)
        +porcentajeObstruccion number
        +codigoSumideroIDECA string
        +calcularRadioAfectacionMetros() number
        +calcularPenalizacionRuta() number
        +obtenerTipo() string
    }

    class DesbordamientoCanal {
        -_cuerpoAgua string
        +DesbordamientoCanal(id string, ubicacion Coordenada, fechaReporte Date, severidad SeveridadEvento, cuerpoAgua string, activo boolean)
        +cuerpoAgua string
        +calcularRadioAfectacionMetros() number
        +calcularPenalizacionRuta() number
        +obtenerTipo() string
    }

    class NodoVial {
        -_id string
        -_coordenada Coordenada
        +NodoVial(coordenada Coordenada, id string)
        +generarId(coordenada Coordenada) string$
        +id string
        +coordenada Coordenada
        +latitud number
        +longitud number
    }

    class TramoVial {
        -_id string
        -_nombreVia string
        -_nodoInicio Coordenada
        -_nodoFin Coordenada
        -_tipoVia TipoVia
        -_transformador TransformadorGeodesico
        -_eventosAsociados EventoHidrico[]
        -_longitudMetros number
        -_pendientePorcentaje number
        +TramoVial(id string, nombreVia string, nodoInicio Coordenada, nodoFin Coordenada, tipoVia TipoVia, eventosAsociados EventoHidrico[], transformador TransformadorGeodesico)
        +id string
        +nombreVia string
        +nodoInicio Coordenada
        +nodoFin Coordenada
        +tipoVia TipoVia
        +longitudMetros number
        +pendientePorcentaje number
        +eventosAsociados EventoHidrico[]
        +eventosActivos EventoHidrico[]
        +agregarEvento(evento EventoHidrico) void
        +removerEvento(idEvento string) void
        +tieneEventosActivos() boolean
        +distanciaAPuntoMetros(punto Coordenada) number
        +calcularIndiceVulnerabilidad() number
    }

    class GrafoVialBogota {
        -_nodos Map~string,NodoVial~
        -_tramos Map~string,TramoVial~
        -_adyacencias Map~string,Arista[]~
        -_transformador TransformadorGeodesico
        +GrafoVialBogota(tramosIniciales TramoVial[], transformador TransformadorGeodesico)
        +agregarTramo(tramo TramoVial) void
        +obtenerNodos() NodoVial[]
        +obtenerTramos() TramoVial[]
        +obtenerTramo(id string) TramoVial
        +encontrarNodoCercano(coordenada Coordenada) NodoVial
        +asociarEventoAlTramoMasCercano(evento EventoHidrico) TramoVial
        +calcularRutaOptima(origen Coordenada, destino Coordenada, modo ModoRuta) ResultadoRuta
        -registrarNodo(coordenada Coordenada) NodoVial
        -obtenerAdyacencia(idNodo string) Arista[]
        -obtenerNodoDeMenorCosto(noVisitados ReadonlySet~string~, distancias ReadonlyMap~string,number~) string
    }

    class EstrategiaCostoRuta {
        <<interface>>
        +modo ModoRuta
        +calcularCosto(tramo TramoVial) number
    }

    class EstrategiaRutaMasCorta {
        +modo ModoRuta
        +calcularCosto(tramo TramoVial) number
    }

    class EstrategiaRutaSeguraLluvia {
        +modo ModoRuta
        +calcularCosto(tramo TramoVial) number
    }

    class ModoRuta {
        <<type alias + const>>
        RUTA_MAS_CORTA
        RUTA_SEGURA_LLUVIA
    }

    class ResultadoRuta {
        <<interface>>
        +tramos TramoVial[]
        +nodosRuta Coordenada[]
        +distanciaTotalMetros number
        +costoTotal number
        +modo ModoRuta
        +eventosActivos EventoHidrico[]
    }

    class EstrategiaTransporte {
        <<abstract>>
        -_id ModoTransporteId
        -_etiqueta string
        -_perfilOSRM PerfilOSRM
        -_velocidadPromedioKmh number
        -_tiranteMaximoCm number
        -_color string
        -_factorTransito number
        +puedeTransitarEvento(evento EventoHidrico) boolean
        +calcularTiempoMinutos(distanciaMetros number, eventosCruzados number) number
        +puntajePreferencia(geometria Coordenada[], transformador TransformadorGeodesico) number
    }

    class ModoCarro {
        +perfilOSRM = driving
        +tiranteMaximoCm = 18
    }

    class ModoMoto {
        +perfilOSRM = driving
        +tiranteMaximoCm = 8
    }

    class ModoBicicleta {
        +perfilOSRM = cycling
        +tiranteMaximoCm = 3
    }

    class ModoTransportePublico {
        +perfilOSRM = driving
        +tiranteMaximoCm = 15
        +corredoresTroncales CorredorTroncal[]
    }

    class ModoPeaton {
        +perfilOSRM = foot
        +tiranteMaximoCm = 0
    }

    class ConflictoHidrico {
        +evento EventoHidrico
        +distanciaMetros number
        +bloqueada boolean
    }

    class RutaReal {
        -_geometria Coordenada[]
        -_distanciaMetros number
        -_estrategia EstrategiaTransporte
        -_pasos PasoRutaReal[]
        -_conflictos ConflictoHidrico[]
        -_waypoints Coordenada[]
        +tiempoMinutos number
        +eventosActivos EventoHidrico[]
        +eventosBloqueantes EventoHidrico[]
        +firmaGeometria string
    }

    class EnrutadorVialReal {
        -_transformador TransformadorGeodesico
        -_resolverCota Function
        +calcularRutas(origen, destino, estrategia, eventos) Promise
        -_consultarOSRM(...) Promise
        -_detectarConflictos(...) ConflictoHidrico[]
        -_calcularWaypoint(...) Coordenada
    }

    class GeocodificadorNominatim {
        -_ultimaConsulta number
        +buscar(texto string) Promise
        +reversa(latitud number, longitud number) Promise
    }

    EstrategiaTransporte <|-- ModoCarro
    EstrategiaTransporte <|-- ModoMoto
    EstrategiaTransporte <|-- ModoBicicleta
    EstrategiaTransporte <|-- ModoTransportePublico
    EstrategiaTransporte <|-- ModoPeaton

    EnrutadorVialReal ..> EstrategiaTransporte : consulta perfil y tolerancia
    EnrutadorVialReal ..> RutaReal : construye
    EnrutadorVialReal ..> EventoHidrico : detecta conflictos
    EnrutadorVialReal ..> Coordenada : proyecta vértices
    RutaReal *-- "1" EstrategiaTransporte : _estrategia
    RutaReal o-- "0..*" ConflictoHidrico : _conflictos
    ConflictoHidrico --> "1" EventoHidrico : evento
    GeocodificadorNominatim ..> Coordenada : produce

    EventoHidrico <|-- EncharcamientoVia
    EventoHidrico <|-- SumideroObstruido
    EventoHidrico <|-- DesbordamientoCanal

    EventoHidrico *-- "1" Coordenada : _ubicacion
    NodoVial *-- "1" Coordenada : _coordenada
    TramoVial *-- "2" Coordenada : nodoInicio / nodoFin
    TramoVial *-- "1" TransformadorGeodesico : _transformador
    TramoVial o-- "0..*" EventoHidrico : _eventosAsociados

    GrafoVialBogota *-- "1" TransformadorGeodesico : _transformador
    GrafoVialBogota o-- "0..*" NodoVial : _nodos
    GrafoVialBogota o-- "0..*" TramoVial : _tramos
    GrafoVialBogota ..> ResultadoRuta : produce
    GrafoVialBogota ..> EstrategiaCostoRuta : delega el costo
    GrafoVialBogota ..> ModoRuta : selecciona

    EstrategiaCostoRuta <|.. EstrategiaRutaMasCorta
    EstrategiaCostoRuta <|.. EstrategiaRutaSeguraLluvia
    EstrategiaCostoRuta ..> TramoVial : valora
    EstrategiaCostoRuta ..> ModoRuta : identifica

    TransformadorGeodesico ..> Coordenada : proyecta
    TramoVial ..> TransformadorGeodesico : calcula longitud y pendiente
    TramoVial ..> EventoHidrico : consulta penalización
```

### 2.3 Tipos de apoyo del dominio

| Tipo | Archivo | Definición |
| --- | --- | --- |
| `SeveridadEvento` | `eventos/EventoHidrico.ts` | `1 \| 2 \| 3` |
| `TipoVia` | `red/TramoVial.ts` | `'Arterial' \| 'Intermedia' \| 'Local'` |
| `ModoRuta` | `red/ModoRuta.ts` | `'RUTA_MAS_CORTA' \| 'RUTA_SEGURA_LLUVIA'` |
| `ModoTransporteId` | `rutas/EstrategiaTransporte.ts` | `'carro' \| 'moto' \| 'bicicleta' \| 'transporte-publico' \| 'peaton'` |
| `PerfilOSRM` | `rutas/EstrategiaTransporte.ts` | `'driving' \| 'cycling' \| 'foot'` |
| `ParametrosRutaReal` | `rutas/RutaReal.ts` | Entrada inmutable que construye una `RutaReal`. |
| `ConflictoHidrico` | `rutas/RutaReal.ts` | Evento, distancia al recorrido y si bloquea el modo. |
| `PuntoProyectado` | `geodesia/TransformadorGeodesico.ts` | `{ x: number; y: number }` |
| `SistemaProyeccion` | `geodesia/TransformadorGeodesico.ts` | `'ORIGEN_NACIONAL' \| 'BOGOTA'` |
| `Arista` | `red/GrafoVialBogota.ts` | `{ nodoId: string; tramo: TramoVial }` (privado del módulo) |
| `PasoRuta` | `red/GrafoVialBogota.ts` | `{ nodoId: string; tramo: TramoVial }` (privado del módulo) |
| `ResultadoRuta` | `red/GrafoVialBogota.ts` | Interfaz pública que devuelve Dijkstra. |

`ModoRuta` se modela como unión de strings más un `const object` —no como
`enum`— porque el proyecto compila con `erasableSyntaxOnly`, que prohíbe
construcciones de TypeScript que generan código en tiempo de ejecución.

---

## 3. Catálogo de clases del dominio

### 3.1 `Coordenada` — Value Object inmutable

**Archivo:** `src/domain/geodesia/Coordenada.ts`

| Miembro | Tipo | Visibilidad | Descripción |
| --- | --- | --- | --- |
| `LATITUD_MINIMA_BOGOTA` | `number` | `public static readonly` | `4.45` |
| `LATITUD_MAXIMA_BOGOTA` | `number` | `public static readonly` | `4.85` |
| `LONGITUD_MINIMA_BOGOTA` | `number` | `public static readonly` | `-74.25` |
| `LONGITUD_MAXIMA_BOGOTA` | `number` | `public static readonly` | `-73.98` |
| `COTA_POR_DEFECTO` | `number` | `public static readonly` | `2600` |
| `_latitud` | `number` | `private readonly` | Latitud WGS84 validada. |
| `_longitud` | `number` | `private readonly` | Longitud WGS84 validada. |
| `_cotaOrto` | `number` | `private readonly` | Cota ortométrica en m.s.n.m. |
| `constructor` | — | `public` | Valida números finitos y el rectángulo de Bogotá. |
| `latitud`, `longitud`, `cotaOrto` | `number` | `public get` | Lectura de solo lectura. |
| `toArray()` | `[number, number]` | `public` | `[longitud, latitud]` para `proj4` y GeoJSON. |
| `toLatLng()` | `[number, number]` | `public` | `[latitud, longitud]` para Leaflet. |
| `validarNumeroFinito` | `void` | `private` | Rechaza `NaN` e `Infinity` con `TypeError`. |

**Invariantes**

- Latitud en `[4.45, 4.85]`.
- Longitud en `[-74.25, -73.98]`.
- Cota finita; por defecto `2600`.
- Cualquier violación lanza `RangeError` o `TypeError` antes de crear el
  objeto. No existen setters: una instancia siempre es válida.

### 3.2 `TransformadorGeodesico` — servicio de geodesia

**Archivo:** `src/domain/geodesia/TransformadorGeodesico.ts`

| Método | Retorno | Descripción |
| --- | --- | --- |
| `proyectar(coordenada, sistema)` | `PuntoProyectado` | Transforma `EPSG:4326` al sistema indicado con `proj4`. |
| `aOrigenNacional(coordenada)` | `PuntoProyectado` | Atajo a `EPSG:9377`. |
| `aMagnaBogota(coordenada)` | `PuntoProyectado` | Atajo a `EPSG:3116`. |
| `calcularDistanciaPlanaMetros(origen, destino)` | `number` | Distancia euclidiana en el plano `EPSG:9377`. |
| `calcularDiferenciaAltimetrica(origen, destino)` | `number` | `cotaDestino − cotaOrigen` (con signo). |
| `calcularPendienteLongitudinal(origen, destino)` | `number` | Pendiente en porcentaje; `0` si la distancia es despreciable. |

`proyectar` lanza `Error` si `proj4` devuelve coordenadas no finitas.

### 3.3 `EventoHidrico` — clase abstracta

**Archivo:** `src/domain/eventos/EventoHidrico.ts`

| Miembro | Tipo | Visibilidad | Descripción |
| --- | --- | --- | --- |
| `_id` | `string` | `protected readonly` | Identificador único no vacío. |
| `_ubicacion` | `Coordenada` | `protected readonly` | Punto WGS84 del evento. |
| `_fechaReporte` | `Date` | `protected readonly` | Fecha válida. |
| `_severidad` | `SeveridadEvento` | `protected readonly` | `1`, `2` o `3`. |
| `_activo` | `boolean` | `protected` | Estado mutable. |
| `constructor` | — | `protected` | Solo invocable por subclases. |
| `id`, `ubicacion`, `fechaReporte`, `severidad`, `activo` | — | `public get` | Acceso de solo lectura. |
| `activo` | `boolean` | `public set` | Permite resolver o reactivar el evento. |
| `etiquetaSeveridad` | `string` | `public get` | `Baja`, `Media` o `Alta`. |
| `alternarActivo()` | `void` | `public` | Invierte `_activo`. |
| `calcularRadioAfectacionMetros()` | `number` | `public abstract` | Implementación obligatoria. |
| `calcularPenalizacionRuta()` | `number` | `public abstract` | Implementación obligatoria. |
| `obtenerTipo()` | `string` | `public abstract` | Etiqueta legible para la UI. |

**Validaciones del constructor:** `id` no vacío, fecha válida y severidad en
`{1, 2, 3}`.

### 3.4 Subclases de evento

#### `EncharcamientoVia`

**Archivo:** `src/domain/eventos/EncharcamientoVia.ts`

| Miembro | Tipo | Visibilidad |
| --- | --- | --- |
| `_tiranteAguaCm` | `number` | `private readonly` |
| `tiranteAguaCm` | `number` | `public get` |
| `calcularRadioAfectacionMetros()` | `number` | `public` |
| `calcularPenalizacionRuta()` | `number` | `public` |
| `obtenerTipo()` | `string` | `public` |

Valida que el tirante sea finito y `≥ 0`.

```text
radio = min(220, 18 + 2.4 · tiranteCm + 14 · severidad)
penalización = 0                              si !activo
             = 60 · severidad + 16 · tirante   si activo
tipo = "Encharcamiento en vía"
```

#### `SumideroObstruido`

**Archivo:** `src/domain/eventos/SumideroObstruido.ts`

| Miembro | Tipo | Visibilidad |
| --- | --- | --- |
| `_porcentajeObstruccion` | `number` | `private readonly` |
| `_codigoSumideroIDECA` | `string` | `private readonly` |
| `porcentajeObstruccion` | `number` | `public get` |
| `codigoSumideroIDECA` | `string` | `public get` |
| `calcularRadioAfectacionMetros()` | `number` | `public` |
| `calcularPenalizacionRuta()` | `number` | `public` |
| `obtenerTipo()` | `string` | `public` |

Valida obstrucción en `[0, 100]` y código IDECA no vacío (se almacena con
`trim()`).

```text
radio = min(180, 18 + 0.9 · obstrucción + 12 · severidad)
penalización = 0                                 si !activo
             = 70 · severidad + 3 · obstrucción   si activo
tipo = "Sumidero obstruido"
```

#### `DesbordamientoCanal`

**Archivo:** `src/domain/eventos/DesbordamientoCanal.ts`

| Miembro | Tipo | Visibilidad |
| --- | --- | --- |
| `_cuerpoAgua` | `string` | `private readonly` |
| `cuerpoAgua` | `string` | `public get` |
| `calcularRadioAfectacionMetros()` | `number` | `public` |
| `calcularPenalizacionRuta()` | `number` | `public` |
| `obtenerTipo()` | `string` | `public` |

Valida que el cuerpo de agua no esté vacío (se almacena con `trim()`).

```text
radio = min(520, 90 + 95 · severidad)
penalización = 0                      si !activo
             = 180 · severidad + 120  si activo
tipo = "Desbordamiento de canal"
```

### 3.5 `NodoVial` — entidad de la malla vial

**Archivo:** `src/domain/red/NodoVial.ts`

| Miembro | Tipo | Visibilidad | Descripción |
| --- | --- | --- | --- |
| `_id` | `string` | `private readonly` | Identidad estable. |
| `_coordenada` | `Coordenada` | `private readonly` | Ubicación y cota. |
| `constructor` | — | `public` | Genera el id si no se recibe. |
| `generarId` | `string` | `public static` | `N-{latitud}-{longitud}` con 6 decimales. |
| `id`, `coordenada`, `latitud`, `longitud` | — | `public get` | Lectura. |

La identidad se deriva de la coordenada para que dos tramos que compartan el
mismo punto reutilicen el mismo nodo en el grafo.

### 3.6 `TramoVial` — segmento de vía

**Archivo:** `src/domain/red/TramoVial.ts`

| Miembro | Tipo | Visibilidad | Descripción |
| --- | --- | --- | --- |
| `_id` | `string` | `private readonly` | Identificador único. |
| `_nombreVia` | `string` | `private readonly` | Nombre legible. |
| `_nodoInicio` | `Coordenada` | `private readonly` | Extremo inicial. |
| `_nodoFin` | `Coordenada` | `private readonly` | Extremo final. |
| `_tipoVia` | `TipoVia` | `private readonly` | Arterial, Intermedia o Local. |
| `_transformador` | `TransformadorGeodesico` | `private readonly` | Servicio compuesto. |
| `_eventosAsociados` | `EventoHidrico[]` | `private` | Colección mutable. |
| `_longitudMetros` | `number` | `private readonly` | Calculada en el constructor. |
| `_pendientePorcentaje` | `number` | `private readonly` | Calculada en el constructor. |

| Método | Retorno | Descripción |
| --- | --- | --- |
| `eventosAsociados` | `EventoHidrico[]` | Copia defensiva del arreglo. |
| `eventosActivos` | `EventoHidrico[]` | Filtra `evento.activo`. |
| `agregarEvento(evento)` | `void` | Evita duplicados por `id`. |
| `removerEvento(idEvento)` | `void` | Reemplaza el arreglo sin el evento. |
| `tieneEventosActivos()` | `boolean` | Verificación rápida. |
| `distanciaAPuntoMetros(punto)` | `number` | Distancia punto–segmento en `EPSG:9377`. |
| `calcularIndiceVulnerabilidad()` | `number` | Índice entero `0–100`. |

**Distancia punto–segmento:** proyecta el punto y ambos extremos a
`EPSG:9377`, calcula el parámetro `t` acotado a `[0, 1]` y mide la distancia
euclidiana a la proyección.

**Índice de vulnerabilidad**

```text
índice = 0
si |m| < 0.5  → índice += 42
si |m| < 1.0  → índice += 24
si |m| < 2.0  → índice += 10
si tipo = Arterial   → índice += 6
si tipo = Intermedia → índice += 3
por cada evento activo:
    índice += 9 · severidad
    índice += min(22, penalización / 30)
resultado = round(clamp(índice, 0, 100))
```

### 3.7 `GrafoVialBogota` — grafo no dirigido y Dijkstra

**Archivo:** `src/domain/red/GrafoVialBogota.ts`

| Miembro | Tipo | Visibilidad | Descripción |
| --- | --- | --- | --- |
| `_nodos` | `Map<string, NodoVial>` | `private readonly` | Nodos indexados por id. |
| `_tramos` | `Map<string, TramoVial>` | `private readonly` | Tramos indexados por id. |
| `_adyacencias` | `Map<string, Arista[]>` | `private readonly` | Lista de adyacencia. |
| `_transformador` | `TransformadorGeodesico` | `private readonly` | Distancias geodésicas. |

| Método | Retorno | Descripción |
| --- | --- | --- |
| `constructor(tramosIniciales, transformador)` | — | Registra los tramos recibidos. |
| `agregarTramo(tramo)` | `void` | Rechaza ids duplicados y crea aristas en ambos sentidos. |
| `obtenerNodos()` | `NodoVial[]` | Copia de los nodos. |
| `obtenerTramos()` | `TramoVial[]` | Copia de los tramos. |
| `obtenerTramo(id)` | `TramoVial \| undefined` | Búsqueda por id. |
| `encontrarNodoCercano(coordenada)` | `NodoVial \| null` | Mínima distancia plana. |
| `asociarEventoAlTramoMasCercano(evento)` | `TramoVial \| null` | Usa distancia punto–segmento y agrega el evento. |
| `calcularRutaOptima(origen, destino, modo)` | `ResultadoRuta \| null` | Dijkstra con la estrategia del modo. |
| `registrarNodo(coordenada)` | `NodoVial` | `private`; reutiliza nodos existentes. |
| `obtenerAdyacencia(idNodo)` | `Arista[]` | `private`; lanza si el nodo no existe. |
| `obtenerNodoDeMenorCosto(noVisitados, distancias)` | `string \| null` | `private`; selección lineal del siguiente nodo. |

Complejidad: **O(V² + E)** por la búsqueda lineal del nodo de menor costo, con
`V` nodos y `E` aristas. Para la red actual de la aplicación (54 nodos, 76 tramos) es
más que suficiente.

### 3.8 Estrategias de costo (patrón Strategy)

**Archivo:** `src/domain/red/estrategias/EstrategiaCostoRuta.ts`

```ts
export interface EstrategiaCostoRuta {
  readonly modo: ModoRuta;
  calcularCosto(tramo: TramoVial): number;
}
```

| Implementación | `modo` | Fórmula |
| --- | --- | --- |
| `EstrategiaRutaMasCorta` | `RUTA_MAS_CORTA` | `tramo.longitudMetros` |
| `EstrategiaRutaSeguraLluvia` | `RUTA_SEGURA_LLUVIA` | `longitud · factorPendiente + Σ penalización(eventos activos)` |

```text
factorPendiente = 1.8  si |pendiente| < 0.5 %
                  1.2  si |pendiente| < 1.0 %
                  1.0  en otro caso
```

La fábrica `obtenerEstrategia(modo)` devuelve una instancia nueva de la
estrategia correspondiente. `GrafoVialBogota` solo conoce la interfaz; no sabe
cómo se pondera cada modo.

### 3.9 `ModoRuta` — unión de strings

**Archivo:** `src/domain/red/ModoRuta.ts`

```ts
export type ModoRuta = 'RUTA_MAS_CORTA' | 'RUTA_SEGURA_LLUVIA';

export const ModoRuta = {
  RUTA_MAS_CORTA: 'RUTA_MAS_CORTA',
  RUTA_SEGURA_LLUVIA: 'RUTA_SEGURA_LLUVIA',
} as const satisfies Record<string, ModoRuta>;
```

Se evita `enum` para cumplir `erasableSyntaxOnly`. `ETIQUETAS_MODO` centraliza
las etiquetas legibles usadas por la interfaz.

### 3.10 `EstrategiaTransporte` — clase abstracta (patrón Strategy)

**Archivo:** `src/domain/rutas/EstrategiaTransporte.ts`

Modela un modo de transporte y encapsula sus reglas de enrutamiento. Tiene
constructor `protected`, campos `private readonly` y cinco subclases concretas.
`EnrutadorVialReal` depende solo de esta abstracción; nunca pregunta por el
modo con condicionales.

| Miembro | Tipo | Visibilidad | Descripción |
| --- | --- | --- | --- |
| `_id` | `ModoTransporteId` | `private readonly` | Identificador del modo. |
| `_perfilOSRM` | `PerfilOSRM` | `private readonly` | Perfil vial enviado a OSRM. |
| `_velocidadPromedioKmh` | `number` | `private readonly` | Velocidad para estimar el tiempo. |
| `_tiranteMaximoCm` | `number` | `private readonly` | Profundidad máxima que el modo tolera. |
| `_color` | `string` | `private readonly` | Color de la ruta segura en el mapa. |
| `_factorTransito` | `number` | `private readonly` | Demora adicional por semáforos y tráfico. |
| `_minutosPorEvento` | `number` | `private readonly` | Demora al cruzar un evento. |
| `_priorizaTroncales` | `boolean` | `private readonly` | Activa la preferencia por troncales. |

| Método | Retorno | Descripción |
| --- | --- | --- |
| `constructor(parametros)` | — | `protected`; valida velocidad y tirante. |
| `puedeTransitarEvento(evento)` | `boolean` | Polimórfico: los encharcamientos se comparan con el tirante; sumideros y desbordamientos bloquean todos los modos. |
| `calcularTiempoMinutos(distancia, eventos)` | `number` | Aplica velocidad, factor de tránsito y demora por evento. |
| `puntajePreferencia(geometria, transformador)` | `number` | Puntaje de cercanía a corredores preferidos; por defecto `0`. |
| `corredoresTroncales` | `CorredorTroncal[]` | Getter; solo el modo público devuelve corredores. |

| Subclase | Perfil OSRM | Velocidad | Tirante máximo | Prioriza troncales |
| --- | --- | --- | --- | --- |
| `ModoCarro` | `driving` | 24 km/h | 18 cm | No |
| `ModoMoto` | `driving` | 29 km/h | 8 cm | No |
| `ModoBicicleta` | `cycling` | 15 km/h | 3 cm | No |
| `ModoTransportePublico` | `driving` | 21 km/h | 15 cm | Sí |
| `ModoPeaton` | `foot` | 5 km/h | 0 cm | No |

```text
tiempo = (distancia / (velocidadKmh × 1000 / 60)) × factorTransito
       + eventosCruzados × minutosPorEvento
```

La fábrica `obtenerEstrategiaTransporte(modo)` se apoya en
`ESTRATEGIAS_TRANSPORTE` y devuelve la instancia correspondiente.

### 3.11 `EnrutadorVialReal` — servicio de enrutamiento con OSRM

**Archivo:** `src/domain/rutas/EnrutadorVialReal.ts`

Servicio sin estado de sesión que consulta el servidor público de OSRM. Recibe
un `TransformadorGeodesico` para proyectar los vértices y un `resolverCota`
opcional para estimar la altura de cada punto desde la red local.

| Miembro | Tipo | Visibilidad | Descripción |
| --- | --- | --- | --- |
| `_transformador` | `TransformadorGeodesico` | `private readonly` | Convierte latitud/longitud a EPSG:9377. |
| `_resolverCota` | `(lat, lon) => number` | `private readonly` | Cota aproximada para cada vértice. |

| Método | Retorno | Descripción |
| --- | --- | --- |
| `calcularRutas(origen, destino, estrategia, eventos)` | `Promise<{ tradicional, segura }>` | Consulta OSRM y construye ambas rutas. |
| `_consultarOSRM(...)` | `Promise<RespuestaOSRM>` | Solicita `/route/v1/` con `alternatives=true`. |
| `_detectarConflictos(...)` | `ConflictoHidrico[]` | Compara cada evento activo con la polilínea. |
| `_calcularWaypoint(...)` | `Coordenada \| null` | Usa `/nearest/v1/` para bordear una zona bloqueada. |

La consulta principal es:

```text
GET https://router.project-osrm.org/route/v1/{perfil}/{lon1},{lat1};{lon2},{lat2}
    ?overview=full&geometries=geojson&alternatives=true
```

`perfil` es `driving`, `cycling` o `foot` según la estrategia. La ruta
tradicional se elige por menor distancia entre las alternativas. La ruta segura
sigue este orden:

1. Preferir una alternativa sin conflictos hidráulicos.
2. Si todas tienen conflictos, preferir una sin eventos bloqueantes.
3. Calcular un waypoint al costado de la zona afectada con `/nearest/v1/` y
   volver a solicitar `/route/v1/` pasando por ese punto.
4. Como último recurso, mostrar la alternativa menos afectada y añadir una
   advertencia visible.

Cada vértice GeoJSON de OSRM se convierte a `Coordenada` con cota estimada. La
detección de conflictos usa `calcularRadioAfectacionMetros()` del evento y
`estrategia.puedeTransitarEvento(evento)` para decidir si el cruce es seguro.

### 3.12 `RutaReal` — resultado inmutable de una ruta

**Archivo:** `src/domain/rutas/RutaReal.ts`

| Miembro | Tipo | Descripción |
| --- | --- | --- |
| `_geometria` | `Coordenada[]` | Polilínea GeoJSON completa. |
| `_distanciaMetros` | `number` | Distancia real devuelta por OSRM. |
| `_duracionSegundos` | `number` | Duración base de OSRM. |
| `_estrategia` | `EstrategiaTransporte` | Modo que originó la ruta. |
| `_pasos` | `PasoRutaReal[]` | Indicaciones traducidas al español. |
| `_conflictos` | `ConflictoHidrico[]` | Eventos activos dentro del radio de afectación. |
| `_camino` | `'tradicional' \| 'segura'` | Tipo de ruta dibujada. |
| `_waypoints` | `Coordenada[]` | Desvíos usados para esquivar conflictos. |
| `_advertencias` | `string[]` | Mensajes cuando no fue posible evitar todos los eventos. |

`PasoRutaReal` traduce maniobras (`depart`, `turn`, `roundabout`, `arrive`,
etc.) y modificadores (`left`, `right`, `straight`, `uturn`) al español.
`RutaReal` expone `eventosActivos`, `eventosBloqueantes`, `tiempoMinutos`,
`color`, `etiqueta` y `firmaGeometria` para comparar rutas sin duplicar lógica
en React.

### 3.13 `GeocodificadorNominatim` — direcciones y coordenadas

**Archivo:** `src/domain/rutas/GeocodificadorNominatim.ts`

| Método | Retorno | Descripción |
| --- | --- | --- |
| `buscar(texto)` | `Promise<ResultadoGeocodificacion[]>` | Busca lugares dentro del `viewbox` de Bogotá. |
| `reversa(latitud, longitud)` | `Promise<ResultadoGeocodificacion \| null>` | Convierte coordenadas en una dirección legible. |

```text
GET https://nominatim.openstreetmap.org/search
    ?format=json&viewbox=-74.25,4.85,-73.98,4.45&bounded=1&q=...

GET https://nominatim.openstreetmap.org/reverse
    ?format=json&lat=...&lon=...
```

El servicio mantiene una pausa mínima de 1,1 s entre consultas para respetar
las políticas de uso de Nominatim. La interfaz consume el singleton
`geocodificadorNominatim`.

---

## 4. Relaciones entre clases

| Origen | Relación | Destino | Multiplicidad | Justificación |
| --- | --- | --- | --- | --- |
| `EncharcamientoVia` | herencia | `EventoHidrico` | — | Reutiliza id, ubicación, fecha, severidad y estado. |
| `SumideroObstruido` | herencia | `EventoHidrico` | — | Igual que la anterior. |
| `DesbordamientoCanal` | herencia | `EventoHidrico` | — | Igual que la anterior. |
| `EventoHidrico` | composición | `Coordenada` | `1` | Un evento no existe sin ubicación. |
| `NodoVial` | composición | `Coordenada` | `1` | La identidad del nodo deriva de su coordenada. |
| `TramoVial` | composición | `Coordenada` | `2` | Inicio y fin definen el segmento. |
| `TramoVial` | composición | `TransformadorGeodesico` | `1` | El tramo delega longitud y pendiente. |
| `TramoVial` | agregación | `EventoHidrico` | `0..*` | Un evento puede existir y reasociarse; el tramo solo lo referencia. |
| `GrafoVialBogota` | composición | `TransformadorGeodesico` | `1` | Necesario para distancias y nodo cercano. |
| `GrafoVialBogota` | agregación | `NodoVial` | `0..*` | El grafo indexa nodos compartidos por varios tramos. |
| `GrafoVialBogota` | agregación | `TramoVial` | `0..*` | El grafo administra los tramos recibidos. |
| `GrafoVialBogota` | dependencia | `EstrategiaCostoRuta` | — | Dijkstra delega el peso de cada arista. |
| `GrafoVialBogota` | dependencia | `ModoRuta` | — | Selecciona la estrategia. |
| `GrafoVialBogota` | dependencia | `ResultadoRuta` | — | Construye el resultado. |
| `EstrategiaRutaMasCorta` | implementación | `EstrategiaCostoRuta` | — | Cumple el contrato. |
| `EstrategiaRutaSeguraLluvia` | implementación | `EstrategiaCostoRuta` | — | Cumple el contrato. |
| `EstrategiaCostoRuta` | dependencia | `TramoVial` | — | Lee longitud, pendiente y eventos activos. |
| `EstrategiaTransporte` | herencia | `ModoCarro`, `ModoMoto`, `ModoBicicleta`, `ModoTransportePublico`, `ModoPeaton` | — | Cada modo concreto define perfil, velocidad y tolerancia. |
| `EnrutadorVialReal` | dependencia | `EstrategiaTransporte` | — | Consulta perfil OSRM, tirante y prioridad de troncales. |
| `EnrutadorVialReal` | dependencia | `RutaReal` | — | Construye el resultado inmutable de cada camino. |
| `EnrutadorVialReal` | dependencia | `EventoHidrico` | `0..*` | Detecta conflictos y bloqueos sobre la polilínea. |
| `RutaReal` | composición | `EstrategiaTransporte` | `1` | La ruta no existe sin el modo que la originó. |
| `RutaReal` | agregación | `ConflictoHidrico` | `0..*` | Los conflictos referencian eventos del repositorio. |
| `ConflictoHidrico` | dependencia | `EventoHidrico` | `1` | Usa el radio y el tipo del evento. |
| `GeocodificadorNominatim` | dependencia | `Coordenada` | — | Traduce coordenadas a puntos de ruta. |
| `TransformadorGeodesico` | dependencia | `Coordenada` | — | Proyecta y compara puntos. |

> **Nota sobre composición vs. agregación:** en TypeScript no hay un mecanismo
> de ciclo de vida como en UML clásico. La distinción se usa aquí de forma
> semántica: composición cuando el objeto compuesto calcula o posee el estado
> de la parte; agregación cuando solo mantiene referencias a entidades que
> pueden compartirse.

---

## 5. Principios POO y patrones

### 5.1 Encapsulamiento

- `Coordenada` usa `private readonly` para los tres valores y valida en el
  constructor. No hay setters.
- `EventoHidrico` usa `protected` para permitir que las subclases consulten el
  estado, pero expone getters públicos. El único setter es `activo`, porque
  resolver/reactivar es una operación de negocio legítima.
- `TramoVial` calcula longitud y pendiente una sola vez en el constructor y las
  expone como getters inmutables.
- `eventosAsociados` devuelve una **copia defensiva** (`[...this._eventosAsociados]`)
  para que un consumidor no mute el arreglo interno.
- `GrafoVialBogota` mantiene `_nodos`, `_tramos` y `_adyacencias` privados; solo
  expone copias mediante `obtenerNodos()` y `obtenerTramos()`.

### 5.2 Abstracción

- `EventoHidrico` define el contrato común sin conocer los detalles de cada
  fenómeno.
- `EstrategiaCostoRuta` abstrae el cálculo del peso de una arista.
- `EstrategiaTransporte` abstrae el modo de transporte: perfil OSRM, velocidad,
  tolerancia al agua y preferencia por troncales.
- `ResultadoRuta` y `RutaReal` abstraen la salida de los dos motores de ruta.
- La interfaz pública de `RepositorioGeoespacial` oculta la persistencia, el
  parseo de GeoJSON y la notificación de observadores.

### 5.3 Herencia

```text
EventoHidrico
├── EncharcamientoVia
├── SumideroObstruido
└── DesbordamientoCanal

EstrategiaTransporte
├── ModoCarro
├── ModoMoto
├── ModoBicicleta
├── ModoTransportePublico
└── ModoPeaton
```

Las subclases de evento reutilizan el constructor protegido y añaden solo su
estado específico. Los cinco modos de transporte reutilizan el constructor
protegido de `EstrategiaTransporte` y solo cambian sus parámetros de operación.

### 5.4 Polimorfismo

Dos puntos clave:

1. **Penalización de eventos.** `EstrategiaRutaSeguraLluvia` recorre
   `tramo.eventosActivos` y llama `evento.calcularPenalizacionRuta()` sin
   preguntar el tipo concreto. Cada subclase responde con su fórmula.
2. **Costo de arista.** Dijkstra llama `estrategia.calcularCosto(tramo)` y
   obtiene un comportamiento distinto según el modo, sin condicionales dentro
   del algoritmo.
3. **Modo de transporte.** `EnrutadorVialReal` llama
   `estrategia.puedeTransitarEvento(evento)` y
   `estrategia.calcularTiempoMinutos(...)`. Carro, moto, bicicleta, transporte
   público y peatón responden distinto sin que el enrutador conozca sus clases.

### 5.5 Composición

- `TramoVial` **tiene un** `TransformadorGeodesico` y lo usa para calcular
  longitud y pendiente.
- `GrafoVialBogota` **tiene** nodos, tramos y un transformador.
- `EnrutadorVialReal` **tiene** un `TransformadorGeodesico` y un resolvedor de
  cota; usa la estrategia de transporte como colaborador externo.
- `RutaReal` **tiene** una estrategia, una polilínea, pasos, conflictos y
  waypoints.
- `RepositorioGeoespacial` **tiene** la red completa (grafo, tramos, eventos,
  puntos y transformador).

### 5.6 Patrones de diseño

| Patrón | Implementación | Beneficio |
| --- | --- | --- |
| **Strategy** | `EstrategiaCostoRuta` + dos implementaciones y `EstrategiaTransporte` + cinco modos | Cambiar el criterio de ruta o el modo de transporte sin tocar los enrutadores. |
| **Singleton (opcional)** | `RepositorioGeoespacial.obtenerInstancia()` y `geocodificadorNominatim` | Una única red y un único cliente de geocodificación; los constructores siguen públicos para pruebas. |
| **Observer** | `suscribir()` / `_notificar()` | La UI se actualiza cuando cambia el repositorio. |
| **Value Object** | `Coordenada` | Igualdad por valor e invariantes garantizadas. |
| **Factory Method** | `obtenerEstrategia(modo)`, `obtenerEstrategiaTransporte(modo)` y `_crearEvento(reporte, coordenada)` | Centraliza la creación según un discriminante. |
| **Repository** | `RepositorioGeoespacial` | Aísla el acceso a datos y la persistencia. |
| **Adapter** | `GeocodificadorNominatim` | Adapta la API HTTP de Nominatim al modelo `PuntoRutaGeo` de la interfaz. |

### 5.7 Principios SOLID

| Principio | Aplicación |
| --- | --- |
| **S** — Responsabilidad única | `Coordenada` valida; `TransformadorGeodesico` proyecta; `TramoVial` modela el segmento; `GrafoVialBogota` enruta en la red local; `EnrutadorVialReal` consulta OSRM. |
| **O** — Abierto/cerrado | Nuevas estrategias de costo o modos de transporte se agregan sin modificar los enrutadores. |
| **L** — Sustitución de Liskov | Cualquier `EventoHidrico` o `EstrategiaTransporte` puede usarse donde se espere la base. |
| **I** — Segregación de interfaces | `EstrategiaCostoRuta` solo exige `modo` y `calcularCosto`; `EstrategiaTransporte` agrupa solo las reglas que el enrutador necesita. |
| **D** — Inversión de dependencias | `GrafoVialBogota` depende de `EstrategiaCostoRuta` y `EnrutadorVialReal` de `EstrategiaTransporte`, no de las clases concretas. |

---

## 6. Geodesia y fórmulas

### 6.1 Sistemas de referencia

| EPSG | Nombre | Uso en el proyecto |
| --- | --- | --- |
| `4326` | WGS84 geográficas | Entrada de Leaflet, GeoJSON y reportes. |
| `9377` | MAGNA-SIRGAS / Origen Nacional (CTM12) | Distancias planas, pendientes y proyección de popups. |
| `3116` | MAGNA-SIRGAS / zona Bogotá | Proyección local alternativa. |

### 6.2 Definiciones PROJ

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

### 6.3 Transformación de datum

`proj4` recibe `[longitud, latitud]` —el orden de `Coordenada.toArray()`— y
devuelve `[x, y]` en metros:

```text
(x, y) = proj4("EPSG:4326", "EPSG:9377", [λ, φ])
```

El resultado se valida con `Number.isFinite`. Si la transformación falla, se
lanza un `Error` con las coordenadas de entrada.

### 6.4 Distancia plana

```text
d = √((x₂ − x₁)² + (y₂ − y₁)²)
```

Se calcula en `EPSG:9377`, por lo que el resultado está en metros y es
consistente para toda la sabana de Bogotá.

### 6.5 Desnivel y pendiente longitudinal

```text
Δh = cotaDestino − cotaOrigen          [m, con signo]
m  = (Δh / d) · 100                    [%]
```

- `m > 0` indica que el tramo asciende.
- `m < 0` indica que desciende.
- Si `d < 10⁻⁶ m`, la pendiente se define como `0` para evitar división por
  cero.

### 6.6 Cota en los reportes

El formulario del mapa estima la cota con el nodo vial más cercano. Si no hay
nodos, usa `Coordenada.COTA_POR_DEFECTO` (`2600`). La cota es un dato
ortométrico aproximado, no un valor de un Modelo Digital de Elevación.

---

## 7. Enrutamiento con Dijkstra y OSRM

El proyecto conserva dos motores complementarios:

- **Dijkstra** sobre la red vial sintética de la aplicación (54 nodos y 76 tramos). Se usa para
  los indicadores de la red, la malla coloreada por pendiente y eventos, y como
  referencia académica del patrón Strategy.
- **OSRM** sobre OpenStreetMap para las rutas reales que ve el ciudadano. Sigue
  calles, sentidos viales y rotondas reales, y es el motor de la calculadora de
  rutas de la interfaz.

### 7.1 Preparación del grafo

1. Cada `TramoVial` registra sus dos extremos con `registrarNodo`.
2. `NodoVial.generarId` produce una clave estable por coordenada; los tramos
   que comparten extremo reutilizan el mismo nodo.
3. Se agrega una arista en cada sentido a `_adyacencias`, lo que modela una
   malla **no dirigida**.

### 7.2 Algoritmo

```text
Entrada: origen, destino, modo
1. nodoOrigen  = encontrarNodoCercano(origen)
2. nodoDestino = encontrarNodoCercano(destino)
3. Si no existen → null
4. Si son el mismo → resultado vacío con costo 0
5. estrategia = obtenerEstrategia(modo)
6. distancias[nodoOrigen] = 0; resto = ∞
7. Mientras haya nodos no visitados:
     actual = nodo no visitado con menor distancia
     si actual = destino → salir
     para cada arista de actual:
         costo = estrategia.calcularCosto(arista.tramo)
         si distancias[actual] + costo < distancias[vecino]:
             actualizar distancia y predecesor
8. Si el destino no tiene predecesor → null
9. Reconstruir la ruta hacia atrás y devolver ResultadoRuta
```

### 7.3 Resultado

`ResultadoRuta` contiene:

- `tramos`: aristas en orden origen → destino.
- `nodosRuta`: coordenadas de los nodos visitados.
- `distanciaTotalMetros`: suma de `longitudMetros` (independiente del costo).
- `costoTotal`: valor acumulado por la estrategia.
- `modo`: estrategia utilizada.
- `eventosActivos`: eventos únicos presentes en los tramos de la ruta.

### 7.4 Comparación en la red local

`GrafoVialBogota` expone `calcularRutaOptima` y permite comparar la ruta más
corta con la ruta segura de lluvia:

```ts
const rutaTradicional = grafo.calcularRutaOptima(origen, destino, 'RUTA_MAS_CORTA');
const rutaSegura      = grafo.calcularRutaOptima(origen, destino, 'RUTA_SEGURA_LLUVIA');
```

La interfaz principal ya no usa este resultado para dibujar la ruta del
ciudadano; ahora usa OSRM. El grafo se mantiene por su valor didáctico y porque
alimenta la malla vial del mapa.

### 7.5 Enrutamiento vial real con OSRM

`App.tsx` crea un `EnrutadorVialReal` con el `TransformadorGeodesico` y un
resolver de cota basado en los tramos locales. Cuando cambian origen, destino,
modo o eventos activos, ejecuta:

```ts
const { tradicional, segura } = await enrutador.calcularRutas(
  origen,
  destino,
  estrategia,
  eventosActivos,
);
```

La petición principal usa el perfil de la estrategia:

```text
GET https://router.project-osrm.org/route/v1/{perfil}/{lon1},{lat1};{lon2},{lat2}
    ?overview=full&geometries=geojson&alternatives=true
```

Cada respuesta incluye `routes[]` con `distance`, `duration`, `geometry` y
`legs[].steps[]`. El enrutador:

1. Convierte cada par `[lon, lat]` de la polilínea GeoJSON en `Coordenada`, con
   una cota aproximada.
2. Elige la ruta tradicional como la alternativa de menor distancia.
3. Traduce los pasos de OSRM al español con `PasoRutaReal`.
4. Construye una `RutaReal` inmutable para cada camino.

### 7.6 Conflictos hidráulicos y waypoints

Para cada evento activo, el enrutador mide la distancia mínima entre el evento
y los segmentos de la polilínea. Si esa distancia es menor que
`evento.calcularRadioAfectacionMetros()`, registra un `ConflictoHidrico` con:

- `evento`: el objeto de dominio.
- `distanciaMetros`: qué tan cerca pasa la ruta.
- `bloqueada`: `true` cuando `estrategia.puedeTransitarEvento(evento)` es
  `false`.

La ruta segura se elige así:

```text
1. Alternativa con cero conflictos.
2. Si no existe, alternativa con cero conflictos bloqueantes.
3. Si todas bloquean, calcular un waypoint con /nearest/v1/ y repetir /route/v1/
   pasando por [origen, waypoint, destino].
4. Si el waypoint tampoco resuelve, usar la alternativa menos afectada y añadir
   una advertencia visible.
```

Por ejemplo, un peatón no puede cruzar ningún encharcamiento (tirante máximo
0 cm), mientras que un carro tolera hasta 18 cm. Un sumidero obstruido o un
desbordamiento bloquean a todos los modos.

### 7.7 Comparación en la interfaz

`App.tsx` calcula las métricas de ambas `RutaReal`:

- **Distancia:** `ruta.distanciaTotalMetros`, la distancia real de OSRM.
- **Desnivel acumulado:** suma de las diferencias de cota entre vértices
  consecutivos.
- **Puntos críticos evitados:** eventos activos de la ruta tradicional que no
  aparecen en la segura.
- **Tiempo estimado:** `ruta.tiempoMinutos`, con la velocidad y el factor de
  tránsito del modo, más una demora por evento.
- **Desvíos:** cantidad de waypoints usados para bordear conflictos.

El mapa dibuja la ruta tradicional en gris punteado y la ruta segura con el
color del modo y un halo. Ambas se encuadran con `fitBounds` para que el
usuario vea la geometría completa.

### 7.8 Geocodificación y selección de puntos

La selección de origen y destino tiene tres vías sincronizadas:

1. **Buscador Nominatim** con `viewbox` de Bogotá y autocompletado.
2. **Catálogo rápido** de 56 lugares reales agrupados en estaciones
   TransMilenio, universidades, turismo/parques y movilidad/servicios.
3. **Clic en el mapa**, que abre un menú con geocodificación inversa y las
   acciones “Establecer como Origen”, “Establecer como Destino” y “Reportar
   Encharcamiento aquí”.

Las tres vías producen un `PuntoRutaGeo` con `id`, `nombre`, `detalle`,
`categoria` y `coordenada`. El botón “Invertir Origen y Destino” intercambia
ambos puntos y dispara un nuevo cálculo.

---

## 8. Capa de aplicación y persistencia

Aunque `RepositorioGeoespacial` vive en `src/data/bogotaGeoData.ts` y no en
`src/domain/`, es el orquestador de la red y completa el modelo.

### 8.1 Diagrama de la capa de datos

```mermaid
classDiagram
    direction LR

    class RepositorioGeoespacial {
        -_instancia RepositorioGeoespacial$
        -_usarPersistencia boolean
        -_claveAlmacenamiento string
        -_suscriptores Set~Function~
        -_grafo GrafoVialBogota
        -_tramos TramoVial[]
        -_eventos EventoHidrico[]
        -_puntos PuntoInteresGeo[]
        -_transformador TransformadorGeodesico
        +RepositorioGeoespacial(opciones OpcionesRepositorio)
        +obtenerInstancia(opciones OpcionesRepositorio) RepositorioGeoespacial$
        +reiniciarInstancia() void$
        +obtenerRed() RedGeoespacial
        +obtenerGrafo() GrafoVialBogota
        +obtenerTramos() TramoVial[]
        +obtenerEventos() EventoHidrico[]
        +obtenerPuntos() PuntoInteresGeo[]
        +buscarEvento(id string) EventoHidrico
        +agregarReporteCiudadano(reporte NuevoReporteCiudadano) ReporteRegistrado
        +alternarEvento(id string) EventoHidrico
        +establecerActivo(id string, activo boolean) EventoHidrico
        +reiniciar() void
        +exportarGeoJSON() FeatureColeccionGeoJSON
        +exportarGeoJSONTexto(espaciado number) string
        +importarGeoJSON(entrada string) ResultadoImportacion
        +suscribir(suscriptor Function) Function
        +guardar() void
        +olvidarEstadoGuardado() void
        -_crearEvento(reporte NuevoReporteCiudadano, coordenada Coordenada) EventoHidrico
        -_generarIdEvento() string
        -_aplicarRed(red RedGeoespacial) void
        -_notificar() void
        -_obtenerAlmacenamiento() Storage
        -_leerAlmacenamiento() string
        -_persistir() void
    }

    class RedGeoespacial {
        <<interface>>
        +grafo GrafoVialBogota
        +tramos TramoVial[]
        +eventos EventoHidrico[]
        +puntos PuntoInteresGeo[]
        +transformador TransformadorGeodesico
    }

    class PuntoInteresGeo {
        <<interface>>
        +id string
        +nombre string
        +detalle string
        +coordenada Coordenada
    }

    class ReporteRegistrado {
        <<interface>>
        +evento EventoHidrico
        +tramo TramoVial
    }

    class NuevoReporteCiudadano {
        <<type alias>>
        +tipo string
        +latitud number
        +longitud number
        +cota number
        +severidad SeveridadEvento
        +fechaReporte Date
        +activo boolean
    }

    class OpcionesRepositorio {
        <<interface>>
        +usarPersistencia boolean
        +claveAlmacenamiento string
    }

    class FeatureColeccionGeoJSON {
        <<interface>>
        +type string
        +features FeatureGeoJSON[]
    }

    RepositorioGeoespacial *-- "1" GrafoVialBogota
    RepositorioGeoespacial o-- "0..*" TramoVial
    RepositorioGeoespacial o-- "0..*" EventoHidrico
    RepositorioGeoespacial o-- "0..*" PuntoInteresGeo
    RepositorioGeoespacial *-- "1" TransformadorGeodesico
    RepositorioGeoespacial ..> RedGeoespacial : devuelve
    RepositorioGeoespacial ..> NuevoReporteCiudadano : recibe
    RepositorioGeoespacial ..> ReporteRegistrado : produce
    RepositorioGeoespacial ..> FeatureColeccionGeoJSON : exporta
```

### 8.2 Responsabilidades

| Grupo | Métodos | Detalle |
| --- | --- | --- |
| **Ciclo de vida** | `constructor`, `obtenerInstancia`, `reiniciarInstancia` | Carga la red inicial y, si existe, aplica el GeoJSON guardado. |
| **Lectura** | `obtenerRed`, `obtenerGrafo`, `obtenerTramos`, `obtenerEventos`, `obtenerPuntos`, `buscarEvento` | Devuelve copias o referencias controladas. |
| **Mutación** | `agregarReporteCiudadano`, `alternarEvento`, `establecerActivo`, `reiniciar` | Persiste y notifica después de cada cambio. |
| **Persistencia** | `guardar`, `_leerAlmacenamiento`, `_persistir`, `olvidarEstadoGuardado` | Usa `localStorage` con tolerancia a errores. |
| **GeoJSON** | `exportarGeoJSON`, `exportarGeoJSONTexto`, `importarGeoJSON` | Convierte la red a FeatureCollection y viceversa. |
| **Observadores** | `suscribir`, `_notificar` | Devuelve la función de desuscripción. |

### 8.3 Flujo de un reporte ciudadano

```mermaid
sequenceDiagram
    actor U as Ciudadano
    participant M as MapView
    participant A as App.tsx
    participant R as RepositorioGeoespacial
    participant C as Coordenada
    participant G as GrafoVialBogota
    participant T as TramoVial
    participant S as localStorage

    U->>M: clic en el mapa
    M-->>A: latitud, longitud, cota estimada
    A->>U: abre formulario de reporte
    U->>A: tipo + parámetros + severidad
    A->>R: agregarReporteCiudadano(reporte)
    R->>C: new Coordenada(lat, lon, cota)
    C-->>R: instancia validada
    R->>R: _crearEvento(...)
    R->>G: asociarEventoAlTramoMasCercano(evento)
    G->>T: distanciaAPuntoMetros(evento.ubicacion)
    G->>T: agregarEvento(evento)
    R->>S: setItem(clave, GeoJSON)
    R->>R: _notificar()
    R-->>A: { evento, tramo }
    A->>G: recalcular rutas
    A-->>U: marcador + rutas actualizadas
```

### 8.4 GeoJSON

`exportarRedAGeoJSON(red)` produce una `FeatureCollection` con:

| `kind` | Geometría | Propiedades principales |
| --- | --- | --- |
| `nodo` | `Point` | `id`, `cota` |
| `tramo` | `LineString` | `id`, `nombreVia`, `tipoVia`, `nodoInicio`, `nodoFin`, `cotaInicio`, `cotaFin`, `longitudMetros`, `pendientePorcentaje` |
| `evento` | `Point` | `id`, `tipo`, `severidad`, `activo`, `fechaReporte`, `cota`, `radioAfectacionMetros`, `penalizacionRuta`, `tramoId` y el campo propio de la subclase |
| `punto-interes` | `Point` | `id`, `nombre`, `detalle`, `cota` |

`crearRedDesdeGeoJSON` acepta tanto el formato propio (con `kind`) como GeoJSON
estándar:

- Cualquier `LineString` se interpreta como tramo.
- Un `Point` con `tipo` válido se interpreta como evento.
- Un `Point` con `nombre` y sin `tipo` se interpreta como punto de interés.
- Los nodos se resuelven por `id` o por coincidencia de coordenadas; si faltan,
  se crean con la cota del nodo más cercano.

---

## 9. Flujos dinámicos

### 9.1 Cálculo y dibujo de ambas rutas reales

```mermaid
sequenceDiagram
    actor U as Usuario
    participant A as App.tsx
    participant E as EnrutadorVialReal
    participant O as OSRM
    participant N as Nominatim
    participant S as EstrategiaTransporte
    participant M as MapView

    U->>A: busca o hace clic para elegir origen y destino
    A->>N: buscar(texto) / reversa(lat, lon)
    N-->>A: dirección y coordenadas
    U->>A: elige uno de los 5 modos
    A->>S: obtenerEstrategiaTransporte(modo)
    A->>E: calcularRutas(origen, destino, estrategia, eventos)
    E->>O: GET /route/v1/{perfil}/...?alternatives=true
    O-->>E: rutas con distance, duration y geometry
    E->>E: convertir vértices a Coordenada con cota
    E->>S: puedeTransitarEvento(evento)
    S-->>E: true / false
    alt todas las alternativas cruzan un bloqueo
        E->>O: GET /nearest/v1/ para calcular waypoint
        E->>O: GET /route/v1/...;waypoint;...
        O-->>E: ruta que bordea la zona
    end
    E-->>A: RutaReal tradicional + RutaReal segura
    A->>M: dibuja gris punteada y color del modo con halo
    M->>M: fitBounds de toda la geometría
    A-->>U: distancia, tiempo, desnivel, eventos y waypoints
```

### 9.2 Resolución de un evento

```mermaid
flowchart LR
    A["Usuario marca evento como resuelto"] --> B["Repositorio.alternarEvento(id)"]
    B --> C["Evento.alternarActivo()"]
    C --> D["_persistir() en localStorage"]
    D --> E["_notificar() a suscriptores"]
    E --> F["App recalcula rutas y colores"]
```

---

## 10. Decisiones de diseño

| Decisión | Motivo | Consecuencia |
| --- | --- | --- |
| **Sin `enum`** | `tsconfig` usa `erasableSyntaxOnly`. | `ModoRuta` y `SeveridadEvento` son uniones de strings/números. |
| **`Coordenada` inmutable** | Evitar estados inválidos y aliasing. | Los cambios de ubicación requieren crear otra instancia. |
| **Cota dentro de `Coordenada`** | Mantener juntos posición y altitud. | El desnivel se calcula sin servicios externos. |
| **Distancias en EPSG:9377** | Proyección oficial de Colombia con distorsión baja. | Resultados en metros comparables en toda la ciudad. |
| **Dijkstra con Strategy** | Separar el algoritmo del criterio de costo. | Nuevas políticas de ruta sin modificar el grafo. |
| **OSRM para la ruta del ciudadano** | Las líneas rectas sobre edificios no son una ruta válida. | La geometría sigue calles y sentidos reales de OpenStreetMap. |
| **Cinco modos con Strategy** | Carro, moto, bicicleta, transporte público y peatón tienen reglas distintas. | Agregar un modo nuevo no requiere tocar `EnrutadorVialReal`. |
| **OSRM y Nominatim públicos** | Evitar API keys y costos para una demostración académica. | Dependen de la red y de los límites de uso de los servicios públicos. |
| **Waypoints con `/nearest/v1/`** | Esquivar una zona bloqueada sin inventar geometrías. | La ruta puede alargarse, pero permanece sobre calles reales. |
| **Catálogo de 56 lugares** | Ofrecer puntos confiables sin depender del geocodificador. | El usuario puede elegir estaciones, universidades, parques y terminales. |
| **Grafo no dirigido** | Las vías de la demo son transitables en ambos sentidos. | Cada tramo genera dos aristas. |
| **Repositorio con Singleton opcional** | Compartir una sola red en la UI sin impedir pruebas. | `new RepositorioGeoespacial()` sigue disponible. |
| **Persistencia en `localStorage`** | Demo sin backend. | Estado local por navegador; no se sincroniza entre dispositivos. |
| **GeoJSON como formato de estado** | Estándar abierto, interoperable con SIG. | Exportable a QGIS/ArcGIS y reimportable. |
| **Tema oscuro CARTO** | Legibilidad de rutas y marcadores. | Requiere conexión para las teselas. |
| **Cota estimada por nodo cercano** | No hay DEM integrado. | Valor aproximado; se documenta la limitación. |

---

## 11. Guía de extensión

### 11.1 Agregar una nueva subclase de evento

1. Crear `src/domain/eventos/MiEvento.ts` que extienda `EventoHidrico`.
2. Llamar `super(...)` con id, ubicación, fecha, severidad y estado.
3. Implementar `calcularRadioAfectacionMetros()`,
   `calcularPenalizacionRuta()` y `obtenerTipo()`.
4. Exportar la clase en `src/domain/eventos/index.ts`.
5. Añadir el tipo al discriminante `NuevoReporteCiudadano` y al factory
   `_crearEvento` del repositorio.
6. Extender el formulario de `App.tsx` y el popup de `MapView.tsx`.
7. Actualizar `crearEventoDesdeProps` y `tipoEvento` para el intercambio
   GeoJSON.

No es necesario modificar `GrafoVialBogota` ni las estrategias: el
polimorfismo se encarga de la penalización.

### 11.2 Agregar una nueva estrategia de ruta

1. Crear una clase que implemente `EstrategiaCostoRuta`.
2. Definir `modo` y `calcularCosto(tramo)`.
3. Agregar el nuevo valor a `ModoRuta` y a `ETIQUETAS_MODO`.
4. Extender `obtenerEstrategia(modo)`.
5. Añadir la opción en la interfaz.

Dijkstra no cambia.

### 11.3 Agregar un nuevo modo de transporte

1. Crear `src/domain/rutas/ModoTren.ts` que extienda `EstrategiaTransporte`.
2. Llamar `super(...)` con perfil OSRM, velocidad, tirante máximo, color y
   factor de tránsito.
3. Agregar el nuevo id a `ModoTransporteId`.
4. Registrarlo en `ESTRATEGIAS_TRANSPORTE` y en
   `obtenerEstrategiaTransporte`.
5. Añadir el icono en `iconoModo` de `App.tsx`.
6. Probar una ruta con y sin eventos activos.

`EnrutadorVialReal` y `RutaReal` no cambian: el polimorfismo de la estrategia
se encarga del perfil y de la tolerancia al agua.

### 11.4 Cambiar la red de demostración

Editar `crearRedGeoespacialBogota()` en `src/data/bogotaGeoData.ts`. Para que se
cumpla la restricción académica, todo evento debe asociarse a un tramo con
`|pendiente| < PENDIENTE_CRITICA_PORCENTAJE` (`0.4 %`); la función
`asociarEnTramoCritico` lanza un error si no se cumple.

---

## 12. Verificación

| Comprobación | Comando / evidencia | Resultado |
| --- | --- | --- |
| Tipos estrictos y build | `npm run build` | ✅ Sin errores. |
| Lint | `npm run lint` | ✅ 0 errores, 0 advertencias. |
| Herencia y polimorfismo | 3 subclases de evento y 5 modos de transporte | ✅ |
| Grafo | 54 nodos, 76 tramos bidireccionales | ✅ |
| Eventos | 35 eventos en tramos con `|m| < 0.4 %` | ✅ |
| Geodesia | proyecciones EPSG:9377 y EPSG:3116 | ✅ `proj4` |
| OSRM | rutas `driving`, `cycling` y `foot` con alternativas | ✅ geometría por calles |
| Nominatim | búsqueda con viewbox y geocodificación inversa | ✅ |
| Modos | carro, moto, bicicleta, transporte público y peatón | ✅ 5 tarjetas |
| Catálogo | 56 lugares reales en 4 categorías | ✅ |
| Persistencia | recarga después de reportar/resolver | ✅ |
| GeoJSON | exportar → importar → mismos conteos | ✅ |
| Responsive | 390 px sin scroll horizontal | ✅ |

---

**Documento mantenido junto al código.** Para el resumen funcional y los
comandos de instalación, consulta [`README.md`](./README.md).
