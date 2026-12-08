# Notas del celular · Usuarios, Configuración, Quién hizo qué y Administración (capítulos 02, 04, 05, 06 y 08 · pantalla 5)

Pantallas del bloque «admin-users» en `phone/`, a 390 × 844, con el kit del celular sin cambios y los
mismos datos de ejemplo que la computadora (`desktop/<id>/`). Hoy es martes 8/12/2026. Cada pantalla
tiene su panel «Estados» a la derecha; con «Quién entró» → Tomás (Vendedor) se ve la puerta de «Sin
permiso» o la vista de solo lectura.

| Id | Pantalla | Capítulo y pantalla | Dónde está en el menú |
|---|---|---|---|
| `users` | Usuarios, con Autorizar, los roles de una persona, «Se perdió un celular» y la tarjeta adentro | 02 · pantallas 1 y 3 | Más → Usuarios (pestaña) |
| `roles` | Roles, con el rol abierto en la misma pantalla | 02 · pantalla 2 | Más → Usuarios → Roles (pestaña) |
| `device-settings` | Configuración, con el aviso para instalar | 04 · pantallas 1, 2 y 3 | Más → Configuración |
| `audit-log` | Quién hizo qué | 05 · pantalla 1 | Más → Usuarios → Quién hizo qué (pestaña) |
| `audit-tape` | La cinta del día | 05 · pantalla 2 | «Ver el día», desde Quién hizo qué |
| `administration` | Administración, con cada grupo en su página | 06 · pantalla 1 | Más → Administración |
| `anomalies` | Anomalías, con «Hecho sin conexión» | 06 · pantalla 2; 15 · pantalla 10 | Administración → Anomalías |
| `list-files` | Archivos de listas | 06 · pantalla 3 | Administración → Archivos de listas |
| `ai-settings` | IA | 06 · pantalla 4 | Administración → IA |
| `readers` | Lectores | 08 · pantalla 5 | Administración → Lectores |

## Para el kit (lo tiene que hacer quien arma el kit)

- **Registrar los 10 ids en `phone/ready.js`.** `FB.go` solo navega a los ids que están ahí y este bloque
  no lo podía tocar. Mientras tanto, `phone/administration/block-ready.js` los suma a `window.FB_READY`
  y cada `index.html` del bloque lo carga después de `../ready.js`. Cuando estén registrados, se borran
  el archivo y su `<script>`.
- **Piezas que conviene pasar al kit**, porque las usan varias pantallas del bloque:
  - `users/people.js`: personas, roles, grupos y permisos de 02 (la misma copia que
    `desktop/users/people.js`, con la confirmación de identidad como hoja con «Poner la huella» y
    «Continuar con Google»). La usan `users`, `roles` y `device-settings`.
  - `users/users.css`: la tarjeta de persona, el interruptor de rol, «Lo que puede» por grupo, el recibo
    de un corte y la regla `min-width: 0` que evita que una hoja se ensanche con una fila que se corre.
  - `administration/admin.css`: el ajuste con su rango (`.set`), el botón que abre una lista de opciones
    (`.pick-btn`), las filas con un campo (`.rows`), el ícono de un tipo con su franja de color y los
    filtros en una fila. La usan las cinco pantallas de Administración.
  - `administration/icons-more.js` (copia de `desktop/administration/icons-more.js`) y
    `audit-log/audit-data.js` (copia de `desktop/audit-log/audit-data.js`).
- **El kit no tiene `select`:** una lista de opciones larga (el redondeo, las horas sin conexión, la
  condición frente al IVA, el modelo de la IA) se abre como menú con «Ahora» en la elegida. Si el kit
  suma una pieza para esto, estas pantallas la pueden usar.
- **`#screen` desaparece al armar el marco** (sus hijos pasan a `section.screen`). Una pantalla que
  escucha clics en su `<main>` los pierde; acá se toma `$(".screen")` en `fb:ready`. Conviene decirlo en
  «Cómo se arma una pantalla».

## Por pantalla: lo que Carlos tiene que mirar

### `users` (Usuarios)

- Arriba, las cuentas Todas · Activas · De baja, que filtran; debajo, «Se perdió un celular» en rojo
  suave, siempre a la vista, porque es lo urgente de esta pantalla. La acción principal, «Autorizar a
  alguien», va abajo, a mano del pulgar.
- El buscador y los filtros de la computadora van en una hoja («Buscar usuario», la lupa del título):
  la lista son 9 personas y no justifica ocupar la barra de abajo con un buscador. Mirar si se
  encuentra.
- La tarjeta de cada persona entra desde la derecha; sus acciones secundarias (nombre, correo, roles,
  borrar, dar de baja o de alta) están en su «…».
- «¿Qué puede hacer…?» (los roles de una persona) es una hoja entera: «Igual que alguien», un
  interruptor por rol y, debajo, lo que puede por grupo, con lo que suma y lo que pierde.

### `roles` (Roles)

- El rol se edita en la misma pantalla (las pestañas se esconden, «‹ Roles» vuelve, y el atrás del
  teléfono también). Los tres pasos van en tarjetas; el resumen del paso 1 lleva a cada paso.
- Guardar valida todo junto y, si algo falta, no guarda nada y dice qué («No se guardó nada»). Salir
  con cambios pregunta antes.

### `device-settings` (Configuración)

- «Así la tenés» resume en una línea cómo está el celular, con «Volver a como viene».
- «Trabajar sin conexión» confirma la huella con el servidor; con datos móviles pregunta antes de
  bajar la copia. Sin huella, o con la de otra persona, queda trabado y dice por qué.
- «En otros dispositivos»: este celular y las computadoras que hizo entrar con su código; «Se me
  perdió» marca en rojo lo que se corta y deja un recibo.
- El aviso para instalar (04 · pantalla 2) se ve con `?prompt=install` o desde «Estados».

### `audit-log` (Quién hizo qué)

- «Actualizar solo» va en el título, con los KB por minuto debajo (R4.6, R4.12); apagado al abrir.
- «Resumen de hoy» con tres números (Rechazos y «Borró o sacó» filtran) y «Ver el día» al lado.
- Los filtros, en una fila de chips que se corre; cada uno abre su hoja. La lista va de a 10 y las
  páginas están en la barra de abajo. El detalle es una hoja alta.
- «Ver el día» abre la cinta y, al volver, la lista queda como estaba (filtros y página).

### `audit-tape` (La cinta)

- **El tiempo va de arriba hacia abajo** (R4.11): una columna por persona (con «Sin entrar» y
  «Sistema» si tuvieron algo), un punto por acción y la línea de quien la hizo a quien la recibió. Los
  huecos largos se acortan y dicen «N h sin nada», para no pasar el pulgar por pantallas vacías.
- El cabezal es la franja naranja del medio: la cinta se pasa con el pulgar y se pega a la acción más
  cercana. La acción del cabezal se lee abajo, como subtítulo, con la hora grande, lo que cambió y desde
  dónde. Anterior, «Reproducir el día» (una por segundo) y siguiente; deslizar el subtítulo a los
  costados también pasa de acción.
- Tocar el nombre de una persona la aísla; tocarlo de nuevo la suelta.
- Mirar si siete columnas en 390 px se leen: con más personas en el día, los nombres se cortan.

### `administration` (Administración)

- Arriba, las cuatro puertas (Anomalías con su número, IA, Archivos de listas, Lectores) en una grilla
  de dos; debajo, la lista de los 13 grupos, cada uno con lo más importante de su valor
  («Redondeo $ 1.000 · márgenes 300, 200…») y «Falta cargar» si le falta algo.
- Cada grupo se abre en su página. Cada ajuste dice su nombre, para qué es (resumido, 00 · R3.2), su
  campo con la unidad y el rango al lado; se guarda al salir del campo o con «Listo» del teclado, con
  la tostada «antes → ahora» y «Deshacer». Fuera de rango, no se guarda y lo dice debajo.
- El redondeo y la cotización del dólar abren una hoja con los ejemplos y «Cambiar N precios».
- Sin «Cambiar los ajustes», todo se ve en gris, sin botones, y arriba dice quién lo tiene.
- La zona horaria va al pie de la lista y en «El negocio».

### `anomalies` (Anomalías)

- Los estados en chips (Abiertas · Revisadas · Cerradas, con su número) y «Tipo» al final de la fila:
  abre primero los capítulos y después sus tipos (R9.8).
- Cada anomalía abre su página: de qué se trata, cuándo, lo que la causó (se toca), lo propio de su
  tipo y, abajo, «Marcar revisada» con la nota encima; revisada, «Volver a abrir».
- «Hecho sin conexión» abre el envío en una hoja entera: cada cosa con por qué no pasó, los dos lados
  si chocó, y «Rechazar» (con confirmación) o «Aceptar»; al pie, «Rechazar las N» y «Aceptar las N».
  Lo propio dice que lo decide otra persona.

### `list-files` (Archivos de listas)

- El medidor «80 MB de 100 MB» arriba; cada archivo con su proveedor, su lista, su estado, cuándo se
  subió y cuánto ocupa. Tocarlo abre su «…» con «Bajar» y «Borrar» (con «Deshacer»); en una lista que
  se lee o se aplica, «Borrar» está apagado y dice por qué.

### `ai-settings` (IA)

- «Usar la IA» arriba, con lo gastado frente al tope y su barra (ámbar desde el 80 %, roja en el tope).
- Una fila por funcionalidad con su interruptor, su estado en una línea, lo gastado y el modelo (se
  toca y abre la lista de modelos). Con la IA apagada, se ven como estaban y no se tocan.
- La clave con solo sus últimos 4; «Cambiar», «Probar» y «Quitar» solo con `?super=1` (o el permiso
  «Cambiar la clave de la IA»). El tope y los intentos, como los ajustes de Administración.

### `readers` (Lectores)

- Agrupados por proveedor; el buscador por proveedor va abajo, como en el resto de las listas del
  celular. Cada lector con su origen (pastilla), desde cuándo, la última lista que leyó y su
  interruptor.
- Tocar el lector abre su página, con lo conversado con la IA como chat (con «Ver costos») y
  «Desactivar» o «Activar» abajo.

## Reglas que me parecieron malas para el celular (las respeté igual)

- **05 · R4.6 y R4.12, «Actualizar solo» con los KB por minuto en el título.** En el celular compite con
  el título y con el indicador del vínculo. Propongo que en el celular vaya en el «…» de la pantalla, y
  que los KB por minuto se vean solo con la llave prendida.
- **05 · R4.11, una fila por persona en la cinta.** En 390 px entran cómodas cinco o seis columnas; un
  día con diez personas deja columnas de 30 px. Propongo que en el celular, con más de seis, se
  muestren las seis con más acciones y una columna «Otras N», que se abre al tocarla.
- **02 · R7.3, la descripción del rol obligatoria.** En el celular es un campo largo más para tipear
  con el pulgar, y un rol se entiende por su nombre y sus permisos. Propongo que sea opcional y que la
  lista muestre «Sin descripción» en gris.
- **02, el cursor en el correo al abrir «Autorizar a alguien».** En el celular el teclado no sube solo
  si no lo pide la persona (y si sube, tapa la mitad de la hoja). La hoja arranca con el correo vacío
  y arriba; propongo que la regla diga «en la computadora».
- **06 · R1.8, una letra por grupo para el teclado.** No aplica en el celular; ahí cada grupo es una
  página. Ninguna propuesta: solo anoto que en el celular no hay atajos.
- **06 · pantalla 1, todos los ajustes en una sola pantalla.** En el celular serían más de 50 campos
  seguidos. Los separé en una página por grupo, como en las aplicaciones de Ajustes del teléfono; si
  Carlos quiere la lista corrida, es cambiar la página por una sección.
- **06 · pantalla 2, la nota antes de «Marcar revisada».** En el celular la nota y el botón quedan
  separados por el teclado. Propongo que «Marcar revisada» abra una hoja corta con la nota y
  «Listo», así la nota se ve al escribirla.
