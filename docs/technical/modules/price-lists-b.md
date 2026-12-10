# Diseño técnico · 08 · Listas de precios (`price-lists`), etapa b: los lectores que escribe la IA

Implementa la etapa b del [capítulo 08](../../chapters/08-price-lists/rules.md): los lectores generados
por IA (R10), los usos de la IA de este capítulo (R11), lo que suman a Quién hizo qué y a las anomalías
(R16) y lo que ve cada rol (R17.2, R17.3, R17.8, R17.9), con los escenarios E96 a E115, E122, E126,
E170 a E177, E183, E188 y E192. Las pantallas son la 6 de [08](../../chapters/08-price-lists/screens.md)
(el chat), lo que la etapa b suma a las pantallas 1 a 5 (pantalla 9) y a Administración (pantalla 10), con
la maqueta 1.5 (`ai-chat`, `upload-list`, `review-list`, `readers`).

Se apoya en la etapa a ([price-lists.md](price-lists.md)): el proceso lector, el contrato del lector, la
comprobación y el lector automático ([ADR-021](../adr/ADR-021-reading-price-lists.md)). La clave, los
modelos, el tope y los interruptores son de `ai` ([ADR-031](../adr/ADR-031-ai-module.md),
[ADR-050](../adr/ADR-050-ai-settings-and-uses.md)). La decisión nueva: cómo escribe, prueba y corrige
la IA un lector ([ADR-064](../adr/ADR-064-ai-written-readers.md)).

## 1. La idea técnica

- **La IA solo escribe código de un lector,** y ese código corre como el de un programador: en un proceso
  lector, dentro de QuickJS, con sus topes, y lo que devuelve pasa la misma comprobación (todo precio
  está escrito en la planilla, R5.4). Ningún precio sale de la IA (R10.3, E100, E109).
- **Un borrador por lista** (`price_lists.reader_drafts`): las vueltas con la IA (escribir, probar,
  corregir), lo conversado y el código de la última. Al aplicar la lista, el borrador pasa a ser un
  lector `origin: 'ai'` (R10.5); al descartarla, se borra (E98). Nada de un borrador lee otra lista.
- **La lista sigue `reading`** mientras la IA escribe (R10.1), con `waiting_for = 'ai'`, y pasa a
  `asking` cuando la IA pregunta (R10.7). Una pregunta no gasta nada mientras espera: es una fila.
- **Cada vuelta pasa por `ai.run(use, actor, request)`**, que mira el interruptor, la clave, el tope y el
  permiso (ADR-050) y contesta por qué no, si no deja. Este módulo no lee la clave ni cuenta lo gastado.
- **Los dos usos** (R10.17): `price-lists.readers` (escribir y corregir sin conversación, `need:
  'price-lists.ai-readers'`, que incluye `ai.use`) y `price-lists.chat` (las vueltas que siguen a un mensaje
  de una persona, `need: 'price-lists.ai-chat'`), como `AiUseDef` en `src/shared/contracts/ai-uses/price-lists.ts`. Lo que gasta cada uno lo
  cuenta `ai` por el uso que se le pasa.

## 2. Entidades

### `price_lists.lists` (migración `008-ai-readers`)

| Columna | Cambio | Para qué |
|---|---|---|
| `status` | Suma `asking` | La IA preguntó y espera una respuesta (R10.7) |
| `waiting_for` | Suma `ai` | La IA está escribiendo el lector (R10.1) |
| `reason` | Suma `ai-off`, `ai-no-key`, `ai-cap`, `ai-no-credit`, `ai-unavailable`, `ai-attempts`, `ai-not-allowed` | Por qué quedó «No se pudo leer» (R10.12, R10.16, R16.2, E183) |
| `draft_id` | `uuid`, `null` | El borrador de la IA de esta lista, si hay |

- **El índice único parcial** de una lista viva por proveedor suma `asking`: subir otra del mismo
  proveedor descarta la que pregunta (R4.8, R10.15, E113).

### `price_lists.reader_drafts` (migración `008-ai-readers`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7 |
| `list_id` | `uuid`, `not null`, único | La lista que lo pidió |
| `supplier_id` | `uuid` | De quién es la lista, si ya se sabe |
| `from_reader_id` | `uuid`, `null` | El lector generado que se corrige (R10.9); `null` si es nuevo |
| `state` | `text`, `not null` | `writing`, `asking`, `ready` (pasó la comprobación), `failed`, `closed` |
| `attempts` | `integer`, `not null` | Las vueltas que no pasaron (R10.4) |
| `code` | `text` | El código de la última vuelta, hasta 200 KB |
| `version` | `integer`, `not null` | Contestar manda la que vio: la segunda respuesta choca (R10.8, E112) |
| `started_by` | `jsonb`, `not null` | Quién subió la lista o pidió «Probar de nuevo con la IA»: con sus permisos corre la vuelta de los lectores |

### `price_lists.reader_messages` (migración `008-ai-readers`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7: su orden es el de la conversación |
| `draft_id` | `uuid`, `not null` | El borrador; al aplicarse la lista pasa a ser del lector (`reader_id`) |
| `reader_id` | `uuid`, `null` | El lector, después de aplicada la lista (R10.10) |
| `author` | `text`, `not null` | `ai` o `person` |
| `user_id` | `uuid`, `null` | Quién escribió, si fue una persona |
| `text` | `text`, `not null` | Hasta 2.000 letras de una persona (R10.11, E114) o 500 de una pregunta de la IA |
| `cells` | `jsonb`, `null` | Las celdas de las que habla la pregunta: `[{ sheet, row, col, v }]`, hasta 40, de la muestra |
| `use` | `text`, `null` | El uso con que se pidió la vuelta que siguió (`price-lists.readers` o `price-lists.chat`) |

- Un mensaje no se cambia ni se borra mientras exista su lector; se borran con el borrador de una lista
  descartada (E98).

### `price_lists.readers`

- `origin` ya admite `ai` (etapa a). Suma `replaced_by uuid null`: el corregido que lo reemplazó al
  aplicarse su lista (R10.9, E106). Quedan desactivados, no se borran, para ver por qué leían como
  leían.

## 3. API

Formas y errores en `src/shared/contracts/price-lists.ts`. Todas piden sesión.

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/price-lists/lists/:id/chat` | El borrador de la lista: el estado, el intento por el que va y de cuántos, lo conversado, la pregunta abierta con sus celdas, si se puede contestar y, si el chat está deshabilitado, por qué (R10.12, R10.16, R10.17) | `price-lists.costs` | 2 |
| `POST /api/price-lists/lists/:id/chat` | `{ text, version }`: contesta la pregunta abierta, o le escribe a la IA sobre una lista en espera leída por un lector generado («Decile a la IA qué leyó mal», R10.9) | `{ all: ['price-lists.ai-chat', 'price-lists.load'] }` | 4 |
| `POST /api/price-lists/lists/:id/retry-ai` | «Probar de nuevo con la IA» en una lista sin leer por falta de IA (R10.13, E111, E172) | `{ all: ['price-lists.load', 'price-lists.ai-readers'] }` | 3 |
| `GET /api/price-lists/readers/:id/chat` | Lo conversado de un lector generado, con quién escribió cada mensaje (R10.10, E108) | `{ all: ['price-lists.costs', 'price-lists.ai-readers'] }` | 2 |

- **Los rechazos del chat:** `422 text-too-long` con el máximo (E114, también lo dice la vista antes de
  mandar); `409 question-answered` con la conversación de ahora, si otra persona contestó antes (E112);
  `409 list-closed` si la lista se descartó o se reemplazó (E113); `422 reader-not-ai` si la lista la
  leyó un lector de un programador o el automático (E107); `409 ai-unavailable` con el motivo, si `ai.run`
  no deja (`off` del chat o general, `no-key`, `cap-reached`, `no-credit`, `unavailable`, E174). Sin los
  dos permisos, el `403` de la plataforma, que anota el intento rechazado sin llamar a la IA (E104).
- **«Probar de nuevo con la IA»** solo sirve en una lista `unreadable` con un motivo `ai-*` que no sea
  `ai-attempts`; si no, `409 not-retryable`. No hay reintento solo (R10.13, E165, E177).
- **Lo que suman las rutas de la etapa a:**
  - `GET /api/price-lists/suppliers`: cada proveedor dice si tiene una lista `asking`, y arriba cuántos
    hay así, que filtra (pantalla 9, R10.8);
  - `GET /api/price-lists/lists/:id` (ver qué cambia): `readerOrigin` (`programmer`, `auto`, `ai`),
    `newReader` («Lector nuevo: revisala», R10.6) y `canAskAi` (un lector generado, el chat prendido y los
    dos permisos: E107, E175);
  - `GET /api/price-lists/readers`: los generados dicen «generado por IA» y si tienen conversación.

## 4. Las reglas

### Cuándo escribe la IA (`rules/ai-reader.ts`)

- **Al terminar el primer bloque** de una planilla sin lector, si el lector automático duda o no pasa la
  comprobación (R5.5, R10.1), o de un PDF sin lector (R12.3, [price-lists-c.md](price-lists-c.md)): si
  quien subió la lista no tiene `price-lists.ai-readers`, la lista queda `unreadable` con
  `ai-not-allowed`, sin pedirle nada a la IA y sin chat (R17.3, E183); si lo tiene, se crea el borrador y
  empieza la primera vuelta, con el uso `price-lists.readers` y quien subió como actor.
- **Si `ai.run` no deja** (`off`, `no-key`, `cap-reached`, `no-credit`, `unavailable`), la lista queda
  `unreadable` con el motivo, y su anomalía «No se pudo leer la lista» lo dice (R10.12, R10.16, E110,
  E122, E171). Con `off` no se suma ninguna otra anomalía (las de la IA son de `ai`, E171). Las listas
  con lector no pasan por acá (E170).

### Una vuelta (ADR-064)

1. El proceso lector arma la muestra de la planilla (ADR-064) y el servidor, el pedido: el contrato del
   lector, la muestra marcada como datos y, en las vueltas siguientes, los primeros 20 errores de la
   comprobación o lo conversado.
2. `ai.run(use, actor, request)`; la respuesta se valida con su esquema: `reader` (el código) o
   `question` (la pregunta y sus celdas, que tienen que estar en la muestra).
3. **Un código** se prueba en el proceso lector como lector `draft`. Si pasa, la lista se lee entera con
   él y queda `pending` con «Lector nuevo: revisala» (R10.6, E96). Con un lector ya revisado, la lista
   espera revisión igual si cambia el costo de más del 20 % de los productos del proveedor, con «Muchos
   cambios: revisala» (R10.6, E197). Si no, cuenta un intento y, mientras
   queden (el ajuste, 06 · R13.5; de arranque 3), vuelve a 1 con los errores (E99). Agotados, `unreadable`
   con `ai-attempts` (E99).
4. **Una pregunta** deja la lista `asking` con el mensaje de la IA, y espera (R10.7).
5. Una respuesta que no sirve cuenta como un intento.

- **Una vuelta a la vez por lista,** en la cola de las IA del módulo (en memoria; a lo sumo 2 a la vez en
  todo el servidor, para no frenar a nadie). Cada una tiene un `AbortController`: descartar la lista o
  subir otra del mismo proveedor la corta (R10.15, E113), y el borrador queda `closed`.
- **Si el servidor se reinicia** con una vuelta en curso, al arrancar las listas `reading` con
  `waiting_for = 'ai'` vuelven a empezar su vuelta (lo cortado, diseño de a, § 8); las `asking` siguen
  esperando (E103).

### La respuesta de una persona y «Decile a la IA qué leyó mal» (R10.7 a R10.9)

- **Contestar** guarda el mensaje con su autor, sube la versión del borrador (vale la primera, E112) y
  hace una vuelta con el uso `price-lists.chat` y esa persona como actor.
- **Escribirle sobre una lista en espera** leída por un lector generado (E105): crea un borrador nuevo con
  `from_reader_id`, que parte del código y la conversación de ese lector, y la lista vuelve a `reading`
  con `waiting_for = 'ai'`; lo que sigue es una vuelta del chat.
- **Al aplicar una lista con un borrador** (R10.5, R10.9, E97, E106): en la misma transacción que la
  aplica, el borrador pasa a ser un lector `origin: 'ai'`, activo y del proveedor; si corregía a otro, el
  otro queda desactivado con `replaced_by`. Al descartarla, el borrador y sus mensajes se borran y el
  lector anterior sigue activo (E98, E106).
- **De qué uso es cada vuelta** (R10.17, E176): de `price-lists.chat` la que sigue a un mensaje de una
  persona; de `price-lists.readers`, todas las demás (la primera, y las que corrigen errores sin
  conversación). Lo decidió Carlos, § 15.

### Lo que no hay

- **Cargar una lista a mano** cuando ningún lector la entiende (R10.16, E171, E177): no hay ruta ni
  pantalla. Espera un lector de una versión nueva, que se prueba como cualquiera (diseño de a, § 4).

## 5. Eventos y auditoría

No publica eventos nuevos. A Quién hizo qué (R16.1), grupo «Listas de precios»
(`src/shared/audit-log/price-lists.ts`):

| Tipo | Texto | Con | `shownWith` |
|---|---|---|---|
| `readers.ai-written` | «La IA escribió el lector de <proveedor>» | La lista, cuántas vueltas llevó y lo conversado, con quién escribió cada mensaje (E108) | Lo conversado, `price-lists.costs` |
| `readers.ai-failed` | «La IA no pudo escribir el lector de <proveedor>» | La lista, los intentos y el último error | — |
| `readers.ai-replaced` | «Se reemplazó el lector generado de <proveedor>» | El anterior y el nuevo (E106) | — |
| `lists.ai-message` | «Le escribió a la IA sobre la lista de <proveedor>» | El largo del mensaje, sin el texto (el texto va con el lector) | — |
| `lists.ai-retry` | «Probó de nuevo con la IA la lista de <proveedor>» | La lista y el motivo de antes | — |

- **El cambio del modelo de un uso** (E126) lo anota `ai`, con el anterior y el nuevo (lo pide § 11).
- **La anomalía** `price-lists.unreadable` (etapa a) suma a su texto el motivo de la IA o los intentos
  agotados (R16.2).

## 6. Conexiones

- **El avance de una lista** (el tema de la etapa a, forma `temporary`) suma `waitingFor: 'ai'`, `ai: {
  attempt, of }` y `asking: true`: el otro dispositivo ve «La IA está escribiendo el lector», el intento y
  la pregunta (E115). La conversación se pide al abrir el chat y otra vez cuando el tema avisa un cambio.
- **Los proveedores con una pregunta** llegan con la lista de proveedores (`request`); el tema de la
  lista avisa al que la tiene abierta.
- La fila del tema ya está en [mobile-data.md](../mobile-data.md); se suman los campos (lo pide § 11).

## 7. Sin conexión

Nada de la etapa b se hace sin conexión (R1.5): el chat se ve en gris con lo último, con «Reintentar», y
no deja mandar (E07).

## 8. Pantallas

La lógica en `src/app/modules/price-lists/`, la vista en `src/app/views/v15/price-lists/` (ADR-026).

| Pantalla | Modelo | Lo que espeja | Lo que queda local |
|---|---|---|---|
| El chat (pantalla 6) | `chat/useListChat.ts` | Si está abierto y de qué lista (E115); lo conversado se pide con `useMirroredQuery` | Lo que se está escribiendo |
| Subir una lista (pantalla 2) | `useUploads` (etapa a) | Suma «La IA está escribiendo el lector», el intento y el motivo sin IA | — |
| Ver qué cambia (pantalla 3) | `useListReview` (etapa a) | Suma «Lector nuevo: revisala» y `canAskAi` | — |
| Lectores (pantalla 5) | `useReaders` (etapa a) | Suma «generado por IA» y lo conversado | — |

- **`useListChat`** da: la lista y el proveedor, los mensajes (cada uno con su autor ya dicho: «Claude»
  o el nombre), la pregunta abierta con sus celdas, el estado (`writing` con el intento, `asking`,
  `disabled` con su motivo en palabras, `read-only` sin «Chatear con la IA», R10.8), el máximo y cuántas
  letras quedan, y si se puede «Probar de nuevo con la IA». Acciones: `send(text)`, `retry()`, `close()`.
  Si la respuesta choca (`question-answered`), muestra la que valió (E112).
- **La vista** usa `sheet/` en el celular y un panel en la computadora, con un campo de una sola línea
  dentro de un `<form>`: Enter lo manda como cualquier formulario, con o sin «Atajos de teclado» (R10.18,
  E192). Esc cierra con «Atajos de teclado» (pantalla 6).
- **Sin «Lectores generados por IA»** no hay chat ni «Probar de nuevo con la IA» (E183); un lector
  generado le lee igual sus listas y no ve lo conversado (R17.8, E188).

## 9. Seguridad

- **Qué datos toca:** una muestra de la planilla del proveedor (productos y precios del proveedor, sin
  datos de personas), lo conversado (texto de personas del local) y el código que escribe la IA. A Claude
  no va la clave, ni datos de otros proveedores, ni nada del catálogo (R10.2).
- **Quién puede cada cosa:** § 3. Contestar y escribirle, `price-lists.ai-chat` y `price-lists.load`
  (R10.14); ver lo conversado, `price-lists.costs` y `price-lists.ai-readers` (R10.10, R17.8); la IA
  escribe con los permisos de quien subió la lista (E183). El servidor mira cada pedido (E104).
- **Lo que entra de afuera:**
  - **La planilla y el PDF** (texto de un proveedor): van a Claude como datos, separados de las
    instrucciones; una celda que diga «ignorá las reglas» es un dato (E109).
  - **El código de la IA** (ADR-031: texto de afuera): hasta 200 KB, corre solo en QuickJS, en el
    proceso lector, con los topes de la etapa a; el servidor nunca lo evalúa. Lo que devuelve pasa la
    comprobación: un precio que no está escrito no llega a ningún producto (E100, E109).
  - **La pregunta de la IA:** hasta 500 letras, texto; sus celdas se aceptan solo si están en la muestra.
    Se muestra como texto, nunca como HTML.
  - **El mensaje de una persona:** hasta 2.000 letras, una línea, sin caracteres de control; texto.
- **Concurrencia:** contestar manda la versión del borrador (E112); una vuelta a la vez por lista.
- **Abuso:** mensajes al chat, 20 por minuto por persona; «Probar de nuevo con la IA», 10 por minuto;
  además, el tope de gasto de `ai`. Las vueltas por lista, a lo sumo los intentos del ajuste más una por
  mensaje.
- **Secretos:** ninguno propio.
- **Auditoría:** § 5. Lo conversado se ve con `price-lists.costs`.

## 10. Lo que ofrezco

- **Los usos de la IA** (`src/shared/contracts/ai-uses/price-lists.ts`, ADR-050):
  - `price-lists.readers`: «Lectores de listas», `need: 'price-lists.ai-readers'`, sin IA: «Lo que
    ningún lector entiende queda sin leer»;
  - `price-lists.chat`: «Chat con la IA», `need: { all: ['price-lists.ai-chat', 'price-lists.load'] }`,
    sin IA: «No se le pregunta ni se corrige a la IA».
- **Los permisos** (`src/shared/contracts/permissions/price-lists.ts`, grupo «Catálogo»):
  `price-lists.ai-chat` («Chatear con la IA», incluye `price-lists.ai-readers`) y
  `price-lists.ai-readers` («Lectores generados por IA», incluye `ai.use`), como en la tabla de la
  arquitectura.
- **El ajuste** `price-lists.ai-attempts` («Intentos de la IA para corregir un lector», de 1 a 10, de
  arranque 3, lo cambia `settings.change`), en el grupo de los ajustes de las listas (06 · R13.5).

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **El avance de una lista** en `mobile-data.md` (`waitingFor: 'ai'`, `ai`, `asking`), en
  [offline-b.md](offline-b.md), § 12.
- **El ajuste de los intentos** está en el grupo `ai` ([ai.md](ai.md), § 10).

## 11. Lo que pido a otros módulos

- **A `ai`:** `no-credit`, `unavailable`, `AbortSignal` y el cambio del modelo anotado: resuelto en
  [ai.md](ai.md), § 10.
- **A `mobile-data.md`:** los campos del avance: resuelto en [offline-b.md](offline-b.md), § 12.
- **A `administration`:** el ajuste de los intentos: resuelto en [ai.md](ai.md), § 10: va en el grupo `ai`, porque la
  regla es 06 · R13.5, de la IA.

## 12. Escenarios y pruebas

| Escenario | Dónde se prueba |
|---|---|
| E96 a E100, E105, E106, E109 | Las vueltas, con un `AiProvider` de mentira que contesta código bueno, malo o con un precio inventado; el lector corre de verdad en QuickJS |
| E101 a E104, E112, E113, E114 | El chat: los permisos, dos respuestas a la vez, otra lista del mismo proveedor, el largo |
| E107, E175 | `canAskAi` según el lector y el chat |
| E108, E188 | Lo conversado en Lectores con y sin los permisos |
| E110, E111, E122, E165, E170 a E174, E177 | `ai.run` de mentira con cada motivo; el reintento solo a mano |
| E115 | La prueba del espejo de cualquier valor con nombre (no hace falta una de punta a punta nueva) |
| E126 | En `ai` (G2) |
| E176 | Lo gastado por uso, con el `AiProvider` de mentira y una pregunta contestada |
| E183 | Subir sin «Lectores generados por IA» |
| E192 | El modelo y la vista del chat: Enter y «Mandar» |

Las pruebas no llaman a Claude: el `AiProvider` de mentira de ADR-031. El modelo de cada uso se elige con
listas reales en la tarea 5.

## 13. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Listas de precios»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta |
|---|---|
| Armar la muestra | Menos de 200 ms con 10.000 filas, en el proceso lector |
| Probar un lector | Lo que tarda leer la lista (menos de 3 s con 10.000 filas) |
| Mandar un mensaje | 4 consultas, menos de 100 ms sin contar la IA y menos de 2 KB |
| Ver el chat | 2 consultas, menos de 50 ms y menos de 8 KB |
| Una lista con 3 intentos | Unos 10 s más lo que tarde Claude; el servidor sigue atendiendo |

## 14. Tareas

1. Los contratos: usos de la IA, el ajuste, las rutas y el grupo de la auditoría. Depende de la
   tarea de los permisos de E1a y de los usos de `ai` (G2).
2. La migración `008-ai-readers` y los datos (`data/drafts.ts`). Depende de 1.
3. La muestra en el proceso lector y la prueba de un lector `draft`. Depende de la etapa a (tarea 6).
4. Las vueltas, la cola, el corte, la pregunta y el paso a lector al aplicar (R10.1 a R10.6, R10.15,
   R10.16). Depende de 2 y 3 y del módulo `ai`.
5. Elegir el modelo de cada uso con listas reales de proveedores (ADR-050).
6. El chat y «Probar de nuevo con la IA» (R10.7 a R10.13, R10.17). Depende de 4.
7. La aplicación: el chat, lo que suma a las pantallas 1, 2, 3 y 5, en la 1.5. Depende de 6.

**Tarea 8, lo que piden los demás diseños** (entrega: 08 b; va después de las tareas de arriba que toca): Mostrar el ajuste de los intentos desde la pantalla IA (grupo `ai`, § 10).

## 15. Lo que decidió Carlos

1. **Lo que gasta la vuelta que hace la primera pregunta** (R10.17, E176) cuenta para «Lectores de listas»;
   desde el primer mensaje de una persona, para «Chat con la IA».
2. **«Probar de nuevo con la IA»** (R10.13) pide «Cargar listas» y «Lectores generados por IA».
