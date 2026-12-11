# Diseño técnico · Mejoras y errores (`tickets`)

Implementa 12 entero (avisar, la captura y las fotos, sin conexión y sin sesión, los errores sin
aviso, atender, los números del menú, el archivo para quien programa y cuánto se guarda) y lo que le toca
de «Algo salió mal» (00 · R9). En Ferrebress, la extensión «Mejoras y errores» es el permiso
`tickets.handle` (02 · R9.2; ADR-027): avisar y ver los propios lo hace cualquiera con sesión. Las pantallas
son las de la 1.5: Mis avisos ([computadora](../../design/mockups/v15/desktop/tickets/),
[celular](../../design/mockups/v15/phone/tickets/)), un aviso ([computadora](../../design/mockups/v15/desktop/ticket/),
[celular](../../design/mockups/v15/phone/ticket/)), Todos
([computadora](../../design/mockups/v15/desktop/all-tickets/), [celular](../../design/mockups/v15/phone/all-tickets/)),
Errores sin aviso ([computadora](../../design/mockups/v15/desktop/unreported-errors/),
[celular](../../design/mockups/v15/phone/unreported-errors/)) y «Avisar», en el marco
(`common/frame.js`). Las decisiones nuevas: [ADR-051](../adr/ADR-051-screen-capture-and-error-code.md)
(la captura y el código del error), [ADR-052](../adr/ADR-052-pending-reports-encrypted-per-person.md) (lo
guardado sin mandar) y [ADR-053](../adr/ADR-053-tickets-export-zip.md) (el archivo). El módulo es nuevo;
hoy solo existe «Algo salió mal», que guarda un aviso en el dispositivo «para mandarlo cuando exista Mejoras
y errores» (`src/app/modules/frame/notices/crash/`).

## 1. Qué resuelve

| Reglas de 12 | Escenarios |
|---|---|
| R1, la pantalla y los permisos; R11 en lo que queda (sin «Mejoras y errores» no hay nada: acá, sin el permiso no hay «Todos» ni «Errores sin aviso») | E01 a E08, E72; sacar y dar `tickets.handle` |
| R2, mandar un aviso | E09 a E18 |
| R3, la captura, las fotos y los pasos | E19 a E27 |
| R4, sin conexión y sin sesión | E28 a E33, E65, E67 |
| R5, los errores que nadie avisa | E34 a E37 |
| R6, atender | E38 a E54, E68, E71, E73 |
| R7, los números | E54 a E56, E69, E70 |
| R8, el archivo | E57, E58 |
| R9, cuánto se guarda | E59 a E61 |
| R10, Quién hizo qué | E62 a E64, E66 |

Sacarle y darle a un rol el permiso `tickets.handle` se prueba sin escenario propio, con 02 · R9.6:
los avisos se conservan y vuelven a verse (ADR-027).

**La idea técnica:** un aviso es una fila con su número, su texto, sus pasos y las huellas de su captura y
sus fotos, que se suben antes al almacén de archivos. Lo arma el dispositivo con un identificador propio
(UUID v7), así mandarlo dos veces no lo duplica. La captura se tapa en el dispositivo antes de mostrarla
(ADR-051). Lo que no se pudo mandar espera en el dispositivo cifrado con la clave de la persona (ADR-052).
Los números del menú van en la cabecera, de la memoria del servidor.

## 2. Entidades

Esquema `tickets` (migración `001-tickets`).

### `tickets.tickets`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7 que manda el dispositivo, validado con `platform/ids.ts` (R2.8) |
| `number` | `integer`, `not null`, único | Correlativo, de la secuencia `tickets.numbers`; no se vuelve a usar (R6.1). Cada ambiente tiene su base, así que su lista (R1.7) |
| `fingerprint` | `bytea`, `not null` | El SHA-256 de lo que trajo: el mismo `id` con otro contenido se rechaza (arquitectura, «La plata, los identificadores…») |
| `kind` | `text`, `not null` | `bug` («Algo anda mal») o `idea` («Quiero una mejora») (R2.1) |
| `text` | `text`, `not null` | Hasta 5.000 caracteres; vacío solo en el de «Algo salió mal» (R2.5, R2.9) |
| `blocks` | `boolean`, `not null` | «Me frena el trabajo» (R2.4) |
| `status` | `text`, `not null` | `new`, `seen`, `planned`, `done` o `wont` (R6.3) |
| `done_version`, `wont_reason` | `text` | La versión de «Resuelto» y el motivo de «No se hace» |
| `author_id` | `uuid`, `not null` | Quién lo mandó |
| `app_version`, `screen` | `text`, `not null` | La versión y la pantalla desde la que se avisó (R2.3) |
| `device` | `jsonb`, `not null` | Celular o computadora, el navegador y el nombre del dispositivo, como en Quién hizo qué |
| `written_at`, `arrived_at` | `timestamptz`, `not null` | Cuándo se escribió (la hora del servidor estimada, ADR-007) y cuándo llegó |
| `error_code`, `error_count` | `text`, `integer` | El código de «Algo salió mal» o de un error pasado a aviso, y cuántas veces pasó (R2.9, R5.3) |
| `steps` | `jsonb` | Los últimos pasos, solo en `bug` (R3.4) |
| `capture` | `text` | El SHA-256 de la captura en el almacén |
| `merged_into` | `uuid` | El principal, si está unido (R6.6) |
| `status_before_merge` | `text` | Para volver al separar (R6.7) |
| `finished_at` | `timestamptz` | Cuándo quedó `done` o `wont`; desde ahí cuentan los días (R9.1) |
| `files_removed_at` | `timestamptz` | Cuándo se borraron la captura y las fotos (R9.1, R8.3) |
| `author_seen_at`, `handlers_seen_at` | `timestamptz` | La última vez que lo abrió su autor y que lo abrió alguien con el permiso (R7.2, R7.3) |
| `changed_for_author_at`, `author_wrote_at` | `timestamptz` | El último cambio de estado o mensaje de quien atiende, y el último mensaje del autor, para contar sin recorrer los mensajes |
| `version` | `integer`, `not null` | Sube con cada cambio de estado, unir o separar (R6.8) |

- **Índices:** `number` único (abrir «el 47»); `(author_id, id desc)`, «Mis avisos»; `(status, blocks,
  id desc) where merged_into is null`, «Todos» con su orden y sus filtros de arranque (R6.2);
  `(merged_into) where merged_into is not null`, los unidos a un principal; `(finished_at) where
  files_removed_at is null and finished_at is not null`, la limpieza.
- **Volumen:** decenas de avisos por mes. Las consultas son por índice y las páginas, de 30.

### `tickets.photos`

`(ticket_id uuid, position smallint, sha256 text, type text)`, clave `(ticket_id, position)`: hasta el tope
de fotos que regía al mandarlo (R9.2).

### `tickets.entries`: los mensajes y los cambios

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7 del dispositivo para los mensajes (no se duplica al reintentar), del servidor para los cambios |
| `ticket_id` | `uuid`, `not null` | El aviso |
| `kind` | `text`, `not null` | `message`, `status`, `merged`, `split` o `exported` |
| `author_id` | `uuid`, `not null` | Quién |
| `by_handler` | `boolean`, `not null` | Si lo hizo alguien con el permiso que no es el autor del aviso (lo que ve el autor de un unido, R1.4) |
| `at` | `timestamptz`, `not null` | Cuándo |
| `text` | `text` | El mensaje (hasta 2.000), la versión o el motivo |
| `from_status`, `to_status` | `text` | En los cambios de estado |
| `other_number` | `integer` | El aviso con que se unió o se separó |

- **Índice:** `(ticket_id, at)`. **No hay `update` ni `delete`** sobre esta tabla (R6.5, E45): solo se
  inserta.

### `tickets.files`

`(sha256 text clave, type text, size integer, uploaded_by uuid, uploaded_at timestamptz)`: lo que se subió
para un aviso. Un archivo subido que a las 24 horas no está en ningún aviso se borra.

### `tickets.unreported`: los errores sin aviso

| Columna | Tipo | Para qué |
|---|---|---|
| `code`, `screen`, `version` | `text`, clave compuesta | Lo que los junta (R5.2) |
| `times` | `integer`, `not null` | Cuántas veces pasó |
| `first_at`, `last_at` | `timestamptz`, `not null` | La primera y la última (R5.2, R9.3) |
| `at_sign_in` | `boolean`, `not null` | «En la entrada» (R4.4) |
| `ticket_id` | `uuid` | El aviso en que se pasó (R5.3): deja de listarse y lo que vuelve a pasar se cuenta ahí |

- **Índice:** `(times desc) where ticket_id is null`, la lista con los que más pasaron primero. Sin quién:
  no tiene columna de persona (R5.1).

### Los ajustes (`src/shared/contracts/settings/tickets.ts`)

En el grupo «Mejoras y errores y procesos» de Administración (06 · R22), `edition: 'full'`, `see` y
`change` como los demás de ese grupo:

| Clave | Arranque | Rango |
|---|---|---|
| `tickets.photos` | 3 | Entero de 0 a 10 (R9.2, E61) |
| `tickets.keepDays` | 90 | Entero de 1 a 365 (R9.1, R9.3) |

## 3. API

Todas piden sesión (E05); sin sesión no se manda nada (R4.4, E33). Formas en
`src/shared/contracts/tickets.ts`. «Atender» es `tickets.handle`.

| Ruta | Qué hace | Permiso | Consultas |
|---|---|---|---|
| `PUT /api/tickets/files/:sha256` | Sube una captura o una foto (cuerpo crudo); idempotente | Sesión | 2 |
| `POST /api/tickets` | Manda un aviso: `{ id, kind, text, blocks, capture?, photos[], steps?, errorCode?, screen, appVersion, writtenAt }` | Sesión | 3 |
| `GET /api/tickets/mine` | «Mis avisos»: los propios, con el estado del principal si están unidos, y si cambiaron desde que los abrió | Sesión | 1 |
| `GET /api/tickets` | «Todos»: `?kind=&status=&author=&blocks=&after=`, de a 30, con los tres números de arriba | Atender | 2 |
| `GET /api/tickets/:number` | Un aviso con sus mensajes; lo marca visto (R6.3, R7.2) | El autor, o el autor de uno unido a él (solo estado y mensajes de quien atiende), o Atender | 2 a 4 |
| `GET /api/tickets/:number/files/:sha256` | La imagen, si se puede ver el aviso | Como el anterior | 1 |
| `POST /api/tickets/:number/messages` | `{ id, text }` | El autor o Atender | 2 |
| `POST /api/tickets/:number/status` | `{ to, version, doneVersion?, reason?, message? }` | Atender; reabrir, también el autor con `message` (R6.4) | 2 |
| `POST /api/tickets/:number/merge` | `{ into, version }`: «Igual al 47» | Atender | 3 |
| `POST /api/tickets/:number/split` | `{ version }`: «Separar» | Atender | 2 |
| `GET /api/tickets/export?numbers=…` | El archivo para quien programa (ADR-053) | Atender | 3 más las imágenes |
| `POST /api/tickets/errors` | `{ code, screen, appVersion, at, atSignIn }`: un error sin aviso | Sesión; no se anota quién (R5.1) | 1 |
| `GET /api/tickets/errors` | «Errores sin aviso», de a 30, los que más pasaron primero | Atender | 1 |
| `POST /api/tickets/errors/to-ticket` | `{ id, code, screen, appVersion }`: «Pasar a aviso» (R5.3) | Atender | 3 |

- **Subir una imagen:** el cuerpo pasa por `platform/storage/receive.ts` con su tope (5 MB: ya llega
  achicada) y por `images` (ADR-023, sharp en su proceso), que mira que sea JPEG, PNG o WebP de verdad
  (R3.5, E25), la vuelve a escribir sin metadatos (la ubicación de una foto de la cámara no queda) y la
  guarda en el almacén por su SHA-256. La huella del camino tiene que coincidir con la del contenido. Un
  archivo que no es imagen da `400 not-an-image`.
- **Mandar un aviso** (`POST /api/tickets`), en una transacción:
  - valida el cuerpo estricto: `text` sin vacío salvo con `errorCode` (R2.5, E11), `steps` solo en `bug`
    (E13), el `errorCode` con la forma de ADR-051, cada imagen subida por esta misma persona, cuántas fotos
    contra el ajuste (E15), `writtenAt` dentro de la ventana de ADR-007;
  - si el `id` ya existe con la misma huella, devuelve el mismo número sin hacer nada (R2.8, E17); con otra
    huella, `409 id-reused`, anotado;
  - toma el número de la secuencia, inserta, y la auditoría (§ 4); devuelve `{ number }` (R2.6, E12).
- **El aviso de «Algo salió mal»** (R2.9, E18) es un `POST /api/tickets` con `kind: 'bug'`, `errorCode`,
  la captura y los pasos, sin texto.
- **Atender:**
  - **Visto** (R6.3, E38, E39): el `GET` de un aviso `new` por alguien con el permiso que no es su autor lo
    pasa a `seen` en la misma consulta (`update … where status = 'new'`), con su entrada en los mensajes.
  - **Cambiar el estado** (E40, E41, E51): `done` pide `doneVersion` (la pantalla propone la versión en
    uso); `wont` pide `reason`, que va en los mensajes; nunca de vuelta a `new`. El `update` lleva la
    `version` vista: si otro cambió antes, `409 ticket-changed` con el estado de ahora (R6.8); los mensajes
    de los dos quedan, porque son otra ruta. Pasar a `done` o `wont` pone `finished_at`.
  - **Reabrir** (R6.4, E42, E60): de `done` o `wont` a `seen`, por quien atiende o por el autor con un
    mensaje obligatorio; borra `finished_at`, así la cuenta de R9.1 empieza de nuevo. La versión o el motivo
    que tenía ya quedaron en sus mensajes.
  - **Unir** (R6.6, E46 a E49): no a sí mismo; si `into` está unido a otro, `409 merged-elsewhere` con el
    número del principal (E49: «se une al 47»); si el que se une tiene unidos, `409 has-merged`. Guarda
    `status_before_merge` y deja de tener estado propio: se muestra el del principal.
  - **Separar** (R6.7, E50): vuelve a `status_before_merge`.
  - **Lo que nunca se cambia** (R6.9, E53, E66): no hay ruta que cambie el texto, el tipo, «Me frena el
    trabajo», la captura ni las fotos, ni que borre un aviso o un mensaje.
- **Los mensajes** (R6.5, E43, E44): hasta 2.000 caracteres, con su `id` del dispositivo (un reintento no
  lo duplica). Un mensaje de quien atiende pone `changed_for_author_at` en el aviso y en los unidos a él;
  uno del autor, `author_wrote_at`.
- **Errores sin aviso** (R5): `POST /api/tickets/errors` hace `insert … on conflict (code, screen,
  version) do update set times = times + 1, last_at = …`; si la fila ya está pasada a un aviso, suma en
  `error_count` de ese aviso (R5.3, E37). «Pasar a aviso» crea el aviso a nombre de quien lo pasa, con el
  código y las veces (E36), y pone `ticket_id`.
- **Errores:** `400` con la forma; `403` con el permiso que falta, anotado (R1.5, E03, E04, E58); `404`
  para un número que no existe o que la persona no puede ver, igual; `409 ticket-changed`,
  `merged-elsewhere`, `has-merged`, `id-reused`; `413` una imagen de más del tope.

## 4. Eventos

- **Publica y escucha:** ninguno entre módulos.
- **Quién hizo qué** (R10.1), grupo «Mejoras y errores», sin el texto del aviso ni el de los mensajes
  (E62):
  - `tickets.sent` («Mandó el aviso 128»), con el tipo y si frena el trabajo; uno escrito sin conexión lleva
    su marca y las dos horas (E63, 08 · R12);
  - `tickets.status-changed`, con el estado anterior y el nuevo, la versión o el motivo;
  - `tickets.merged` y `tickets.split`, con los dos números;
  - `tickets.message` («Escribió en el aviso 128»);
  - `tickets.error-to-ticket` («Pasó a aviso el error E-4F2A»);
  - `tickets.exported`, con los números (R8.2).
- **Un error sin aviso no va a Quién hizo qué** (R10.2, E64).
- **No suma anomalías** (R10.3).

## 5. Conexiones

- **Los números del menú** (R7, E54 a E56, E69): un campo de la cabecera `X-Ferrebress`, `n`, en la forma
  `piggyback`, de la memoria del servidor: `<míos>` o `<míos>-<todos>` para quien tiene el permiso, y sin
  campo si los dos son 0 (E55).
  - **míos** (R7.2): los avisos de la persona (y los unidos a uno suyo) con `changed_for_author_at >
    author_seen_at`;
  - **todos** (R7.3): los `new` más los que tienen `author_wrote_at > handlers_seen_at`;
  - el servidor los cuenta al arrancar y de nuevo, para las personas que tocó, después de confirmar cada
    cambio; la aplicación muestra cada uno en su pestaña y la suma junto a Mejoras y errores, sin sumarlo
    al número de Más (R7.1, E69).
- **Nada más:** ningún tema, ningún pedido solo (R7.4). E56 pasa con el próximo pedido que haga la
  aplicación.

## 6. Sin conexión

- **Mandar un aviso** anda sin conexión en cualquier dispositivo (R4.1, E28):
  - con «Trabajar sin conexión» prendido, va en la cola de `offline` como un comando más (ADR-007), con
    las imágenes adentro, cifrado como todo lo de esa cola (15 · R6.7);
  - sin la opción, en `tickets-outbox` de IndexedDB, cifrado con la clave de la persona (ADR-052; E65, E67);
  - en los dos casos se ve en «Mis avisos» con «Sin mandar», con «Cambiar» y «Descartar» (R4.2, E30), y
    cuenta en la luz de conexión;
  - sale solo al volver la conexión, primero las imágenes y después el aviso, con `writtenAt` (E29); como
    el `id` es del dispositivo, un reintento no lo duplica.
- **«Salir» o la sesión vencida** no lo borran: queda cifrado y sale cuando esa persona vuelve a entrar en
  ese dispositivo; otra persona no lo ve ni lo manda, porque no tiene su clave (R4.3, E31).
- **La clave de la pestaña se borra** (ADR-052) al tocar «Salir», con `onSignOut` de `sign-in` (que avisa
  con la sesión todavía guardada), y en los demás casos, cuando la sesión vence o se cierra y al entrar
  otra persona, escuchando `person` de `sign-in`: si pasa a vacío o a otra persona, se borra.
- **El error en la entrada** (R4.4, E32, E33) se guarda sin cifrar, en `localStorage`, uno por código y
  pantalla con cuántas veces pasó, y sale como `POST /api/tickets/errors` con `atSignIn` la primera vez que
  alguien entra en ese dispositivo, sin decir quién.
- **Lo demás necesita conexión** (R1.6, E06): las listas y los avisos se ven grises con lo último que se
  vio, con «Reintentar».
- **Lo que baja al celular:** nada que no se vea en la pantalla; «Mis avisos» se guarda solo mientras dura
  la sesión de la aplicación (para el gris).

## 7. Pantallas

Todo en `src/app/modules/tickets/` (modelo) y `views/v15/tickets/` (vista), con las piezas de `ui/`. El
menú: Más → Mejoras y errores, con las pestañas «Mis avisos» (cualquiera con sesión), «Todos» y «Errores sin
aviso» (con `tickets.handle`) (R1.1, E01, E02, E72).

- **El modelo:**
  - `model.ts`, `api.ts`: las formas de § 3.
  - `rules.ts`: qué estados se ofrecen desde cada uno (R6.3), qué se puede hacer con un aviso según quién
    mira (el autor reabre con mensaje; quien atiende cambia, une y separa), si un aviso se puede mandar (el
    texto, R2.5), el tope de fotos del ajuste, los números de las pestañas desde la cabecera, el orden y los
    filtros de arranque de «Todos» (R6.2).
  - `draft.ts`: el aviso a medio escribir (R2.7, E16), en la memoria de la pestaña mientras dura la sesión,
    y espejado (E08); «Descartar» lo borra.
  - `outbox.ts`: lo guardado sin mandar, cifrado (ADR-052), y su envío en orden; usa `sendPending()` de la
    plataforma (diseño de 15) para salir junto con lo demás pendiente.
  - `capture.ts`: la captura de la pantalla con `platform/view/capture.ts` (ADR-051), al tocar «Avisar» y
    antes de abrir la hoja, para que la hoja no salga en la foto; los pasos, del registro que hoy tiene
    `crash.ts`, que pasa a `platform/view/steps.ts`.
  - `errors.ts`: el código del error (ADR-051) y el envío de un error sin aviso.
  - `texts.ts`; `shortcuts/tickets.ts`, `ticket.ts`, `all-tickets.ts`: los de la maqueta (M «Mandar», D
    «Descartar», F «Elegir una foto», L «Pedírsela al celular», Q «Quitar», P «Qué pasos van»; en un aviso,
    Alt + E «Cambiar el estado», Alt + U «Igual a…», Alt + S «Separar»; en «Todos», Espacio elige, Alt + B
    «Bajar los elegidos»).
- **«Avisar»** (el menú de la persona, R2.2): la hoja con el tipo, el texto, la captura ya tapada con
  «Quitar» (R3.2, E23), «Qué pasos van» (solo en `bug`, E27), las fotos de la galería, de la cámara o, en la
  computadora, pedidas al celular vinculado con `platform/photo-request/` (R3.3, E19, E20), y «Me frena el
  trabajo». Cada foto se achica en el dispositivo (`platform/images/shrink.ts`) antes de verla.
- **«Nuevo aviso»,** en Mis avisos: la misma hoja sin captura (R2.2, E10).
- **«Algo salió mal»** (00 · R9.5, del marco): «Avisar y seguir» manda el aviso con la captura y los pasos
  (o lo guarda sin conexión) y vuelve a lo que estaba (E18); «Seguir sin avisar» manda el error sin aviso
  (E34). Lo de hoy (`crash-report` en `localStorage`, sin cifrar) se reemplaza por esto.
- **Mis avisos:** la lista con el número, el tipo, el estado (el del principal si está unido, E70), «Sin
  mandar» y un punto si cambió; vacía, el título y «Nuevo aviso» (E72).
- **Un aviso:** el texto, la captura, las fotos, los pasos, los datos del dispositivo, y la conversación
  (mensajes y cambios en orden); en el celular, guardada bajo «Cómo sigue» (E71). El «?» de los mensajes dice
  que un mensaje mandado no se cambia ni se borra (E73). Con el permiso: «Cambiar el estado», «Igual a…» y
  «Separar». Sin captura ni fotos borradas: «Ya no se guardan la captura ni las fotos» (E59).
- **Todos:** arriba, los tres números que filtran (Nuevos, Frenan el trabajo, Con un mensaje sin abrir);
  los filtros (en el celular, en «Otras cosas», E68); la tabla con la marca para elegir y «Bajar los
  elegidos» (E57); la columna «Unidos».
- **Errores sin aviso:** el código, la pantalla, la versión, las veces, la primera y la última, «En la
  entrada» y «Pasar a aviso» (E35, E36).
- **Lo que se espeja** (R1.8): la pestaña, el aviso abierto, el borrador (texto, tipo, marca, qué fotos y
  si va la captura) y los filtros. **Local:** las imágenes del borrador (son del dispositivo que avisa; el
  otro ve cuántas) y el cursor. **Del servidor:** las listas y el aviso, con `useMirroredQuery` y `refetch`.
- **Todo lo de afuera como texto** (R3.5, E26): el texto, los mensajes, los pasos y los nombres se dibujan
  como texto; las imágenes, como `<img>` de la ruta del servidor.
- **La captura de la pantalla de avisos:** el texto y los mensajes van marcados `data-private` (son de
  otras personas).

## 8. Seguridad

- **Qué datos toca:** lo que la persona escribe y fotografía, la captura tapada, los pasos, su nombre, el
  dispositivo y la versión. Quien programa recibe el archivo con el nombre de quien avisó, sin su correo
  (R8.1).
- **Quién puede:** § 3. Sin el permiso, solo lo propio y, de un aviso ajeno unido a uno suyo, el estado y
  los mensajes de quien atiende (R1.4): la ruta arma esa vista recortada en el servidor. Todo pedido sin
  permiso se rechaza, sin cambiar nada, y queda en Quién hizo qué (R1.5, E03, E04, E58).
- **La captura** se tapa en el dispositivo antes de mostrarla, y lo que sale es lo que se vio (R3.1, R3.2,
  E21, E22, E24): ADR-051. Una prueba manda la captura de una pantalla con un cliente y un costo y mira que
  lo recibido no tiene esos textos.
- **Las imágenes que entran** se validan por contenido y se vuelven a escribir sin metadatos; se sirven con
  su tipo, `nosniff` y `Content-Disposition: inline` desde el propio servidor, solo a quien puede ver el
  aviso. Los nombres de los archivos nunca vienen de la persona.
- **Lo guardado sin mandar,** cifrado (ADR-052); el error de la entrada, sin datos de nadie.
- **Un error sin aviso no dice quién fue** (R5.1): la ruta no guarda la sesión ni la persona, y la tabla no
  tiene dónde. Pide sesión solo para que nadie de afuera llene la tabla; el límite es por sesión.
- **Abuso:** 10 avisos y 60 imágenes por hora por persona; 30 errores sin aviso por minuto por sesión; 60
  pedidos por minuto en las demás; el archivo, 5 por minuto (ADR-053). Las imágenes huérfanas se borran a
  las 24 horas.
- **Ambientes** (R1.7, E07): cada uno con su base y su almacén; nada cruza.
- **Secretos:** la clave de lo guardado sin mandar se deriva de `SECRETS_KEY` (ADR-052) y llega solo en
  `/api/start` y las respuestas de entrar.
- **Auditoría:** § 4.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Lo de Administración y lo genérico»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- `POST /api/tickets`: 3 sentencias (la secuencia, el aviso con sus fotos y su entrada) y la auditoría;
  menos de 30 ms sin contar las imágenes.
- Subir una imagen: la de `images` (unos 200 ms por una foto de 1.600 px) y 2 sentencias.
- `GET /api/tickets` y `/mine`: 1 o 2 consultas por índice, menos de 20 ms y unos 8 KB por página.
- Los números de la cabecera: 0 consultas por pedido; contar de nuevo, 2 consultas agrupadas después de
  confirmar.
- La captura en el dispositivo: menos de 1 s en el celular de gama media; la imagen, unos 60 KB.
- La aplicación: el módulo y `html-to-image` se bajan al abrir Mejoras y errores o al tocar «Avisar».

## 10. Lo que ofrezco

- **Las rutas y las pantallas** de Mejoras y errores, con su lugar en Más y los números en la cabecera
  (`n`; la `m` es de `mcp`), con su `need`.
- **`reportCrash`** para el marco: «Algo salió mal» llama a `tickets` para mandar o guardar el aviso y el
  error sin aviso.
- **`platform/view/capture.ts`** y **`platform/view/steps.ts`** (ADR-051), que puede usar cualquier
  pantalla.
- **Los ajustes** `tickets.photos` y `tickets.keepDays`.
- **El grupo «Mejoras y errores»** de Quién hizo qué.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **La clave de lo guardado** es `secrets.derive('tickets.pending:v1', userId)` ([ADR-033](../adr/ADR-033-shared-platform-pieces.md), [ADR-052](../adr/ADR-052-pending-reports-encrypted-per-person.md)).
- **Alt + Mayús + A** vale con el `need` de «Avisar» (`'session'`).

## 11. Lo que pido a otros módulos

- **A `users`:** `tickets.handle` y «Salir» que avisa antes: resuelto en [users.md](users.md), § 25.9.
- **A `sign-in`:** `pendingKey` en `/api/start` y al entrar: resuelto en [sign-in.md](sign-in.md), § 18.4; lo
  programa la tarea 3 de este diseño, sobre `sign-in`.
- **A la base:** la clave por persona: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) como `secrets.derive('tickets.pending:v1',
  userId)`.
- **A `frame`:** «Avisar», Mejoras y errores en Más, la luz y «Algo salió mal»: resuelto en [frame.md](frame.md), § 10.
- **A `offline`:** `tickets.send` y `sendPending()`: resuelto en [offline-b.md](offline-b.md), § 12.
- **A `device-link`:** la foto desde «Avisar»: resuelto en [device-link.md](device-link.md), § 23.7.
- **A cada módulo de la aplicación:** `data-private` con su prueba de captura: resuelto en la tarea de cada
  uno (ADR-051).
- **Unir un aviso que ya tiene otros unidos:** lo decidió Carlos: no se puede (`409 has-merged`, § 3).

## 12. Tareas

1. **El código común:** `src/shared/contracts/tickets.ts`, los ajustes, el grupo de Quién hizo qué (el
   permiso `tickets.handle` ya está en el catálogo de la base, [users.md](users.md), § 25.11, tareas 12 y 17); `platform/view/capture.ts` y `steps.ts` (ADR-051), con lo de `crash.ts` pasado ahí; el código del
   error. Prueba: el mismo error da el mismo código; la captura de una pantalla de prueba con datos marcados
   no los tiene (E21, E22). Depende de nada.
2. **El servidor:** la migración, las imágenes con `images`, mandar, ver, atender, unir, separar, mensajes,
   errores sin aviso, el archivo (fflate), la limpieza diaria (R9.1, R9.3, huérfanas), los números y la
   auditoría. Pruebas (con la base del compose): E01 a E05, E58 (permisos y rechazos anotados), E07 (otra
   base, otra lista), E11 a E15, E17, E18 (mandar, repetido, sin texto, tope de fotos), E24, E25 (lo que
   recibe el servidor; lo que no es imagen), E35 a E37 (juntar, pasar a aviso, volver a contar), E38 a E54,
   E66 (estados, reabrir, mensajes, unir, separar, dos a la vez, nada se cambia), E57 (el archivo y «En el
   plan»), E59, E60 (la limpieza y volver a contar), E61 (el ajuste), E62 a E64 (Quién hizo qué), E55, E56,
   E69, E70 (los números: sin campo si los dos son 0; el cambio llega con el próximo pedido). Depende de 1.
3. **Lo guardado sin mandar:** la clave con `secrets.derive` (la usa; la pieza es de la base, [frame.md](frame.md),
   tarea 14), `pendingKey` en `/api/start` y en las respuestas de entrar (va en el código de `sign-in`, pero lo
   programa esta tarea), `outbox.ts` cifrado y el envío con `sendPending()`. El comando `tickets.send` de `offline` se
   registra con `offline` ([offline-b.md](offline-b.md), tarea 11). Pruebas: E28 a E31, E65, E67 (sin la clave no se lee; otra
   persona no lo ve), E32, E33 (el error de la entrada). Depende de 2 y de la tarea 14 de [frame.md](frame.md).
4. **La aplicación y la vista 1.5:** Mis avisos, un aviso, Todos, Errores sin aviso, «Avisar» y «Nuevo
   aviso», «Algo salió mal». Pruebas del modelo con el servidor de mentira: E06, E08 a E10, E16, E19, E20,
   E23, E26, E27, E34, E68, E71 a E73; de captura en la computadora y el celular, claro y oscuro. Depende de
   2 y del kit 1.5 (G1).
5. **De punta a punta, una** (a justificar con Carlos antes de escribirla, como pide la constitución):
   avisar con la captura en un navegador de verdad y ver el aviso en «Todos» con la captura tapada; una
   unitaria no prueba que `html-to-image` y el servidor juntos no dejan pasar lo privado. Depende de 4.
6. **Sacar y dar `tickets.handle`** (02 · R9.6): los avisos se conservan. Depende de 4.
7. **La documentación:** `mobile-data.md` (lo guardado sin mandar), la arquitectura donde nombra `tickets`,
   el manual cuando Carlos lo pida. Depende de 3.

**Tarea 8, lo que piden los demás diseños** (entrega: E3; va después de las tareas de arriba que toca): La clave con `secrets.derive('tickets.pending:v1', userId)`, que usa la pieza de la base (§ 10).

