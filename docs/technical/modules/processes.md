# Diseño técnico · 17 · Procesos (`processes`)

Implementa [Zócalo 12](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/12-processes/rules.md)
(R1 a R8, E01 a E55) y lo que pone Ferrebress en el [capítulo 17](../../chapters/17-processes/rules.md)
(R6.1, E39, E41, E54). La maqueta final es la 1.5: `processes`, `process` y `process-editor`, en
[computadora](../../design/mockups/v15/desktop/processes/) y
[celular](../../design/mockups/v15/phone/processes/). Es un módulo genérico (arquitectura, «Lo
genérico y lo de la ferretería»): no nombra nada de la ferretería; los procesos del sistema se los da
la ferretería por un registro. El editor es aparte, para llevarlo a otros proyectos
([ADR-102](../adr/ADR-102-process-editor.md)).

## 1. Qué resuelve

- **Ver los procesos** publicados, buscarlos y bajarlos como PNG o PDF (Zócalo 12 · R1, R5.8).
- **Dibujarlos** en un editor de pasos, decisiones y flechas que se acomoda solo, con un borrador por
  proceso, «Deshacer» y «Rehacer», y la versión vigente que ven todos (R2 a R5).
- **Los procesos del sistema**, que trae la aplicación: se cargan solos, se actualizan si nadie los
  tocó y se esconden a quien no tiene el permiso del que dependen (R6; 17 · R6.1).
- **La idea técnica:** el dibujo es un dato chico (como mucho 300 cajas, unos 40 KB): se guarda
  entero, como JSON, en la fila del proceso, y cada cambio del editor manda el borrador entero con su
  número de versión. Las reglas del dibujo (qué es válido, cómo se acomoda, los colores de los roles)
  están una sola vez, en el paquete `packages/flow/`, que usan el servidor y la aplicación.

## 2. Entidades

Esquema `processes`, una sola tabla y una chica para los del sistema que se borraron.

### `processes.processes`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 que pone el servidor: un proceso se crea solo con conexión (arquitectura, «Los identificadores») |
| `name` | `text`, hasta 60 | El nombre (R2.1) |
| `name_key` | `text`, único | El nombre sin acentos ni mayúsculas (`searchKey` de `src/shared/search/`): el índice único hace cumplir R2.1 y E10 aunque dos lleguen a la vez |
| `purpose` | `text`, nulo, hasta 120 | Para qué es |
| `published` | `jsonb`, nulo | La versión vigente: el dibujo (`FlowGraph`, § 2.1). Nulo si nunca se publicó |
| `published_at`, `published_by` | `timestamptz`, `uuid`, nulos | Cuándo y quién publicó (R5.8 la pide en lo que se baja) |
| `draft` | `jsonb`, nulo | El borrador, si hay (R5.1) |
| `draft_version` | `integer`, `not null default 0` | Sube con cada guardado del borrador: con él se ve si otra persona lo cambió (R4.7) |
| `draft_saved_at`, `draft_saved_by` | `timestamptz`, `uuid`, nulos | Lo que se muestra («Guardado 9:41», «Hay un borrador de Marcos Paz») |
| `system_key` | `text`, nulo, único | Si viene con la aplicación, cuál (R6) |
| `system_version` | `integer`, nulo | La versión del dibujo de la aplicación que tiene la vigente |
| `adapted` | `boolean`, `not null default false` | Que el negocio lo cambió: deja de decir «Viene con la aplicación» y una versión nueva no lo pisa (R6.2, R6.3) |

- **Índices:** la clave; `name_key` único (R2.1); `system_key` único, parcial donde no es nulo
  (para la carga de los del sistema). La lista se ordena en memoria: son como mucho 500 (R7.3).
- **Ningún índice por fecha ni por persona:** nada se busca así.
- **Lo que deja de valer se borra:** publicar borra el borrador (`draft = null`); la vigente anterior
  queda solo en Quién hizo qué (R5.4, R7.1).

### `processes.system_removed`

| Columna | Tipo | Para qué |
|---|---|---|
| `system_key` | `text` PK | Un proceso del sistema que el negocio borró: no vuelve a cargarse con la versión siguiente (R6.2: se borran «como a cualquier proceso suyo») |

### 2.1 El dibujo, `FlowGraph` (en `packages/flow/`)

```ts
type FlowNode =
  | { id: string; kind: 'step'; text: string; who?: string; next: string | null }
  | { id: string; kind: 'decision'; text: string; answers: { label: string; to: string | null }[] };
type FlowGraph = {
  nodes: FlowNode[];                      // el primero es el comienzo (R3.2)
  roles: { who: string; color: RoleColor }[];   // el color fijo de cada rol (R3.4)
};
type RoleColor = 'red' | 'yellow' | 'green' | 'sky' | 'black';  // el esquema zod es este enum: nunca un
                                                                 // texto libre que llegue a un atributo del SVG
```

- **El color de un rol se guarda,** no se calcula del orden: el primer paso con un rol nuevo le da el
  primer color libre de los cinco, y ese color queda aunque se muevan o borren pasos (R3.4, E44, E49).
  Un rol que ya no usa ningún paso suelta su color al publicar. Un sexto rol no se puede elegir: la
  operación devuelve `too-many-roles` (R3.4). La maqueta calcula el color por orden; el código no.
- **Los topes de texto** (R3.5: 80 letras un paso o una pregunta, 30 quién lo hace y cada respuesta)
  son de la regla, no ajustes: van en `packages/flow/limits.ts`, con su porqué. El tope de cajas es
  un ajuste (§ 9) y las operaciones lo reciben.

## 3. API

Todas con sesión; las formas y los errores, en `src/shared/contracts/processes.ts`. Sin el permiso,
`permissions.require` rechaza sin cambiar nada y lo anota como intento rechazado (R1.4, E04, E05). Los
identificadores de la dirección se validan con `uuidParams`.

| Ruta | `Need` | Recibe | Devuelve | Errores | Consultas |
|---|---|---|---|---|---|
| `GET /api/processes` | `processes.view` | — | Cada proceso que la persona puede ver (§ 3.1): `id`, `name`, `purpose`, `publishedAt`, `fromApp` (del sistema y sin adaptar); con `processes.draw`, también los que nunca se publicaron y `hasDraft`; con `processes.draw`, `count` y `max` (el tope) | — | 1 |
| `POST /api/processes` | `processes.draw` | `{ name }` | `{ id }` (201): nace con un borrador vacío y sin vigente (R2.2) | `name-taken` (409, E10), `process-cap` (409, R2.5, E13), `name-required`, `name-too-long` (422) | 2: contar y crear en una transacción con bloqueo de la tabla, así dos a la vez no pasan el tope |
| `GET /api/processes/:id` | `processes.view` | — | La vigente (`graph`, `publishedAt`, `publishedBy` con su nombre), `fromApp`, `adapted`; con `processes.draw`, además si hay borrador, de quién y cuándo, y si la aplicación trae otro dibujo (`appHasOther`, R6.3). Sin `processes.draw` y sin vigente, `404`, igual que uno que no existe (E09, E30) | `404` | 1 |
| `PATCH /api/processes/:id` | `processes.draw` | `{ name?, purpose? }` | El proceso | `name-taken`, `name-too-long`, `purpose-too-long` | 2 |
| `DELETE /api/processes/:id` | `processes.draw` | — | `204` (R2.4, E12) | — | 2: leer lo que tenía (para la auditoría) y borrar; si es del sistema, también `system_removed` |
| `GET /api/processes/:id/draft` | `processes.draw` | — | `{ graph, version, savedAt, savedBy }`. Sin borrador, la vigente con `version: 0`, sin guardar nada: el borrador nace con el primer cambio (R5.3, E29) | — | 1 |
| `PUT /api/processes/:id/draft` | `processes.draw` | `{ graph, baseVersion }` | `{ version, savedAt }` | `draft-changed` (409) con `{ graph, version, savedBy, savedAt }`: otra persona lo cambió (R4.7, E27); `flow-invalid` (422) con qué regla del dibujo no se cumple (un texto largo, E21; el tope de cajas, E22; un sexto rol) | 1: `update … where draft_version = :base returning`; si no devuelve fila, otra para leer el que quedó |
| `POST /api/processes/:id/publish` | `processes.draw` | `{ baseVersion }` | `{ publishedAt }` | `draft-changed`; `incomplete` (422) con la lista de lo que falta, cada cosa con el `id` de su caja (R5.5, E32) | 2 |
| `DELETE /api/processes/:id/draft` | `processes.draw` | — | `204` (R5.6, E33) | `never-published` (409): ahí se borra el proceso (E34) | 2 |
| `GET /api/processes/:id/app-drawing` | `processes.draw` | — | El dibujo que trae la aplicación de un proceso del sistema adaptado (R6.3): se mira en el editor y «Tomarlo como borrador» lo manda con `PUT …/draft` | `404` si no es del sistema | 0: sale del registro, en memoria |

- **El servidor valida el dibujo con la misma función que el editor** (`validateFlow` de
  `packages/flow/`), así lo que la pantalla deja hacer es lo mismo que el servidor acepta: forma (Zod),
  topes de texto, tope de cajas, roles, flechas a cajas que existen, ids únicos. «Completo para
  publicar» (R5.5) es otra función del mismo paquete, `missingToPublish`, que devuelve la lista.
- **El cuerpo de `PUT …/draft`** tiene un tope de 64 KB (`readBody`): 300 cajas con todos sus textos
  entran de sobra.
- **Un borrador ajeno nunca se da** a quien no tiene `processes.draw`, ni por fuera de la pantalla
  (R1.4, E04): las rutas del borrador piden el permiso, y `GET /api/processes/:id` no lo nombra sin él.

### 3.1 Qué procesos ve cada uno

`visibleProcesses(rows, can, systemDefs)`, en `rules.ts`, pura:

- Sin `processes.draw`, solo los que tienen vigente (R5.2, E01).
- **Un proceso del sistema cuyo registro pide un permiso** (`need`) no aparece a quien no lo tiene,
  tampoco el adaptado (Zócalo 12 · R6.5; 17 · R6.1, E54). Lo mismo vale para abrirlo, su borrador y
  bajarlo: todas las rutas de un proceso pasan por la misma función (`404` si no se ve).
- Orden alfabético con `localeCompare('es', { sensitivity: 'base' })` (R1.1).

## 4. Los procesos del sistema

- **Los registra la ferretería** al armar el servidor (`src/server/assembly/processes.ts`), con
  `processes.system.register(def)`:

  ```ts
  type SystemProcessDef = { key: string; name: string; purpose: string; version: number;
                            need?: Need; graph: FlowGraph };
  ```

  Los dibujos son archivos JSON de la ferretería (`src/server/assembly/processes/<key>.json`), que se
  dibujan en la etapa 5 con el manual (17 · R6.1). Hasta entonces el registro está vacío y Procesos
  arranca vacía (R6.4, E42). Los cinco de Ferrebress: `sell`, `charge`, `close-register`,
  `receive-goods` y `count`, este con `need: 'stock-counts.use'` (17 · R6.1).
- **Al arrancar,** `syncSystemProcesses` (una transacción, una consulta para leer los del sistema y una
  por cada uno que cambia):
  - **Uno que no está** y no figura en `system_removed`: se crea como vigente, con
    `system_version` y sin borrador (R6.2, E39).
  - **Uno sin adaptar con una versión más nueva:** se reemplaza la vigente (R6.3, E41: «Cobrar»). Si
    tenía un borrador, queda.
  - **Uno adaptado:** no se toca; `appHasOther` sale de comparar su `system_version` con la del
    registro (E41: «Vender», con «Ver el que trae la aplicación»).
  - Si el nombre del registro ya lo usa un proceso del negocio, se carga con « (de la aplicación)» al
    final, para no romper R2.1.
  - Lo que hace el servidor solo va a Quién hizo qué como del sistema (`processes.system-loaded`,
    `processes.system-updated`).
- **Qué es «adaptar»:** publicar un dibujo, cambiar el nombre o cambiar para qué es (E40). Ver la
  pregunta 1 de § 13.

## 5. Eventos y auditoría

`processes` no publica eventos para otros módulos ni escucha ninguno. Su grupo de la auditoría
(`src/shared/audit-log/processes.ts`, sin importes, así que sin `shownWith`):

| Acción | Cuándo | Qué guarda |
|---|---|---|
| `processes.created` | Crear (R7.1) | El nombre |
| `processes.renamed` | Cambiar el nombre o para qué es | Lo anterior y lo nuevo |
| `processes.published` | Publicar | El dibujo que había y el que quedó (E31) |
| `processes.draft-discarded` | Descartar el borrador | El nombre |
| `processes.deleted` | Borrar | El dibujo vigente y el borrador que tenía (E12) |
| `processes.system-loaded`, `processes.system-updated` | Al arrancar, del sistema | El nombre y la versión |

- **Los cambios del borrador no se anotan** (R7.1, E38): `PUT …/draft` no llama a `record`.
- **Bajar no se anota:** es mirar y pasa en el dispositivo (R7.1).
- Los rechazos por permiso, los anota `permissions.require`, como en toda ruta.
- Este capítulo no suma anomalías (R7.2).

## 6. Conexiones

Nada de `realtime`: el capítulo no pide ver al instante lo que publica otra persona. El choque de dos
personas en el mismo borrador se ve al guardar (`draft-changed`), que es lo que pide R4.7. Con el
celular y la computadora vinculados, el espejo copia la pantalla y el editor (§ 8.4).

## 7. Sin conexión

Procesos necesita conexión (R1.5; Zócalo 08 · R4.2). No registra comandos ni partes de la copia.

- **Lo último que se vio** es lo que trajo `useMirroredQuery` en la memoria de la pestaña: sin conexión,
  la pantalla lo muestra gris, con la hora en que llegó y «Reintentar» (E06, E48). **No se guarda en el
  dispositivo:** un dispositivo sin «Trabajar sin conexión» no guarda nada del negocio
  (Zócalo 08 · R4.5). Ver la pregunta 2 de § 13.
- **Bajar el PNG anda sin conexión** (E47): se arma en el dispositivo con lo que está en memoria (§ 8.3). La
  vista lo deja encendido porque el modelo lo marca (`download.worksOffline`). El PDF lo arma el servidor:
  sin conexión se ve apagado con «Sin conexión».

## 8. Pantallas

Los modelos, en `src/app/modules/processes/`; las vistas, en `views/v15/processes/`. Más → Procesos se
registra en `src/app/assembly/menu.ts` con `need: 'processes.view'` (R1.3, E02); el registro lo hace la
ferretería porque el marco no conoce las partes. Sin el permiso, la dirección muestra «Sin permiso» del
marco.

### 8.1 Más → Procesos (`useProcessList`, pantalla 1)

- **Datos:** `rows` (nombre, para qué es, cuándo se publicó y las marcas: `fromApp` «Viene con la
  aplicación», con `processes.draw` `neverPublished` «Sin publicar» y `hasDraft` «Borrador con cambios»),
  `query`, `count`/`max` para quien dibuja, `empty` (vacía, con o sin «Crear el primero», E42),
  `offline` (gris con la hora).
- **El buscador filtra en el modelo,** sin pedir nada: compara con `searchKey` el nombre y para qué es
  (R1.1, E08). La lista entera ya llegó (como mucho 500 filas cortas).
- **Acciones:** `open(id)`; `create(name)`, con `canCreate` (con `processes.draw`): el nombre repetido
  vuelve en el lugar (`name-taken`), el tope dice por qué (`process-cap`, E13), y al crear abre el
  editor.
- **Lo espejado:** la dirección, lo escrito en el buscador (`processes.query`) y la lista
  (`useMirroredQuery`). **Local:** ninguna.
- **Teclado:** `shortcuts/processes.ts`: crear, ir al buscador, ↑ ↓ sin salir del buscador, Enter abre
  (Zócalo 12, pantalla 1). Las letras, en `shortcuts/keys.ts` del módulo.

### 8.2 El proceso (`useProcess`, pantalla 2)

- **Datos:** el nombre, para qué es, cuándo se publicó, el dibujo acomodado (`layout`), los roles con
  su color, `draftNote` («Hay un borrador de Marcos Paz, ayer 18:20», con `processes.draw`), `zoom`.
- **Acciones:** `download('png' | 'pdf')`; con `processes.draw`: `draw()` (al editor), `rename`,
  `setPurpose` (con `save-choice.ts`: se guardan al cambiar, con «Deshacer» 5 s, R2.3, E11) y `remove()`
  (diálogo «Borrar “Abrir el local”», R2.4, E12). Las «Otras cosas»: cambiar el nombre, para qué es y
  borrar.
- **Lo espejado:** la dirección, lo abierto encima, el zoom y el desplazamiento del dibujo. **Local:**
  ninguna.
- **Teclado:** las flechas recorren el dibujo siguiendo sus flechas (el paquete da `neighbors(graph,
  id, direction)`); letras para bajar y para dibujar; + y − (R4.6).

### 8.3 El dibujo, bajar y el zoom

- **La pieza `ui/flow/`** (genérica, de la vista) dibuja en SVG lo que da `layoutFlow(graph)` del
  paquete: cajas, rombos, flechas con su respuesta, la vuelta de una flecha que sube (E20), cada paso
  con el color de su rol y la lista de roles. **Lo escrito va siempre como texto** de JSX: nunca se
  arma HTML ni SVG con texto (R3.6, E28; `pnpm lint`).
- **Acomodar** (R3.3, E15): capas por el camino más largo desde el comienzo, sin las flechas que
  vuelven, y en cada capa el orden de sus padres; es una función pura del paquete y da el mismo dibujo
  en el celular y en la computadora (ADR-102).
- **El zoom** (R4.6, E55): «+» y «−» siempre a la vista, la rueda del mouse y pellizcar; es un valor
  del modelo (`zoom`, de 0,25 a 2) que la vista aplica con `transform`. Recorrer, con el
  desplazamiento del contenedor.
- **Bajar** (R5.8, E36, E37): `exportFlow(graph, { title, publishedAt, draft })` del paquete arma el SVG
  con `createElementNS` y `textContent` (lo escrito sigue siendo texto, E28), lo pasa a un `canvas` y
  entrega el PNG (lo entrega `platform/server/download.ts`). **El PDF es la clase de documento
  `processes.flow`** de [documents.md](documents.md) (`need: 'processes.view'`; el borrador, con
  `processes.draw`; sin enlace): se arma en el proceso de los documentos del servidor (`platform/workers/`,
  revisión de performance, F3) con pdfmake, que dibuja las cajas y las flechas de `layoutFlow` con sus figuras
  y lo escrito como texto de pdfmake, nunca como un SVG armado con texto (ADR-102). Los dos llevan el nombre,
  quién hace cada paso y la fecha de publicación; el borrador sale con «Borrador» arriba. El archivo se llama
  con el nombre del proceso.

### 8.4 El editor (`useProcessEditor`, pantalla 3)

- **El estado** es una máquina pura (`state.ts`): `{ graph, version, selected, past, future, saving,
  error, conflict, showing: 'draft' | 'published' | 'app' }`, con acciones con nombre. Cada operación
  del dibujo es una función pura de `packages/flow/` (`addAfter`, `addAtEnd`, `addDecisionAfter`,
  `editText`, `setWho`, `addAnswer`, `renameAnswer`, `removeAnswer`, `retarget`, `moveBefore`,
  `moveAfter`, `remove`, `removeDecision`) que devuelve el dibujo nuevo o por qué no se puede
  (`too-long`, `node-cap`, `too-many-roles`, `decision-not-movable`):
  - mover cambia el lugar con el de al lado sin tocar las flechas, y una decisión no se mueve (R4.1,
    E45);
  - agregar después de una decisión pide la respuesta (`needsAnswer`, «¿Después de qué respuesta?»,
    R4.1, E46);
  - borrar un paso une lo de antes con lo de después (R4.2, E18); borrar una decisión dice cuántos
    pasos se van con ella (`removalCount`) y pide confirmar («Borrar la decisión y sus 4 pasos», E19);
  - una decisión nueva nace con «Sí» y «No» (E16); quitar una respuesta deja el borrador incompleto
    (E17);
  - al escribir quién lo hace se ofrecen los roles del dibujo.
- **Deshacer y Rehacer** (R4.4, E23): `past` y `future` guardan dibujos enteros desde que se abrió el
  editor (como mucho 100, `settings.ts`); deshacer también se guarda.
- **Guardar solo** (R4.3, E26): como mucho un guardado en vuelo; los cambios se juntan y sale el último
  dibujo 1 s después del último toque, o al salir del editor. Mover diez cajas seguidas es un pedido, no
  diez. Se ve «Guardado 9:41». Si falla,
  el dibujo sigue en la pantalla, dice que no se guardó y ofrece «Reintentar».
- **Si otra persona lo cambió** (`draft-changed`, R4.7, E27): el cambio no se guardó; el modelo
  muestra quién y cuándo, y el borrador como quedó (`conflict`), y sigue desde ahí. Lo que tenía en
  `past` se descarta: era de otro borrador.
- **Lo que falta para publicar** (R5.5, E32): `missingToPublish(graph)` en cada cambio; cada cosa
  lleva a su caja (`select(id)`). «Publicar» está apagado mientras falte algo, diciendo qué; con todo,
  «Listo para publicar». Publicar confirma «Publicar: lo van a ver todos» (R5.4, E31).
- **Ver la vigente** (R5.7, E35) y **ver el que trae la aplicación** (R6.3) cambian `showing` sin
  perder el borrador; «Tomarlo como borrador» lo pone como borrador (un cambio más, que se deshace).
- **Descartar el borrador** (R5.6, E33) o, si nunca se publicó, **borrar el proceso** (E34).
- **El contador** «42 de 60» (R3.5); el tope de cajas llega con la lista (`max`).
- **Lo espejado** (R1.6, E07): la dirección, lo abierto encima, `selected`, `showing`, el zoom y **el
  dibujo en curso** (`processes.editor.graph`, con su versión): el celular ve lo que se agrega en la
  computadora. Guarda solo el lado donde se hizo el cambio: la acción guarda, el espejo solo copia.
  **Local:** `past` y `future` (son del dispositivo donde se editó), y el foco.
- **Teclado:** `shortcuts/process-editor.ts`: las flechas siguen las flechas del dibujo, Enter cambia
  lo elegido, Alt + P agrega un paso, Alt + D una decisión, Alt + B borra, Alt + U publica, Alt + ↑ ↓
  mueve, y los de siempre para deshacer y rehacer (R4.5, E24, E50). Sin el permiso «Atajos de
  teclado», nada de esto (R8.3).
- **En el celular** (E25): tocar una caja abre su hoja con «Cambiar», «Agregar después», «Mover» y
  «Borrar»; nada se arrastra. Es la misma lista de acciones del modelo; la vista elige la hoja.

### 8.5 Textos

En `processes/texts.ts`, forma corta y larga, iguales en los dos dispositivos: los de la maqueta y los
de cada error.

## 9. Administración

Registra en `src/shared/contracts/settings/processes.ts`, en el grupo «Mejoras y errores y procesos»,
`edition: 'full'`, `see` y `change` como cualquier ajuste (Zócalo 06 · R22.3, R22.4):

| `id` | Qué | Rango | Arranque |
|---|---|---|---|
| `processes.max-processes` | Cuántos procesos puede haber (R2.5) | 1 a 500 | 50 |
| `processes.max-nodes` | Cuántos pasos y decisiones por dibujo (R3.5) | 10 a 300 | 60 |

Bajar un tope no borra nada (R7.3, E43): `validateFlow` mira el tope solo cuando el cambio **suma**
cajas, así un dibujo de 55 con el tope en 40 se sigue pudiendo cambiar y publicar, pero no crecer.

## 10. Seguridad

- **Qué datos toca:** nombres y dibujos de procesos, que escribe el negocio; quién publicó y quién
  guardó el borrador. Ningún dato personal de afuera ni importe.
- **Quién puede cada cosa:** ver, con `processes.view`; todo lo demás, con `processes.draw`, que lo
  incluye (R1.2, E03). Un proceso del sistema con `need` no se ve ni se baja sin ese permiso. El
  servidor controla cada pedido.
- **Qué entra de afuera:** el nombre, para qué es y el dibujo. Se limpian con `cleanText` (`src/shared/text/`, sin caracteres de control ni invisibles) y se validan con Zod y `validateFlow`:
  largos, cantidad de cajas, ids con forma fija (hasta 12 letras y números), flechas solo a cajas que
  existen, sin campos de más. El cuerpo tiene tope. Lo escrito se muestra siempre como texto, en la
  pantalla, el PNG y el PDF (R3.6, E28); una prueba lo intenta en los tres.
- **Concurrencia:** el número de versión hace que un guardado viejo no pise uno nuevo (R4.7).
- **Secretos:** ninguno.
- **Auditoría:** § 5.

## 11. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Lo de Administración y lo genérico»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- `GET /api/processes`: 1 consulta, menos de 10 ms, unos 6 KB con 50 procesos.
- `GET /api/processes/:id` y `…/draft`: 1 consulta, menos de 10 ms, de 2 a 40 KB (el dibujo).
- `PUT …/draft`: 1 consulta, menos de 15 ms; sube el dibujo entero, de 2 a 40 KB por cambio, solo
  mientras alguien dibuja (no es un pedido automático: lo provoca cada toque).
- Acomodar y dibujar 300 cajas: menos de 30 ms en la notebook del local. El PDF, con la meta de un PDF de
  una página del proceso de los documentos ([documents.md](documents.md), § 9).
- El código del editor se baja recién al abrir Procesos (`platform/lazy.ts`): no suma al arranque.

La revisión de performance (3b) puede cambiar estas metas.

## 12. Lo que ofrezco

- **Fachada:** `processes.system.register(def)` para la ferretería. Nada más: nadie llama a
  `processes`.
- **Registros que lleno:** permisos (`src/shared/contracts/permissions/processes.ts`:
  `processes.view` y `processes.draw`, que incluye al primero, en el grupo «Procesos»); el documento
  `processes.flow` (§ 8.3); ajustes (§ 9);
  grupo de la auditoría (§ 5); la opción Más → Procesos en el menú (la registra la ferretería).
- **El paquete `packages/flow/`** (ADR-102), que cualquier otro proyecto puede usar.
- **La pieza `views/v15/ui/flow/`**, genérica.
- **Al manual** ([manual.md](manual.md), § 12.6): el capítulo «Procesos» (`processes`), con el ícono
  `workflow`, el de la maqueta.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Los cinco procesos del sistema** se registran en `src/server/assembly/processes.ts`, con su `need`
  (`count` con `stock-counts.use`), y Más → Procesos en `src/app/assembly/menu.ts` ([la arquitectura](../architecture.md), «Los registros»).
- **`packages/flow/`** está en la arquitectura («Fuera de `src/`») y en los genéricos de `pnpm imports`.

## 13. Lo que pido a otros módulos y lo que decidió Carlos

**A otros módulos:**

- **Al armado del servidor:** los cinco procesos con su `need` y Más → Procesos: resuelto en
  [processes.md](processes.md), § 12 y [la arquitectura](../architecture.md), «Los registros».
- **A `frame` y `keyboard-shortcuts`:** las flechas de esta pantalla: resuelto en [keyboard-shortcuts.md](keyboard-shortcuts.md), § 10
  (`arrows: 'screen'`).
- **A la base:** `packages/flow/`: resuelto en [la arquitectura](../architecture.md), «El código» y «Lo genérico y lo de la ferretería».

**Lo que decidió Carlos:**

1. **«Adaptar» un proceso del sistema** (Zócalo 12 · R6.2, E40) es cualquier cambio: publicar un dibujo,
   cambiar el nombre o para qué es. Desde ahí es del negocio y no recibe el dibujo nuevo de la aplicación.
2. **Lo último que se vio de un proceso, sin conexión** (Zócalo 12 · R1.5, E48) vive solo en la memoria de la
   pestaña: anda mientras la aplicación siga abierta; al recargar sin conexión, la pantalla común de sin
   conexión.

## 14. Escenarios y pruebas

| Escenarios | Prueba |
|---|---|
| E01, E02, E04, E05, E09, E30, E54 (17), E52 y E53 (sin el permiso, como dice 02 · R9.3) | Rutas del servidor con cada permiso y sin sesión (`processes.test.ts`); `visibleProcesses` |
| E03 | El catálogo de permisos cerrado (prueba de `src/shared/assembly/`) |
| E06, E47, E48; 17 · E57 | Modelo de la lista y del proceso sin conexión (lo último que se vio sigue y el PNG se baja; al recargar, la pantalla común de sin conexión); captura con la pantalla gris |
| E07 | Modelo del editor con el espejo de prueba |
| E08, E42 | Modelo de la lista; captura de la vacía, con y sin permiso |
| E10 a E13, E43 | Rutas: nombre repetido (también dos a la vez), cambiar el nombre, borrar con su auditoría, el tope, bajar el tope |
| E14 a E22, E44 a E46, E49 | Unitarias de `packages/flow/` (operaciones, colores, topes, validación) |
| E23, E25, E26, E27, E35 | Modelo del editor (`useProcessEditor`) con la API de mentira; E25 también en captura del celular |
| E24, E50 | Unitarias de `shortcuts/process-editor.ts` y una de punta a punta en la computadora |
| E28 | La pieza `ui/flow/`, `exportFlow` (el PNG), el `render` de `processes.flow` (el PDF) y la ruta, con `<script>` |
| E29, E31 a E34, E36 a E38 | Rutas (borrador, publicar, descartar, auditoría) y `exportFlow` |
| E39, E40, E41 (Zócalo y 17); 17 · E56 | `syncSystemProcesses` con dos versiones del registro; un proceso del sistema al que solo se le cambió el nombre deja de decir «Viene con la aplicación» y la versión nueva no lo pisa |
| E55 | Modelo del zoom y captura; pellizcar, en la prueba de punta a punta del celular |
| E51 | No aplica en esta etapa: no hay extensiones que desinstalar (02 · R9.6) |
| Seguridad | Un dibujo con flechas a cajas que no existen, ids raros, campos de más o 70 KB se rechaza; un borrador viejo no pisa uno nuevo |
| Metas | La prueba de las rutas cuenta las consultas |

## 15. Tareas

1. `packages/flow/`: el tipo del dibujo, las operaciones, `validateFlow`, `missingToPublish`, los
   colores de los roles, `layoutFlow`, `neighbors` y sus pruebas (E14 a E22, E44 a E46, E49).
2. `packages/flow/export`: el SVG y el PNG, con la prueba de E28. Depende de 1.
   El PDF: la clase `processes.flow` con su `render` (pdfmake, con `layoutFlow`), en el servidor, con la
   prueba de E28. Depende de 1, 3 y de `documents` ([documents.md](documents.md), tarea 1).
3. `[P]` El servidor: la migración, `rules.ts` (`visibleProcesses`), `data.ts`, las rutas, la
   auditoría y los ajustes (los permisos, del catálogo de la base). Depende de 1.
4. El registro de los procesos del sistema y `syncSystemProcesses`. Depende de 3.
5. `[P]` La aplicación: `api.ts`, `state.ts` del editor, los tres modelos, los textos y los atajos.
   Depende de 1 y de los contratos de 3.
6. La pieza `ui/flow/` y las tres pantallas de la 1.5, con sus capturas en claro y oscuro. Depende de
   2 y 5, y de la base de la 1.5 (E1a).
7. La prueba de punta a punta (el editor con el teclado y pellizcar en el celular) y la fila de
   `what-needs-internet.md` de Zócalo, si cambia. Depende de 6.
8. Los dibujos de los cinco procesos del sistema, en la etapa 5. Depende de 4.
9. Las revisiones del código y de seguridad.

**Tarea 10, lo que piden los demás diseños** (entrega: 17; va después de las tareas de arriba que toca): Registrar los cinco procesos en `src/server/assembly/processes.ts` y sumar `packages/flow/` a `pnpm imports` (§ 12).

