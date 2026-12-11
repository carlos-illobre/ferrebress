# Diseño técnico · La IA (`ai`)

Implementa 06 · R13: la pantalla IA, la clave, los interruptores, el modelo de cada uso, el tope y lo
gastado, el tope por persona y por día, los cinco usos y los intentos de la IA para corregir un lector. Sigue el [ADR-031](../adr/ADR-031-ai-module.md) y el [ADR-030](../adr/ADR-030-business-secrets.md),
con el [ADR-050](../adr/ADR-050-ai-settings-and-uses.md). La pantalla es la 1.5
([computadora](../../design/mockups/v15/desktop/ai-settings/), [celular](../../design/mockups/v15/phone/ai-settings/)).
El módulo es nuevo.

## 1. Qué resuelve

| Reglas | Escenarios |
|---|---|
| La pantalla, el interruptor general y el de cada uso, apagar desde el próximo pedido (06 · R13.1, R13.7 a R13.11) | 06 · R13 y E83, E84, E86, E87, E88, E90 |
| La clave: cargarla, cambiarla, quitarla y probarla, solo con «Cambiar la clave de la IA»; nunca se vuelve a mostrar (06 · R13.2, R13.13, R13.14) | 06 · E62, E63, E116 a E120, E125 |
| El modelo de cada uso (06 · R13.3) | 06 · E126 |
| El tope, lo gastado y el aviso al 80 % (06 · R13.12, R13.15 a R13.18) | 06 · E121 a E124, E89 |
| Quién hizo qué y las anomalías de la IA (06 · R13.6, R13.19) | 06 · E85 |
| El tope por persona y por día, además del del mes (06 · R13.4) | 06 · E110 |
| La pantalla con el permiso de la IA, sin «Administración completa» (06 · R13.20; 02 · R9.2) | 06 · E104, E105 |
| Los cinco usos de Ferrebress y los intentos para corregir un lector (06 · R13.5, R13.7) | 06 · E83, E90 (los usos los prueba cada dueño) |

**La idea técnica:** una sola puerta, `ai.run(use, actor, request)`, que todos los usos atraviesan:
mira el permiso del uso, los interruptores, la clave y los dos topes; reserva el gasto máximo antes de
llamar, en una transacción que no deja pasar ni el tope del mes ni el de la persona en el día; llama al adaptador; y ajusta lo gastado con lo que contestó el
proveedor. Los interruptores, los modelos y el tope son ajustes de Administración (ADR-050); `ai` es dueño
de la clave, de lo gastado y de la puerta.

## 2. Entidades

### `ai.key` (migración `001-ai`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `smallint`, clave, `check (id = 1)` | Hay una sola clave |
| `sealed` | `bytea`, `not null` | La clave cifrada con `platform/secrets.ts` (ADR-030) |
| `last4` | `text`, `not null` | Sus últimos 4 caracteres, lo único que se muestra (06 · R13.14) |
| `state` | `text`, `not null` | `untested`, `works`, `rejected` (la clave no vale), `no-credit` o `unreachable`: el último resultado de un pedido o de «Probar» |
| `loaded_by`, `loaded_at` | `uuid`, `timestamptz` | Quién y cuándo la cargó |
| `version` | `integer`, `not null` | Para que dos cambios a la vez no se pisen |

Sin fila, no hay clave (06 · R13.17). Quitarla borra la fila (06 · R13.2): nada de ella queda en la base.

### `ai.months`

| Columna | Tipo | Para qué |
|---|---|---|
| `month` | `date`, clave | El primer día del mes, en la zona del negocio (06 · R13.12) |
| `spent_micro_usd` | `bigint`, `not null` | Lo gastado en el mes, en millonésimos de dólar |
| `reserved_micro_usd` | `bigint`, `not null` | Lo reservado por los pedidos que están en camino |

### `ai.person_days`

| Columna | Tipo | Para qué |
|---|---|---|
| `day` | `date` | El día del negocio |
| `user_id` | `uuid` | La persona que pidió (06 · R13.4) |
| `spent_micro_usd` | `bigint`, `not null` | Lo que gastó ese día, entre todos sus usos |
| `reserved_micro_usd` | `bigint`, `not null` | Lo reservado por sus pedidos en camino |

- **Clave:** `(day, user_id)`: la reserva busca una fila por su clave. Al cambiar el día del negocio se
  borran las filas de los días anteriores a ayer: solo sirven para el tope del día.
- **Lo que la IA hace sola** (el actor es el sistema, como corregir un lector que ninguna persona pidió en
  ese momento) no tiene fila: no cuenta para ninguna persona (R13.4).

### `ai.spend` (ADR-031)

| Columna | Tipo | Para qué |
|---|---|---|
| `month` | `date` | El mes |
| `use` | `text` | El uso (`price-lists.readers`) |
| `micro_usd` | `bigint` | Lo gastado por ese uso en el mes (06 · R13.7, E90) |
| `calls` | `integer` | Cuántos pedidos salieron |

- **Clave:** `(month, use)`. Lo gastado por uso de un uso que se saca sigue en la tabla y no se muestra.
- **Sin más índices:** un mes son seis filas; la pantalla lee las del mes en curso por la clave.
- **Al arrancar,** `reserved_micro_usd` vuelve a 0 en todos los meses y en todos los días de
  `ai.person_days`: un pedido en camino no sobrevive a
  un reinicio.

### Los ajustes (en `administration.settings`, ADR-050)

| Clave | Valor | Arranque | Valida |
|---|---|---|---|
| `ai.enabled` | El interruptor general | `true` | Booleano (06 · R13.7) |
| `ai.cap` | El tope del mes, en dólares | 20 | Entero de 1 a 500 (06 · R13.12, E124) |
| `ai.person-day-cap` | El tope por persona y por día, en dólares | 2 | Entero de 1 a 100 (06 · R13.4); lo cambia quien tiene `settings.change`, como los demás (06 · R13.4) |
| `ai.use.<id>.enabled` | El interruptor de cada uso | `true` | Booleano |
| `ai.use.<id>.model` | El modelo de cada uso | El `model` de su `AiUseDef` | Uno de la lista del adaptador (06 · R13.3) |

Los declara `src/shared/contracts/settings/ai.ts` a partir del registro de los usos, con `see: 'ai.use'`,
`change: 'settings.change'` y `edition: 'simple'`: la pantalla IA llega con el permiso de la IA aunque no
esté «Administración completa» (06 · R13.20). El de los intentos para corregir un lector (06 ·
R13.5, 1 a 10, 3) lo declara `price-lists` en el grupo `ai`, y la pantalla IA lo muestra en «Tope y
intentos».

## 3. API

Todas piden sesión. Formas y errores en `src/shared/contracts/ai.ts`.

| Ruta | Qué hace | Permiso | Consultas |
|---|---|---|---|
| `GET /api/ai` | La pantalla: los ajustes con su valor y su versión, lo gastado en el mes en total y por uso, la lista de modelos y de la clave solo `{ last4, state, loadedAt }` | `ai.use` (02 · R9.2) | 2 (el mes y lo gastado por uso) más la de la clave |
| `PUT /api/ai/key` | `{ key, version }`: cargarla o cambiarla | `ai.key` y confirmar que es la persona (Google en la computadora, la huella en el celular, ADR-030) | 1 |
| `DELETE /api/ai/key` | `{ version }`: quitarla | `ai.key` y confirmar que es la persona | 1 |
| `POST /api/ai/key/test` | «Probar»: un pedido mínimo con la clave guardada | `ai.key`; 5 por minuto | 1 más el pedido al proveedor |

- **Cambiar un interruptor, un modelo o el tope** es `POST /api/administration/settings/:key`, la misma
  ruta de cualquier ajuste (06 · R2), con su versión, su `409 setting-changed` y su «Deshacer» (06 · R13.11,
  E87). `GET /api/ai` los trae con su versión para que la pantalla no pida dos veces.
- **La clave que entra:** texto de 20 a 400 caracteres ASCII visibles, sin espacios; se valida el formato,
  no si anda (para eso, «Probar»). Nunca vuelve en una respuesta ni en un error (E117).
- **«Probar»** (06 · R13.14, E120) contesta `{ result }`, uno de `works` («La clave anda»), `rejected` («La clave
  no vale»), `no-credit` («La cuenta no tiene crédito») o `unreachable` («No se pudo llegar a Claude»), y
  guarda el resultado en `state`. No gasta del tope: es un pedido de un token al modelo más barato de la
  lista, y lo que cuesta se suma igual a lo gastado del mes, sin uso (`use = 'ai.test'`).
- **Errores:** `403 forbidden` con el permiso que falta (E62, E86, E118); `403 confirm-needed` sin la
  confirmación reciente, que la pantalla resuelve pidiéndola y repitiendo el pedido (el mismo de Usuarios,
  `session.confirm-rejected` en la auditoría); `400` con una clave de otra forma; `409 key-changed` con
  `{ last4, state, version }` de ahora si otro la cambió antes.

### La puerta: `ai.run`

```ts
run<T>(use: AiUseId, actor: Actor, request: AiRequest<T>, signal?: AbortSignal): Promise<AiResult<T>>
// AiRequest: { system, messages (texto, imágenes y PDF ya leídos por el servidor), output (esquema zod) o texto, effort? }
// AiResult: { ok: true, value, microUsd } | { ok: false, why }
// why: 'no-permission' | 'off' | 'no-key' | 'cap-reached' | 'person-cap-reached' | 'key-rejected' | 'no-credit' | 'unreachable' | 'refused' | 'invalid-output'
```

En este orden (ADR-031):

1. **El permiso del uso:** `can(actor, use.need)`; si no, `no-permission`.
2. **Los interruptores:** `ai.enabled` y `ai.use.<id>.enabled`, de la memoria de Administración; si uno
   está apagado, `off` (06 · R13.8 a R13.10). Apagar vale desde el próximo pedido: el que ya pasó este paso
   termina (E88).
3. **La clave:** sin fila, `no-key` (06 · R13.17, E89).
4. **Los dos topes, con la reserva:** `estimate` del adaptador da el gasto máximo del pedido (la entrada
   contada de más, por caracteres, por el tamaño de cada imagen y, en un PDF, por página, como texto y como
   imagen, y `maxTokens` del uso como salida, al
   precio del modelo del uso). En una transacción corta, propia, que **no** es la de quien llama:
   - **la persona** (si el actor es una persona; lo que hace el sistema solo se lo saltea, R13.4):
     `insert into ai.person_days … on conflict do nothing`, y `update ai.person_days set
     reserved_micro_usd = reserved_micro_usd + $est where day = $d and user_id = $u and spent_micro_usd +
     reserved_micro_usd + $est <= $personCap returning …`. Sin fila devuelta, se deshace la transacción y
     contesta `person-cap-reached` (06 · R13.4, E110): esa persona sigue sin IA hasta el día siguiente;
     los demás, no. No abre anomalía: el capítulo no la pide;
   - **el mes:** lo mismo sobre `ai.months` con `$cap`. Sin fila devuelta, se deshace la transacción
     (también la reserva de la persona), contesta `cap-reached` y se abre `ai.cap-reached` (06 · R13.16, E122).

   Un tope se alcanza cuando el próximo pedido ya no entra. Diez pedidos a la vez no pasan ninguno de los
   dos: cada `update` es una sola sentencia condicionada y las dos van en la misma transacción. Primero la
   persona y después el mes, siempre en ese orden, así dos transacciones no se esperan cruzadas.
5. **El pedido:** la clave se abre con `platform/secrets.ts` en ese momento y no se guarda abierta. El
   adaptador manda el pedido; quien llama no tiene ninguna transacción abierta mientras espera.
6. **Al volver,** en otra transacción corta: suma lo gastado de verdad (por los tokens que dice la
   respuesta, al precio del modelo) a `spent_micro_usd` del mes y de la persona en el día de la reserva,
   y a `ai.spend`, resta las dos reservas, y si lo gastado
   cruzó el 80 % del tope abre `ai.cap-80` (06 · R13.15). Si el proveedor rechazó la clave o la cuenta no tiene
   crédito, guarda el estado y abre `ai.key-failing` (06 · R13.18); si anduvo y estaba abierta, la cierra. Si
   no hubo respuesta, las reservas se devuelven enteras y no se suma nada.
7. **Lo que vuelve** se valida con el esquema del uso; si no lo cumple, `invalid-output` (lo gastado se
   cuenta igual). Nunca decide un permiso ni un importe sin que alguien lo confirme (ADR-031).

Cada `why` que no es `ok` deja al uso en su camino sin IA; la aplicación dice por qué con los textos de
`src/shared/contracts/ai.ts`: «La IA está apagada» (`off`), «Falta cargar la clave de la IA»
(`no-key`), «Se llegó al tope de la IA de este mes» (`cap-reached`), «Llegaste a tu tope de IA de
hoy: mañana vuelve a andar» (`person-cap-reached`), «La clave de la IA no anda»
(`key-rejected`, `no-credit`) y «No se pudo llegar a Claude» (`unreachable`, `refused`,
`invalid-output`).

### El adaptador (`src/server/adapters/anthropic/`)

- Cumple `AiProvider { models(); estimate(model, request); send(key, model, request, signal); test(key) }`.
- Usa el SDK oficial `@anthropic-ai/sdk` (ADR-031), un cliente por pedido con la clave abierta, sin
  reintentos propios más allá de los del SDK y con un tiempo máximo por pedido (60 s, en su `settings.ts`).
  Cuando el uso pide datos, usa las salidas estructuradas del SDK (`output_config.format`, con
  `messages.parse`) y `ai` los vuelve a validar con el esquema del uso.
- **La lista de modelos y su precio** por millón de tokens de entrada y de salida están en su
  `settings.ts`, con la fuente y la fecha en que se copió; es la lista que se elige en la pantalla (06 · R13.3).
  Una versión nueva que saca un modelo pasa en una migración los ajustes que lo usan al que lo reemplaza.
- **Los errores del proveedor** se reconocen por el tipo de error de la API, no por su texto: 401
  `authentication_error` es `key-rejected`; 402 `billing_error`, `no-credit`; sin conexión, el tiempo
  máximo, 429, 5xx y 529, `unreachable`; una respuesta que termina en `refusal`, `refused`.
- Nunca manda la clave a ningún otro lado ni la escribe en un registro; los errores del SDK se anotan sin
  sus cabeceras.

## 4. Eventos

- **Escucha** `administration.setting-changed` (ADR-050), después de confirmar: si cambió `ai.cap` y el tope
  nuevo deja lugar, cierra `ai.cap-reached` y, si lo gastado queda por debajo del 80 %, `ai.cap-80`
  (06 · R13.19, E123).
- **Al cambiar el día del negocio** (el mismo aviso que usan los números del menú): borra las filas de
  `ai.person_days` de antes de ayer; y si cambió el mes, cierra las anomalías del tope de los meses
  anteriores (`closeKind`) (E123). El tope de la persona no necesita aviso: el día nuevo empieza sin fila
  (E110).
- **Publica:** ninguno.
- **Quién hizo qué,** grupo «Administración» (06 · R13.6):
  - `ai.key-loaded` («Cargó la clave de la IA»), `ai.key-changed`, `ai.key-removed` y `ai.key-tested`
    (con el resultado), siempre sin la clave (E63);
  - los interruptores, los modelos y los dos topes, como `settings.changed` de Administración, con el nombre del
    ajuste, el valor anterior y el nuevo (E87);
  - `ai.used`: quién, qué uso, el modelo y cuánto gastó, sin lo que se mandó ni lo que volvió (ADR-031),
    en el grupo del capítulo del uso (`group` de su `AiUseDef`), así «Buscar con una foto» está en
    «Catálogo» (05 · R2.1). Un pedido que no salió (`off`, `no-key`, `cap-reached`) no se anota.

## 5. Conexiones

Solo `request`. La pantalla pide `GET /api/ai` al abrirse y después de cada cambio. El aviso de cada lugar
que usa IA llega en la respuesta de ese lugar (`why`). Ningún campo de la cabecera ni tema.

## 6. Sin conexión

La pantalla necesita conexión (06 · R13.1): gris con lo último que se vio, con «Reintentar». Que la IA ande sin
conexión no se pide: cada uso va por su camino sin IA (ADR-031). No baja nada al celular.

## 7. Pantallas

**Más → Administración → IA**, en el celular y en la computadora, en la vista 1.5 (`views/v15/ai/`). Se
pone en `administration.screens` con `need: 'ai.use'` (E104, E105).

- **El modelo** (`src/app/modules/ai/`):
  - `model.ts` y `api.ts`: lo que trae `GET /api/ai` y las rutas de la clave; los cambios de ajustes, por
    la `api.ts` de `administration`.
  - `rules.ts`: qué se puede tocar (los interruptores, los modelos y el tope del mes con
    `settings.change`, también el tope por persona; la clave con `ai.key`); con el general apagado, los de cada uso se ven como están y no se tocan (06 · R13.8,
    E84); el estado de cada renglón («Anda», «Apagada», «Falta la clave», «Tope alcanzado»); el aviso al
    80 % (E121); la forma de US$ con dos decimales.
  - `texts.ts`, `state.ts`, `useAiSettings.ts` y `shortcuts/ai.ts` (Alt + U el general; ↑ ↓ los renglones;
    Espacio prende o apaga el elegido; Alt + C cambiar la clave, Alt + P probar).
- **La vista** (`views/v15/ai/AiSettings.tsx` y `.css`): arriba, «Usar la IA» con «US$ 6,40 de US$ 20» y
  su barra (E83); debajo, un renglón por uso del registro con su interruptor, su estado, lo gastado en el
  mes y el modelo (E90); «La clave de Claude» con «•••• x7Qf», su estado y, con `ai.key`, «Cambiar»,
  «Quitar» y «Probar» (E116, E118); «Tope y intentos», con el tope del mes, debajo el tope por persona y por día (06 · R13.4) y lo que pongan otros módulos en el
  grupo `ai` (los intentos para corregir un lector). Sin clave, cada renglón dice «Falta cargar la clave
  de la IA» (E89).
- **Cargar la clave** abre un diálogo con un campo de contraseña (`autocomplete="off"`), «Guardar» y
  «Cancelar»; antes de mandar pide la confirmación de la persona si la sesión no la tiene reciente. El
  campo se vacía al cerrar y **no se espeja** ni se guarda en ningún lado: es un secreto.
- **Lo que se espeja:** el renglón elegido y el diálogo abierto (sin lo escrito en la clave). **Lo que viene
  del servidor:** `GET /api/ai` con `useMirroredQuery` y `refetch` después de cada cambio.
- **Captura:** lo gastado y el tope no son privados (los ve cualquiera con `ai.use`); los 4 caracteres de
  la clave van marcados `data-private` (ADR-051).

## 8. Seguridad

- **Qué datos toca:** la clave de la cuenta de Claude del negocio, que gasta plata; lo gastado; y, en cada
  pedido, lo que manda cada uso, que arma su módulo con lo justo (ADR-031).
- **Quién puede:** ver la pantalla, `ai.use`; cambiar interruptores, modelos y el tope del mes,
  `settings.change`, también el tope por persona y por día (06 · R13.4);
  la clave, `ai.key`, que es del Superadministrador y no se suma al Administrador (06 · R13.2,
  E119, que prueba `users`), más la confirmación reciente para cargarla, cambiarla o quitarla (ADR-030).
- **La clave:** cifrada en la base (ADR-030), abierta solo dentro de `send` y `test`, nunca en la memoria
  más que lo que dura el pedido, nunca en un registro, una respuesta, un error ni la auditoría (E63, E117).
  `GET /api/ai` devuelve solo los últimos 4 caracteres.
- **El gasto:** los dos topes los cuidan las sentencias de la reserva, en una transacción, que no dejan
  pasar dos pedidos que juntos superan uno de ellos; un reinicio a mitad de un pedido devuelve las
  reservas y ese pedido no se cuenta (se acepta: es como mucho un pedido por persona). El tope por persona
  y por día (06 · R13.4) hace que una sola persona con «IA» no gaste el tope del mes de todos: como mucho,
  su tope cada día.
- **Lo que vuelve de la IA** es texto de afuera: se valida con el esquema del uso y se muestra como texto.
- **Abuso:** «Probar», 5 por minuto por sesión; las rutas de la clave, 10 por minuto; `GET /api/ai`, 60.
- **Red:** el servidor necesita salir a la API de Claude (`api.anthropic.com`), que se suma a la lista de lo
  que necesita internet.
- **Auditoría:** § 4. Un rechazo por permiso o por falta de confirmación, como siempre.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Lo de Administración y lo genérico»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- `GET /api/ai`: 3 consultas por clave primaria; menos de 15 ms; menos de 3 KB.
- `ai.run` sin el pedido al proveedor: 2 transacciones cortas (la reserva y el ajuste), cada una de 2 a 5
  sentencias por clave primaria, menos de 10 ms entre las dos. Lo que tarda el proveedor depende del modelo y del uso; cada
  diseño de uso fija su meta.
- `PUT /api/ai/key`: cifrar y 1 sentencia; menos de 20 ms.
- La aplicación: la pantalla se baja al abrirla, unos 8 KB comprimida; el SDK no llega a la aplicación.

## 10. Lo que ofrezco

- **La fachada** `ai.run(use, actor, request, signal?)` y `ai.state(use)` (para que un lugar diga antes de
  ofrecer la acción si la IA está apagada, sin clave o en el tope, sin llamar al proveedor), para `catalog`,
  `price-lists` y `purchases`, que van después en el orden.
- **El registro de los usos** `AiUseDef` (ADR-050) y su validación al arrancar.
- **Los ajustes** de la IA, en el registro de Administración.
- **La pantalla IA** en `administration.screens`.
- **Los tipos de anomalía** `ai.cap-80` («La IA llegó al 80 % del tope», con lo gastado por uso),
  `ai.cap-reached` («Se alcanzó el tope de la IA», con lo gastado por uso) y `ai.key-failing` («La clave
  de la IA no anda», con si fue la clave o el crédito), en el grupo «La IA», `see: 'anomalies.review'`, que
  cuentan; sin acción: lo que los resuelve es la pantalla IA, a la que lleva su enlace. Un uso apagado
  nunca las abre (06 · R13.10, E85), porque `off` corta antes del pedido.
- **Los textos** de cada `why`, para que todos los lugares digan lo mismo.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`ai.run`** devuelve `no-credit` y `unavailable` aparte de `failed` (08 · R10.12), recibe `signal:
  AbortSignal` (R10.15), acepta imágenes en el pedido (`{ image: ImageRef }`, la foto de buscar) y
  `output: { schema }` para contestar un JSON con ese esquema, con varios pares en un pedido.
- **El cambio del modelo de un uso** se anota con el anterior y el nuevo (E126).
- **El tope por persona y por día** (06 · R13.4), reservado en la misma transacción que el del mes, y los
  usos declarados como `AiUseDef` en `src/shared/contracts/ai-uses/<module>.ts` ([ADR-050](../adr/ADR-050-ai-settings-and-uses.md)); quedó también
  en el [ADR-031](../adr/ADR-031-ai-module.md).
- **Los intentos para corregir un lector** (06 · R13.5) son un ajuste de `price-lists` en el grupo `ai`: se
  ven en la pantalla IA, porque la regla es de la IA en Administración.

## 11. Lo que pido a otros módulos

- **El tope por persona y los usos con `AiUseDef`:** resuelto en el [ADR-031](../adr/ADR-031-ai-module.md) y [la arquitectura](../architecture.md), «Los registros».
- **`platform/secrets.ts` y el aviso de cambio de día:** resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md)
  (`seal`, `open`, `last4`, `derive`; `clock.onBusinessDay` con el mes).
- **A `administration`:** `setting-changed`, el grupo `ai` fuera de la pantalla general y la lectura con
  versión: resuelto en [administration.md](administration.md), § 13.8.
- **A `users`:** `ai.key` y E119: resuelto en [users.md](users.md), § 25.9.
- **A `price-lists`:** los intentos en el grupo `ai` y sus dos usos: resuelto en [price-lists-c.md](price-lists-c.md), § 10.
- **A `catalog` y `purchases`:** sus usos probados con datos reales: resuelto en [catalog-c.md](catalog-c.md), § 10; los de
  `purchases`, en su tarea de la IA ([purchases.md](purchases.md), § 14).
- **Al diseño de operación:** `api.anthropic.com` en «Qué necesita internet»: es un capítulo, lo escribe la
  coordinación (no lo toca la 3d).

## 12. Tareas

1. **El registro y los ajustes** (código común): `AiUseDef`, `src/shared/assembly/ai-uses.ts`, los
   `SettingDef` de `settings/ai.ts` armados desde el registro, los textos de cada `why` y la forma de
   `src/shared/contracts/ai.ts`. Prueba: un uso con un modelo que no está en la lista, o cuyo `need`
   **cerrado** (con lo que incluye cada permiso) no pide `ai.use`, no deja arrancar: `price-lists.readers`
   pide `price-lists.ai-readers`, que incluye `ai.use`, y pasa. Depende del registro de ajustes de Administración (diseño de 06, § 13).
2. **El adaptador:** `AiProvider`, `src/server/adapters/anthropic/` con el SDK, la lista de modelos y
   precios, `estimate`, los errores por tipo; y el proveedor de mentira para las pruebas
   (`adapters/fake-ai/`), que contesta, rechaza la clave, se queda sin crédito, no llega o tarda. Prueba
   del adaptador con respuestas grabadas: cada error se reconoce por su tipo. Depende de nada.
3. **El servidor de `ai`:** la migración, la clave con `seal`, `open` y `last4` de `platform/secrets.ts` (los usa:
   los hace la base, [frame.md](frame.md), tarea 14), las rutas, `ai.run` con la reserva y el
   ajuste, las anomalías, lo que escucha y la auditoría. Pruebas (con la base del compose y el proveedor de
   mentira): E62, E86, E118 (sin el permiso, `403` y qué falta); E63, E116, E117, E125 (cargar, cambiar,
   quitar, nunca vuelve; sin confirmación, `403 confirm-needed`); E120 (los cuatro resultados de
   «Probar»); E84, E87, E88 (`off` desde el próximo pedido; uno en camino termina); E89 (sin clave,
   todos los usos `no-key`, y con la clave andan sin tocar nada); E121 a E124 (la anomalía al 80 %, el tope
   que no se pasa con diez pedidos a la vez, cerrar al subir el tope y al cambiar el mes; el rango del
   tope); E85 (apagado no abre anomalías); 06 · E110 (con el tope por persona en US$ 2 y US$ 2
   gastados hoy, esa persona recibe `person-cap-reached` y otra no; al día siguiente vuelve a andar; diez
   pedidos a la vez de la misma persona no pasan su tope; lo que pide el sistema no cuenta para nadie; el
   ajuste lo cambia quien tiene `settings.change` (`change: 'settings.change'` en su `SettingDef`); con solo
   `ai.use`, `403`); E126 (el próximo pedido sale con el modelo nuevo); una clave
   rechazada abre `ai.key-failing` y un pedido que anda la cierra; un reinicio deja la reserva en 0.
   Depende de 1, 2 y de la tarea 14 de [frame.md](frame.md).
4. **La aplicación y la vista 1.5:** el modelo, las reglas, los textos, la pantalla en
   `administration.screens` y el diálogo de la clave. Pruebas del modelo con el servidor de mentira (E83,
   E84, E89, E90, E121; sin `settings.change`, nada se toca; sin `ai.key`, no está «Cambiar»); de captura en
   la computadora y el celular, claro y oscuro; del marco, E104 y E105. Depende de 3 y del kit 1.5 (G1).
5. **La documentación:** la lista de lo que necesita internet, la variable de entorno del adaptador si hace
   falta y el manual de la pantalla IA cuando Carlos lo pida. Depende de 3.

**Tarea 6, lo que piden los demás diseños** (entrega: la de la IA y la foto de la factura de compra, después de E9; va después de las tareas de arriba que toca): `ai.run` con `no-credit`, `unavailable`, `signal`, imágenes y `output.schema`; el tope por persona y por día; el cambio de modelo anotado (§ 10). Pruebas: E126 y las de 06 · R13.4.

