# Sistema web · Escuela Náutica Capitán Christiansen

Documento de diseño. Define qué resuelve el sistema, cómo se construye y en qué
orden. Base para desarrollar con Claude Code.

Última revisión: 21 de octubre de 2026.

---

## 1. Qué problema resuelve

Hoy vender un curso toma varios intercambios manuales: alguien pregunta por
WhatsApp, se le manda el deck, después el contrato por correo, responde APRUEBO,
se le pasan los datos bancarios, transfiere, hay que verificar la transferencia,
sumarlo a la nómina y al grupo. Cada paso depende de que una persona esté
disponible.

El sistema reemplaza esa cadena por una página donde el alumno ve el curso, elige
la fecha, acepta las condiciones y paga. Y le da a la Escuela un lugar propio
donde vive la información de sus alumnos.

**Lo que sí hace**

- Mostrar los tres cursos con su programa completo, requisitos y qué habilita
  cada licencia.
- Publicar las fechas de los próximos cursos y cuántos cupos quedan.
- Inscribir y cobrar el curso completo en línea.
- Registrar la aceptación del contrato al inscribirse, con fecha, hora y la
  versión exacta aceptada.
- Capturar interesados cuando no hay ningún curso con fecha abierta.
- Dar cuentas de administración para crear cursos, fijar fechas y cupos, y ver
  los inscritos.
- Mantener un registro de alumnos que persiste entre cursos.
- Generar la nómina para la Autoridad Marítima.

**Lo que no hace, por decisión**

- No hay cuentas para alumnos. Solo para quienes administran.
- No es un LMS. El material sigue en Drive.
- No agenda las prácticas. Esas se acuerdan con el grupo durante el curso.
- No emite boletas. Eso sigue por fuera.

---

## 2. Las restricciones que definen el diseño

**Cinco cupos por curso.** No por práctica: por curso completo. Con dos o tres
cohortes al año por licencia, son del orden de 15 a 20 ventas anuales.

**Pago del total por adelantado.** Se eliminó el esquema de 50% y 50%. El alumno
paga el curso completo al inscribirse y elige con su banco cómo financiarlo:
débito, crédito en una cuota o crédito en cuotas. La transferencia sigue
existiendo como vía manual para excepciones.

**Dos o tres personas administrando.** El sistema no necesita roles complejos ni
permisos finos. Necesita que el capitán pueda entrar con su cuenta y abrir un
curso sin pedírselo a nadie.

De la primera restricción se sigue que **el sistema no se justifica por volumen,
sino por fricción, por imagen y por los datos que acumula**.

Cada vez que haya que elegir entre una solución elegante y una simple, gana la
simple.

---

## 3. Decisiones de arquitectura

### 3.1 Stack

**Astro sobre Cloudflare Workers, con Supabase como base de datos y
autenticación.**

El criterio que decidió la base de datos fue la autenticación. Sin cuentas, la
opción natural era Cloudflare D1: un solo proveedor, sin pausas por inactividad
y desplegado con el mismo `wrangler.jsonc`. Al entrar cuentas de administración
al alcance, eso cambia: la autenticación es exactamente lo que no conviene
construir a mano, y Supabase la trae resuelta.

| | Supabase | Cloudflare D1 |
| --- | --- | --- |
| Autenticación | Incluida | Hay que construirla o sumar otro servicio |
| Proveedores a administrar | Dos | Uno |
| Pausa por inactividad | Sí, en plan gratuito | No |
| Consultas posteriores | Postgres | SQLite |

El riesgo de la pausa por inactividad hay que verificarlo al configurar: con un
sitio en línea recibiendo tráfico no debería activarse, pero conviene saber cómo
se comporta antes de depender de ello.

El resto se mantiene: Astro para el contenido, Cloudflare Workers para el
alojamiento y las funciones que reciben el webhook de pago, Resend para los
correos transaccionales.

### 3.2 Pagos

El alumno paga el total al inscribirse. La pasarela ofrece las formas de pago y
las cuotas las financia el emisor de la tarjeta, así que la Escuela recibe el
monto completo de inmediato.

**Pasarela recomendada: Flow.** Con 15 a 20 transacciones al año, la diferencia
de comisión frente al convenio directo con Transbank es marginal comparada con
el tiempo que toma la certificación. Las tarifas exactas hay que verificarlas.

**El trámite de la pasarela es la ruta crítica del proyecto.** No depende de
escribir código y puede tomar desde una semana hasta un mes. Hay que iniciarlo
de inmediato, en paralelo con el desarrollo.

Mientras no esté aprobado, se opera con **links de pago**, que Flow permite
generar sin integración. El alumno consulta, se le envía un link, paga en línea.
Eso entrega el beneficio visible desde el primer día sin que el lanzamiento del
sitio dependa del convenio.

---

## 4. Módulos

### Público

| Módulo | Qué hace |
| --- | --- |
| Home | Qué es la Escuela, los tres cursos, el próximo curso con fecha |
| Catálogo de cursos | Las tres licencias, con precio, duración y requisito previo |
| Ficha de curso | Programa completo por unidades, qué habilita la licencia, requisitos de ingreso, metodología, instructor |
| Próximas fechas | Cursos con inscripción abierta, fechas y cupos disponibles |
| Inscripción | Datos del alumno, lectura y aceptación del contrato, consentimiento de comunicaciones, pago del total |
| Confirmación | Resultado del pago y qué viene después |
| Lista de espera | Cuando no hay curso abierto: deja correo y se le avisa |
| Historia y contacto | El origen del nombre, el instructor, WhatsApp |

### Administración, con cuenta

| Módulo | Qué hace |
| --- | --- |
| Acceso | Inicio de sesión para el capitán y el administrador |
| Cursos programados | Crear un curso con fechas, cupos y precio; abrir y cerrar inscripciones |
| Inscritos | Quién se inscribió en cada curso, en qué estado, con sus datos |
| Pagos manuales | Registrar una transferencia recibida fuera del sistema |
| Registro de alumnos | Todas las personas que han pasado por la Escuela, con los cursos que tomaron |
| Nómina | Exportar la lista de un curso para la Autoridad Marítima |
| Lista de espera | Ver interesados por curso, para saber cuándo abrir el siguiente |

### Interno

| Módulo | Qué hace |
| --- | --- |
| Motor de cupos | Reserva temporal mientras se paga, liberación automática si no se completa |
| Pasarela de pago | Inicio de transacción y confirmación por webhook |
| Correos transaccionales | Confirmación de inscripción, aviso de inicio, aviso de cancelación |

---

## 5. Modelo de datos

```
curso             Catálogo fijo. PDB, CDC, Lancha.
                  nombre, slug, sigla, descripcion, requisitos,
                  unidades, que_habilita, precio_referencia

curso_programado  Una instancia con fecha. Es lo que se vende.
                  curso, fecha_inicio, fecha_termino, cupos_totales,
                  precio, estado
                  (borrador | abierto | cerrado | en_curso | finalizado)

alumno            Una persona. Única por RUT.
                  nombre, rut, fecha_nacimiento, correo, telefono,
                  contacto_emergencia,
                  acepta_comunicaciones, acepta_comunicaciones_en,
                  creado_en

inscripcion       Un alumno en un curso programado.
                  alumno, curso_programado,
                  estado (pendiente | pagada | anulada | trasladada),
                  monto, medio_pago, referencia_externa, pagado_en,
                  contrato_version, contrato_aceptado_en,
                  licencia_previa_declarada,
                  reembolsado_en, monto_reembolsado

interesado        Lista de espera.
                  curso, nombre, correo, telefono,
                  acepta_comunicaciones, creado_en

usuario_admin     Gestionado por Supabase Auth.
                  correo, rol
```

Tres decisiones de modelo que conviene explicar:

**`curso` y `curso_programado` son tablas distintas.** El catálogo cambia poco,
las fechas cambian siempre. Confundirlas obliga a duplicar el programa completo
cada vez que se lanza una cohorte.

**`alumno` es una tabla aparte de `inscripcion`.** Esta separación es la que
hace posible avisarle a los egresados de bahía cuando se abre un costero. Si los
datos de la persona vivieran dentro de cada inscripción, alguien que toma dos
cursos aparecería como dos personas distintas y la segmentación sería
imposible. La clave de identidad es el RUT.

**No hay tabla de pagos.** Con un solo cobro por inscripción, los datos del pago
viven como campos de la inscripción. Si alguna vez vuelve el pago en partes, ahí
se extrae a su propia tabla.

---

## 6. El flujo crítico: cupos y pago

```
El alumno elige un curso programado abierto
        │
        ▼
Completa sus datos, lee el contrato y lo acepta
        │
        ▼
Se crea o actualiza el alumno, y se crea la inscripción en estado
«pendiente». Se toma el cupo por 30 minutos
        │
        ▼
Se le envía a la pasarela de pago
        │
        ├── Paga ────────────► «pagada». Cupo confirmado.
        │                       Correo con el contrato aceptado
        │                       Entra a la nómina y al grupo del curso
        │
        └── No paga o abandona ──► se libera el cupo al expirar
                                     los 30 minutos
```

Tres reglas que deben quedar escritas en el código:

1. **El cupo se descuenta al iniciar el pago, no al confirmarlo.** Si se
   descuenta después, dos personas pueden comprar el último cupo al mismo
   tiempo.
2. **La reserva expira.** Sin expiración, un abandono bloquea un cupo para
   siempre.
3. **El conteo de cupos se calcula en una sola operación de base de datos**, no
   leyendo y después escribiendo. Con cinco cupos el margen de error es chico y
   muy visible.

---

## 7. La aceptación del contrato reemplaza al APRUEBO

El contrato se muestra completo en el paso previo al pago, no solo enlazado, y
el alumno marca que lo leyó y lo acepta. Queda registrada la fecha, la hora y la
versión exacta del texto aceptado.

Para que funcione hay que guardar el contrato **versionado**. Si más adelante
cambian las condiciones, cada alumno sigue amparado por la versión que aceptó, y
esa es la que hay que poder recuperar si surge una discusión.

---

## 8. El consentimiento de comunicaciones

En el formulario de inscripción va una casilla separada de la aceptación del
contrato: «quiero recibir información sobre otros cursos de la Escuela». Se
guarda con fecha y hora.

Es un campo que cuesta nada agregar ahora y es imposible de obtener
retroactivamente. Sin él, en dos años habrá doscientos correos que no se pueden
usar. Con él, la Escuela tiene una lista propia de gente que ya le compró y que
autorizó el contacto.

El mismo campo va en el formulario de lista de espera.

---

## 9. Lo que el registro de alumnos habilita

Esta es la parte que más valor acumula con el tiempo y la menos visible al
principio.

- Avisar a los egresados de bahía cuando se abre un curso costero. Es el embudo
  natural de la Escuela: el costero solo se le puede vender a quien ya tiene
  bahía.
- Saber cuántas personas ha formado la Escuela, con nombre y curso.
- Reconstruir hacia adelante el registro histórico que se perdió.
- Más adelante, ofrecer el club de navegación a quienes ya tienen licencia.

---

## 10. Entregas

Conviene separar **cuándo se publica** de **cuándo se desarrolla**. El sistema
completo está en el alcance desde ahora; lo que se escalona es la salida a
producción, porque el trámite de la pasarela no depende de nosotros.

**Entrega 1 · El sitio en línea.** Los tres cursos con su programa completo,
requisitos, precios, próximas fechas y contacto por WhatsApp. Sin inscripción en
línea. Se publica apenas esté el contenido, sin esperar nada más. Resuelve algo
urgente: capitanchristiansen.cl está caído y los programas no están publicados
en ninguna parte. Mientras tanto, el pago en línea se resuelve con links
generados a mano.

**Entrega 2 · El sistema.** Base de datos, cuentas de administración, cursos
programados, motor de cupos, inscripción con aceptación del contrato, pasarela
integrada y correos. Sale cuando el convenio esté aprobado.

**Entrega 3 · Campañas.** Envío segmentado a egresados, recordatorios y
cualquier automatización que aparezca con el uso.

El desarrollo de la entrega 2 puede empezar en cuanto la 1 esté publicada, sin
esperar la aprobación de la pasarela: todo salvo la integración final se puede
construir y probar antes.

---

## 11. Preguntas abiertas

- ¿El precio es por curso programado o fijo por tipo de curso? El modelo permite
  ambos: precio de referencia en el catálogo y precio efectivo en la instancia.
- ¿Se emite boleta al pagar? Si sí, hay que ver si se automatiza o queda manual.
- ¿Qué pasa con el curso de Lancha? Hoy no tiene programa escrito como los otros
  dos.
- ¿Se mantiene el precio del PDB en $280.000? El material comercial todavía dice
  $260.000.
- ¿Qué pasa con un alumno que ya tomó un curso antes del sistema? Hay que
  decidir si se cargan a mano los egresados que se puedan recuperar.
