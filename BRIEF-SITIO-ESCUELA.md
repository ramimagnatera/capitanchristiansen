# Brief · Sitio web Escuela Náutica Capitán Christiansen

Documento único de contenido y criterios para el sitio.
**Última revisión: 17 de diciembre de 2026.** Reemplaza cualquier versión anterior.

Fase 1: sitio informativo. Sin pagos ni base de datos. El objetivo es publicar
los cursos con su programa completo y convertir visitas en consultas por
WhatsApp.

---

## 1. Contexto

La Escuela Náutica Capitán Christiansen es una entidad de capacitación náutica
deportiva autorizada por la Autoridad Marítima. Dicta cursos conducentes a
licencias náuticas de la Armada de Chile.

**Es una marca distinta de Naveguemos**, que es la empresa de turismo náutico de
la misma familia. Los sitios son separados y no se mezclan. El único cruce
permitido es un enlace discreto hacia naveguemos.cl en el pie, para quien busque
paseos.

- Dominio: capitanchristiansen.cl
- WhatsApp: +56 9 4467 9294
- Instagram: @capchristiansen
- Instructor: Hernán Magnatera, Capitán de Alta Mar

**Correo: no publicar ninguno en esta fase.** Hay tres direcciones distintas en
circulación y ninguna está confirmada. Todo el contacto va por WhatsApp.

---

## 2. Stack y despliegue

- Astro, sitio estático
- TypeScript estricto
- CSS plano con variables, sin framework de estilos
- Despliegue en Cloudflare Workers con assets estáticos (**no Pages**)
- Sin dependencias innecesarias

En fase 2 este mismo proyecto incorporará base de datos y pasarela de pago. Por
eso el contenido debe vivir como datos estructurados desde ahora.

### Tres trampas que ya costaron caro en el sitio hermano

**1. Trailing slash.** Si Astro y Cloudflare no coinciden, las rutas entran en
bucle de redirección en producción aunque funcionen en el preview local. Dejar
exactamente:

```js
// astro.config.mjs
trailingSlash: 'always',
build: { format: 'directory' }
```

```jsonc
// wrangler.jsonc, en la raíz
{
  "assets": {
    "directory": "./dist",
    "html_handling": "force-trailing-slash",
    "not_found_handling": "404-page"
  }
}
```

**2. Variables de entorno.** `PUBLIC_WHATSAPP = 56944679294` va en las variables
de **Build** de Cloudflare, no en Runtime. Astro la necesita al compilar. Si se
pone en Runtime, el build falla con `[EnvInvalidVariables]`. Documentarlo en el
README.

**3. Assets.** Límite de 25 MiB por archivo en Workers. Comprimir cualquier video
o imagen pesada antes de subirla. Cuidado también con las mayúsculas en nombres
de archivo: Windows no distingue, Cloudflare sí.

---

## 3. Estructura del sitio

```
/                      Home
/cursos                Catálogo de los tres cursos y la ruta PDB + CDC
/cursos/[slug]         Ficha de cada curso con su programa completo
/escuela               Quiénes somos, el origen del nombre, el instructor
/contacto              WhatsApp y preguntas frecuentes
```

### Colecciones de contenido

```
src/content/cursos/        Un .md por curso: pdb, cdc, lancha
src/content/cohortes/      Un .md por curso programado con fecha
src/content/paquetes/      Un .md por paquete que combina cursos: ruta-pdb-cdc
```

La colección `cohortes` es importante aunque en fase 1 esté casi vacía: permite
publicar «próximo curso el 15 de enero, modalidad travesía, quedan 2 cupos»
editando un archivo. En fase 2 esa misma forma se alimenta desde la base de
datos, sin rehacer las vistas.

**Esquema de `cursos`**

```
nombre, slug, sigla, precio, moneda,
sesionesTeoricas, estructuraTeorica,
modalidades[], cuposMaximos,
requisitoPrevio, edadMinima, queHabilita,
dirigidoA, descripcionCorta,
unidades[], temas[], programaCompleto,
orden, activo
```

- Cada unidad: `{ numero, titulo, contenidos[] }`, donde `contenidos` puede
  agrupar módulos.
- Cada modalidad: `{ slug, nombre, practica, descripcion }`.
- `temas[]` se usa solo cuando el programa por unidades aún no existe (Lancha).
- `programaCompleto: false` muestra la nota de que el programa se entrega al
  consultar.
- No existe campo `sesionPresentacion`. No se publica.

**Esquema de `cohortes`**

```
curso, modalidad, fechaInicio, fechaTermino, cuposTotales,
cuposDisponibles, precio, estado, orden
```

- `modalidad`: el `slug` de una de las modalidades del curso.
- `estado`: `abierto` · `cerrado` · `proximamente`

**La modalidad es un atributo de la cohorte, no un producto aparte.** Las
prácticas son grupales, así que toda la cohorte cursa en la misma modalidad. El
precio del curso es el mismo en todas sus modalidades.

**Esquema de `paquetes`**

```
nombre, slug, cursos[], precio, precioSeparado, desglose[],
condiciones, orden, activo
```

---

## 4. Contenido de los cursos

### 4.1 Patrón Deportivo de Bahía · slug `pdb`

- Sigla: PDB
- Precio: **$280.000**, el mismo en ambas modalidades
- 8 sesiones teóricas en línea por Google Meet, grabadas y disponibles: 7
  unidades y 1 sesión final de repaso antes del examen
- Embarcación: velero Akun, CP26 de 26 pies
- Lugar de embarque: Muelle Barón, Valparaíso
- Máximo 5 alumnos por curso
- Material: presentaciones de cada unidad en PDF

**Modalidades de práctica**

| Modalidad | slug | Práctica |
| --- | --- | --- |
| Regular | `regular` | 3 prácticas de navegación de 3 horas en la bahía de Valparaíso |
| Intensiva | `intensiva` | 1 día completo de navegación en la bahía, de 10:00 a 17:00 |

La intensiva está pensada para quienes viajan desde fuera de Valparaíso: un solo
día a bordo en lugar de tres salidas.

**Qué habilita la licencia.** Gobernar embarcaciones deportivas a vela y a motor
en aguas protegidas, como puertos, bahías, ríos y lagos, hasta el límite que
fije la Autoridad Marítima.

**A quién está dirigido.** A quienes quieren obtener su primera licencia náutica
deportiva. No se requiere experiencia previa en navegación.

**Requisitos de ingreso**

- Tener al menos 14 años cumplidos. Los menores de edad requieren autorización
  notarial del padre, madre o guardador.
- No se exige licencia náutica previa.
- Certificado médico en el formato exigido por DIRECTEMAR.
- Cédula de identidad vigente y Clave Única para rendir el examen.

**El examen de PDB se rinde solo en línea**, en la plataforma de la Autoridad
Marítima. Vale la pena decirlo en la ficha.

**Unidades**

**Unidad 1 · Náutica y maniobra**

*Módulo I: Terminología náutica básica de una embarcación deportiva*
- Dimensiones de un barco y denominaciones del casco
- Divisiones y estructura de la embarcación
- Concepto de estanqueidad: escotillas, bañera, orificios, válvulas y desagües de fondo
- Bombas de achique manuales y eléctricas
- Estructura de un velero y partes de la vela
- Tipos de velas: mayor, foque, génova, tormentín y spinnaker

*Módulo II: Jarcias y cabos*
- Elementos de amarre y composición de un cabo
- Fibras artificiales más usadas: poliamida, poliéster, aramida y Spectra
- Tipos de cabo y cómo elegir el apropiado
- Jarcia de labor y jarcia firme
- Operaciones básicas con un cabo: hacer firme, halar, filar, lascar, adujar, amollar, arriar y templar, entre otras
- Nudos marineros y sus usos: as de guía, ballestrinque, vuelta de escota, nudo llano, dos medios cotes y vuelta de cornamusa, entre otros
- Aparejo y tipos de poleas

**Unidad 2 · Motores marinos**
- Fundamentos de la propulsión a motor
- Motor fuera de borda a gasolina: ciclo de dos tiempos, partes principales y sistemas de combustible, eléctrico, transmisión y lubricación
- Fallas frecuentes del motor fuera de borda
- Mantenimiento programado a las 100, 300 y 500 horas
- Motor diésel intraborda: diferencias con el motor a gasolina
- Sistemas del motor diésel: refrigeración directa e indirecta, lubricación y alimentación de combustible
- Componentes externos: filtros y separador de agua, correas, alternador, bomba de agua de mar, intercambiador de calor, escape húmedo, motor de arranque y panel de alarmas
- Hélices dextrógiras y levógiras, y su efecto en la maniobra
- Corrosión galvánica y ánodos de sacrificio

**Unidad 3 · Navegación básica**
- Orientación de la costa de Chile continental
- La milla náutica y el nudo como unidad de velocidad
- Cartas náuticas: información que contienen y escalas
- Publicaciones náuticas del SHOA y DIRECTEMAR: derroteros, tablas de marea, catálogo de cartas y noticias a los navegantes
- Instrumentos de navegación: anemómetro y veleta, corredera, ecosonda y equipos tridata
- Radio VHF: usos, llamada selectiva digital y canal 16
- Deriva y abatimiento

**Unidad 4 · Meteorología básica**
- Cartas meteorológicas y simbología sinóptica
- Presión atmosférica, barómetro y barógrafo
- Isobaras, anticiclones y borrascas
- Humedad absoluta y relativa
- Clasificación de las nubes por forma y por altura
- El viento: dirección, intensidad, barlovento y sotavento
- Circulación atmosférica, frentes fríos y cálidos
- Escala de Beaufort, escala de Douglas y simbología de barbas de viento
- Aplicaciones de pronóstico: Windy, Windguru y Windfinder

**Unidad 5 · Reglamentación marítima básica**
- La Autoridad Marítima: DIRECTEMAR, gobernaciones marítimas, capitanías de puerto y alcaldías de mar
- Direcciones técnicas: DIRSOMAR, SHOA y DIRINMAR
- Inscripción y documentación de embarcaciones
- Autorización de zarpe
- Tipos de licencias náuticas deportivas en Chile
- Reglamento Internacional para Prevenir Abordajes (RIPA): alcance, vuelta encontrada, cruce y reglas para buques de vela
- Señales acústicas de maniobra y advertencia
- Luces y marcas de navegación, fondeo e identificación
- Banderas del Código Internacional de Señales y código Morse
- Dotación mínima y responsabilidad del patrón

**Unidad 6 · Primeros auxilios básicos**
- Qué son los primeros auxilios y componentes de una emergencia
- Rescate de una persona en el agua
- Evaluación inicial y secundaria del afectado
- Reanimación cardiopulmonar (RCP)
- Heridas, hemorragias externas e internas
- Quemaduras: clasificación por profundidad y extensión
- Fracturas y lesiones articulares
- Traslado a un centro de salud

**Unidad 7 · Control y prevención de incendios**
- El fuego: triángulo y tetraedro del fuego
- Amago y siniestro
- Velocidad de reacción: oxidación, combustión, deflagración y detonación
- Fuentes de ignición
- Métodos de extinción: enfriamiento, sofocamiento, segregación e inhibición
- Transmisión del calor: conducción, convección y radiación
- Clasificación de los incendios según la norma chilena NCh 934
- Tipos de extintores según su agente y uso del extintor portátil

**Sesión 8 · Repaso general**
- Repaso de las 7 unidades antes de que el grupo rinda el examen en conjunto

---

### 4.2 Capitán Deportivo Costero · slug `cdc`

- Sigla: CDC
- Precio: **$480.000**, el mismo en ambas modalidades
- 8 sesiones teóricas en línea por Google Meet, grabadas y disponibles: 7
  unidades y 1 sesión final de repaso antes del examen
- Embarcación: velero Akun, CP26 de 26 pies
- Lugar de embarque: Muelle Barón, Valparaíso
- Máximo 5 alumnos por curso
- Material: presentaciones de cada unidad en PDF

**Modalidades de práctica**

| Modalidad | slug | Práctica |
| --- | --- | --- |
| Travesía | `travesia` | Navegación costera de fin de semana: Valparaíso a Quintero el primer día, noche en Quintero y regreso a Valparaíso el segundo día |
| Regular | `regular` | 3 prácticas de navegación de 3 horas en la bahía de Valparaíso |

La travesía es lo que distingue al costero: lleva al agua lo que se estudia en
las unidades 1 a 3 (estima, cartas y navegación electrónica) en una navegación
real de un punto a otro del litoral. **En la ficha, mostrarla como primera
modalidad.**

> Qué incluye la travesía (alojamiento y comidas) está sin confirmar. Dejar el
> marcador `PENDIENTE_INCLUYE_TRAVESIA` y no describir lo que incluye.

**Qué habilita la licencia.** Navegar al mando de embarcaciones deportivas en
navegaciones de un punto a otro del litoral, hasta una distancia de 60 millas de
la costa. Incluye también el mando de embarcaciones deportivas de bahía.

**A quién está dirigido.** A quienes ya tienen su licencia de Patrón Deportivo
de Bahía y quieren navegar a lo largo de la costa.

**Requisitos de ingreso**

- Licencia de Patrón Deportivo de Bahía vigente.
- Certificado médico en el formato exigido por DIRECTEMAR.
- Cédula de identidad vigente y Clave Única.

**Unidades**

**Unidad 1 · Introducción a la navegación costera**

*Módulo I: Preparación para la navegación*
- Lista de verificación de zarpe: casco y cubierta, aparejo, motor y propulsión, sistema de gobierno y sistema eléctrico
- Equipo de seguridad a bordo, herramientas y repuestos esenciales
- Documentación obligatoria: matrícula, certificado de navegabilidad, licencia y seguros
- Evaluación meteorológica antes de zarpar y plan de contingencia
- Planificación general de ruta: destino, waypoints, cartas, mareas, corrientes, peligros y plan de emergencia

*Módulo II: Fundamentos de la navegación costera*
- Conceptos generales: forma de la Tierra, rotación y traslación
- Coordenadas geográficas: ecuador, paralelos, meridianos y meridiano de Greenwich
- Latitud, longitud, diferencia de latitud y latitud media
- Dirección verdadera, magnética, del compás y relativa
- Rumbo y demarcación verdaderos, magnéticos y del compás
- Variación magnética, desvío y tabla de desvíos
- Corrección de rumbos del compás al verdadero
- Rumbo efectivo, abatimiento y su corrección
- Distancia, velocidad y tiempo: milla náutica, nudo y uso de la corredera

**Unidad 2 · Cartas y publicaciones náuticas**
- La carta náutica y su sistema de proyección
- Información que contiene una carta: sondas, veriles, calidad del fondo, peligros, línea de costa, derrotas, enfilaciones y señalización
- Escalas natural y marginal, y rosas de la carta
- Instrumentos para el trabajo en la carta: trazado de rumbos y marcaciones, medición de distancias y cálculo de distancia, velocidad y tiempo
- Navegación por estima: situación de salida, rumbo, velocidad, tiempo y efecto del viento y la corriente
- Cálculo de la estima por método gráfico y analítico, con ejercicio práctico

**Unidad 3 · Navegación electrónica**
- GPS y plotter de cartas: posición, rutas y waypoints, derrota, velocidad sobre el fondo, hora estimada de llegada y alarmas
- Piloto automático y sus componentes
- Radar: anticolisión, navegación costera, detección de mal tiempo, distancia y demora
- Sistema de Identificación Automática (AIS) y AIS-SART
- Instrumentos de viento, corredera, ecosonda y equipos tridata
- Radio VHF y radio HF de largo alcance

**Unidad 4 · Comunicaciones marítimas y llamados de emergencia**
- Marco normativo: DIRECTEMAR, OMI, convenios SOLAS y STCW, y UIT
- Sistema Mundial de Socorro y Seguridad Marítima (SMSSM o GMDSS) y estaciones terrestres
- Radio VHF: canales principales, potencia de transmisión y llamada selectiva digital
- Orden de prioridad de las comunicaciones
- Mensajes de socorro (MAYDAY), urgencia (PAN-PAN) y seguridad (SECURITÉ): estructura y ejemplos
- Balsas salvavidas: normas ISO 9650 y SOLAS, tipos y contenido
- Señales pirotécnicas: bengala de mano, cohete con paracaídas y señales fumígenas
- Transpondedor SART, radiobalizas EPIRB y radiobaliza personal AIS
- Estación de barco: instalación de equipos, licencia, baterías y panel eléctrico

**Unidad 5 · Primeros auxilios básicos**
- Qué son los primeros auxilios y componentes de una emergencia
- Rescate de una persona en el agua
- Evaluación inicial y secundaria del afectado
- Reanimación cardiopulmonar (RCP)
- Heridas, hemorragias externas e internas
- Quemaduras: clasificación por profundidad y extensión
- Fracturas y lesiones articulares
- Traslado a un centro de salud

**Unidad 6 · Control y prevención de incendios**
- El fuego: triángulo y tetraedro del fuego
- Amago y siniestro
- Velocidad de reacción: oxidación, combustión, deflagración y detonación
- Fuentes de ignición
- Métodos de extinción: enfriamiento, sofocamiento, segregación e inhibición
- Transmisión del calor: conducción, convección y radiación
- Clasificación de los incendios según la norma chilena NCh 934
- Tipos de extintores según su agente y uso del extintor portátil

**Unidad 7 · Motores marinos**
- Fundamentos de la propulsión a motor
- Motor fuera de borda a gasolina: ciclo de dos tiempos, partes principales y sistemas de combustible, eléctrico, transmisión y lubricación
- Fallas frecuentes del motor fuera de borda
- Mantenimiento programado a las 100, 300 y 500 horas
- Motor diésel intraborda: diferencias con el motor a gasolina
- Sistemas del motor diésel: refrigeración directa e indirecta, lubricación y alimentación de combustible
- Componentes externos: filtros y separador de agua, correas, alternador, bomba de agua de mar, intercambiador de calor, escape húmedo, motor de arranque y panel de alarmas
- Hélices dextrógiras y levógiras, y su efecto en la maniobra
- Corrosión galvánica y ánodos de sacrificio

**Sesión 8 · Repaso general**
- Repaso de las 7 unidades antes de que el grupo rinda el examen en conjunto

---

### 4.3 Patrón de Lancha Deportivo · slug `lancha`

- Precio: **$160.000**
- Modalidad única: intensiva
- Máximo 5 alumnos por curso

**Estructura**

| Etapa | Detalle |
| --- | --- |
| Día 1 · Teoría | 4 horas de clases a bordo del velero Akun |
| Día 1 · Práctica | 3 horas de práctica en bote zodiac |
| Otro día · Repaso | 1 sesión en línea de repaso antes de rendir el examen |

La jornada del día 1 va de 10:00 a 17:00.

Modalidad en el esquema: `{ slug: "intensiva", nombre: "Intensiva" }`.

**Qué habilita la licencia.** Gobernar embarcaciones menores propulsadas a
motor, como botes zodiac, motos de agua y lanchas, en aguas protegidas como
bahías, ríos y lagos.

**Temas del curso**
- Náutica y maniobra
- Reglamentación marítima básica, choques y abordajes
- Primeros auxilios
- Meteorología básica
- Funcionamiento del motor, zarpe, recalada y tomar una boya

**El programa detallado por unidades todavía no existe. No inventarlo.** La
ficha muestra la estructura, los temas de arriba y el llamado a consultar por
WhatsApp, con una nota visible de que el programa completo se entrega al
consultar (`programaCompleto: false`).

> Los requisitos de ingreso de Lancha (edad mínima y documentos) y su requisito
> de asistencia están sin confirmar. Dejar los marcadores
> `PENDIENTE_REQUISITOS_LANCHA` y `PENDIENTE_ASISTENCIA_LANCHA`.

---

### 4.4 Ruta Patrón de Bahía + Capitán Costero · slug `ruta-pdb-cdc`

Paquete que combina los dos cursos, para quien quiere llegar a la licencia
costera desde cero. Se cursa en orden: primero bahía y, una vez obtenida la
licencia, costero.

**El precio está en revisión. No publicar ningún monto.** La tarjeta muestra
"valor preferente, consultar por WhatsApp". Dejar el marcador
`PENDIENTE_PRECIO_RUTA` en el campo `precio`.

Mostrarlo en `/cursos` como tarjeta propia después de los tres cursos, y como
llamado secundario en la ficha del PDB.

> La condición para quien no apruebe el examen de bahía está sin definir. Dejar
> el marcador `PENDIENTE_CONDICION_RUTA` en el campo `condiciones`.

---

## 5. Elementos comunes a todos los cursos

**Metodología.** Curso híbrido: la teoría se imparte en línea y la práctica se
realiza a bordo. La modalidad de práctica la define la Escuela para cada cohorte
y se publica junto a la fecha. Las fechas de las prácticas se acuerdan con el
grupo durante el curso, según las condiciones del mar y la autorización de la
Autoridad Marítima.

**Evaluación.** Cada unidad cierra con una evaluación en línea que permite al
alumno medir su preparación antes del examen oficial.

**Requisito para rendir el examen (PDB y CDC).** Asistir al menos a 6 de las 8
sesiones teóricas. Con eso la Escuela inscribe al alumno en la nómina oficial
que presenta ante la Autoridad Marítima.

**El examen.** Se rinde ante la Autoridad Marítima con Clave Única. El de Patrón
Deportivo de Bahía es en línea, en la plataforma oficial de la Armada.

**Sobre el arancel del examen: no publicar una cifra.** La Autoridad Marítima
fija estas tarifas en dólares y se pagan en pesos al valor del día, de modo que
cualquier monto en pesos queda obsoleto. Redactar así:

> El examen se rinde ante la Autoridad Marítima con Clave Única. El arancel lo
> fija la Autoridad Marítima y lo paga el alumno directamente.

La aprobación y la emisión de la licencia dependen de la Autoridad Marítima.

---

## 6. Sobre la Escuela

Texto base para la página `/escuela`:

La Escuela Náutica Capitán Christiansen es una entidad de capacitación náutica
deportiva autorizada por la Autoridad Marítima.

Lleva el nombre del capitán danés Oluf Christiansen Lund, quien en 1925 fundó el
Cuerpo de Voluntarios de los Botes Salvavidas de Valparaíso, la primera
institución de rescate marítimo de Chile y Sudamérica.

Instructor: Hernán Magnatera, Capitán de Alta Mar.

---

## 7. Identidad visual

Misma familia que naveguemos.cl, pero con un carácter más institucional. **La
Escuela vende una credencial, no una experiencia**: el sitio debe transmitir
rigor y oficio antes que paisaje.

**Paleta**

```
--azul-profundo: #0F2C44
--azul-logo:     #1B5085
--crema:         #F2EEDC
--cafe-dorado:   #6B5312
--gris:          #5A5A5A
```

**Diferencias con naveguemos.cl**

- Predomina el azul profundo sobre el crema. Menos fotografía a sangre, más
  bloques de contenido estructurado.
- El programa del curso es el protagonista. Debe leerse cómodo: muchas unidades
  con muchos puntos.
- Las modalidades se muestran como una comparación simple lado a lado, no como
  productos distintos.
- El patrimonio del nombre Christiansen es el diferenciador emocional y merece
  su espacio, sin volverse el tema principal.

**Tipografía.** Una serif con carácter para títulos, una sans legible para el
cuerpo, desde Google Fonts. Las mismas que naveguemos.cl si es posible, para que
se lean como hermanas.

**Movimiento.** Sutil. Aparición suave al hacer scroll. Respetar
`prefers-reduced-motion`. Sin librerías de animación.

**Prohibido.** Degradados llamativos, sombras marcadas, plantilla de academia
genérica, íconos de stock.

---

## 8. Conversión

Todo llamado a la acción lleva a WhatsApp con mensaje prellenado distinto según
el origen, para poder medir qué curso genera más consultas.

| Origen | Mensaje |
| --- | --- |
| Header | `Hola, quiero consultar por los cursos` |
| Ficha PDB | `Hola, quiero consultar por el curso de Patrón Deportivo de Bahía` |
| Ficha CDC | `Hola, quiero consultar por el curso de Capitán Deportivo Costero` |
| Ficha Lancha | `Hola, quiero consultar por el curso de Patrón de Lancha` |
| Ruta PDB + CDC | `Hola, quiero consultar por la ruta Patrón de Bahía + Capitán Costero` |
| Cohorte abierta | `Hola, quiero inscribirme en el curso que comienza el [FECHA], modalidad [MODALIDAD]` |
| Sin cohorte abierta | `Hola, quiero que me avisen cuando abra el próximo curso` |

---

## 9. Reglas de contenido

- Español de Chile en todo el texto visible.
- Precios con punto de miles: `$280.000`.
- **No inventar datos**: fechas, aranceles, duraciones ni contenidos. Donde
  falte algo, dejar un marcador `PENDIENTE_*` y listarlos todos al terminar.
- No prometer la aprobación del examen. La Escuela prepara y presenta; aprobar
  depende del alumno y de la Autoridad Marítima.
- No publicar la sesión de presentación de 3 horas. Queda fuera hasta que se
  defina en el contrato.
- Nada de lenguaje de academia genérica: evitar «formación de excelencia», «tu
  sueño de navegar», «conviértete en capitán».
- Cada página con su propio `title` y `meta description`.
- Prioridad móvil.
- SEO local: debe aparecer en búsquedas como «licencia náutica Valparaíso»,
  «curso patrón de bahía», «capitán deportivo costero Chile», «curso patrón de
  lancha Valparaíso».

---

## 10. Fuera de alcance en esta fase

No construir: inscripción en línea, pasarela de pago, base de datos, cuentas de
alumno, descarga de material, panel de administración. Todo eso es fase 2.

El sitio debe quedar preparado para recibirlos: por eso los cursos, las cohortes
y los paquetes viven como datos estructurados y no como texto dentro de las
páginas.

---

## 11. Criterios de terminado

- `npm run build` limpio, sin warnings de TypeScript.
- Navegación correcta en producción, sin bucles de redirección.
- Las cuatro rutas y las tres fichas de curso funcionando.
- El programa completo de PDB y CDC cargado unidad por unidad, sin resumir.
- Responsive real probado a 360 px de ancho.
- Lighthouse sobre 90 en Performance y Accesibilidad.
- Todos los enlaces de WhatsApp con su mensaje correcto.
- README con el flujo de despliegue y la advertencia de la variable de Build.
- Lista de todos los marcadores `PENDIENTE_*` que quedaron.

---

## 12. Marcadores pendientes

| Marcador | Dónde | Qué falta |
| --- | --- | --- |
| `PENDIENTE_INCLUYE_TRAVESIA` | Ficha CDC, modalidad travesía | Si incluye alojamiento y comidas |
| `PENDIENTE_REQUISITOS_LANCHA` | Ficha Lancha | Edad mínima y documentos de ingreso |
| `PENDIENTE_ASISTENCIA_LANCHA` | Ficha Lancha | Requisito de asistencia para rendir el examen |
| `PENDIENTE_PRECIO_RUTA` | Paquete ruta PDB + CDC | Precio del pack, en revisión |
| `PENDIENTE_CONDICION_RUTA` | Paquete ruta PDB + CDC | Qué pasa si el alumno no aprueba el examen de bahía |