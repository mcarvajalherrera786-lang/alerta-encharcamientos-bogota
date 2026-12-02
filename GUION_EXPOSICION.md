# Guion de exposición

**Sistema de Alerta de Encharcamientos y Rutas Seguras — Bogotá D.C.**  
**Universidad Distrital Francisco José de Caldas — Ingeniería Catastral y Geodesia**  
**Curso:** Programación Orientada a Objetos

> Consejo para la exposición: habla despacio, muestra la pantalla completa y usa el mouse para señalar. No hace falta leer todo el guion: úsalo como una guía para saber qué decir y qué clic hacer.

---

## 1. Resumen Ejecutivo (Qué es el proyecto y qué problema resuelve en Bogotá)

**Di:**

> Buenos días. Voy a presentar el Sistema de Alerta de Encharcamientos y Rutas Seguras de Bogotá. La idea nace de un problema muy cotidiano: cuando llueve fuerte, muchas calles de la ciudad se inundan y las personas no saben por dónde pasar. Esto afecta a los carros, pero también a las motos, a los ciclistas y a los peatones, que son los más vulnerables.
>
> La aplicación permite ver los eventos hídricos de Bogotá —encharcamientos, sumideros obstruidos y desbordamientos— y calcular dos rutas reales por las calles: una ruta tradicional, que es la más corta, y una ruta segura, que evita las zonas con agua o bloqueos. Además, cada modo de transporte tiene sus propias reglas: no es lo mismo cruzar un charco en carro que en bicicleta o a pie.
>
> Lo más bonito del proyecto es que une dos mundos: la programación orientada a objetos y la Ingeniería Catastral y Geodesia. Usamos coordenadas GPS, las transformamos al sistema oficial de Colombia, medimos distancias en metros, calculamos pendientes y alturas, y todo eso se convierte en una decisión de ruta para el ciudadano.

---

## 2. Paso a Paso para Mostrar la Página Web en Vivo (Coreografía de clic por clic)

### Antes de empezar

1. Abre el navegador en `https://alerta-encharcamientos-bogota.vercel.app/`.
2. Espera a que cargue el mapa y las rutas por defecto.
3. Deja la ventana maximizada y el zoom del navegador al 100 %.
4. Ten cerca este guion, pero mira al público mientras hablas.

### Paso 1: Panorama general del mapa, las convenciones y las localidades

**Haz:** señala la parte superior de la página y luego el mapa.

**Di:**

> Esta es la pantalla principal. Arriba tenemos el nombre del sistema y tres botones importantes: Diccionario, Arquitectura POO y Reportar un evento hídrico. En el centro está el mapa de Bogotá y a la derecha el panel de rutas.
>
> En el mapa, cada línea representa un tramo vial. El color nos ayuda a leer el riesgo: verde cuando la pendiente es adecuada y no hay eventos, amarillo cuando el tramo es plano y el agua se puede empozar, y rojo cuando hay un evento hídrico activo. Los marcadores muestran los encharcamientos, los sumideros obstruidos y los desbordamientos.

**Haz:** baja un poco y señala la barra de localidades.

**Di:**

> Aquí está la barra de navegación por localidades. Bogotá tiene 20 localidades y el sistema incluye “Todas” para ver la ciudad completa. Puedo usar las flechas para recorrer la barra o el selector “Ir a localidad...” para saltar directamente.

**Haz:** abre “Ir a localidad...”, elige una localidad, por ejemplo **Suba** o **Chapinero**, y espera a que el mapa se centre.

**Di:**

> Al elegir una localidad, el mapa se mueve automáticamente a esa zona. Esto es útil porque Bogotá es muy grande y necesitamos acercarnos sin perder el contexto. La barra también funciona con las flechas laterales y el botón activo se centra solo.

**Haz:** vuelve a “Todas” o a la vista general.

### Paso 2: Calculador de rutas reales por calles y los cinco modos de transporte

**Haz:** señala el panel “Calculador de rutas”, arriba a la derecha.

**Di:**

> Ahora voy a calcular una ruta real. Este panel no dibuja una línea recta sobre los edificios: usa OSRM, un servicio que trabaja con OpenStreetMap y que sigue las calles, los sentidos viales y las rotondas reales de Bogotá.
>
> Tengo tres formas de elegir el origen y el destino: escribiendo en el buscador, usando el catálogo rápido de 56 lugares reales o haciendo clic en el mapa. Para esta demostración voy a usar el catálogo.

**Haz:** en el selector de origen elige **Aeropuerto El Dorado**. En el selector de destino elige **Plaza de Bolívar**.

**Di:**

> Elegí un origen y un destino conocidos: el Aeropuerto El Dorado y la Plaza de Bolívar. Si quiero, puedo usar el botón de las flechas para invertir el origen y el destino.

**Haz:** haz clic en **Calcular ruta real**. Espera a que aparezca la comparación.

**Di:**

> Mientras calcula, el sistema consulta OSRM y recibe varias alternativas. Luego compara la distancia real, el desnivel acumulado, los puntos críticos y el tiempo estimado.
>
> La línea gris punteada es la Ruta Tradicional: la de menor distancia. La línea de color es la Ruta Segura: evita los eventos cuyo nivel de agua supera lo que el modo de transporte puede cruzar.

**Haz:** señala la tarjeta de comparación y luego las pestañas **Ruta segura** y **Tradicional**.

**Di:**

> Aquí vemos la distancia real en metros, el desnivel, los puntos críticos y el tiempo. Abajo puedo cambiar entre la ruta segura y la tradicional para ver las indicaciones de giro paso a paso, traducidas al español.

**Haz:** cambia entre los modos: **Carro**, **Moto**, **Bicicleta**, **TransMilenio / SITP** y **A pie**. Espera el recálculo después de cada cambio.

**Di:**

> Ahora viene una parte clave del proyecto: el mismo origen y destino, pero con cinco modos de transporte. El carro tolera hasta 18 centímetros de agua; la moto, 8 centímetros; la bicicleta, 3 centímetros; TransMilenio o SITP, 15 centímetros; y el peatón no debería cruzar ningún encharcamiento, por eso su tolerancia es de 0 centímetros.
>
> El tiempo cambia porque cada modo tiene una velocidad distinta. La ruta segura también cambia de color y de comportamiento. Para TransMilenio, el sistema prefiere pasar cerca de corredores troncales. Para el peatón, cualquier evento con agua se vuelve una señal de alerta.

**Haz:** si quieres, haz clic en el botón **⇄ Invertir Origen y Destino** y muestra cómo se recalcula.

**Di:**

> Este botón invierte los puntos y vuelve a pedir la ruta. Es útil cuando el ciudadano quiere hacer el recorrido de regreso.

### Paso 3: Interacción ciudadana en vivo: reportar un encharcamiento o un sumidero

**Haz:** cierra cualquier ventana emergente del mapa. Haz clic en un punto libre del mapa, cerca de una calle, no justo sobre la línea de la malla.

> Nota práctica: si aparece la ficha de un tramo, cierra esa ventanita y haz clic unos metros al lado. El menú ciudadano aparece sobre el mapa base.

**Di:**

> La aplicación no es solo para consultar: también permite que el ciudadano reporte lo que ve. Voy a hacer clic en un punto del mapa.

**Haz:** espera el menú y señala las tres opciones.

**Di:**

> Aparece la dirección del punto, gracias a la geocodificación inversa de Nominatim, y tres acciones: establecerlo como origen, establecerlo como destino o reportar un encharcamiento aquí. Vamos a reportar un evento.

**Haz:** haz clic en **⚠️ Reportar Encharcamiento aquí**.

**Di:**

> Se abre el formulario “Nuevo evento hídrico”. Puedo elegir entre encharcamiento, sumidero obstruido o desbordamiento. Para este ejemplo voy a elegir un sumidero obstruido, que es cuando el drenaje de la calle está tapado.

**Haz:** elige **Sumidero**. Completa los datos si el formulario lo permite; por ejemplo, deja la severidad en **Media** y usa un valor de referencia para el tirante. Luego haz clic en **Registrar evento**.

**Di:**

> Al registrar el evento, el sistema lo asocia al tramo más cercano, lo guarda y lo muestra en el mapa. Si ese punto está sobre la ruta que estaba calculada, la aplicación vuelve a calcular automáticamente y nos muestra una advertencia o un desvío.
>
> La ruta segura intenta bordear la zona afectada. Si todas las alternativas pasan por el evento, el sistema muestra la menos afectada y avisa que no fue posible esquivarlo por completo. Eso es importante: no inventamos una calle que no existe; siempre nos movemos por la red vial real.

**Haz:** muestra el nuevo marcador y, si cambió la ruta, señala la advertencia o la nueva comparación.

**Di:**

> Si el evento ya se resolvió, más abajo en la lista de eventos puedo marcarlo como resuelto y la ruta se vuelve a calcular. Así el mapa queda actualizado.

### Paso 4: Diccionario Ciudadano y descarga en GeoJSON

**Haz:** haz clic en el botón **Diccionario** de la cabecera.

**Di:**

> Este es el Diccionario Ciudadano. Está pensado para que cualquier persona, sin conocimientos técnicos, entienda la plataforma. Tenemos 58 términos explicados con definiciones y ejemplos de Bogotá.

**Haz:** escribe en el buscador **polilínea** o **MAGNA-SIRGAS**.

**Di:**

> La búsqueda funciona sin importar tildes ni mayúsculas. Por ejemplo, “polilínea” explica que una ruta se guarda como una lista ordenada de coordenadas, y “MAGNA-SIRGAS” explica el sistema oficial de coordenadas de Colombia. La idea es que el ciudadano no se pierda con palabras técnicas.

**Haz:** cierra el diccionario y baja hasta el panel **Reportes y respaldo**, en la barra lateral.

**Di:**

> Finalmente, aquí está la parte de interoperabilidad. El sistema puede exportar todos los reportes y la red vial en formato GeoJSON, que es un formato estándar que se puede abrir en QGIS, ArcGIS o cualquier herramienta geográfica.

**Haz:** haz clic en **Exportar reportes .geojson** y muestra el archivo descargado.

**Di:**

> El archivo descargado conserva las coordenadas, los eventos, los tramos y los puntos de interés. Eso permite llevar la información a un SIG y seguir trabajando con ella fuera de la aplicación.

---

## 3. Explicación Sencilla de la Parte Geodésica y Espacial

**Di:**

> Ahora voy a explicar qué pasa por debajo, en la parte geodésica, pero sin entrar en fórmulas complicadas.

### Coordenadas GPS y coordenadas planas

**Di:**

> Cuando un GPS nos da una posición, normalmente entrega latitud y longitud en grados. Ese sistema se llama WGS84. El problema es que un grado no equivale a una distancia fija en metros, y para medir una calle o comparar dos puntos necesitamos metros.
>
> Por eso el sistema transforma esas coordenadas al sistema oficial de Colombia: MAGNA-SIRGAS Origen Nacional, EPSG:9377. Esa transformación la hace la clase `TransformadorGeodesico` con la librería `proj4`. Al pasar a un plano, ya podemos calcular distancias reales, pendientes y áreas en metros.

### Cotas y pendientes

**Di:**

> Cada punto también tiene una cota, que es su altura sobre el nivel del mar. En Bogotá estamos aproximadamente entre 2.540 y 2.650 metros, y en zonas como Sumapaz la altura es mucho mayor.
>
> Con la cota y la distancia plana calculamos la pendiente longitudinal de cada tramo. La fórmula es sencilla: la diferencia de altura dividida por la distancia, multiplicada por 100. Si la pendiente es muy baja, casi plana, el agua corre poco y se empoza. Por eso los tramos con pendiente menor al 0,5 % se pintan de amarillo y la ruta segura los evita cuando puede.

### Radios de afectación

**Di:**

> Cada evento hídrico tiene un radio de afectación. No todos los eventos son iguales: un encharcamiento con mucha agua puede afectar más metros que un sumidero pequeño. Cada subclase de evento calcula su propio radio con el método `calcularRadioAfectacionMetros()`.
>
> Cuando el enrutador recibe una ruta, revisa si pasa cerca de algún evento activo. Si la distancia es menor que ese radio, marca el conflicto. Después pregunta al modo de transporte si puede cruzar ese evento. Esa es la unión entre geodesia y POO: la geometría dice dónde está el riesgo y el objeto del evento dice qué tan grande es.

---

## 4. Paso a Paso para Explicar el Código y la Arquitectura POO

### Antes de abrir el código

**Di:**

> La carpeta más importante del proyecto es `src/domain`. Ahí está el corazón del sistema: las reglas de negocio, la geodesia, los eventos y el enrutamiento. Esa carpeta no depende de React, y eso es a propósito: el dominio se puede probar y explicar por separado.

**Haz:** abre VS Code y muestra la estructura de `src/domain/`.

### 4.1 Encapsulamiento: `Coordenada`

**Haz:** abre `src/domain/geodesia/Coordenada.ts`.

**Di:**

> Empecemos con encapsulamiento. La clase `Coordenada` guarda latitud, longitud y cota en atributos privados. Nadie puede cambiarlos directamente desde afuera. El constructor valida que el punto esté dentro de los límites de Bogotá y lanza un error si no cumple.
>
> Para leer los valores usamos getters, y para operaciones como pasar a formato de mapa usamos métodos de la propia clase. Eso es encapsulamiento: proteger los datos y controlar cómo se usan. Además, `Coordenada` funciona como un objeto de valor: dos coordenadas con los mismos datos representan el mismo punto.

### 4.2 Abstracción y herencia: `EventoHidrico`

**Haz:** abre `src/domain/eventos/EventoHidrico.ts` y luego las tres subclases.

**Di:**

> Aquí está la clase abstracta `EventoHidrico`. Una clase abstracta es un molde: no se puede crear un evento genérico, pero sí define lo que todos los eventos deben tener: ubicación, fecha, severidad, estado activo y tres métodos obligatorios: calcular el radio de afectación, calcular la penalización de ruta y devolver el tipo de evento.
>
> De esa clase heredan `EncharcamientoVia`, `SumideroObstruido` y `DesbordamientoCanal`. Cada una reutiliza el identificador, la ubicación y la severidad, pero implementa sus propios cálculos. Por ejemplo, un encharcamiento depende del tirante de agua; un sumidero depende de qué tan obstruido está; y un desbordamiento depende del cuerpo de agua.

**Haz:** abre `src/domain/rutas/EstrategiaTransporte.ts` y muestra las cinco subclases.

**Di:**

> La misma idea la usamos en el transporte. `EstrategiaTransporte` es una clase abstracta que define el perfil de OSRM, la velocidad, el color y el tirante máximo que puede cruzar cada modo. De ella heredan `ModoCarro`, `ModoMoto`, `ModoBicicleta`, `ModoTransportePublico` y `ModoPeaton`.
>
> Esto es abstracción y herencia: no repetimos la lógica en cada modo; la ponemos en la clase base y cada subclase solo cambia lo que necesita.

### 4.3 Polimorfismo: cada objeto responde a su manera

**Haz:** vuelve a los eventos y luego a `EstrategiaTransporte`.

**Di:**

> El polimorfismo es la capacidad de llamar al mismo método y obtener respuestas distintas según el objeto. Por ejemplo, el enrutador recorre los eventos y llama `calcularRadioAfectacionMetros()`. No le importa si es un encharcamiento, un sumidero o un desbordamiento: cada objeto responde con su propio radio.
>
> Lo mismo pasa con `calcularPenalizacionRuta()`. Y en el transporte, el enrutador llama `puedeTransitarEvento()` y cada modo decide si puede cruzar. El carro dice que sí hasta 18 centímetros, la bicicleta solo hasta 3, y el peatón no acepta ningún tirante.
>
> Lo importante es que el algoritmo no está lleno de condicionales preguntando “si es carro, si es moto, si es bicicleta”. Cada objeto sabe responder por sí mismo. Eso hace el código más limpio y más fácil de ampliar.

### 4.4 Composición y asociaciones: cómo se arma la ruta

**Haz:** abre `src/domain/red/TramoVial.ts`.

**Di:**

> Ahora veamos composición. Un `TramoVial` tiene dos coordenadas, una de inicio y una de fin. También tiene un `TransformadorGeodesico` para calcular longitud y pendiente, y una lista de eventos hídricos asociados. Decimos que el tramo compone coordenadas y se asocia con eventos.
>
> Esa relación es la que permite que un tramo sepa su longitud, su pendiente y su nivel de vulnerabilidad sin que la interfaz tenga que calcularlo todo.

**Haz:** abre `src/domain/red/GrafoVialBogota.ts`.

**Di:**

> El grafo vial contiene nodos y tramos, y usa el patrón Strategy para calcular rutas con Dijkstra. Ese grafo es muy útil para explicar la teoría de caminos mínimos y para pintar la malla vial. Pero la calculadora que ve el ciudadano usa OSRM para seguir las calles reales de OpenStreetMap.
>
> Es decir: Dijkstra queda como modelo académico y OSRM como motor de la ruta real. Los dos conviven en el proyecto.

**Haz:** abre `src/domain/rutas/EnrutadorVialReal.ts` y `src/domain/rutas/RutaReal.ts`.

**Di:**

> El `EnrutadorVialReal` recibe origen, destino, una estrategia de transporte y los eventos activos. Consulta OSRM, convierte cada vértice de la respuesta en una `Coordenada`, detecta los conflictos y elige la mejor alternativa.
>
> Si todas las rutas cruzan un bloqueo, calcula un punto de desvío con `/nearest/v1/` y vuelve a pedir la ruta pasando por ese punto. Así la ruta bordea la zona afectada sin salirse de las calles reales.
>
> Finalmente construye una `RutaReal`, que contiene la geometría, la distancia, los pasos traducidos, el tiempo, los conflictos y los waypoints. La interfaz solo se encarga de dibujar y mostrar esa información.

**Haz:** abre `src/App.tsx` y `src/components/MapView.tsx`.

**Di:**

> La interfaz está separada del dominio. `App.tsx` organiza el estado, los botones y el panel de rutas. `MapView.tsx` dibuja el mapa, los eventos y el menú contextual. `BuscadorUbicacion.tsx` se conecta con Nominatim para buscar direcciones.
>
> Esa separación es una buena práctica: la lógica de POO y geodesia vive en `src/domain`, y React se encarga de la presentación.

---

## 5. Preguntas Típicas del Profesor y Respuestas Rápidas

### 1. ¿Por qué usaron TypeScript y React para un proyecto de POO?

**Responde:**

> TypeScript permite trabajar con clases, clases abstractas, interfaces, atributos privados y protegidos, y tipos estrictos. Eso ayuda a demostrar los pilares de POO con seguridad. React lo usamos solo para la interfaz, porque separa muy bien los componentes y permite actualizar el mapa y el panel de rutas cuando cambia el estado. La lógica importante está en `src/domain`, no en React.

### 2. ¿Cómo evita el sistema que las rutas crucen edificios?

**Responde:**

> Porque no unimos los puntos con una línea recta. Pedimos la ruta a OSRM, que trabaja sobre la red vial de OpenStreetMap y devuelve una polilínea que sigue calles, sentidos y rotondas reales. Si hay un evento en el camino, probamos otras alternativas y, si es necesario, calculamos un punto de desvío con `/nearest/v1/` para bordear la zona.

### 3. ¿Dónde se guarda la información?

**Responde:**

> Los reportes, los tramos y los puntos se guardan en el almacenamiento local del navegador, con la clave `encharcamientos.bogota.geoespacial.v2`. No necesitamos backend para esta demostración. Además, podemos exportar todo a GeoJSON y abrirlo en QGIS o ArcGIS, o volver a importarlo.

### 4. ¿Por qué transformar las coordenadas a MAGNA-SIRGAS si el GPS ya funciona?

**Responde:**

> Porque el GPS entrega latitud y longitud en grados, y para medir distancias reales en metros necesitamos un sistema plano. MAGNA-SIRGAS Origen Nacional, EPSG:9377, es el sistema oficial de Colombia y nos permite calcular longitudes, pendientes y radios de afectación de forma coherente con la geodesia del país.

### 5. ¿Qué ventaja tiene usar POO en este proyecto?

**Responde:**

> Que podemos ampliar el sistema sin romper lo que ya funciona. Si mañana queremos agregar un nuevo tipo de evento, creamos una subclase de `EventoHidrico`. Si queremos agregar un nuevo modo de transporte, creamos una subclase de `EstrategiaTransporte`. El enrutador sigue igual porque trabaja con la abstracción, no con cada clase concreta. Eso es polimorfismo y principio de abierto/cerrado.

---

## Cierre sugerido

**Di:**

> Para terminar: este proyecto muestra que la Programación Orientada a Objetos no se queda en el salón de clases. Aquí se convierte en una herramienta para que un ciudadano decida por dónde caminar o conducir cuando llueve en Bogotá. Y al mismo tiempo, usa geodesia, coordenadas oficiales, pendientes y distancias reales para que esa decisión sea técnicamente confiable.
>
> Muchas gracias. Quedo atento a sus preguntas.
