# ADR-033: Piezas comunes de la plataforma: el día del negocio, las claves derivadas, lo tapado, las letras y el actor

**Estado:** aceptado

## Contexto

Al juntar lo que cada diseño de módulo pide a los demás (etapa 3, 3d), varios grupos pidieron la misma
pieza de la plataforma con nombres o formas distintas:

- **Un aviso al cambiar el día del negocio:** `clock.onBusinessDay` (la caja), `onBusinessDayChange`
  (presupuestos y pedidos), `onNewBusinessDay` (conteos), `platform.dayChanged` (ofertas, ADR-065), y
  «el mes» (la IA). Hoy solo hay `platform.every`.
- **Una clave derivada de `SECRETS_KEY`:** `secrets.derive(purpose, data)` (sin conexión, ADR-103) y
  `secrets.personKey(userId, purpose)` (Mejoras y errores, ADR-052); y `last4` para mostrar la clave de
  la IA.
- **Tapar los campos que pide un permiso:** `hideFields` en `audit-log` y en `anomalies`, con la misma
  marca de tapado.
- **Las letras de la cabecera `X-Ferrebress`:** el marco propone una lista en dos archivos; el stock
  pone su letra en su propio contrato y la llama `stock`, el catálogo la llama `catalog`, sin conexión
  suma `w` y el teclado `k`.
- **Quién hace una acción:** `via` para lo que hace una IA conectada (`mcp`) y `offline` para lo hecho
  sin conexión, en el `actor` que reciben las fachadas que escriben.
- **Quién escucha un tema:** «Pasar a la caja» necesita saber qué dispositivos esperan un tema y
  mandarle a uno solo (ADR-083).

## Opciones

Para cada pieza, una sola en la plataforma frente a una por módulo. Una por módulo repite la regla
(la medianoche del negocio, el HKDF, el tapado) y deja que dos módulos la resuelvan distinto.

## Decisión

- **`clock.onBusinessDay(fn)`** en `platform/clock.ts`: llama a `fn({ day, month, monthChanged })` al
  empezar cada día en la zona horaria del negocio (06), y una vez al arrancar si el día cambió mientras
  el servidor estaba apagado. Cada módulo lo pide en su `register`; lo que hace corre en su propia
  transacción. Los nombres que usaban los diseños quedan reemplazados por este.
- **`platform/secrets.ts`** ofrece `seal`, `open` (ADR-030), `last4(text)` y **`derive(purpose,
  ...parts)`**: una clave de 32 bytes con HKDF-SHA-256 desde `SECRETS_KEY`, con `purpose` como
  información y `parts` (por ejemplo, la persona) como sal, **cada parte con su largo delante**, así dos
  combinaciones distintas nunca dan la misma sal. `purpose` lleva su versión (`offline.computer:v1`,
  `tickets.pending:v1`): cambiar una clave es subir la versión, sin tocar `SECRETS_KEY`. La clave de una persona para Mejoras y
  errores es `derive('tickets.pending:v1', userId)`; no hay `personKey`.
- **`src/shared/visibility/hide.ts`**: `hideFields(value, shownWith, can)` devuelve el valor con los
  campos que no se pueden ver cambiados por la marca de tapado (`{ hidden: true }`), que la vista dibuja
  como «$ •••». La usan `audit-log`, `anomalies` y cualquier registro con `shownWith`.
- **Las letras de la cabecera, en una sola lista por lado:** las genéricas en
  `src/shared/contracts/header/header-fields.ts` (`v`, `t`, `e`, `p`, `a`, `h`, `l`, `k`, `n`, `m`, `w`) y las de la
  ferretería en `src/shared/assembly/header-fields.ts` (`d` duplicados, `s` stock bajo, `o` facturas
  vencidas). Una letra, nunca un nombre de módulo; el arranque falla con una repetida. La tabla de
  cada letra está en el diseño del marco ([frame.md](../modules/frame.md), § 5). Los campos van siempre en
  el mismo orden, y **la hora del servidor va aparte, en `X-Ferrebress-Time`**: así `X-Ferrebress` queda
  igual mientras no cambia nada y HTTP/2 la guarda en su tabla (HPACK). **La transición:** el lector
  de antes pedía `t=` en `X-Ferrebress` y, sin ella, descartaba toda la cabecera (la versión nueva, los
  permisos, los campos). Por eso la hora aparte subió el contrato a 4 (`timeApartSince`) y, a una
  aplicación que manda una versión anterior, el servidor le sigue sumando `t=` a `X-Ferrebress`, sin
  rechazarla: sigue andando hasta que se recarga. Se descartó subir `minContractVersion`, que rechazaba
  todo pedido de la vieja hasta recargar. Cuando ninguna vieja pueda seguir abierta, se sube
  `minContractVersion` y se saca la suma (plan del proyecto, T171).
- **`Actor`** (`src/server/platform/actor.ts`): `{ userId, deviceId, ip, via?: { kind: 'ai'; name;
  connectionId }, offline?: { madeAt, sentAt, timeUnconfirmed } }`. La hora de lo hecho sin conexión llega solo por acá
  (la pasa `offline` a `apply`): las rutas con conexión no reciben hora en el cuerpo. Toda fachada que escribe lo recibe y `record` lo lleva
  a Quién hizo qué tal cual: «vía IA» y «Hecho sin conexión» salen de ahí, sin que cada módulo los anote.
- **`realtime.listeners(topic)`** devuelve quiénes esperan un tema `temporary` (el dispositivo y su
  nombre) y **`realtime.sendTo(deviceId, topic, data)`** le manda a uno solo.
- **`isUuidV7(id)`** en `platform/ids.ts`: el identificador que manda el dispositivo es un UUID v7 válido,
  sin ventana de hora (lo usan las escrituras con «Deshacer», la venta y lo hecho sin conexión).
- **Se hacen una sola vez, en la base:** `clock.onBusinessDay`, `secrets.ts` entero, `realtime.listeners` y
  `sendTo` e `isUuidV7`, en la tarea 14 del [diseño del marco](../modules/frame.md); `Actor` con `via` y
  `offline`, en la tarea 3 de [audit-log.md](../modules/audit-log.md), § 14.10; `hideFields`, en su tarea 1.
  Los módulos los usan; ninguno los vuelve a crear.

## Consecuencias

- Los diseños de la caja, presupuestos y pedidos, conteos, ofertas, compras y la IA usan
  `clock.onBusinessDay`; los de Mejoras y errores y sin conexión, `secrets.derive`.
- Con varias copias del servidor, `onBusinessDay` correría en cada una: lo que hace tiene que poder
  repetirse sin efecto (abrir una anomalía que ya está abierta no abre otra). Está en «Escala».
- Una letra nueva de la cabecera se suma a la lista de su lado y al diseño del marco.
