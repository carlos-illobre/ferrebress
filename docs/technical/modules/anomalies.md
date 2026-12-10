# Diseño técnico · Anomalías (`anomalies`)

Implementa las anomalías de Administración: Zócalo 06 · R9 y R23.3, R23.4 y R23.7 en lo que toca a las
anomalías, y lo que pone Ferrebress en 06 · R9.8 y R9.10. La pantalla es la 1.5
([computadora](../../design/mockups/v15/desktop/anomalies/), [celular](../../design/mockups/v15/phone/anomalies/)).
El módulo ya existe (la tabla, la fachada `open` y `close`, las tres rutas y el número del menú, en el
[diseño de 08](price-lists.md), § 2, § 3 y § 6): este diseño lo reemplaza en lo que cambia y es, desde
ahora, el del módulo.

## 1. Qué resuelve

| Reglas | Escenarios |
|---|---|
| La lista, el detalle, los estados, «Marcar revisada» con la hoja y la nota, volver a abrir, el número del menú (Zócalo 06 · R9.1 a R9.7, R9.11) | Zócalo 06 · E45 a E52, E93, E94, E98, E82, E97 |
| Los tipos, que pone cada capítulo, y lo que resuelve una anomalía (Zócalo 06 · R9.8, R9.10; 06 · R9.8, R9.10) | Zócalo 06 · E85; 06 · E77, E97 |
| «Hecho sin conexión», que se decide en lugar de revisarse (Zócalo 06 · R9.9) | Zócalo 06 · E74 a E76, E81 (los prueba `offline`, § 12) |
| La versión simplificada sin «Administración completa» (Zócalo 06 · R23.3, R23.4) | Zócalo 06 · E100, E102 |
| Los importes de una anomalía, tapados para quien no tiene el permiso que los muestra (06 · 08 R9.2: las filas con «Ver costos») | 08 · E del detalle de filas salteadas (los prueba `price-lists`) |

**La idea técnica:** `anomalies` no sabe de ningún capítulo. Cada módulo declara sus tipos en un registro
compartido (`AnomalyTypeDef`), los abre y los cierra por la fachada dentro de su propia transacción, y
pone en el lugar `anomalies.action` lo que resuelve uno de los suyos. `anomalies` guarda, lista, cuenta y
deja revisar; quién ve cada tipo y qué parte de lo que muestra lo dice el registro.

## 2. Entidades

### `anomalies.anomalies` (existe; migración nueva `002-types`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7 del servidor: su orden es el de cuándo se abrió |
| `kind` | `text`, `not null` | El tipo, uno del registro (`price-lists.unreadable`, `ai.cap-reached`) |
| `subject` | `text`, `not null` | A qué se refiere, con el módulo adelante (`price-lists:list:<id>`) |
| `status` | `text`, `not null` | `open`, `reviewed` o `closed` |
| `summary` | `jsonb`, `not null` | Lo que muestra el tipo, con la forma que dice su registro (`schema`) |
| `opened_at`, `reviewed_by`, `reviewed_at`, `note`, `closed_at` | | Como hoy; `note` hasta 500 letras |
| `version` | `integer`, `not null`, 0 | **Nueva.** Sube con cada cambio de estado o de lo que muestra; «Marcar revisada» y «Volver a abrir» mandan la que vieron |

- **`002-types`** pasa los dos tipos de hoy a su nombre del registro (`price-list-unreadable` →
  `price-lists.unreadable`, `price-list-skipped-rows` → `price-lists.skipped-rows`) y suma `version`.
- **Índices:** los de hoy, `(status, id desc)` para la lista y el único parcial `(kind, subject) where
  status <> 'closed'`, y uno nuevo `(status, kind)` para contar por tipo al arrancar. Con los filtros
  (capítulo o tipo) la consulta usa `kind = any($1)` sobre `(status, id desc)`: son decenas por semana y
  unos miles por año, y la página es de 30.
- **El capítulo no se guarda:** sale del registro del tipo (`group`). Un tipo que se saca de una versión
  nueva sigue en la tabla y se muestra con su nombre genérico, «Otra anomalía», y su resumen sin
  interpretar.

## 3. API

Todas piden sesión y `anomalies.review` (Zócalo 06 · R9.3), con el `403` anotado como `permission.denied`
(E46). Además, cada anomalía se ve solo si la persona puede ver su tipo (`see`, § 8); una que no puede ver
contesta igual que una que no existe.

| Ruta | Qué hace | Permiso | Consultas |
|---|---|---|---|
| `GET /api/anomalies` | `?status=&group=&kind=&after=`: de a 30, de la más nueva a la más vieja, con los tipos que la persona ve | `anomalies.review`; los filtros y `status` distinto de `open`, además `administration.full` | 1 |
| `GET /api/anomalies/:id` | Una, para abrirla desde un enlace o desde el número | `anomalies.review` y el `see` de su tipo | 1 |
| `POST /api/anomalies/:id/review` | `{ version, note? }`: «Marcar revisada» | `anomalies.review` y el `see` de su tipo | 1 |
| `POST /api/anomalies/:id/reopen` | `{ version }`: «Volver a abrir» una revisada | `anomalies.review`, `administration.full` y el `see` de su tipo | 1 |

- **Lo que devuelve cada anomalía:** `{ id, kind, status, summary, openedAt, reviewedBy: { name },
  reviewedAt, note, closedAt, version }`, con `summary` ya tapado (§ 8). La aplicación arma el texto, el
  enlace a lo que la causó y el capítulo con el registro compartido, como Quién hizo qué (el servidor no
  arma textos).
- **La versión simplificada** (Zócalo 06 · R23.3): sin `administration.full`, la lista es solo de las
  abiertas, sin filtros; un pedido con `status`, `group` o `kind` da `403` con `administration.full`, como
  «Volver a abrir». Revisar una y lo que la resuelve, igual que con el permiso.
- **Errores:**
  - `400`: un parámetro que no es del registro (`group`, `kind`), un `after` que no es UUID v7, una nota
    de más de 500 letras o con caracteres de control, campos de más.
  - `404 not-found`: no existe o no se ve su tipo.
  - `409 anomaly-changed`, con la anomalía como está ahora: otra persona la revisó, la cerró o la volvió a
    abrir antes (la versión no coincide), o ya no está en el estado del que se parte (revisar una que no
    está abierta; volver a abrir una que no está revisada).
  - `409 anomaly-decided`: «Marcar revisada» de un tipo que se decide (`decided`, «Hecho sin conexión»):
    no tiene «Revisada» (Zócalo 06 · R9.9).

## 4. Eventos

- **Publica:** ninguno entre módulos. Quien abre o cierra una anomalía ya sabe que lo hizo.
- **Escucha:** ninguno. Los demás llaman a su fachada.
- **Quién hizo qué** (grupo «Administración», como hoy, Zócalo 06 · R9.7):
  - `anomalies.reviewed`: «Marcó revisada <tipo>», con la nota (E48);
  - `anomalies.reopened`: «Volvió a abrir <tipo>» (E49);
  - abrir y cerrar una anomalía no se anota acá: lo anota, si su capítulo lo pide, el módulo que la
    causó.
  - En `data`, el tipo y el resumen pasan por el mismo tapado que la lista (§ 8): el grupo declara
    `shownWith` con los campos del resumen de cada tipo que lo piden.

## 5. Conexiones

- **El número del menú** (Zócalo 06 · R9.5, E47, E82): un campo de la cabecera `X-Ferrebress`, `a`, en la
  forma `piggyback`, con `need: 'anomalies.review'`. El servidor tiene en memoria cuántas abiertas hay
  **por tipo** (se cuentan al arrancar con una consulta y de nuevo después de confirmar una transacción
  que abrió, cerró, revisó o volvió a abrir una); para cada respuesta suma las de los tipos que esa persona
  ve y que cuentan (`counts`). Sin abiertas, no va el campo. La aplicación lo muestra en Más y en
  Administración; no se suma con otro número de Más (00 · R1.9).
- **Nada más:** la pantalla pide la lista al abrirse, al volver de un cambio de filtro y con «Reintentar».
  Ningún tema, ningún pedido solo.

## 6. Sin conexión

Necesita conexión (Zócalo 06 · R9.6): sin conexión, la pantalla se ve gris con lo último que se vio en
esta sesión de la aplicación, con «Reintentar», sin poder marcar nada (E52). No baja nada al celular ni
acepta comandos encolados. **Abrir una anomalía** sí pasa cuando llega algo hecho sin conexión: lo hace el
módulo que aplica ese comando, en su transacción, como con conexión.

## 7. Pantallas

**Más → Administración → Anomalías**, en el celular y en la computadora, en la vista 1.5
(`views/v15/anomalies/`). Se llega desde Administración y desde su acceso directo (`admin-jump`, diseño
de 06); no es una opción de Más (E82).

- **El modelo** (`src/app/modules/anomalies/`):
  - `model.ts`: la anomalía como llega, y lo que dice el registro de su tipo (nombre, capítulo, texto,
    enlace, acción, si se decide).
  - `api.ts`: las cuatro rutas.
  - `rules.ts`: qué filtros y estados se ofrecen (con `administration.full`, todos; sin él, ninguno);
    qué se puede hacer con la elegida («Marcar revisada» si está abierta y no se decide; «Volver a abrir»
    si está revisada y hay `administration.full`; la acción de su tipo si existe y la persona tiene su
    `need`); la lista de capítulos, de los tipos que la persona ve.
  - `state.ts` y `useAnomalies.ts`: la página, la elegida, la hoja de la nota y lo que dice el `409`.
  - `texts.ts`: los textos, largos en la computadora y cortos en el celular (decisión 47 de Ferrebress).
  - `shortcuts/anomalies.ts`: Alt + M «Marcar revisada» de la elegida (R9.11, E98), Alt + V «Volver a
    abrir», ↑ ↓ recorren, Enter abre; los filtros, en «Otras cosas» de la pantalla (maqueta 1.5).
- **La vista** (`views/v15/anomalies/Anomalies.tsx` y `.css`), con las piezas de `ui/`: en la
  computadora, las pastillas de estado (Abiertas, Revisadas, Cerradas), los filtros «Capítulo» y «Tipo»,
  la tabla «Qué pasó · Cuándo · Lo que la causó» y el panel del detalle a la derecha; en el celular, la
  lista y el detalle en una página con «‹ Atrás». Vacía: «No hay nada para revisar» (E51).
- **El detalle:** el nombre del tipo, cuándo pasó, el texto del tipo (`says`) con lo tapado como «$ •••»,
  el enlace a lo que la causó (`link`), la nota y quién la revisó; debajo, **el lugar `anomalies.action`**,
  donde el dueño del tipo pone su tarjeta (§ 10): «Ajustar stock» de «No inventariado» (`stock`, 06 ·
  E77), emitir con la fecha del día (`sales`), unir los clientes (`customers`), el envío de «Hecho sin
  conexión» con «Aceptar» y «Rechazar» (`offline`, E74 a E76). La tarjeta trae lo suyo por su propia
  ruta, con su permiso.
- **«Marcar revisada»** abre una hoja corta con la nota (opcional) y «Listo» en los dos dispositivos
  (R9.11, E93); cerrarla sin «Listo» no marca nada (E94). Un tipo que se decide no tiene el botón.
- **Lo que se espeja** (valores con nombre): el estado y los filtros elegidos, la anomalía elegida, la
  hoja abierta y la nota que se escribe (03 · R6). **Lo que viene del servidor:** la página, con
  `useMirroredQuery` y `refetch` después de revisar o volver a abrir. **Local:** el cursor y el foco.
- **Sin el permiso** (E45): Anomalías no está en Administración ni el acceso directo; abierta por su
  dirección, la pantalla de «No tenés permiso» del marco, con el permiso que falta.

## 8. Seguridad

- **Qué datos toca:** lo que cada capítulo pone en el resumen: nombres de productos, de proveedores y de
  clientes, cantidades e importes. Las personas de afuera solo por su nombre y solo cuando el tipo lo
  necesita (un cliente duplicado); nunca un teléfono, un domicilio o un correo (05 · R2.5).
- **Quién ve cada tipo:** `can(person, 'anomalies.review') && can(person, type.see)`. `see` es
  `anomalies.review` para casi todos; el de un tipo cuyo detalle no tiene sentido sin otro permiso lo
  declara (por ejemplo, `{ all: ['anomalies.review', 'price-lists.costs'] }` si `price-lists` lo pide).
  La consulta filtra por `kind = any(<los que ve>)`: un tipo que no ve no sale ni en la lista, ni en el
  número, ni por su `id` (`404`).
- **Lo tapado:** cada campo del resumen que muestra un importe lo declara el tipo en `shownWith` (`{
  'skipped.rows.cost': 'price-lists.costs' }`), con la misma forma que los grupos de Quién hizo qué.
  `anomalies` reemplaza el valor por la marca de tapado antes de mandarlo, con la función común
  `hideFields` (`src/shared/visibility/hide.ts`, la misma que usa `audit-log`); la vista dibuja «$ •••».
  Una prueba por tipo con `shownWith` pide sin el permiso y mira que el número no viaja.
- **Lo que entra de afuera:** los parámetros y el cuerpo, con zod estricto; `group` y `kind`, contra el
  registro (`Object.hasOwn`); la nota se guarda tal cual y se muestra como texto. El resumen lo escribe
  el servidor, nunca el dispositivo; la fachada lo valida con el `schema` del tipo antes de guardarlo,
  así un módulo no puede dejar un dato de más.
- **Quién decide un envío de «Hecho sin conexión»:** lo controla `offline` en sus rutas (nadie decide lo
  suyo, E76); `anomalies` solo rechaza «Marcar revisada» en ese tipo (`409 anomaly-decided`).
- **Abuso:** 60 pedidos por minuto por sesión en las cuatro rutas (`guards.limit`); páginas de 30.
- **Auditoría:** revisar y volver a abrir, con la nota (R9.7); los rechazos por permiso.
- **Secretos:** ninguno.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Lo de Administración y lo genérico»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- `GET /api/anomalies`: 1 consulta y menos de 20 ms con 10.000 anomalías en la tabla; unos 6 KB sin
  comprimir por página de 30.
- `POST` de revisar o volver a abrir: 1 sentencia (`update … where id = $1 and version = $2 and status =
  … returning`) y, en un `409`, 1 consulta más; la auditoría en su tanda.
- La fachada `open` y `close`: 1 sentencia dentro de la transacción de quien llama; contar de nuevo, 1
  consulta (`group by kind`) después de confirmar.
- El campo de la cabecera: 0 consultas; sumar unos 40 números por respuesta.
- La aplicación: la pantalla se baja al abrirla, unos 10 KB comprimida sin las tarjetas de otros módulos,
  que se bajan con su módulo.

## 10. Lo que ofrezco

- **La fachada** (`index.ts`), para los que vienen después en el orden:
  - `open(trx, items)`, con una o una lista de `{ kind, subject, summary }`: abre cada una, o pone al día la
    que ya hay de esa cosa sin cerrar y la vuelve a abrir si estaba revisada (como hoy), todas en una
    sentencia (`insert … select from unnest … on conflict`); quien abre una por renglón (`purchases`) pasa la
    lista entera. Valida `kind` contra el registro y `summary` con su
    `schema`. Devuelve el `AfterCommit` que cuenta de nuevo.
  - `close(trx, subject, kind?)`: cierra las de esa cosa (E50).
  - `closeKind(trx, kind)`: **nueva**, cierra todas las de un tipo (las del tope de la IA al empezar el
    mes o al subir el tope, Zócalo 10 · R3.2).
- **El registro de los tipos:** `AnomalyTypeDef` en `src/shared/contracts/anomalies/<module>.ts`, juntos en
  `src/shared/assembly/anomalies.ts`; `anomalies` valida al arrancar que los `id` no se repiten, que cada
  uno empieza con el nombre de su módulo y que su `action`, si tiene, está puesta en el lugar.
- **El lugar `anomalies.action`**, vacío en el detalle; cada tarjeta recibe la anomalía elegida (`{ id,
  kind, subject, summary }`) y dice si quedó resuelta para que la pantalla pida de nuevo.
- **El campo `a` de la cabecera**, con su `need`.
- **Los tipos genéricos que se registran en otro lado:** `offline.done-offline` y `offline.impossible-time`
  (de `offline`), `ai.cap-80`, `ai.cap-reached` y `ai.key-failing` (de `ai`, [diseño](ai.md)).

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`current(trx, kind, subject)`** → `{ id, state, summary }` o nada: la abierta o revisada de esa cosa
  (lo usa `stock` para sumar y restar).
- **`open(trx, { kind, subject, summary }, { overReviewed?, reviewed? })`:** `overReviewed: 'reopen'` (el
  de siempre) vuelve a abrir la revisada; `'new'` abre otra (`stock`, E74). `reviewed: true` la abre ya
  revisada (`offline.impossible-time`, Zócalo 08 · R7.6, E49).
- **`AnomalyTypeDef`** con `group`, `schema`, `shownWith`, `privateFields` (los campos de `summary` con
  datos personales: teléfono, CUIT, DNI; la función para una IA arma el texto sin ellos con `hideFields`, y
  una prueba arma cada tipo con un teléfono y un CUIT de prueba y mira que no salgan), `decided` y
  `action: { id, need? }`: la acción
  puede pedir un permiso distinto del de verla: `stock` pone
  `stock.adjust` ([la arquitectura](../architecture.md), «Los registros»).
- **`hideFields`** es la pieza común de `src/shared/visibility/hide.ts` ([ADR-033](../adr/ADR-033-shared-platform-pieces.md)).
- **La función `anomalies.open` para una IA conectada** ([mcp.md](mcp.md), § 4.4), con el `need` de ver
  anomalías y el tapado de `shownWith`.

## 11. Lo que pido a otros módulos

- **A la base:** `group`, `shownWith`, `decided` y `schema` en `AnomalyTypeDef`; `hideFields`: resuelto en
  [la arquitectura](../architecture.md), «Los registros» y el [ADR-033](../adr/ADR-033-shared-platform-pieces.md).
- **A cada módulo que abre anomalías:** sus tipos y su tarjeta en `anomalies.action`: resuelto en
  [stock.md](stock.md), § 10, [sales.md](sales.md), § 10, [customers.md](customers.md), § 10, [price-lists-c.md](price-lists-c.md), § 10 y [offline-b.md](offline-b.md), § 12; los demás los
  declaran en su tarea de los registros ([assembly.md](assembly.md), § 3.1).
- **A `price-lists`:** sus dos tipos y la tarjeta de las filas salteadas: resuelto en [price-lists-c.md](price-lists-c.md), § 10.
- **A `administration`:** `admin-jump` con el número y la tarjeta solo con `anomalies.review`: resuelto en
  [administration.md](administration.md), § 13.8.

## 12. Tareas

1. **El registro y el tapado** (código común): `AnomalyTypeDef` con los campos de § 11, el armado
   `src/shared/assembly/anomalies.ts` y la validación al arrancar; usa `hideFields`, que hace la base
   ([audit-log.md](audit-log.md), § 14.10, tarea 1). Prueba: ids repetidos, sin prefijo de su módulo o con
   una acción sin tarjeta no dejan arrancar; el resumen de un tipo con `shownWith` sale tapado. Depende de
   la tarea 1 de § 14.10 de `audit-log`.
2. **El servidor:** la migración `002-types`; `open` valida tipo y resumen; `closeKind`; la cuenta por
   tipo y el campo `a` por persona; las cuatro rutas con `see`, la versión simplificada, `version` y los
   `409`. Pruebas (del servidor, con la base del compose): E45, E46 (las rutas sin permiso, `403`
   anotado); E47 y E82 (el número con dos abiertas, solo con el permiso, y que no cuenta un tipo que la
   persona no ve); E48 (revisar baja el número y anota la nota); E49 (volver a abrir, solo con
   `administration.full`); E50 (cerrar desde la fachada); E102 (sin `administration.full`, solo abiertas,
   los filtros dan `403`); los dos `409`; `404` igual para una que no existe y una que no se ve; tapado
   sin el permiso de `shownWith`. Depende de 1.
3. **La aplicación** (`src/app/modules/anomalies/`): el modelo, las reglas, el estado, los textos y el
   número del menú desde la cabecera. Pruebas del modelo con el servidor de mentira: E51 (vacía), E52 (sin
   conexión, gris y sin acciones), E93 y E94 (la hoja), lo que se ofrece con y sin `administration.full`,
   la acción solo con su `need` (06 · E77, con la tarjeta de mentira). Depende de 2.
4. **La vista 1.5** (`views/v15/anomalies/`): la pantalla en la computadora y el celular, el lugar
   `anomalies.action`, los atajos (E98). Pruebas de captura en claro y oscuro, con una anomalía con
   importe tapado; del marco, E45 (sin el permiso no está) y E97 (el acceso directo). Depende de 3 y del
   kit 1.5 (G1).
5. **Los tipos de cada capítulo:** los registra cada módulo con su trabajo (§ 11); los de hoy de
   `price-lists` (`price-lists.unreadable` y `price-lists.skipped-rows`, con la tarjeta de las filas
   salteadas), en esta entrega, y la tarea 12 de [price-lists-c.md](price-lists-c.md) ya no los hace. Zócalo 06 · E74 a E76 y E81 los prueba `offline`; Zócalo 06 · E85, `ai`.
   Depende de 1.
6. **La documentación:** el diseño de 08 deja de describir el módulo y remite a este; `mobile-data.md` no
   cambia (nada baja al celular). Depende de 2.

**Tarea 7, lo que piden los demás diseños** (entrega: E1b, con las tareas 1, 2 y 4, porque las usan la base y
Clientes; va después de las tareas de arriba que toca): `current`, `open` con `overReviewed` y `reviewed` y
`action.need` (§ 10). Pruebas: E74 de 09 (una nueva sobre la revisada) y Zócalo 08 · E49 (abierta ya revisada,
R7.6). La función `anomalies.open` para una IA conectada se programa con `mcp` ([mcp.md](mcp.md), § 16,
tarea 5).

