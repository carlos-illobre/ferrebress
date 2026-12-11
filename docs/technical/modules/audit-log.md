# Diseño técnico · 05 · Quién hizo qué (`audit-log`)

Implementa el [capítulo 05](../../chapters/05-audit-log/rules.md): lo que se guarda de cada acción y
la pestaña Quién hizo qué, con su maqueta final aprobada (`mockups/users-who-did-what/final/`, que parte de
la variante 1, «El libro»: [screens.md](../../chapters/05-audit-log/screens.md)). Lo que no se cambia acá sigue como
dicen el [ADR-004](../adr/ADR-004-audit-log-in-sqlite.md) y los diseños de [01](sign-in.md),
[02](users.md) y [15](offline.md). Corregido con sus dos revisiones
([diseño](audit-log-design-review.md), [seguridad](audit-log-security-review.md)).

## 1. Qué resuelve

Las reglas R1 a R5 del capítulo 05 y sus escenarios E01 a E56 (con E05b y E35b a E35d), y el medidor de
lo que gasta la aplicación del capítulo 03 (R4.5, E45 y E46).

**La idea técnica:** una forma común de cada acción (quién, a quién, qué cambió, desde dónde, de qué
color), un catálogo que dice de cada tipo su grupo, su ícono, su texto y qué datos se pueden mostrar,
y una consulta con índices que corre en un hilo aparte y pagina sobre los archivos de cada año. El
servidor no arma textos: devuelve la acción en su forma común y la aplicación la dice con el
catálogo.

**«Actualizar solo»** (§ 7) usa el canal común del vínculo (diseño de 03, § 3) con un tema sin datos:
el servidor avisa que se escribió algo, como mucho una vez cada 5 s, y la pantalla pide lo de siempre
con sus filtros. Un **medidor** de la plataforma de la aplicación (§ 8.1) cuenta lo que el servidor
manda por su cuenta por el canal, por tema: el de la pantalla y el total de la aplicación.

## 2. La forma común de una acción

`AuditEvent` (`platform/storage/audit/`) pasa a ser:

| Campo | Qué | Regla |
|---|---|---|
| `type` | `cosa.acción` (`user.renamed`) | R2.1 |
| `at` | La hora de la acción, del servidor. La pone la plataforma (`clock.now()`); un módulo la puede pasar cuando reconstruye la de algo hecho sin conexión (ADR-007), nunca posterior a la llegada | R2.2 |
| `arrivedAt` | La hora en que llegó al servidor; siempre la pone la plataforma | R2.2 |
| `deviceTime` | La hora del dispositivo, solo si el servidor no la pudo confirmar (una entrada sin conexión) | R2.2, E09 |
| `actor` | `{ kind: 'person', userId, name }`, `{ kind: 'system' }` o `{ kind: 'outsider', email? }` (§ 2.1) | R2.3 |
| `targets` | `{ kind, id, name }`: `person`, `role`, `session`, `phone`, y los que sumen los demás módulos (`product` con el 07), cada uno con el nombre de ese momento | R2.4 |
| `changes` | `{ campo: { before, after } }`, solo lo que cambió | R2.5 |
| `data` | Lo demás que el texto necesita (el motivo de un rechazo, el permiso que faltó, cómo entró) | R2.1 |
| `tone` | `red`, `amber` o `plain`, calculado al anotar (§ 4) | R4.4 |
| `device` | Códigos, no texto: `{ phone, browser, os }` (`chrome`, `android`), y el nombre que tenía el dispositivo de la sesión en ese momento, si tenía (`name`, Zócalo 04 · R9.4); sin sesión, sin nombre | R2.6 |
| `ipAddress` | La dirección del pedido, la que ya calcula la plataforma | R2.6 |

### 2.1 Quién es el autor

`guards.record(c, type, fields)` pone el autor así, y el módulo no lo puede poner libre:

- **La persona de la sesión del pedido.** Su nombre de ese momento lo pone la auditoría al escribir:
  el de hoy en el archivo de las personas (§ 3), que en ese punto de la tanda es el de ese momento,
  porque cambiar un nombre se anota en la misma tanda, en orden.
- **La persona que el pedido acaba de probar**, cuando todavía no hay sesión: un pase de Google
  verificado, una firma de huella verificada, la firma de una entrada sin conexión verificada. El
  módulo la pasa como `proven` (`{ userId, name?, email? }`, con el nombre y el correo que devuelve
  anotar la entrada), un tipo que solo arman esas verificaciones.
  Así `sign-in.succeeded`, `code.approved` y `sign-in.offline-confirmed` quedan a nombre de quien
  entró.
- **Si no, `outsider`**, con el correo que se usó si lo hay; la cuenta que se intentó usar va en
  `targets`. Una firma que no verifica nunca deja a la víctima como autora.
- **`system`**: lo que el sistema hace solo (sumarle permisos nuevos al Administrador, vencer una
  sesión), con `platform.audit.record({ actor: { kind: 'system' }, … })`.

### 2.2 Lo que no sale nunca y lo que no entra

- **No se anota ni se devuelve** el identificador de un dispositivo, el de una huella, un pase, una
  llave ni la clave de un límite (que lleva correos y dispositivos). En `targets`, un celular o una
  sesión van con su `public_id`, el mismo que ya ve Usuarios (diseño de 02, § 9). Un límite pasado
  anota el tema y el tipo de clave («por dispositivo», «por cuenta»), no la clave.
- **El catálogo dice qué campos de `data` muestra cada tipo** (§ 4); la ruta devuelve solo esos. Una
  prueba anota cada tipo de hoy y mira que la respuesta no trae ningún identificador de dispositivo ni
  de huella.
- **Nunca se deja de anotar** (R1.1): una acción de más de 8 KB se anota igual, conservando `type`,
  `actor`, `targets` (con los nombres cortados en 80) y las claves de `changes`; se cortan primero los
  valores de `data` y después los de `changes`, y se marca `truncated`. El correo de `outsider` se
  corta en 254.
- **El dispositivo** sale del navegador (`User-Agent`, `Sec-CH-UA-Mobile`) y cualquiera lo puede
  cambiar: el detalle lo muestra como lo que dice el navegador, no como prueba. La lista cerrada que
  ya usa 01 pasa de `sign-in/device.ts` a `platform/device.ts`, devolviendo códigos; `sign-in` arma
  con ellos su texto («Chrome en Android»), y la aplicación, el suyo.
- **Solo después de confirmar** (R1.4): como hoy, se llama a `record` después de que la transacción
  terminó bien; un intento rechazado se anota en el rechazo.

**Los módulos que ya anotan pasan a la forma común** (`sign-in`, `users`, `users/roles`,
`sign-in/offline`, `platform/http.ts` y `platform/permissions.ts`). Los límites pasados de todos los
módulos pasan a un solo tipo de la plataforma, `request.throttled`, con el tema en `data`
(reemplaza `sign-in.throttled` y `users.throttled`).

## 3. Entidades

Todo en SQLite (ADR-004), en la carpeta de `AUDIT_PATH`. Ninguna tabla nueva en PostgreSQL.

**Archivos nuevos con la forma nueva** (§ 12): `<año>.v1.sqlite`. Los archivos de la forma vieja
(`<año>.sqlite`, que solo existen en el ambiente de pruebas y nadie usa) se borran al arrancar la
primera vez con esta versión: la plataforma borra los `<año>.sqlite` de la carpeta, solo esos. Así
no hay dos formas de lectura. El año es el UTC de `at`.

### Cada año: `<año>.v1.sqlite`

`events`:

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `integer` PK | El orden de escritura; con `at`, el orden de la lista |
| `at` | `integer` | La hora de la acción, en milisegundos |
| `type` | `text` | El tipo |
| `tone` | `integer` | 0 sin color, 1 ámbar, 2 rojo (R4.4) |
| `actor_kind` | `integer` | 0 persona, 1 sistema, 2 alguien sin entrar |
| `user_id` | `text` | Quién, si es una persona |
| `payload` | `blob` | Lo demás (`actor.name`, `targets`, `changes`, `data`, `device`, `arrivedAt`, `deviceTime`, el correo de `outsider`, la dirección), comprimido, como hoy |

`targets`, una fila por cada cosa tocada: `event_id`, `kind`, `target_id`. La cosa también va
entera en el `payload`; esta tabla es solo para buscar.

**Índices** (los de ADR-004):

| Índice | Para |
|---|---|
| `events (at, id)` | La lista sin filtros y por fechas (R4.2) |
| `events (user_id, at, id)` | «Hecho por» una persona (R4.5) |
| `events (actor_kind, at, id)` | «Hecho por» el sistema o alguien sin entrar |
| `events (type, at, id)` | El filtro por tipo y por grupo (un grupo es una lista de tipos) |
| `events (tone, at, id)` | Los números del resumen y su filtro (R4.9) |
| `targets (target_id, event_id)` | «Hecho a» (R4.5) y, con el 07, la historia de un dato (T115). `event_id` sigue el orden de escritura, que es el de `at` dentro de la tanda |

`id` va en cada índice porque la lista se ordena por `at desc, id desc`: dos acciones del mismo
milisegundo salen siempre en el mismo orden. Al abrir cada archivo, `pragma optimize`.

**Tipo y persona como texto**, no como enteros como sugiere el ADR-004: a 730.000 filas por año la
diferencia es de unos MB, y los enteros piden una tabla de equivalencias por archivo. Si con 100
personas pesa, se cambia detrás de la misma interfaz; queda anotado en el ADR-004.

### `people.v1.sqlite`: las personas de hoy

El nombre y el correo **de hoy** de cada persona que pasó por el sistema, también las dadas de baja y
las borradas: para «(hoy: …)» (E07) y para las listas de los filtros (E30). El nombre de **ese
momento** va en cada acción (§ 2), no se busca acá.

| Columna | Para qué |
|---|---|
| `user_id` PK | De quién |
| `name`, `email` | Los de hoy |
| `state` | `active`, `deactivated` o `deleted`, para marcarlas en el filtro |

- Se pone al día en la misma tanda que la acción que lo cambia: autorizar, cambiar el nombre o el
  correo, dar de baja o de alta, borrar. Cada acción de una persona que todavía no tiene fila la
  agrega con el nombre que trae (así el primer Administrador, cargado por un comando aparte, aparece
  con su primera acción).
- **Al arrancar**, `users` le da a la auditoría las personas que no tiene (`audit.knowPeople`), para
  las que ya existían antes de este módulo.
- **Al borrar a alguien** (Zócalo 02 · R3.7), su fila queda con el nombre y `state = deleted`, y se le borra
  el correo: el filtro la muestra con «(borrada)» y sin correo. Las acciones de antes (autorizarla)
  conservan lo que pasó.

## 4. El catálogo de los tipos

`src/shared/audit-log/`: un archivo por módulo que anota (`sign-in.ts`, `users.ts`, `roles.ts`,
`offline.ts`, `platform.ts`, `audit-log.ts`) y un `index.ts` que los junta. **Cada archivo es del
módulo que nombra** y lo cambia con su trabajo; solo `index.ts` y los tipos comunes son código común
(constitución, «Trabajo en paralelo»). Cada tipo:

```ts
'user.roles-changed': {
  group: 'roles',                         // R2.1: el grupo del filtro «Tipo»
  tone: (e) => (e.changes.roles.removed.length ? 'red' : 'plain'),  // R4.4, o un valor fijo
  icon: 'user-cog',                       // R4.10: un ícono de Lucide, que no se repite
  name: 'Cambió los roles de alguien',    // el nombre del tipo en el filtro y el texto genérico
  shows: ['reason'],                      // los campos de `data` que salen del servidor (§ 2.2)
  says: (e) => […],                       // el texto, en trozos (§ 7)
}
```

- **El color se calcula al anotar** y se guarda (`tone`): un mismo tipo puede ser rojo o no según lo
  que hizo (sacar un rol es rojo, darlo no: E21). Para eso la plataforma no importa el catálogo: el
  módulo `audit-log` le da al arrancar cómo se calcula (`audit.provideTone`), como `users` le da los
  permisos. Un color que cambie después en el catálogo no cambia lo ya anotado.
- **El grupo** lo traduce `modules/audit-log/rules.ts` a la lista de sus tipos; la consulta de la
  plataforma recibe tipos y colores, nunca el catálogo (`platform/` sin negocio).
- **Los grupos:** Entrar, Usuarios, Roles, Sin conexión y Rechazos; cada módulo que llega suma el
  suyo. Un tipo que no está en el catálogo (de una versión más nueva) se muestra con un ícono y un
  texto genéricos, en «Otros».
- **Las pruebas del catálogo:** cada tipo que anota el servidor está; ningún ícono se repite entre
  tipos; cada ícono está dibujado en la aplicación (§ 7).

Los tipos de hoy (los 34 íconos están en Lucide 0.460; Carlos los ve en `mockups/users-who-did-what/action-icons.png`):

| Grupo | Tipo | Texto (ejemplo) | Color | Ícono |
|---|---|---|---|---|
| Entrar | `sign-in.succeeded` | Entró con Google | | `log-in` |
| Entrar | `sign-out` | Salió | | `log-out` |
| Entrar | `session.ended` | Terminó la sesión de Marcos: venció por no usarla (el sistema; dice el motivo) | | `timer-off` |
| Entrar | `passkey.linked` | Vinculó la huella de su celular | | `fingerprint` |
| Entrar | `code.read` | Leyó el código de una computadora | | `qr-code` |
| Entrar | `code.approved` | Dejó entrar a una computadora con su celular | | `monitor-check` |
| Entrar | `code.cancelled` | Canceló la entrada de una computadora | | `monitor-x` |
| Usuarios | `user.authorized` | Autorizó a Marcos | | `user-plus` |
| Usuarios | `user.renamed` | Le cambió el nombre a Marcos | | `pencil` |
| Usuarios | `user.email-changed` | Le cambió el correo a Marcos | | `at-sign` |
| Usuarios | `user.activated` | Dio de alta a Marcos | | `user-check` |
| Usuarios | `user.deactivated` | Dio de baja a Marcos | rojo | `user-minus` |
| Usuarios | `user.deleted` | Borró a Marcos | rojo | `user-x` |
| Usuarios | `session.closed` | Cerró una sesión de Marcos | rojo si es de otro | `circle-x` |
| Usuarios | `sessions.closed-all` | Cerró todas las sesiones de Marcos | rojo si es de otro | `circle-slash` |
| Usuarios | `passkey.removed` | Le quitó un celular con huella a Marcos | rojo | `unlink` |
| Usuarios | `phone.cut` | Cortó un celular perdido de Marcos | rojo | `smartphone` |
| Roles | `user.roles-changed` | Le sacó el rol Cajero a Martín | rojo si saca | `user-cog` |
| Roles | `role.created` | Creó el rol Depósito | | `shield-plus` |
| Roles | `role.changed` | Cambió los permisos de Encargado | rojo si saca permisos | `shield-ellipsis` |
| Roles | `role.deleted` | Borró el rol Solo mirar | rojo | `shield-minus` |
| Roles | `role.permissions-added` | Le sumó un permiso nuevo a Administrador (el sistema) | | `shield-check` |
| Sin conexión | `sign-in.offline-confirmed` | Entró sin conexión | | `wifi-off` |
| Sin conexión | `sign-in.offline-rejected` | No se pudo confirmar su entrada sin conexión | ámbar | `cloud-off` |
| Rechazos | `sign-in.offline-repeated` | Se repitió una entrada sin conexión | ámbar | `copy` |
| Rechazos | `sign-in.rejected` | Según el motivo (abajo) | ámbar | `door-closed` |
| Rechazos | `passkey.rejected` | No pudo vincular la huella | ámbar | `scan-face` |
| Rechazos | `code.rejected` | Usó un código vencido o desde otra red | ámbar | `scan-line` |
| Rechazos | `session.confirm-rejected` | No pudo confirmar que era él | ámbar | `shield-alert` |
| Rechazos | `permission.denied` | Quiso usar Roles sin permiso | ámbar | `lock` |
| Rechazos | `users.rejected` | No se pudo dar de baja a Marcos: es el último que administra | ámbar | `ban` |
| Rechazos | `request.throttled` | Llegó al límite de intentos para entrar | ámbar | `hourglass` |
| Usuarios | `audit-log.opened` | Abrió Quién hizo qué | | `eye` |
| Rechazos | `request.rejected` | Se rechazó un pedido que no venía de la aplicación | ámbar | `shield-x` |

`sign-in.rejected` dice el motivo, que es lo que más interesa leer (R1.2): «Intentó entrar con un
correo no autorizado» (`not-authorized`), «… con una cuenta dada de baja» (`deactivated`), «… con un
pase de Google que no sirve» (`invalid-credential`, `nonce`), «… con una huella que no se conoce»
(`unknown-passkey`), «… con un código que no sirve» (`invalid-permit` y los del código), «… y llegó
al límite de intentos de su cuenta» (Zócalo 01 · R2.10).

## 5. API

Las cuatro rutas piden sesión y `audit-log.view` (`permissions.require`), con el mismo `403` anotado
como `permission.denied` (E14), y comparten un límite de 60 pedidos por minuto **por persona**
(`guards.limit`); pasado, `429` y `request.throttled`. Leen; no anotan nada, salvo `audit-log.opened` (abajo).
Cualquier parámetro que no conocen o no cumple da `400 bad-request` con cuál (E39), sin datos.

### `GET /api/audit-log`

| Parámetro | Qué | Validación |
|---|---|---|
| `page` | La página, desde 1 | Entero ≥ 1; mayor que `pages` (con al menos una acción) da `400` con `page` |
| `size` | 10 o 20 (celular o computadora, R4.3) | Solo esos dos |
| `by` | Hecho por: un id de persona, `system` u `outsider` | UUID de una persona de `people.v1.sqlite`, o una de las dos palabras |
| `to` | Hecho a: un id de persona | UUID de una persona de `people.v1.sqlite` |
| `range` | `today`, `yesterday`, `week` (de lunes a hoy) o `month`: los atajos, que resuelve el servidor con su reloj (constitución, VI) | Una de las cuatro |
| `from`, `until` | Días del negocio, `AAAA-MM-DD`, los dos incluidos | Fecha real, `from ≤ until`, entre el 1 de enero del año del archivo más viejo y hoy; no va con `range` |
| `group` o `type` | Un grupo o un tipo del catálogo | Que exista; `type` dentro de `group` si van los dos |
| `tone` | `red` o `amber`: los números del resumen (R4.9) | No va con `group` ni `type` |
| `summary` | `1`: sumar el resumen (al abrir, al cambiar la fecha y al ponerse al día) | `1` o nada |
| `strip` | `1`: sumar la tira (solo la computadora, solo con un período de un día) | `1` o nada |

Devuelve:

```jsonc
{
  "today": "2026-11-04",              // el día del negocio, para «de hoy» y la cabecera (E22)
  "latest": "2025:98112.2026:4412",   // la última fila de cada archivo vivo, sin filtros: desde dónde contar las nuevas (§ 7)
  "withToday": true,                  // si el período de las fechas incluye hoy: el selector (R4.6)
  "total": 45, "page": 1, "pages": 3,
  "days": { "2026-11-04": 20, "2026-11-03": 25 },   // cuántas de cada día de la página, con los filtros
  "events": [{
    "id": "2026:4410",                // año y número: único y opaco
    "at": "2026-11-04T13:26:00Z", "arrivedAt": null, "deviceTime": null,
    "type": "user.roles-changed", "tone": "red",
    "actor": { "kind": "person", "id": "…", "name": "Graciela", "today": null },
    "targets": [{ "kind": "person", "id": "…", "name": "Martín", "today": "Martín Sosa" }],
    "changes": { "roles": { "before": ["Cajero", "Encargado"], "after": ["Encargado"] } },
    "data": {}, "device": { "phone": true, "browser": "chrome", "os": "android" }, "ipAddress": "…"
  }],
  "summary": { "total": 20, "amber": 4, "red": 4 },  // con `summary=1`
  "strip": [{ "id": "2026:4410", "at": 48360, "tone": "red" }]   // con `strip=1`; `at` en segundos del día
}
```

- **El resumen** cuenta en el período de las fechas (sin fechas, hoy), sin los demás filtros: son los
  números de arriba (R4.9).
- **La tira** lleva una raya por acción (R4.9): unos 35 bytes cada una, 300 por día hoy (unos 10 KB,
  2 KB comprimidos). Con más de 2.000 acciones en el día, va de a una raya por minuto con la más nueva
  de ese minuto, que es lo que se puede tocar en ese ancho (§ 12).
- **`today`** de una persona es su nombre de hoy, solo si es distinto del de ese momento (E07).
- **`deviceTime`** (E09): la lista muestra esa hora con la marca; ordena, filtra por fecha y pinta la
  tira por `at`, que en una entrada no confirmada es la de llegada. El detalle muestra las dos.
- **`latest`** es la última fila (`max(id)`, sin filtros) de cada uno de los dos archivos vivos: el
  del año UTC en curso y el del anterior, que todavía recibe entradas sin conexión con su hora vieja.
  Un archivo que no existe todavía va con 0. Es la última que llegó, no la de `at` más nuevo.
- **Todo un pedido lee una misma foto:** primero se pide `latest` y todo lo demás del pedido (el total,
  la página, `days`, el resumen y la tira) lleva `upTo`, la condición `id <= n` de cada archivo vivo
  (`where.ts`); un archivo de un año posterior no entra. Una tanda que se escribe en el medio no queda
  ni en la página ni en `latest`: la cuenta el próximo «n nuevas» (revisión del diseño, T.1). Los
  totales guardados de un año cerrado no dependen de la foto, salvo en el archivo que ella nombra.
- **`withToday`** lo calcula el servidor con su reloj y la regla de los atajos (`rules.ts`), así la
  aplicación no repite qué días cubre cada uno.
- **No hay ruta que cambie o borre** (E37): ni `POST`, ni `PUT`, ni `DELETE` bajo `/api/audit-log`.

### `GET /api/audit-log/new`

Cuántas llegaron desde `latest` con los filtros de la lista: el «3 nuevas» (R4.6, E51), sin traer ninguna.

| Parámetro | Qué | Validación |
|---|---|---|
| `since` | El `latest` de la última lista | Dos `AAAA:n` separados por un punto: el año UTC anterior y el en curso, en ese orden y una vez cada uno (si no, `400`), y `n` entero entre 0 y `Number.MAX_SAFE_INTEGER`. Un año sin archivo vale con 0 |
| `by`, `to`, `range`, `from`, `until`, `group`, `type`, `tone` | Los filtros de la lista | Como en `GET /api/audit-log` |

Devuelve `{ count }`, hasta 100 (`auditLogSettings.newOnesMax`; la pantalla dice «Más de 99 nuevas»).
Cuenta, en cada uno de los dos archivos vivos que existan, las filas con `id > n` que cumplen los
filtros y caen en el período, por el índice del `id` y con `limit 100` antes de contar: como mucho dos
consultas, que nunca recorren más de 100 filas que cumplen. Una prueba mira su plan. Unos 300 bytes
con cabeceras.

### `GET /api/audit-log/people`

Las personas de los filtros (E30), una vez al abrir la pestaña: id, nombre de hoy, correo y estado,
de `people.v1.sqlite`. Unos 5 KB con 100 personas.

### `GET /api/audit-log/day`

La cinta (R4.11): un día entero, sin los filtros de la lista.

| Parámetro | Qué | Validación |
|---|---|---|
| `date` | El día del negocio, `AAAA-MM-DD`; sin él, hoy | Como `from` |

Devuelve `{ date, today, week, events }`: `week` son los siete días que terminan en `date`, cada uno
con su cantidad y cuántas ámbar y rojas (los días de arriba); `events`, todas las acciones del día en
orden, con la misma forma que la lista. Con más de 2.000 acciones en el día devuelve
`{ date, today, week, tooMany: count }` y ninguna acción (E48).

- Las personas de las filas salen de `actor` y de los `targets` de tipo persona de las acciones; sus
  nombres de hoy, de `/people`, que la pantalla ya tiene.
- Peso: con las 300 acciones de un día de hoy, unos 150 KB sin comprimir y unos 20 KB comprimida
  (Caddy comprime las respuestas JSON de `/api`, § 7.4). Se pide solo al abrir la cinta o al cambiar de día.
- Consultas: 1 de la semana (los siete días como tramos de la misma consulta, `group by tone`, por el
  índice de la fecha), 1 que cuenta el día, 1 de sus acciones y 1 de las personas.

### La consulta

- **En un hilo aparte** (`worker_threads`), con sus propias conexiones de **solo lectura** a cada
  archivo (`readOnly: true`; WAL deja leer mientras se escribe) y una consulta por vez: el hilo
  principal no se frena mientras cuenta (revisión del diseño, 2.1). Antes de pasarle una consulta, el
  hilo principal baja la tanda pendiente, así quien acaba de hacer algo lo ve.
- **Solo los archivos que existen,** listados al arrancar y al crear uno nuevo; nunca se crea uno al
  leer. Los años se eligen por el año UTC de los instantes del período (el 31 de diciembre después de
  las 21, hora del negocio, ya está en el archivo del año siguiente).
- **Los totales de los años cerrados** se guardan en memoria por combinación de filtros: no cambian
  nunca. Así se cuenta solo el año en curso.
- **La página** sale de recorrer los años del más nuevo al más viejo, saltando las que quedan antes;
  la mayoría de las veces toca un solo archivo.
- **Las consultas, con un pedido de una página:** `count(*)` del año en curso (los cerrados, de la
  memoria) + 1 de la página + 1 de `days` (todos los días de la página como tramos de una misma
  consulta: `sum(at >= ? and at < ?)` por tramo, `group by tone`) + 1 de las personas, y con
  `summary` 1 (`group by tone`) y con `strip` 1. Por archivo: un período que cruza de año toca dos.
  Ninguna crece con los días que se muestran. Ninguna a PostgreSQL. Pruebas que miran `explain query plan` de cada forma de consulta
  controlan que usa el índice que corresponde.

**Los días del negocio** se convierten a instantes con la zona horaria del negocio (00 · R8.4). Hasta
que el módulo 06 la deje elegir, es `America/Argentina/Buenos_Aires`, en un solo lugar
(`src/shared/time/business.ts`), que el 06 cambia por su ajuste.

**El permiso** va en `src/shared/contracts/permissions/audit-log.ts`, en el grupo «Usuarios»:
`audit-log.view`, «Ver quién hizo qué», «Abrir Quién hizo qué y ver todas las acciones de todos, con
su detalle.». Al arrancar se le suma solo al Administrador (diseño de 02, § 16; E15).

## 6. Dónde vive cada cosa

| Lugar | Qué |
|---|---|
| `platform/storage/audit/` | `event.ts` (la forma común), `write.ts` (la tanda, `targets`, `people`), `codec.ts` (de la acción a su fila y de vuelta), `schema.ts` (las tablas, los índices y los archivos), `query.ts` (la consulta, que recibe tipos y colores), `source.ts` (de dónde lee: el disco de solo lectura o la memoria), `reader.ts` y `thread.ts` (el hilo de lectura) |
| `platform/device.ts` | El navegador y el sistema, en códigos, de la lista cerrada |
| `src/shared/audit-log/` | El catálogo (§ 4) |
| `src/shared/time/business.ts` | La zona horaria del negocio y los días en instantes |
| `modules/audit-log/` (servidor) | `index.ts` (el registro: el permiso, las rutas, `provideTone`), `routes.ts` (las cuatro rutas y sus parámetros), `rules.ts` (grupo a tipos, atajos a días, qué campos salen), `live.ts` (el tema `audit-log.new` y el aviso cada 5 s) |
| `modules/audit-log/` (aplicación) | La pantalla (§ 8) y `live.ts` (§ 7.2) |
| `src/app/platform/meter.ts` | El medidor (§ 8.1): lo que pasa por los canales y lo que se pide solo, por etiqueta |

## 7. «Actualizar solo»: el aviso, el canal y sin conexión

### 7.1. El servidor

- **El tema `audit-log.new`** (diseño de 03, § 3.1), declarado en `modules/audit-log/live.ts`:

  | Qué | Cómo |
  |---|---|
  | Parámetro | Ninguno (texto vacío, como `device-link.code`) |
  | Evento | `{}` o, al suscribirse, `{ subscribed: true }`: no dice qué ni cuántas (R4.6). Todo lo que se ve sale de la lista, con su permiso y sus filtros |
  | Quién | Con sesión y `audit-log.view`, que se pregunta con `permissions.of(userId)` (abajo); si no, `refused: 'forbidden'`, y al abrir o al sumar el tema se anota `permission.denied` con el tema, una vez por ventana como en las rutas (no al volver a mirarlo) |
  | Clave | `all`: los que miran reciben el mismo aviso |
  | Al suscribirse | Manda `{ subscribed: true }`: la pantalla se pone al día una vez si su lista no es reciente (volver a la vista, volver la conexión: R4.6, E54); al abrir, la lista recién llegó y no se vuelve a pedir |
  | Permisos | `recheckOn: ['users.permissions-changed']`: sin el permiso, recibe `refused` y el canal lo suelta |

- **Los permisos fuera de un pedido** (revisiones, T.3 y 17): el canal identifica la sesión sin los
  pasos de permisos, y al volver a mirar no hay pedido. La puerta de permisos suma
  `permissions.of(userId)`, que pregunta lo mismo que usa cada pedido (`provide`). Para que la nueva
  mirada nunca lea lo viejo, el canal vuelve a preguntar recién después de todo lo que corre al
  confirmar la transacción (`queueMicrotask`), así `users` ya borró su memoria de permisos, sea cual
  sea el orden de los módulos en `src/server/assembly/modules.ts`. Una prueba registra quien borra después del tema.
- **El rechazo con su código:** si el canal se abre solo con este tema y lo rechazan, el hub contesta
  `403` con `{ error: 'forbidden' }` y `realtime/channel.ts` le pasa ese código a los temas que esperaban,
  no `'403'`: la pantalla hace lo mismo que con un `refused` (§ 7.2).
- **Cuándo avisa:** la auditoría suma `onWritten(listener)`. `flush` junta lo que escribió y, después
  de confirmar todas las tandas, llama a los oyentes una sola vez, fuera de la pila de quien la hizo
  correr (`queueMicrotask`) y cada uno con `try/catch`: un error del aviso nunca da `500` a otro módulo
  ni corta la escritura (revisión de seguridad, 19). El módulo publica `{}` en `all` **como mucho una vez
  cada 5 s** (`auditLogSettings.live.everyMs`): el primero sale en el momento y los que llegan dentro de
  los 5 s se juntan en uno al final. Si nadie escucha (`realtime.listeners`), no hace nada ni guarda
  temporizador.
- **Lo propio también:** lo que haga uno mismo entra en la tanda como cualquier otra acción.
- **Los pedidos que la pantalla hace sola** llevan la cabecera `X-Auto: 1` (§ 7.2). Solo vale en una
  lectura (`GET`; `isAutomatic` en `platform/http.ts`) y, en este módulo, solo en la lista y en `/new`:
  en `/people` y `/day` no cambia nada (revisión de seguridad del código, 25 y 26). Con ella:
  - no anotan «Abrió Quién hizo qué» (R1.3) si esa sesión ya la abrió a mano alguna vez (revisión,
    T.19): ponerse al día no se alimenta a sí mismo, y una sesión robada que pide solo con la cabecera
    queda anotada igual (revisión de seguridad del código, 24). Las sesiones que la abrieron a mano se
    recuerdan en memoria, hasta 10.000 (`auditLogSettings.openedMemory`);
  - tienen su propio límite, 30 por minuto por sesión (`auditLogSettings.autoReads`), aparte de los 60
    por persona de lo que se pide al tocar: varias pestañas prendidas no dejan sin respuesta a un toque
    (revisión de seguridad, 20);
  - no cuentan como uso de la sesión (Zócalo 01 · R3.3), como ya pasa con el canal: la sesión que toca
    `lastUsed` lo saltea si el pedido es una lectura con `X-Auto`. Si nadie toca nada, vence a los 60
    minutos como en cualquier otra pantalla.
- **Pedir el tema sin permiso** se anota con `permissions.noteDenied`, el mismo de las rutas (una vez
  por minuto, por persona y permiso, con la dirección): una sola forma de anotar un rechazo.
- **Sin consultas:** avisar es un temporizador y una escritura por oyente. Lo que se consulta es la
  lista que pide cada pantalla.
- **Una sesión vencida** puede recibir avisos hasta el próximo latido (como mucho 40 s), cuando el hub
  la descubre y cierra el canal (diseño de 03, § 3.3). Los avisos no llevan datos y la lista que pidiera
  con ellos ya da `401`: se acepta así.

### 7.2. La aplicación (`live.ts`)

| Estado | Qué |
|---|---|
| `live` | Prendido o apagado. Al abrir la pestaña, prendido con el ancho de computadora y apagado si no (el mismo corte que el tamaño de página). No se guarda ni se espeja (E56): vive en la pantalla |
| `withToday` | El de la última respuesta. Sin hoy, el selector no se dibuja (E53) |
| El tema | `useTopic('audit-log.new')` mientras `live`, `withToday` y la pantalla montada. Al apagarlo, o al dejar de incluir hoy, se suelta recién a los 10 s (`auditLogSettings.live.releaseMs`), y lo que llega mientras tanto se ignora: prender y apagar seguido no rehace el canal ni gasta sus 10 aperturas por minuto (revisión, T.11). La cinta abierta no lo suelta. El canal ya se abre solo a la vista y con red (diseño de 03, § 3.2): oculta o sin conexión, no hay canal (E54) |

**El aviso:**

- **Lo que pone al día en el momento:** el aviso del alta (`subscribed`, al volver a la vista o la
  conexión), salvo que la lista haya llegado hace menos de 5 s (al abrir no se pide dos veces).
  Prenderlo es un toque: la lista se pide ya, donde esté y sin `X-Auto`, sin esperar el aviso (E55;
  revisión, T.14).
- **Los que siguen:** como mucho uno cada 5 s (`auditLogSettings.live.everyMs`); si llega antes, espera
  al final de los 5 s. El temporizador vive con la suscripción: se suelta al apagar, al ocultarse, sin
  conexión o al cerrar la pantalla, así nunca pide fuera de tiempo (revisión, T.4).
- **Qué hace,** según dónde está la persona al momento de pedir y de nuevo al llegar la respuesta:
  1. **Arriba de todo** (página 1 y, a menos de 8 px del principio, la lista y todo lo que la contiene:
     en Usuarios se desplaza todo su contenido, no la lista sola; `auditLogSettings.live.topPx`):
     pide la lista con sus filtros, `summary=1` y, en la computadora con un día, `strip=1`. Las filas con
     `id` mayor al de `latest` de su archivo se marcan 1,5 s (`auditLogSettings.live.markMs`, como la
     maqueta), con `transform` y `opacity` y sin movimiento con «reducir movimiento»; la raya nueva de la
     tira crece desde abajo. Ponerse al día solo no cambia la acción elegida ni manda nada por el espejo
     (`round` no cambia): no es un cambio de lo que se ve. Si la elegida pasó a la página 2, el detalle
     la sigue mostrando hasta que se elija otra (R4.7).
  2. **Más abajo o en otra página:** pide `GET /api/audit-log/new` con `since` y los filtros, y muestra
     «n nuevas» arriba de la lista si `n > 0`. Tocarlo, o Alt + N, va a la página 1, sube la lista y hace
     lo del paso 1. Cambiar un filtro o de página pide la lista como siempre y saca el aviso.
  3. **Con la cinta abierta,** no pide nada: la cinta muestra un día (R4.6). Recuerda que hubo aviso y,
     al cerrarla, la lista vuelve como estaba (E42) y hace lo del paso 1 o 2.
- **Una respuesta vieja se tira:** cada pedido mira la vista (filtros y página) al salir y al volver; si
  cambió, no se usa. Si la persona bajó en la lista antes de que llegue la lista, pide el «n nuevas».
  Mientras se trae lo que pidió la persona, un aviso espera y vuelve a probar a los 5 s (`busy`).
- **Si falla** (sin conexión, `5xx`), la lista queda como estaba y el próximo aviso vuelve a probar. Con
  `429`, no pide nada solo hasta que pase lo que dice el servidor. No muestra errores: lo que pidió la
  persona sí los muestra, como hoy (revisión, T.15).
- **Si le sacan el permiso** (`onRefused` con `forbidden`), pide algo que solo pide la sesión
  (`GET /api/session`, de `sign-in`, sin datos ni consultas): la respuesta trae la huella de los permisos nuevos, la
  aplicación se entera y Usuarios cierra la pestaña con «Ya no tenés permiso» (02 · R6.6, Zócalo 02 · R7.8). No pide
  la lista, que anotaría un rechazo que la persona no hizo (revisión de seguridad del código, 28).
- **Sin conexión** (R5.1), la pestaña se pone gris como hoy. Al volver, si está prendido, el primer aviso
  la pone al día; si está apagado, solo sale del gris.
- **Apagado** no pide nada solo (E34): la lista se pide al tocar la pestaña, un filtro, una página, un
  número del resumen o al prender el selector. Ya no hay «Actualizar»: Alt + R prende y apaga el selector.

### 7.3. Los datos del celular

En [mobile-data.md](../mobile-data.md), con estos números (revisión, T.6 y T.17):

- **El canal**, si no hay otro tema que lo tenga abierto (con el vínculo por el servidor ya está abierto y
  no suma): unos 8 KB por hora de bajada y 5 KB de subida; volver a la vista lo abre de nuevo (menos de
  1 KB si la conexión segura sigue viva).
- **Cada aviso:** unos 100 bytes, como mucho uno cada 5 s.
- **Cada puesta al día,** comprimida (§ 7.4): en el celular, 10 acciones y el resumen, **unos 1,5 KB**;
  en la computadora, 20 acciones, el resumen y la tira del día, unos 4 KB.
- **Cada «n nuevas»:** unos 300 bytes.
- **El peor caso**, el celular prendido arriba de todo con acciones todo el tiempo: 12 puestas al día
  por minuto, unos 1,1 MB por hora. En el celular está apagado al abrir.

### 7.4. Comprimir las respuestas de `/api`

Hoy Caddy comprime solo el manual y lo estático; las respuestas JSON de `/api` viajan enteras (revisión,
T.6). `deploy/Caddyfile` suma `encode zstd gzip` para `/api` con `Content-Type: application/json`,
**sin** `text/event-stream`: comprimir el canal retendría el latido. Lo usan todas las pantallas: una
lista de 20 acciones pasa de unos 8 KB a 2 KB; lo de menos de 256 bytes va entero. Solo las pruebas
de punta a punta corren el Caddy de verdad: la de Usuarios (`tests/e2e/users.spec.ts`), que ya entra,
mira de paso que la lista llegue comprimida, sin sumar otra entrada (todas entran desde la misma
dirección y comparten su límite). El canal no se comprime porque `encode` elige por tipo, y la prueba
de punta a punta del vínculo lo usa por Caddy.

## 8. La aplicación (`src/app/modules/audit-log/`)

Viaja con la pantalla de Usuarios, que ya se baja aparte del arranque: `users` la muestra en el lugar
de la pestaña importando solo la fachada `audit-log/index.ts`, y la pestaña aparece solo con
`audit-log.view` (Zócalo 02 · R7.7). Bajarla en una parte propia hacía que Vite separara del arranque las
piezas que comparten (botones, íconos, la hoja) y el arranque pasaba su tope.

**Sin el permiso, por la dirección** (E13): el menú del marco conoce `/users/audit-log` como algo de
adentro de Usuarios con su propio permiso (`inside` de la opción). Abierta así sin
«Ver quién hizo qué», el marco muestra su «Sin permiso» en lugar de Usuarios y no se pide nada al
servidor. Si se lo sacan con la pestaña abierta, en cambio, no: Usuarios la cierra y vuelve a la
lista de personas (Zócalo 02 · R7.8).

Las piezas, sobre la maqueta final `mockups/users-who-did-what/final/`:

| Pieza | Qué hace |
|---|---|
| `Summary` | Los tres números (total, rechazos, lo que borró o sacó). Tocar rechazos o lo rojo pone la fecha en el período del resumen, saca el grupo y el tipo y pone `tone`; tocarlo de nuevo o tocar el total saca `tone` (R4.9, E35c). En la computadora, la tira, en el tramo de horas que tiene acciones: toda la tira es un botón: tocarla abre la cinta en la acción más cercana a donde se tocó, y con el teclado en la más nueva (R4.11) |
| `Filters` | Hecho por, hecho a (con las personas de `/people`, las dadas de baja y borradas marcadas), fecha (Hoy, Ayer, Esta semana, Este mes, y desde/hasta) y tipo; Alt + P, A, F y T en la computadora |
| `Ledger` | La lista agrupada por día, con la cantidad del día en la cabecera (`days`); cada acción con el ícono del tipo a la izquierda (R4.10), la hora (y la fecha si no es de `today`), quién, el texto, a quién y el dispositivo, con su color (R4.4) |
| `Detail` | En la computadora, fijo a la derecha, con la acción elegida (al abrir, la primera; ↑ ↓ la cambian, E35d). En el celular, una hoja que sube al tocar. Muestra todo, con las dos horas de una entrada no confirmada |
| `Live` | El selector, en el lugar que tenía «Actualizar» (el renglón de arriba de la pestaña; la maqueta lo muestra al lado del título de Usuarios, que es de otro módulo): el ícono de actualizar (dos flechas en círculo, `refresh-cw`) y la llave, `role="switch"` con `aria-label` y `title` «Actualizar solo» (R4.6); solo con `withToday`. Debajo, en letra chica, los KB por minuto del tema `audit-log.new` en el medidor (R4.12) |
| `NewOnes` | «3 nuevas» arriba de la lista, con la flecha hacia arriba (R4.6, E51) |
| `Pager` | «página n de m», anterior y siguiente; RePág y AvPág, que el teclado de la plataforma (`data-page`) da a cualquier lista por páginas |
| `Empty` | Sin acciones (E20) o sin coincidencias, con «Sacar los filtros» (E29) |
| `Tape` | La cinta a pantalla completa, sobre la maqueta `variant-3-tape/` (R4.11). En la computadora, horizontal; en el celular, vertical. Las filas, los puntos y las líneas de quién a quién en un SVG; los días de arriba; el subtítulo con los mismos trozos que `Detail`; la × |
| `Playhead` | El cabezal: arrastrar sobre la pista (se pega a la más cercana de las que se ven), ← → y los botones; en el celular, también deslizar de lado (más largo que alto, 48 px o más); ↑ ↓ eligen la fila y Enter la aísla; con alguien aislado, Escape primero lo suelta (su fila es lo que cierra la capa) y después cierra; Alt+R reproduce (en su capa, con su tecla, como todo botón). «Reproducir» es un paso por acción con un temporizador de la pantalla (14 s el día entero en la computadora, 1 s por acción en el celular), que se corta con cualquier toque, al ocultarse la aplicación o al llegar a la última. Se mueve con `transform` y `opacity`; con «reducir movimiento», salta |

- **El texto** de cada acción lo arma el catálogo con trozos, no con HTML: `says(e)` devuelve
  `texto`, `persona` y `cosa`, y la pantalla los pinta como texto (E38). Los nombres son solo texto:
  tocarlos es tocar la acción, no filtran (E33). El navegador y el sistema se dicen con la lista de la aplicación.
- **La marca de lo que entra** es una clase en la fila (`data-new`) que se saca a los 2 s; la lista no se
  vuelve a dibujar entera: las filas tienen la clave de su `id`.
- **El tamaño de página:** 20 con el ancho de computadora y 10 si no, con el mismo corte que usa el
  marco para el menú.
- **La cinta** se abre encima de la lista sin desarmarla: al cerrarla se vuelve con los mismos
  filtros, página y acción elegida (E42). Su estado (día, cabezal, persona aislada) no se guarda.
- **«Algo salió mal»:** `Ledger`, `Detail`, `Filters`, `Tape` y los trozos `persona` llevan `data-private`, así
  la captura los tapa (00 · R9.4), y los últimos pasos guardan solo el nombre de la acción
  (`audit-log.filter`), sin el valor.
- **Lo que se espeja** (03, diseño de `device-link`, § 5.1): lo que se ve vive en valores con nombre
  (`useMirrored`): el filtro, la acción elegida y la cinta abierta con su día y su cabezal. «Actualizar
  solo» no (E56). La página
  viaja en modo `refetch`: el otro dispositivo pide con su sesión y su permiso, nunca recibe el contenido.
  El tamaño de página (20 en la computadora, 10 en el celular) lo elige cada pantalla por su forma y no
  se espeja (03 · R6.2).
- **Las teclas** son las del capítulo 00 (R2), declaradas por la pantalla: `refresh` (que prende y apaga
  el selector), `page`, `filter`, `select` y las de la cinta.
- **Los íconos** del catálogo se copian de Lucide 0.460 a `audit-log-shapes.tsx`, que se baja con la
  pantalla (`addShapes`). La prueba del catálogo mira que cada ícono esté ahí.
- **Los textos** de la pantalla, en `texts.ts`: el corto a la vista y el largo en su ayuda «?», iguales
  en la computadora y en el celular (Zócalo 00 · R3.2).

### 8.1. El medidor (`platform/meter.ts`)

Lo que manda el servidor por su cuenta (Zócalo 03 · R4.5; R4.12; decidido por Carlos): solo lo que **llega por
el canal común**, en KB por minuto sobre el último minuto. No cuenta ningún pedido (ni los que se hacen
al tocar ni la lista que se pide sola al llegar un aviso), ni lo que se manda, ni el directo entre los dos
dispositivos, que va por el Wi-Fi. Es de la plataforma: no sabe de pantallas, solo de temas.

- **Qué cuenta:** `realtime/sse.ts` mide cada bloque del canal (un evento o un latido) **en bytes**, no
  en caracteres, y `realtime/channel.ts` lo cuenta con `meter.count(bytes, temas)`, más unos 80 bytes de
  TCP y TLS por bloque (`platformSettings.meter.overheadBytes`): con `flush_interval -1`, cada bloque
  viaja solo.
- **De qué tema es:** un evento es de su tema. El latido y `hello` son del canal: van al total y a cada
  tema solo cuando es el único que lo mantiene abierto (lo que se ahorraría apagándolo).
- **Cómo mide:** 60 casillas de un segundo (`platformSettings.meter.windowSeconds`) para el total y para
  cada tema, en memoria; `rate(tema?)` las suma. No tiene temporizador propio: `useRate` lo lee cada 5 s
  (`platformSettings.meter.redrawMs`) solo con la pestaña a la vista y el medidor dibujado. No se guarda
  ni se manda a ningún lado.
- **Dónde se ve:**
  - Debajo del selector, `useRate('audit-log.new')`. **Apagado dice 0 en el momento** (R4.12; revisión,
    T.5), aunque el tema se suelte a los 10 s.
  - El total, en la tarjeta de la conexión de la computadora, que se abre desde la luz del menú
    (Zócalo 00 · R4.1), y en un renglón de la pastilla
    del celular (Zócalo 03 · R4.5, E45, E46), con `useRate()` desde `device-link`. Sin canal, a lo sumo en un
    minuto dice 0.
- **Cómo se escribe:** «0,2 KB/min», con una decimal y la coma del castellano; sin nada, «0 KB/min».

## 9. Seguridad

- **Qué datos toca:** quién hizo qué, nombres y correos de las personas, los correos que alguien usó
  para intentar entrar, direcciones de internet y lo que dice el navegador. Es lo más sensible que
  guarda el sistema sobre las personas: solo lo ve `audit-log.view` (R3.4), que al instalar tiene solo
  el Administrador.
- **Quién puede:** leer, quien tiene el permiso, en las cuatro rutas; nadie puede cambiar ni borrar
  (E37): no hay ruta, la lectura abre los archivos de solo lectura y la escritura solo inserta. Quien
  tiene acceso al servidor sí puede tocar el archivo: firmar cada acción o encadenarlas para detectarlo
  queda para cuando haya producción (T116).
- **Autor:** solo la persona de la sesión o la recién probada (§ 2.1).
- **Lo que no sale:** § 2.2.
- **Lo que entra de afuera:** los parámetros, con zod y topes (§ 5), pasados a SQLite siempre como
  parámetros; lo anotado que viene del pedido (el correo cortado, el navegador de una lista cerrada,
  la dirección de la plataforma); al mostrarlo, todo como texto (E38).
- **Abuso:** 60 pedidos por minuto por persona en las cuatro rutas; tamaños de página fijos; páginas,
  fechas acotadas (desde 2020); la consulta en su hilo, de a una. Un período de 9.000 años no crea ni
  abre archivos (prueba que mira que la carpeta no cambió).
- **Secretos:** ninguno. `node:sqlite` sin `createTagStore` (CVE-2026-58041); el armado de la imagen
  dice la versión de Node.
- **El hilo de lectura** tiene un tope de memoria (256 MB) y cada respuesta, un tiempo máximo (10 s):
  si se pasa, el pedido falla y el resto del servidor sigue. Si el hilo se cae, lo que esperaba falla
  y se vuelve a crear. Los totales guardados de los años cerrados tienen un tope (1.000
  combinaciones); pasado, se empieza de cero.
- **Un tipo que no está en el catálogo** se busca con `Object.hasOwn`: `constructor` o `__proto__` no
  son tipos.
- **«Actualizar solo»:** el aviso no lleva nada de las acciones, solo que hubo alguna, y llega solo a
  quien tiene el permiso, que las puede ver igual. Pedir el tema sin permiso se anota como en las rutas;
  al sacárselo, el tema lo suelta (`recheckOn`, con `permissions.of` y sin depender del orden de los
  módulos, § 7.1) y una sesión que termina cierra su canal (diseño de 03, § 3.3). `since` acepta solo los
  dos años vivos y enteros seguros, y nunca crea archivos. El canal tiene sus topes (4 canales por
  sesión, 10 aperturas y 60 cambios de temas por minuto) y el aviso sale como mucho cada 5 s para todos;
  lo que se pide solo tiene su propio límite por sesión (`X-Auto`), aparte del de los toques. Una
  cabecera `X-Auto` falsa solo puede hacer que un pedido no alargue la propia sesión o no anote «Abrió Quién hizo qué»: quien tiene el
  permiso ya quedó anotado la primera vez del día que la abrió a mano, y si nunca lo hizo, ese pedido
  igual pasa por el permiso y el límite. Prender y apagar el selector no se anota.
- **El medidor** queda en el dispositivo: no sale nada de él, no se guarda y solo dice KB.
- **Lo que queda en la auditoría de este módulo:** el límite pasado, el permiso negado y, una vez por
  sesión y por día, que se abrió Quién hizo qué (R1.3): si alguien usa una sesión robada para bajar el
  registro, queda el rastro de quién y desde dónde.
- **Cuánto se guardan los correos de afuera y las direcciones:** hasta que se decida T116, que lo
  suma como requisito.

## 10. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Lo de Administración y lo genérico»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- `GET /api/audit-log` con un año de acciones (730.000, a 2.000 por día): menos de 150 ms en la
  notebook del local, en el peor caso que se prueba (todos los filtros, el período más largo, la
  última página), sin frenar el hilo principal: mientras corre, una ruta cualquiera contesta igual.
- Consultas por pedido: las de § 5, con la prueba que las cuenta (`recorded.test.ts`: una página de
  un día y una de la semana hacen las mismas; la cinta, 4).
- La de tiempo con 730.000 acciones (`query-perf.test.ts`) corre solo con `AUDIT_PERF=1`: arma dos
  años en memoria (unos 20 s) y pide la primera página, sus días y el resumen en menos de 1 s.
- La respuesta: menos de 8 KB sin comprimir con 20 acciones; con la tira de un día de hoy, menos de
  20 KB sin comprimir y 4 KB comprimida.
- Escribir no se vuelve más lento: la tanda sigue siendo una transacción por segundo, con `targets` y
  `people` adentro.
- La cinta: `GET /api/audit-log/day` en menos de 150 ms y unos 20 KB comprimida con un día de hoy; la
  cinta se dibuja en menos de 100 ms y el cabezal se mueve sin cortes (sin recalcular la página en
  cada paso).
- **«Actualizar solo»:** avisar no hace consultas y cuesta una escritura por oyente; `GET /api/audit-log/new`
  hace como mucho 2 consultas (una por archivo vivo), que no recorren más de 100 filas que cumplen, y
  contesta en menos de 20 ms con un año de acciones; `latest` suma 2 consultas a la lista (las de
  `max(id)`), dentro de su transacción de lectura. Lo que se ve se pone al día en menos de 6 s después de la acción
  (1 s de la tanda, hasta 5 del aviso, y la lista). Prendido, una hora sin acciones nuevas gasta lo del
  canal (unos 13 KB entre bajada y subida, § 7.3); con acciones, lo de § 7.3.
- **El medidor:** contar es sumar en una casilla por trozo del canal; dibujarlo, una vez cada 5 s.
- El arranque de la aplicación no crece: la pantalla, la cinta y sus íconos se bajan al abrir la
  pestaña.

## 11. Pruebas

| Escenarios | Prueba |
|---|---|
| E01, E02, E06 | Del servidor: una acción de Usuarios deja su línea con la forma común después de confirmar; una que falla, no; un cambio de nombre lleva solo `changes.name` |
| E03, E04 | Del servidor: un correo no autorizado anota `outsider` con el correo; un pedido sin permiso, `permission.denied`; una firma de huella que no verifica deja `outsider` y a la cuenta en `targets` |
| E05, E05b | Del servidor: abrir Usuarios y buscar no agregan líneas; pedir `/api/audit-log` agrega `audit-log.opened` una vez por sesión y por día |
| E07, E08, E30 | De la consulta: «(hoy: …)» como quién y como a quién; «El sistema»; las personas dadas de baja y borradas en `/people` |
| E09, E10 | De la consulta: `deviceTime` en la entrada sin conexión no confirmada; la hora es la del reloj del servidor de prueba |
| E11 a E16 | De las cuatro rutas (con y sin permiso, `403` anotado) y de la pantalla (la pestaña, «No tenés permiso»); E15, del arranque |
| E17 a E22, E35b | De la pantalla, con el servidor de mentira: 20 y 10 por página, total y «página n de m», vacío, colores (sacar un rol en rojo, darlo sin color), fecha solo si no es de `today`, un ícono por tipo |
| E23 a E31, E35c | De la consulta (cada filtro y sus combinaciones, los atajos con el reloj del servidor, contra archivos de dos años con una acción el 31 de diciembre a las 22) y de la pantalla (volver a la página 1, «Sacar los filtros», los números que filtran) |
| E32, E33, E35, E35d | De la pantalla: el detalle, tocar una persona, el teclado |
| E34, E49 a E56 | De la pantalla, con el servidor de mentira y el canal de mentira de las pruebas del vínculo: apagado no pide nada solo; prendido en la computadora y apagado en el celular al abrir; arriba de todo entra marcado y se ponen al día el resumen y la tira; abajo o en la página 2, «3 nuevas» y tocarlo; diez avisos en 5 s, una puesta al día; otro día, sin selector ni tema; oculta, sin tema, y al volver, una puesta al día; prenderlo en el celular pide y muestra los KB; el selector no viaja por el espejo. Además, de la pantalla: un aviso con la cinta abierta se atiende al cerrarla; una respuesta vieja (otro filtro, la lista bajada) se tira; con la pestaña oculta o apagado no pide; prender y apagar seguido no rehace el canal; con `429` espera; Alt + N. Del servidor (`live.test.ts`): el tema pide el permiso, se anota sin él y lo suelta al sacarlo, aunque quien borra la memoria se registre después del tema; el alta manda `{}`; diez tandas en 5 s dan dos avisos; sin oyentes no hay temporizador; un error de un oyente de `onWritten` no corta la escritura ni el pedido que la hizo correr. De las rutas: `latest` y la página de la misma foto aunque una tanda caiga en el medio; `withToday` con cada atajo; `/new` con filtros, con una entrada sin conexión en el archivo del año anterior, el 1 de enero sin archivo nuevo, el tope de 100, su plan y un `since` mal (otro año, un número inseguro); `X-Auto` no anota «Abrió Quién hizo qué», no alarga la sesión y tiene su límite. De los temas: todo tema sin `anonymous` rechaza sin sesión, como la prueba de rutas cerradas por defecto. De punta a punta, la de Usuarios: `/api` comprimido |
| Zócalo 03 · E45, E46 | Del medidor (`meter.test.ts`, con reloj de prueba): cuenta bytes y no caracteres, por tema y el total una vez, el latido de un tema solo es suyo, a los 60 s sin nada dice 0. De `sse.ts`: cada trozo se cuenta. De la pantalla: apagado dice 0 en el momento. De las pantallas del vínculo: el total en la tarjeta y en la pastilla |
| E40 a E48 | De la pantalla, con el servidor de mentira y un reloj de prueba: abrir desde la tira y desde «Ver el día», cerrar y volver igual, la línea de quién a quién, ← →, reproducir y detenerse, aislar, cambiar de día, más de 2.000. De la ruta `/day`: el día entero sin filtros, la semana y `tooMany` |
| E36 | De la pantalla: gris sin conexión; al volver sale del gris sin pedir nada |
| E37, E38, E39 | De las rutas: no hay `POST`/`PUT`/`DELETE`; un parámetro mal, uno desconocido o una página de más dan `400`. De la pantalla: un nombre con HTML se ve como texto |
| Seguridad | La respuesta no trae identificadores de dispositivo ni de huella; una acción de 20 KB se anota y dice a quién; un período enorme no crea archivos; la captura de «Algo salió mal» tapa la lista |
| El catálogo | Cada tipo que anota el servidor está; los íconos no se repiten y están dibujados |
| Metas | Las que cuentan las consultas y miran el plan; una de tiempo con 730.000 acciones, fuera de `pnpm check` (tarda), que se corre antes de cerrar el módulo |

**De punta a punta:** ninguna nueva. Lo que cruza el navegador y el servidor (la pestaña con permiso, el
tema del canal) ya lo prueban las unitarias de las dos puntas, y el canal mismo, las de punta a punta
del vínculo.

## 12. Lo que decidió Carlos

1. **Las acciones de la forma vieja se borran** (§ 3): solo existen en el ambiente de pruebas y nadie
   las usa.
2. **Una persona borrada** figura en los filtros con «(borrada)» y sin correo (§ 3).
3. **Abrir Quién hizo qué se anota una vez por sesión y por día** (R1.3): `GET /api/audit-log`
   anota `audit-log.opened` la primera vez que esa sesión pide cualquiera de las cuatro rutas en el día del negocio. Lo recuerda
   en memoria (sesión y día); si el servidor se reinicia, puede anotarse una vez más ese día.
4. **La tira, con más de 2.000 acciones en el día,** va de a una raya por minuto (R4.9).
5. **«Actualizar solo» reemplaza a «Actualizar»** (R4.6): prendido al abrir en la computadora y apagado en
   el celular, sin recordarse ni espejarse; solo con hoy en las fechas; «3 nuevas» lejos de arriba; solo
   el ícono y la llave.
6. **Los dos medidores** (R4.12; Zócalo 03 · R4.5): KB por minuto sobre el último minuto, sin acumulado; el de
   la pantalla debajo del selector y el de la aplicación en la tarjeta de la conexión y en la pastilla.
   **Cuentan solo lo que el servidor manda por su cuenta por los canales**, ningún pedido.
7. **Lo que la pantalla pide sola no cuenta como uso de la sesión** (Zócalo 01 · R3.3): con «Actualizar solo»
   prendido y nadie tocando, la sesión vence a los 60 minutos igual.

## 13. Tareas

1. **Código común** (se toma como tarea propia, constitución «Trabajo en paralelo»): la forma común
   de `AuditEvent` y el autor (§ 2), `platform/storage/audit/` con archivos `v1`, `targets`,
   `people.v1.sqlite`, los índices, `provideTone` y el corte de 8 KB; `platform/device.ts`;
   `request.throttled`; `src/shared/time/business.ts`; el `index.ts` del catálogo y sus pruebas.
2. **Los módulos que ya anotan, a la forma común** (`sign-in`, `users`, `users/roles`,
   `sign-in/offline`, `http`, `permissions`), cada uno con su archivo del catálogo, `proven` en las
   entradas, `public_id` en `targets` y `audit.knowPeople` al arrancar. Depende de 1.
3. **La consulta** (`query.ts`, `source.ts`, `reader.ts` y `thread.ts`): paginar sobre los años,
   filtros, resumen, tira, `days`, los totales de los años cerrados y los topes, con sus pruebas contra archivos de prueba y
   las que miran el plan. Depende de 1.
4. **El módulo del servidor** `audit-log`: el permiso, las rutas, el límite, `provideTone` y su
   archivo del catálogo. Depende de 2 y 3.
5. **La aplicación:** la pestaña en Usuarios y sus piezas, los íconos, los textos y `data-private`.
   Depende de 4.
6. **La cinta:** `GET /api/audit-log/day` y las piezas `Tape` y `Playhead`, en la computadora y en el
   celular. Depende de 5.
7. **Las pruebas de § 11 y la documentación al día:** los diseños de 01 y 02 donde nombran la forma
   vieja, `architecture.md` (`platform/storage/audit/`, `platform/device.ts`) y la línea del ADR-004
   sobre tipo y persona como texto.
8. **El medidor** (T118): `platform/meter.ts`, `useRate`, la cuenta en `sse.ts` por tema y el total en
   la tarjeta de la conexión y la pastilla del vínculo, con sus pruebas. No depende de nada.
9. **Los permisos fuera de un pedido** (T118): `permissions.of(userId)`, la nueva mirada del canal
   después de todo lo que corre al confirmar, el código del rechazo en `channel.ts` y la prueba de temas cerrados por defecto.
   No depende de nada.
10. **El aviso y las rutas** (T118): `onWritten` fuera de la pila y aislado, `live.ts` con el tema, el
    aviso cada 5 s y `permission.denied`; la transacción de lectura por pedido, `latest` de los dos
    archivos vivos y `withToday` en la lista; `GET /api/audit-log/new`; `X-Auto` con su límite y sin
    anotar «Abrió» ni contar como uso de la sesión; los nombres en `settings.ts`; con sus pruebas y las que cuentan sus consultas.
    Depende de 9.
11. **Comprimir `/api`** (T118): `encode` en `deploy/Caddyfile` sin el canal, mirado en la prueba de
    punta a punta de Usuarios.
    No depende de nada.
12. **La pantalla** (T118): `live.ts`, `Live`, `NewOnes`, la marca, Alt + R y Alt + N, las respuestas
    viejas, los textos; ya no hay «Actualizar». Depende de 8 y 10.
13. **La documentación** (T118): el manual (`docs/manual/audit-log.md`) deja de decir «tocá
    «Actualizar»» y explica el selector y el medidor, con sus capturas; el de `device-link`, el medidor;
    `architecture.md` suma `platform/meter.ts`; `mobile-data.md`, con los números de § 7.3. Depende de 12.

## 14. Los grupos de Ferrebress, los importes tapados, lo privado, «vía IA» y la 1.5

Lo que suma el diseño técnico de toda la aplicación (G2) a lo de arriba: 05 · R2.1, R2.5, R3.1, R3.2 y R4.4
de Ferrebress, Zócalo 05 · E60, E61 y E65 a E68, y la vista 1.5 de la pestaña y de la cinta
([computadora](../../design/mockups/v15/desktop/audit-log/), [cinta](../../design/mockups/v15/desktop/audit-tape/)).
Lo de las secciones 1 a 13 sigue, salvo donde esta lo cambia.

### 14.1 Qué resuelve

| Reglas | Escenarios | Quién los prueba |
|---|---|---|
| Los grupos de Ferrebress: Catálogo, Vender, Depósito, Compras, Clientes, Caja y Negocio, además de los genéricos (05 · R2.1) | 05 · E61; Zócalo 05 · E61 | Cada módulo, con su archivo del catálogo; `audit-log`, el filtro |
| Los datos personales de alguien de afuera: qué dato cambió, sin sus valores (05 · R2.5) | 05 · E60, E68; Zócalo 05 · E60 | `audit-log` (la regla) y `customers` y `price-lists` (sus campos) |
| «Ver quién hizo qué» no incluye «Ver costos» ni los demás permisos de ver: el importe, tapado con «$ •••» (05 · R3.1, R3.2) | 05 · R3.1, R3.2 (sin escenario propio: § 14.6) | `audit-log` (la regla) y cada módulo (su `shownWith`) |
| Una venta anulada, en rojo (05 · R4.4) | — | `sales`, con su `tone` |
| Lo hecho sin conexión, con las dos horas (05 · E57) | 05 · E57 | `sales` (ya lo da la forma común, § 2) |
| Lo que hace una IA conectada, «vía IA», con su nombre; mirar sin IA no se anota (Zócalo 05 · E66 a E68; 05 · E66, E67) | Zócalo 05 · E66 a E68; 05 · E66, E67 | `audit-log` (la marca y el filtro) y `mcp` (anotarla) |
| Un grupo sigue aunque su módulo ya no esté (Zócalo 05 · E65) | Zócalo 05 · E65 | `audit-log` |

### 14.2 La forma común: `via`

`AuditEvent` suma un campo:

| Campo | Qué | Regla |
|---|---|---|
| `via` | `{ kind: 'ai', name, connectionId }` si la acción la pidió una IA conectada en nombre de la persona; si no, nada | Zócalo 05 · E66, E67 |

- Lo pone solo `mcp` (G7), al correr una función de su registro, con `guards.record` por un parámetro que
  solo arma `mcp` (como `proven`, § 2.1): un módulo no lo puede poner libre.
- **El actor** (`src/server/platform/actor.ts`, ADR-033) es un tipo sellado: sale de la sesión del pedido
  con `actorOf(c)`; `viaAi(actor, { name, connectionId })` (`actor/via-ai.ts`) le suma la IA y
  `doneOffline(actor, { madeAt, sentAt, timeUnconfirmed })` (`actor/offline.ts`) la hora sin conexión. La
  fachada lo pasa como `guards.record(c, tipo, { actor, … })`, que pone la persona, la dirección y el
  nombre del dispositivo del actor, `via` y las horas. `actor/via-ai.ts` lo importa solo `modules/mcp/` y
  `actor/offline.ts` solo `modules/offline/`: lo controla una regla de `pnpm imports`, que ve el import
  aunque cambie de nombre. Ninguna hora sale del cuerpo del pedido.
- **Las horas de lo hecho sin conexión:** `at` es `madeAt` (nunca posterior a `sentAt`) y `arrivedAt` es
  `sentAt`, la hora en que llegó; con `timeUnconfirmed`, la acción va en `sentAt`, con `arrivedAt` y
  `deviceTime` (la del dispositivo, marcada «hora no confirmada»). `arrivedAt` lo tiene solo lo hecho sin
  conexión: es la marca «Hecho sin conexión» de la pantalla, con «llegó a las …».
- En SQLite: la columna `via text` (JSON, fuera del `payload`) en los archivos `v1`, y un índice parcial
  `(at, id) where via is not null`, en el orden de la lista, para el filtro. Un archivo de un año anterior
  a la columna la suma al abrir la auditoría (se abren todos los años que tienen archivo al arrancar): en
  lo ya anotado vale nada.
- La respuesta lleva `via: { kind: 'ai', name }`: el identificador de la conexión no viaja.
- Lo que consulta una IA se anota (E66) sin lo que contestó: lo anota `mcp` con `data` sin importes. Lo
  que mira una persona sin IA no se anota (E68), como hoy.

### 14.3 El catálogo: los grupos de Ferrebress, `shownWith` y `privateFields`

Cada archivo del catálogo (`src/shared/audit-log/<module>.ts`) suma, en cada tipo que lo necesita:

```ts
'sales.charged': {
  group: 'sales',
  …,
  shownWith: { 'data.total': 'sales.other-days' },        // o una función del evento que devuelve el Need
},
'customers.changed': {
  group: 'customers',
  …,
  privateFields: ['phone', 'address', 'email', 'taxId', 'name'], // los campos de `changes` sin valores (05 · R2.5)
},
```

- **`shownWith`:** el camino de cada campo con un importe (en `data` o en `changes`) y el permiso que lo
  muestra en la pantalla de donde viene la acción (05 · R3.1, R3.2): un costo, un margen o un precio de
  compra con `price-lists.costs`; la caja con su permiso de 14; una cuenta corriente con
  `customers.view`; lo que se les debe a los proveedores con `purchases.debt`; una venta de otro día con
  `sales.other-days`. Puede ser una función del evento: una venta de hoy no se tapa y una de otro día sí;
  un `settings.changed` se tapa con el `see` de ese ajuste ([diseño de 06](administration.md), § 13.4).
  Cada camino llega hasta el valor que se tapa: un cambio de costo declara `changes.cost.before` y
  `changes.cost.after`; un camino que la acción no trae no se tapa. Un importe que se ve con la sola sesión
  (el precio de venta de un producto, 07 · R4.1) se declara igual, con la condición vacía (`{}`), que no
  pide nada. La prueba del catálogo
  (`src/server/audit-catalog.test.ts`) encuentra los campos con importe dándole a cada campo que lee el
  texto, solo, un número y buscando «$» en lo que escribe; un margen, que se escribe en %, no lo
  encuentra, y su módulo lo declara igual.
- **`privateFields`:** los campos de `changes` que son datos personales de alguien de afuera (la lista de 13 ·
  R12.3). **Se sacan al anotar, no al leer:** `audit.record` los guarda como `{ changed: true }` (la otra
  forma de `Change`, en `contracts/audit-log.ts`), sin el antes ni el después, así borrar los datos de un cliente a pedido (13 · R10.6) no deja copias en el
  registro (05 · R2.5, E60, E68). Como el color, la plataforma no importa el catálogo: `audit-log` le da al
  arrancar cómo se sacan (`audit.providePrivateFields`), igual que `provideTone`. En `data`, un tipo con datos
  personales no los pone: lo revisa la prueba del catálogo (abajo).
- **Los grupos** suman los de Ferrebress (Catálogo, Vender, Depósito, Compras, Clientes, Caja, Negocio) y
  los genéricos nuevos (Administración, Mejoras y errores, La IA, Documentos van en el de su capítulo):
  cada módulo trae su grupo en su archivo. Cada grupo de la ferretería usa el identificador de su grupo de
  permisos (`catalog`, `sales`, `stock`, `purchases`, `customers`, `cash`, `business`); las listas y los
  proveedores (`price-lists`) van en «Catálogo» (05 · R2.1), y el filtro muestra todos los grupos, también
  los que todavía no tienen tipos. Un tipo de un módulo que ya no está sigue con su grupo, porque el
  catálogo no depende de que el módulo esté (Zócalo 05 · E65).

### 14.4 API: el tapado y el filtro

- **`GET /api/audit-log`, `/day` y la tira** pasan cada acción por `hideFields` (`src/shared/visibility/hide.ts`,
  la misma función que usa `anomalies`) con el `shownWith` de su tipo y los permisos de quien pide: el
  valor que no puede ver sale como la marca de tapado, nunca el número. La acción sale igual, con su
  texto (05 · R3.1).
- **El filtro «vía IA»:** el parámetro `via=ai`, que se combina con los demás (Zócalo 05 · E66, E67); usa el
  índice parcial. En la pantalla es un botón aparte, «Vía IA», al lado de «Tipo», que se prende y se apaga
  (Alt I), como en la maqueta; no es una opción de «Tipo». Lo ve todo el que ve Quién hizo qué, pero solo
  si está `mcp` (05 · R7.4, E69): `audit-log` da en su `index.ts` `offerViaAiFilter()`, que `mcp` llama al
  arrancar, y sin esa llamada el modelo no da `viaAi` y la vista no dibuja el botón.
- **`audit-log.view` no incluye `price-lists.costs`** (05 · R3.1; arquitectura, «Los permisos de rol»): los
  costos de `catalog` y `price-lists` (el margen de un producto, los costos de una lista) llevan su `shownWith`.
  La lista y `/day` arman cada acción con `hiddenFor` y los permisos que dejó la sesión del pedido; la tira
  y «n nuevas» no traen importes.

### 14.5 La aplicación y la vista 1.5

- **El texto** (`says`) recibe la marca de tapado y dibuja «$ •••» en su lugar, con la pieza común de `ui/`
  (`Hidden`), la misma de las anomalías; el detalle muestra «Se ve con «Ver costos»» en el «?». La marca es
  también un trozo del texto (`Piece` incluye `Hidden`): `changeOf` de `kinds.ts` la pone en lugar de un
  cambio con un valor tapado, y el detalle escribe «$ •••» en su antes y su después.
- **«vía IA»:** una marca junto a quien lo hizo, con el nombre de la IA (05 · E67), y el botón del filtro
  aparte, solo con `mcp` (05 · R7.4).
- **La vista 1.5** (`views/v15/audit-log/` y la cinta en `views/v15/audit-log/tape/`), con el modelo de
  hoy: el resumen con los números, la tira, los filtros, el libro y el detalle, como la maqueta; «Actualizar
  solo» con el medidor, como hoy. El cambio de vista sigue «Pasar un módulo hecho a la 1.5» de la
  arquitectura.
- **El valor tapado en el detalle:** `detailLines` da cada lado de un cambio como texto o como
  `{ hidden }`, con el texto del «?»: «Tapado: se ve con «Ver costos»» si el campo lo nombra en `shownWith`
  (también si sale de una cuenta), o el genérico «se ve con el permiso de su pantalla»; cada vista lo dibuja
  con su `Hidden` (05 · R3.1, R3.2).
- **Lo que las dos vistas hacen igual** está en el modelo: `screen-hooks.ts` (qué hace cada gesto: a qué
  acción lleva un toque en la tira, la geometría de la cinta, adónde va el cabezal que se arrastra y qué
  hace deslizar, sobre lo que miden las piezas genéricas de `platform/view/touch/`, `pointer.ts` y
  `scroll-chain.ts`, porque el modelo no toca la página); `screen-props.ts` (la llave de «Actualizar
  solo», cuántas nuevas esperan, el nombre de una persona, lo que muestra la cinta, sus líneas y su
  capa); y, resueltos, el período del resumen y qué número va marcado (`period`, `toneOn`), el nombre de
  cada día de la semana de la cinta (`week`) y si los días elegidos a mano valen (`datesChosen`).
- **Las pruebas:** los escenarios de `modules/audit-log/` corren con las dos vistas (arquitectura, «Pasar
  un módulo hecho a la 1.5»); los datos y el montaje, en `scenario-kit.tsx`.
- **Lo que no tiene la 1.5 todavía** (E1a.39, T182): los filtros de fecha siguen siendo una lista que se
  abre (la maqueta pone las fechas como botones juntos), y la cinta del celular muestra todas las
  personas, sin las seis con más acciones y «Otras N», que pide la regla (Zócalo 05 · R4.11, E63). Los
  números del resumen dicen «Rechazos», la palabra de la regla (Zócalo 05 · E35c), y «Borró o sacó algo»,
  como la maqueta.

### 14.6 Seguridad

- **Un importe tapado no viaja:** el servidor lo reemplaza antes de mandar; la prueba de cada tipo con
  `shownWith` pide sin el permiso y busca el número en la respuesta, también en `/day`.
- **Lo personal no se guarda:** la prueba anota un cambio de teléfono y de domicilio de un cliente de
  prueba y mira el archivo SQLite, no solo la respuesta (05 · E60, E68).
- **La prueba del catálogo** suma: cada tipo con un campo de importe en `data` o `changes` declara su
  `shownWith`; ningún tipo de los grupos Clientes y Compras guarda en `data` un campo de la lista de 13 ·
  R12.3.
- **`via`** no lo puede poner un módulo ni el dispositivo (§ 14.2).

### 14.7 Metas de performance

- Tapar: recorrer los campos de `shownWith` de cada acción de la página, sin consultas; menos de 1 ms por
  página de 20.
- El filtro «vía IA»: por el índice parcial, dentro de la meta de § 10.

### 14.8 Lo que ofrezco

- **`hideFields`** y la marca de tapado, para `anomalies` (pedidos a la base como código común).
- **El campo `via`** y el parámetro con que `mcp` lo pone.
- **`privateFields` y `shownWith`** en la forma del catálogo, para cada módulo.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Una sola lectura por dato afectado:** `history({ kind, ids }, { types?, after?, limit }, can?)`, de la
  más nueva a la más vieja, paginada, con el índice `targets (target_id, event_id)` en cada archivo del año
  e **incluida la tanda que todavía no se escribió**. Con `can`, cada renglón sale armado con `shownWith`
  (la historia del producto de `catalog`, la de `stock`); sin `can`, sin tapar, para lo que calcula el
  servidor (`stock.levelAt`, ADR-073). Junta lo que pedían `catalog` (`byTargets`) y `stock` (`history`).
  Vive en `platform/storage/audit/history.ts` (`auditHistory(reader, audit, shownWithOf)`): el orden es el
  de escritura (el año más nuevo primero y, adentro, `id desc`), y `after` es el `id` de la última acción
  de la página anterior. La tanda pendiente se suma sin escribirla, con el número que le va a tocar en su
  año (la auditoría solo agrega filas, así que SQLite le da la siguiente a la última), y lo escrito se lee
  con la foto `upTo` tomada en ese momento: leer la historia no agrega transacciones (§ 10). `shownWithOf`
  da el `shownWith` de cada tipo, sobre la acción guardada (`StoredEvent`), como `provideTone` da el color.
  La conecta con el lector el primer módulo que la usa (`catalog` o `stock`), en la fachada de
  `audit-log`: el `shownWith` del catálogo está escrito sobre la acción como se ve (`AuditView`), así que
  ahí se adapta (los caminos `data.…` y `changes.…` son los mismos).
- **`latest({ module, action, subject }, can?)`**, con `subject` = `{ kind, id }`: la misma lectura con el
  tipo `module.action` y una sola acción, así usa el mismo índice por sujeto; `can` tapa los importes como
  pide el ADR-092. Para «Ver lo que había» de
  `purchases` ([ADR-092](../adr/ADR-092-previous-version-from-audit-log.md)).
- **`stockMovements`** en el `payload` de las acciones que mueven stock, con el tipo de
  `src/shared/audit-log/stock-movements.ts`, y `movesStock: true` en los grupos que lo llevan.
- **El grupo «Depósito»** para `stock` y `stock-counts`.
- **El filtro «vía IA»** leyendo `via`, con el nombre de la IA en cada acción ([mcp.md](mcp.md)).
- **La marca «Hecho sin conexión»** con las dos horas cuando el actor trae `offline` (R12.1, E48).
- **`Actor`** con `via` y `offline` es el de [ADR-033](../adr/ADR-033-shared-platform-pieces.md).

### 14.9 Lo que pido a otros módulos

- **A la base:** `hideFields`, `via` y `privateFields`: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) y [la arquitectura](../architecture.md), «Los registros».
- **A cada módulo que anota:** su grupo con `shownWith` y `privateFields`; el rojo de la venta anulada y E57,
  E61: resuelto en la tarea de los registros de cada uno ([assembly.md](assembly.md), § 3.1).
- **A `mcp`:** `via` en lo que anota una IA conectada: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) (el `Actor`);
  y llamar a `offerViaAiFilter()` al arrancar, para que aparezca el filtro (05 · R7.4; § 14.4).
- **A `users`:** sacar `price-lists.costs` de `audit-log.view`: resuelto en [users.md](users.md), § 25.9.

### 14.10 Tareas

1. **El tapado y lo personal** (código común): `hideFields` con su marca (`src/shared/visibility/hide.ts`, una
   sola vez: la usan también `anomalies` y cualquier registro con `shownWith`), `shownWith` y `privateFields`
   en la forma del catálogo, `audit.providePrivateFields`, la pieza `Hidden`. Pruebas: § 14.6; `hideFields`
   tapa un campo anidado y deja los demás. Depende de nada.
2. **Sacar la inclusión de «Ver costos»** (`audit-log.view` sin `price-lists.costs`) y poner `shownWith` en
   `catalog` y `price-lists`, en una sola tarea: es la única que lo hace (ni `users` ni los diseños de
   `catalog` y `price-lists` lo repiten). Prueba: sin «Ver costos», un cambio de costo se ve con «$ •••» (05 · R3.1). Depende de 1.
3. **El autor y `via`:** `Actor` (`src/server/platform/actor.ts`, ADR-033) con `via` y `offline`, que reciben
   todas las fachadas que escriben; la columna, el índice, el parámetro solo de `mcp`, el filtro y la marca, y
   «Hecho sin conexión» con las dos horas. Pruebas: Zócalo 05 · E66 a E68 con una función de prueba
   registrada como lo hará `mcp` (su registro llega con 19); 05 · R7.4 y E69, con el filtro ofrecido como lo
   hará `mcp`; Zócalo 08 · E48 (la parte de Quién hizo qué). Depende de 1 y de la tarea 14 de
   [frame.md](frame.md).
4. **Los grupos de Ferrebress:** cada módulo con su trabajo (§ 14.9); `audit-log` prueba Zócalo 05 · E65
   con un tipo de un grupo de un módulo que no se registró. Depende de 1.
5. **La vista 1.5** de la pestaña y la cinta. Pruebas de captura en la computadora y el celular, claro y
   oscuro, con una acción tapada y una «vía IA». Depende de 1 y del kit 1.5 (G1).

**Tarea 6, lo que piden los demás diseños** (entrega: E1a (`stockMovements`, con E2); va después de las tareas de arriba que toca): `history({ kind, ids }, …, can?)` con la tanda sin escribir, `latest`, `stockMovements` con `movesStock`, el grupo «Depósito», el filtro «vía IA» y la marca «Hecho sin conexión» (§ 14.8). Pruebas: la historia trae lo de la tanda pendiente; `latest` usa el índice por sujeto.

