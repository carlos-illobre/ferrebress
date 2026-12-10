# Diseño técnico · 15b · Trabajar sin conexión (`offline`)

Implementa la etapa b de [Zócalo 08](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/08-offline/rules.md)
(R4 a R14, E22 a E95) y lo que pone Ferrebress en el [capítulo 15](../../chapters/15-offline/rules.md)
(R4, R6 a R11, E22 a E89). La etapa a (entrar sin conexión con la huella) está en
[offline.md](offline.md), y esta la usa tal cual. Las pantallas son las de la 1.5 (`screens.md`, «15 ·
Sin conexión»): la opción en Configuración, la luz y lo que está por enviar del marco, «Sin mandar» y
«En revisión» en cada lista, el aviso al salir, el aviso de algo rechazado y «Hecho sin conexión» en
Anomalías. Es un módulo genérico: no nombra ventas ni clientes; lo de la ferretería llega por dos
registros, los comandos y las partes de la copia, que llena cada módulo.

Decisiones nuevas: [ADR-103](../adr/ADR-103-offline-storage-encryption.md) (lo guardado, cifrado),
[ADR-104](../adr/ADR-104-offline-commands.md) (los comandos, su envío y su revisión) y
[ADR-105](../adr/ADR-105-offline-copy-buckets.md) (la copia, por cubetas).

## 1. Qué resuelve

| Qué | Reglas | Escenarios |
|---|---|---|
| Qué se puede hacer sin conexión, el tope de horas y lo gris | Zócalo 08 · R4; 15 · R4 | Zócalo 08 · E22 a E28; 15 · E22 a E26 |
| La opción en el celular y en la computadora, bajar la copia | Zócalo 08 · R5 | Zócalo 08 · E29 a E34, E90, E91 |
| Lo que se guarda: la copia, sus límites, el cifrado, ponerla al día, borrarla | Zócalo 08 · R6; 15 · R6 | Zócalo 08 · E35 a E43, E95; 15 · E35, E36, E43, E89 |
| Mandar lo hecho: solo, en orden, una vez, con su hora y su prueba | Zócalo 08 · R7; 15 · R7 | Zócalo 08 · E44 a E54, E79, E86 a E89; 15 · E48, E50, E88 |
| Lo que revisa el servidor y lo que no pasa | Zócalo 08 · R8, R9; 15 · R8, R9 | Zócalo 08 · E57 a E66, E81; 15 · E55, E56, E59, E61, E64, E65, E81 a E85 |
| Lo que ve la persona: la luz, las marcas, el aviso, Configuración | Zócalo 08 · R10; 15 · R10 | Zócalo 08 · E67 a E71; 15 · E23, E70 |
| La anomalía «Hecho sin conexión» y quién la decide | Zócalo 08 · R11; Zócalo 06 · R9.9; 15 · R11 | Zócalo 08 · E72 a E77; Zócalo 06 · E74 a E76, E81; 15 · E64, E65 |
| Quién hizo qué y los números de Administración | Zócalo 08 · R12, R13 | Zócalo 08 · E77, E78 |
| El núcleo y las extensiones | Zócalo 08 · R14 | E90 y E91 valen con el permiso; E92 a E94 no aplican (§ 13) |

**La idea técnica** (ADR-007, que esta etapa completa):

- **Lo que se hace sin conexión es un comando:** `{ id, kind, payload }`, con `id` un UUID v7 del
  dispositivo, que es también el identificador de lo que crea (la venta, el cobro). Cada módulo
  declara sus comandos en un registro, con su esquema, su permiso, la regla al llegar y lo que hace el
  rechazo; `offline` no conoce ninguno. **Con conexión,** la pantalla llama a la ruta de su módulo con
  el mismo cuerpo y el mismo `id`; **sin conexión,** lo guarda en la cola; **si la conexión se corta a
  mitad del pedido,** lo guarda en la cola con el mismo `id`, y repetirlo no lo duplica (R7.3).
- **Un envío llega de a un comando, por una sola ruta,** sin cookie: lo ata a la persona y a su sesión
  la firma de la llave de prueba de esa sesión (ADR-015) o de esa entrada sin conexión (offline.md,
  § 13). El servidor decide uno de cinco resultados: pasa, pasa con anomalía, va a revisión, se pierde
  con aviso o no vale (ADR-104).
- **La copia son partes por cubetas:** cada parte (los productos, los clientes, las categorías de la
  caja) se reparte en cubetas por su identificador, cada una con su huella. El dispositivo manda las
  huellas que tiene y baja solo las cubetas que cambiaron (ADR-105).
- **Todo lo guardado va cifrado** con una llave del dispositivo que abre la huella (celular) o una
  clave que da el servidor (computadora); lo hecho se guarda además cerrado para el servidor, así
  sale solo sin pedir la huella (ADR-103).

## 2. Entidades

Esquema `offline`. Todas guardan solo lo vigente; lo decidido se borra a los 90 días
(`offline/settings.ts`), y la auditoría queda.

### `offline.received`: cada comando que llegó, una vez

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | El `id` del comando (R7.3) |
| `device_id` | `text`, `not null` | El dispositivo que lo mandó |
| `fingerprint` | `bytea`, `not null` | SHA-256 de `kind` y `payload` canónicos: el mismo `id` con otro contenido se rechaza y se anota (arquitectura, «La plata, los identificadores…») |
| `outcome` | `text`, `not null` | `applied`, `applied-anomaly`, `review`, `lost`, `invalid`, `unproven` o `expired` |
| `received_at` | `timestamptz`, `not null` | La llegada |

- **Índice:** la clave. Una segunda llegada lee la fila y contesta el mismo resultado sin aplicar nada
  (E46). `received_at` tiene su índice para borrar las viejas por tandas.

### `offline.batches`: un envío

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del dispositivo: uno por vuelta de envío de una persona en un dispositivo |
| `device_id`, `person_id` | `text`, `uuid` | Quién y dónde (R11.1) |
| `first_made_at`, `arrived_at` | `timestamptz` | Las dos horas que muestra la anomalía (R11.1) |
| `anomaly_id` | `uuid`, nulo | La anomalía «Hecho sin conexión», si algo del envío no pasó |

Se crea con el primer comando del envío que va a revisión; un envío en que todo pasó no deja fila.

### `offline.reviews`: lo que espera que alguien lo acepte o lo rechace

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | El `id` del comando |
| `batch_id` | `uuid`, `not null` | Su envío |
| `kind`, `payload` | `text`, `jsonb` | El comando ya validado con su esquema: lo que se aplica si se acepta |
| `made_at`, `time_unconfirmed` | `timestamptz`, `boolean` | La hora resuelta (§ 7.4) |
| `person_id`, `session_ref` | `uuid`, `text` | Quién y con qué sesión o entrada |
| `reason` | `text`, `not null` | `deactivated`, `device-lost`, `sign-in-not-confirmed`, `session-cut` («Sesión cortada», 15 · R8.2), `past-hours` («Pasado el tope de horas», 15 · R4.3), `permission-lost`, `conflict` o `module` (R8.2) |
| `other_side` | `jsonb`, nulo | El otro lado, cuando chocó con lo de otro dispositivo (R8.3, R11.2) |
| `says` | `jsonb`, `not null` | Lo que muestra su módulo (`describe`, § 7.2), guardado al llegar |
| `status` | `text`, `not null` | `open`, `accepted`, `rejected` o `seen` («Visto», para el comando sin `accept`) |
| `decided_by`, `decided_at` | `uuid`, `timestamptz`, nulos | Quién y cuándo (R12.2) |
| `version` | `integer`, `not null`, 0 | Sube con cada decisión: aceptar y rechazar mandan la que vieron |

- **Índices:** `(batch_id)` para la tarjeta del envío; `(person_id) where status = 'open'` para
  «En revisión» de cada persona (R10.5).

### `offline.notices`: el aviso de algo rechazado, perdido o en revisión

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del servidor |
| `person_id` | `uuid`, `not null` | A quién (R10.4) |
| `kind` | `text`, `not null` | `rejected`, `lost`, `review` (fue a revisión, «Lo que decidió Carlos», 8), `expired` (llegó más de 30 días después, «Lo que decidió Carlos», 6) o `arrived` (el aviso informativo que pide la caja, § 12) |
| `says` | `jsonb`, `not null` | Qué fue, por qué no pasó y qué hizo el sistema, armado por el módulo del comando |
| `created_at`, `seen_at` | `timestamptz` | Se va con «Entendido» (`seen_at`) |

- **Índice:** `(person_id) where seen_at is null`. Se cuentan en la memoria al arrancar y al
  confirmar, para la cabecera (§ 6).

### En el dispositivo (IndexedDB, ADR-103)

Una base `offline` por origen, con lo de cada persona separado por su `userId` (R5.3, E52):

| Almacén | Qué | Se borra |
|---|---|---|
| `keys` | Por persona: la llave pública del dispositivo, la privada envuelta y cómo se abre (`prf` o `server`) | Al apagar la opción |
| `copy` | Por persona y parte: cada cubeta cifrada con su huella, y de cuándo es la copia | Al apagar la opción, al perder el permiso o la cuenta, al denunciar el celular (R6.9) |
| `queue` | Por persona, en orden (`seq`): cada comando cerrado para el servidor y cifrado para el dispositivo, con su hora | Cada uno, cuando el servidor contesta (R7.4). **No** al apagar la opción (E42) |
| `ask` | Por persona: lo que el servidor devolvió para que la persona elija (§ 7.2) | Al mandarlo con la elección |

## 3. API

Todas en `src/server/modules/offline/routes.ts`. Zod estricto en todos los cuerpos.

| Ruta | Qué hace | Permiso | Errores |
|---|---|---|---|
| `POST /api/offline/commands` | De 1 a 20 comandos de la misma persona, en orden, cada uno cerrado y firmado (§ 7.3). El servidor los aplica uno por uno, **cada uno en su transacción**, y contesta `[{ id, outcome, notice? }]`; si uno da error del servidor, para ahí y contesta los anteriores | **Sin cookie:** la firma lo ata a su sesión o a su entrada sin conexión | `400 invalid-command` (no se descifra o no tiene la forma), `409 id-reused` (el mismo `id` con otro contenido), `429` por dirección (antes de descifrar) y por dispositivo **probado** por la firma |
| `POST /api/offline/option` | Prender la opción (R5.2, R5.5): anota y, en la computadora, devuelve la clave del dispositivo (ADR-103) | `offline.work` | `403`; `409 phone-cut` si el celular está denunciado |
| `GET /api/offline/unlock` | La clave de la computadora, para abrir lo guardado al entrar (R6.7, E80) | `offline.work`, solo desde una computadora | `403` |
| `POST /api/offline/copy` | `{ have: { [part]: { [bucket]: hash } }, dryRun? }`: con `dryRun`, cuánto va a bajar (R5.5, R6.6, E32, E39); sin él, las cubetas que cambiaron, como flujo de líneas JSON, para mostrar el avance (E34) | `offline.work`, y cada parte con su `need` | `403` |
| `GET /api/offline/mine` | Lo propio que espera revisión (`id`, `kind`, `says`) y los avisos sin ver | Sesión | — |
| `POST /api/offline/notices/:id/seen` | «Entendido» (R10.4) | Sesión, solo los propios | `404` |
| `GET /api/offline/batches/:id` | El envío de una anomalía: cada cosa con lo que es, su hora, por qué no pasó y el otro lado (R11.2) | `anomalies.review` | `404` |
| `POST /api/offline/reviews/:id/accept` | `{ version }`: aplica (R11.6). Si ya no se puede, `409 cannot-apply` con el porqué, y sigue abierta (E75) | `anomalies.review`; nunca lo propio (E74) | `403 own-item`, `409 stale` |
| `POST /api/offline/reviews/:id/reject` | `{ version }`: lo que dice su módulo del rechazo (R11.5) y el aviso | Ídem | Ídem |
| `POST /api/offline/reviews/:id/seen` | `{ version }`: «Visto», para el comando sin `accept` (el cierre de caja que chocó): no aplica nada y cierra la cosa | Ídem | Ídem; `409 cannot-accept` si se manda `accept` a un comando sin él |
| `POST /api/offline/batches/:id/accept` y `…/reject` | «Aceptar las 5», «Rechazar las 5» (R11.3): cada cosa en su propia transacción; contesta cuáles no se pudieron | Ídem | Ídem, por cosa |

- **El `403` de las rutas de revisión** se anota como intento rechazado en Quién hizo qué (E73).
- **El límite** (`guards.limit`): primero 60 pedidos por minuto **por dirección**, antes de descifrar;
  después, 120 comandos por minuto por dispositivo, con el dispositivo probado por la firma (el que dice
  el pedido no cuenta); 60 pedidos por minuto por sesión en las demás.

## 4. Lo que corre en el servidor al llegar un comando

`rules.ts`, en este orden, todo en una transacción con lo que aplica el módulo:

1. **Abre y valida** (ADR-104): descifra con la llave del servidor, valida la forma común con zod y el
   `payload` con el esquema del registro (`kind` contra el registro con `Object.hasOwn`). Lo que no
   tiene la forma no vale: `invalid`, se anota y se contesta (E61; 15 · E61).
2. **La prueba** (R7.5): la sesión o la entrada que nombra, por la fachada de `sign-in` (`proofOf`,
   § 12), y la firma con su llave pública sobre el contenido canónico. Sin prueba válida, `unproven`:
   no se aplica ni va a revisión, y queda como intento rechazado en Quién hizo qué, con `recordOnce` por
   dirección y ventana (E60). Si la sesión se cerró hace más de 30 días, `expired`: no se aplica, se
   anota y se le avisa a quien lo mandó con un aviso `expired` («Lo que decidió Carlos», 6).
3. **Repetido** (después de la firma, para que un repetido sin firma no devuelva el resultado de otro):
   si `id` ya está en `received`, contesta lo mismo; con otra huella, `409 id-reused`.
4. **La hora** (R7.6, § 7.4).
5. **Quién, ahora** (R8.2, R9.1): persona dada de baja (`users`), celular denunciado (`sign-in`,
   `wasCut`), entrada sin conexión no confirmada (`sign-in`, `proofOf().confirmed`) o **sesión cortada**
   (`proofOf().closedReason` es `revoked`: «Cerrar», «Cerrar todas» o «Se perdió un celular», Zócalo 02 ·
   R5.3, R5.4, R5.7; «Salir» o vencer no cuentan, 15 · R8.2, E103): **todo el envío** va a revisión con ese motivo (E62, E63,
   E66). **Pasado el tope de horas** (15 · R4.3, E104): si la hora resuelta pasa `offlineHours` desde
   `proofOf().lastUsedAt`, ese comando y los que siguen van a revisión con `past-hours`, aunque el
   dispositivo lo haya dejado hacer.
6. **El permiso** (R8.4): `can(personaDeAhora, def.need)`. Si no, mira el permiso que el dispositivo
   conocía, que viaja firmado por el servidor (`grant`, § 7.3): si lo tenía, va a revisión
   (`permission-lost`, E81; 15 · E81); si nunca lo tuvo, `invalid` y se anota como intento rechazado.
7. **La regla del módulo** (`def.apply`): devuelve `applied`, `applied` con sus anomalías, `review`
   (con su motivo y el otro lado, R8.3), `lost` (con su aviso, R8.6), `ask` (§ 7.2) o `invalid`. El módulo valida
   todo como cualquier pedido (R8.5) y aplica con la hora resuelta.
8. **Anota** `received` y, si va a revisión, `batches` y `reviews`, abre o pone al día la anomalía
   `offline.done-offline` del envío (`anomalies.open`, sujeto `offline:batch:<id>`) y deja un aviso
   `review` a quien lo hizo («Lo que decidió Carlos», 8; uno por envío, no por comando).

## 5. Eventos y auditoría

| Evento | Texto de la auditoría | Cuándo |
|---|---|---|
| `offline.option-on` | «Prendió Trabajar sin conexión en <dispositivo>» | `POST /api/offline/option` (R12.3) |
| `offline.option-off` | «Apagó Trabajar sin conexión» o «Se apagó sola: <por qué>» | El comando `offline.option-off`, que el dispositivo encola al apagarse (R12.3) |
| `offline.held` | «Lo hecho sin conexión no pasó: <por qué>», con lo que es | Un comando va a revisión (R12.2) |
| `offline.accepted`, `offline.rejected` | «Aceptó…», «Rechazó…», con la cosa | Una decisión (R12.2, E77) |
| `offline.lost` | «Se perdió lo hecho sin conexión: <por qué>» | `lost` (R8.6) |
| `offline.invalid`, `offline.unproven` | Intento rechazado | E60, E61, permiso que nunca tuvo (R8.4) |
| `offline.id-reused` | Intento rechazado | El mismo `id` con otro contenido |

- **Lo aplicado lo anota su módulo,** con su evento de siempre y el actor con la marca sin conexión:
  `actor.offline = { madeAt, arrivedAt, timeUnconfirmed }` (R12.1, E48). Cuando dos dispositivos
  chocan, el lado aplicado queda en su evento y el otro en `offline.held` (R12.2, E58).
- **No escucha eventos:** la baja y la denuncia se preguntan a las fachadas de `users` y `sign-in` al
  llegar cada comando, sin guardar nada de eso.

## 6. Conexiones

- **`piggyback`, un campo,** la letra `w` (la lista es del [marco](frame.md), § 5), con `need:
  'offline.work'` o, sin el permiso, solo a quien tiene avisos sin ver o cosas en revisión: `<versión
  de la copia>-<avisos>-<en revisión>` (`3f9a1c2e-1-2`). La versión de la copia son 8 letras de la
  huella de las huellas de las cubetas de las partes que esa persona recibe; se arma de la memoria
  (§ 7.5). Unos 15 bytes por respuesta.
- **Los ajustes** que usa el dispositivo sin conexión (los días de la copia vieja y las horas de la luz
  en rojo) viajan en la misma `w` solo cuando cambian: la aplicación los pide con `GET /api/offline/mine`
  al ver un número distinto. Las horas para trabajar son las de entrar (Zócalo 06 · R21.1): el campo
  `h` de `sign-in`, que pasa a ir también a la computadora con la opción prendida (§ 12).
- **Ningún tema.** Lo hecho sale con `request` cuando vuelve la conexión; la copia, con `request`
  cuando la cabecera dice que cambió y hay Wi-Fi.
- **El vínculo** (R7.9, E53, E88; 15 · E88): con el celular y la computadora vinculados sin internet, la
  pantalla que confirma algo en el dispositivo sin la opción le pasa el comando al otro por `peer`
  (mensaje `offline.enqueue`), que lo guarda en su cola con su firma; si ninguno tiene la opción, la
  acción está gris (E89). Lo pide a `device-link` (§ 12). **Antes de firmar,** el celular valida lo que le
  llega igual que lo suyo: el `kind` contra su registro, el esquema, el tamaño, su ventana y sus permisos, y
  que la persona de la computadora sea la misma que la suya; `doneOn` va dentro de lo firmado. Lo que no
  pasa no se firma y la computadora lo dice.

## 7. Sin conexión: los comandos y la copia

### 7.1 Qué hace la aplicación

- **La ventana** (R4.3, R4.4, E26, E27): `useOfflineWindow()` generaliza `useOfflineEntry` (offline.md,
  § 5): se puede trabajar si la opción está prendida y la copia bajada, hay sesión (la de antes del
  corte, o una entrada sin conexión), no se cumplieron las horas desde el último contacto y el reloj no
  está atrasado respecto de `maxSeenAt`. Pasado el tope, las acciones `offline: 'works'` del registro
  del marco se ponen grises con «Pasaron 24 horas sin conexión: para seguir hace falta internet»; lo
  que está en la pantalla queda (R4.4).
- **Sin la opción,** nada se guarda (R4.5, E28): la cola no existe y las acciones que escriben se ven
  grises; el aviso de error o de mejora lo guarda `tickets`, como siempre.
- **Hacer algo** (`useOfflineCommand(kind)`): el modelo de la pantalla llama `run(payload)`; con conexión,
  va a la ruta de su módulo; sin conexión y dentro de la ventana, valida con el mismo esquema
  compartido, cierra, firma y encola (§ 7.3); fuera de la ventana, no. Con el último `can()` conocido
  (R4.1, E25).
- **Mandar** (R7.1 a R7.4): `sendPending()` (offline.md, § 5) manda, después de la salida pendiente y
  de las entradas sin conexión, la cola de la persona de la sesión, en orden, de a tandas de hasta 20. Borra cada
  uno cuando el servidor contesta un resultado, cualquiera (R7.4); con error de red o `5xx`, para y
  espera la próxima vuelta de la red (`recheck`), nunca un temporizador propio (R7.4, E54). La luz pasa
  por «Enviando…» (E44).
- **Salir** (R7.8, E51, E52): «Salir» pregunta `pendingCount()`: con cosas sin mandar, el aviso de la
  maqueta y sale; la cola queda con su `userId` y se manda cuando esa persona vuelve a entrar ahí. Otra
  persona en ese dispositivo no la ve ni la manda.
- **Se apaga sola** (R5.6, R6.9, R9.4, E42, E63, E66): cuando el servidor dice que la persona no tiene
  el permiso, fue dada de baja o el celular fue denunciado, la aplicación borra `copy` y `keys`, encola
  `offline.option-off` con el porqué y **manda la cola antes** de mostrar la entrada: lo guardado está
  cerrado para el servidor y no necesita la huella (ADR-103).

### 7.2 El registro de los comandos

`OfflineCommandDef`, en la carpeta `offline/` de la capa de cada módulo (arquitectura, «Lo que cruza
entre módulos»); el esquema, en `src/shared/contracts/offline/<module>.ts`, que usa también la
aplicación. Los junta `src/server/assembly/offline.ts` y se los da a `offline` por su contexto (ADR-028):

```ts
type OfflineCommandDef<P> = {
  kind: `${ModuleName}.${string}`;          // 'business-overview.add-movement'
  need: Need;                                // el mismo permiso que con conexión (R4.1)
  schema: ZodType<P>;                        // el compartido, estricto
  apply(trx: Trx, cmd: OfflineCommand<P>, actor: Actor): Promise<Outcome>;
  accept?(trx: Trx, cmd: OfflineCommand<P>, actor: Actor): Promise<Outcome>; // R9.2, R11.6: sin el motivo que lo frenó;
                                             // sin él (el cierre de caja), la tarjeta muestra «Visto» y «Aceptar las N» lo saltea
  reject(trx: Trx, cmd: OfflineCommand<P>, actor: Actor): Promise<NoticeSays>; // R11.5: lo que su capítulo hace al rechazar
  describe(payload: P): Says;                // qué es, con su hora y su importe (R11.2, R10.1, R10.4)
  maxBytes?: number;                         // de arranque 64 KB; más grande, solo si lo pide (las fotos de un aviso)
  rejectSays(payload: P): string;            // lo que confirma «Rechazar» (R11.3)
};
type Outcome =
  | { status: 'applied'; anomalies?: number }
  | { status: 'review'; reason: 'conflict' | 'module'; why: string; otherSide?: Says }
  | { status: 'lost'; notice: NoticeSays }
  | { status: 'ask'; question: Says }          // queda en el dispositivo hasta que la persona elige
  | { status: 'invalid'; error: string };
```

- **`ask`** (lo pide `stock-counts`, R8.4 de 16): no se aplica nada ni se anota en `received`; la
  aplicación saca el comando de la cola (la cola sigue) y lo pasa a «Para decidir», donde la pantalla de su
  módulo muestra la pregunta («Sumar» o «Reemplazar», «Pasarlo acá»). Con la elección, el mismo comando
  sale otra vez con `payload.choice`, con el mismo `id`.
- `Says` lleva sus importes como `{ cents, sensitive }` y su `shownWith`, como los tipos de anomalías:
  la tarjeta tapa lo que la persona no ve.
- **Del lado de la aplicación,** cada módulo registra `OfflineCommandView { kind, listItem(payload) }`
  en `src/app/modules/<module>/offline.ts`: cómo se ve en su lista lo propio sin mandar o en revisión
  (R10.2, R10.5). `useOfflineMarks(kind)` le da a cada lista los suyos con `unsent` o `in-review`, y
  la pieza `ui/offline-pill/` los dibuja.

### 7.3 El comando que viaja

```ts
type OfflineCommand<P> = {
  id: string;                     // UUID v7 del dispositivo; es el id de lo que crea
  kind: string;
  payload: P;
  batch: string;                  // la vuelta de envío
  made: { server?: number; device: number; lastContact: number }; // § 7.4
  by: { session: string } | { offlineSignIn: string };
  grant: string;                  // los permisos conocidos, firmados por el servidor (§ 12)
  doneOn?: string;                // el otro dispositivo vinculado, si se hizo ahí (R7.9)
};
```

- **La firma:** ECDSA P-256 con la llave de prueba de esa sesión o de esa entrada (no exportable,
  ADR-015), sobre el JSON canónico del comando, hecha al encolar.
- **Cerrado para el servidor:** el comando y su firma se cifran con la llave pública del servidor para
  sin conexión (ADR-103). En la cola, además, una copia cifrada para el dispositivo, para mostrarlo en
  las listas y en la luz.
- **El `id`:** UUID v7 válido y que no existe; **sin ventana de hora** para los comandos sin conexión:
  el reloj del dispositivo puede estar mal (E86) y el servidor nunca saca la hora del `id`
  (arquitectura). Lo controla `isUuidV7(id)` de `platform/ids.ts`, que hace la base ([frame.md](frame.md),
  tarea 14).

### 7.4 La hora

`resolveMadeAt(made, contactoDelServidor, llegada)`, pura, en `rules.ts`:

- **Con cronómetro** (`made.server`, la hora del servidor del último contacto más `performance.now()`
  desde ahí, `platform/server/clock.ts`): esa (E48). Vale mientras la página no se recargó desde el
  contacto; si se recargó, no hay cronómetro.
- **Sin cronómetro:** la del reloj del dispositivo, con «hora no confirmada» (E79), si cae entre el
  último contacto que conoce el servidor de esa sesión (`proofOf().lastUsedAt`, menos el margen de 5
  minutos con que se escribe) y la llegada.
- **Imposible** (antes del contacto o después de la llegada, también con cronómetro): la llegada, con
  «hora no confirmada», y la anomalía `offline.impossible-time`, que se abre ya «Revisada» (R7.6, E49).
- La hora resuelta es la que queda en lo hecho, en su factura y en la caja (15 · R7.6).

### 7.5 La copia

`OfflineCopyPartDef`, el mismo patrón de registro (ADR-105):

```ts
type OfflineCopyPartDef<Row> = {
  part: `${ModuleName}.${string}`;       // 'catalog.products'
  need: Need;                            // quién la recibe, además de 'offline.work'
  schema: ZodType<Row>;                  // estricto: solo los campos permitidos (R6.3)
  buckets: number;                       // 256 para los productos, 16 para lo chico
  scope?: 'all' | 'person';              // 'person': lo de cada persona, chico, baja entero
  rows(db: Db, ids?: string[], personId?: string): AsyncIterable<Row>;
  changedBy: EventName[];                // los eventos que traen los ids que cambiaron
};
```

- **Las partes de cada persona** (`scope: 'person'`, las ventas propias de hoy) no tienen cubetas: bajan
  enteras con cada puesta al día y no cuentan en la versión; son de decenas de filas.
- **La memoria:** al arrancar, `offline` lee cada parte una vez y guarda la huella de cada cubeta
  (`hash(id) mod buckets`); con cada evento de `changedBy`, recalcula las cubetas de esos ids. La
  versión de la copia de la cabecera sale de ahí, sin consultas.
- **Bajar:** el dispositivo manda las huellas que tiene; el servidor contesta las cubetas distintas,
  enteras (lo que cambió, lo nuevo y lo borrado, de una vez), como `application/x-ndjson` comprimido por
  Caddy (el `match` del `encode` de `/api/*` en `deploy/Caddyfile` suma ese tipo, con `flush_interval -1`
  para que el avance siga llegando); `dryRun` dice el tamaño **comprimido**: junto a la huella de cada
  cubeta se guarda cuánto pesó comprimida la última vez que se mandó, y una que nunca se mandó se estima
  con lo que pesa sin comprimir dividido 3. Una prueba de `pnpm headers` pide la copia con
  `Accept-Encoding: gzip` y mira que vuelva comprimida. Cada tanda de cubetas (unos 1.000 productos) se lee
  entera, se suelta la conexión de la base y recién entonces se escribe, respetando `drain`.
- **Las huellas de cada fila** (ADR-105): la memoria guarda, por cubeta, la huella de cada fila (8
  bytes), así un evento recalcula solo esas filas y no la cubeta entera. La aplicación muestra de cuándo es la
  copia en cada pantalla que la usa (R6.2, E22).
- **Sola, solo por Wi-Fi** (R6.5, E37, E38): cuando la `w` trae otra versión, la pantalla está a la vista
  y `navigator.connection.type` es `wifi` o `ethernet`; en una computadora sin ese dato, sí; en un
  celular sin ese dato, no. Con datos móviles, solo con «Ponerla al día con datos», que dice antes
  cuánto baja (`dryRun`, R6.6, E39).
- **El lugar** (R6.8, E40): antes de bajar, `navigator.storage.estimate()` contra lo que dijo `dryRun`;
  si no entra, no baja y dice cuánto falta. Al prender la opción pide `navigator.storage.persist()`, para
  que el navegador no la borre solo.
- **La privacidad** (R6.3, E35, E36, E95; 15 · E35, E36, E89): una prueba por parte compara su
  esquema con la lista de campos privados y de lo que esconde un permiso de ver
  (`src/shared/contracts/private-fields.ts`, la de [mcp.md](mcp.md)); un campo privado solo pasa si
  la parte lo nombra en `exceptions`, con el punto del capítulo que lo justifica (el CUIT, 15 · R6.3).
- **Las fotos** no van (R6.4, E43): la pantalla sin conexión muestra la que el navegador ya tenía
  guardada (la ruta de la foto sale con `private, max-age=31536000, immutable`,
  [catalog-photo.md](catalog-photo.md)) y, si no, sin foto.

### 7.6 Lo que ponen los módulos

**Ya diseñado:**

| Módulo | Comandos | Lo que baja | Diseño |
|---|---|---|---|
| `sales` | `sales.charge` (vender, también en cuenta corriente), `sales.hold` y `sales.empty-held` (la venta en espera) | Los ajustes de Vender; las ventas en espera del dispositivo; las ventas propias de hoy y las que se vieron en «Ventas del día», con sus renglones (10 · R8.1) | [sales.md](sales.md), § 6 |
| `customers` | `customers.quick-add` (el alta rápida) y `customers.collect-payment` (cobrar un pago; el permiso es `customers.collect`) | La parte de los clientes activos (15 · R6.3) | [customers.md](customers.md), § 6 |
| `stock-counts` | `stock-counts.count-line` (un renglón contado), con el resultado `ask` (§ 7.2) | El conteo abierto que la persona tenía en pantalla | [stock-counts.md](stock-counts.md), § 6 |
| `business-overview` | `business-overview.add-movement` (retiro, gasto, ingreso) y `business-overview.close-register` | Las categorías activas, el fondo para el cambio, el último cierre y los billetes | [business-overview-cash.md](business-overview-cash.md), § 6 |
| `purchases` | `purchases.receive` (recibir a mano, sin pedido ni foto) | Los proveedores activos, solo el nombre; «viene de a N»; los sectores | [purchases.md](purchases.md), § 7 |
| `stock` | Ninguno: vender y recibir mueven el stock por la fachada al aplicarse | De cada producto de la copia: la cantidad (o «sin contar»), lo apartado, «stock bajo» y el sector (15 · R6.2, E06) | [stock.md](stock.md), § 6 |
| `payments` | Ninguno: la cuenta del cobro viaja con la aplicación (`src/shared/payments/`) | Nada | [payments.md](payments.md), § 6 |

- **El permiso al llegar lo controla `offline`** (§ 4, paso 6) para todos: lo de quien nunca lo tuvo se
  rechaza y lo de quien lo perdió va a revisión (10 · R1.6; Zócalo 08 · R8.4). Los diseños de `sales` y
  `customers` lo nombran en su columna de revisión; la regla de su módulo no lo repite.
- **Lo que es de cada persona** (las ventas propias de hoy) es una parte con `scope: 'person'` (§ 7.5);
  **lo que se vio** (las ventas abiertas en «Ventas del día», el conteo abierto) lo guarda la pantalla al
  verlo con `remember(part, rows)`, cifrado como la copia, y se borra con ella.

**También diseñado** (en la 3d):

| Módulo | Comandos o parte | Lo que su regla al llegar hace | Diseño |
|---|---|---|---|
| `sales` | `sales.void`, `sales.correct`, `sales.exchange` (anular, corregir, cambiar) | Corregir o anular lo que otro tocó va a revisión con los dos lados (Zócalo 08 · R8.3, E57, E58); de dos correcciones de la misma venta, la que llega primero y la otra a revisión; el rechazo, lo que diga 10 | [sales-after-sale.md](sales-after-sale.md), § 6 |
| `sales` | `sales.lost-sale` («No llevó», 15 · E85) | La de la ruta | [sales-quotes-orders.md](sales-quotes-orders.md), § 6 |
| `catalog` | La parte `catalog.products`: lo que lista 15 · R6.2, sin costos, márgenes ni proveedor, con `offerEndsOn` y `regularSaleCents` (E143 de 08), sin combos, propios ni servicios, que van en la parte `catalog.own-products` con `need: 'price-lists.own'` (la regla de lectura del catálogo) | — | [catalog-c.md](catalog-c.md), § 10 |
| `administration` | Los ajustes de Administración que usan esas pantallas (15 · R6.1): los medios de pago y los de Vender los baja `sales` | — | [sales.md](sales.md), § 6 |

Las ventas y los cobros que llegan después del cierre suman a la caja por los eventos
`sales.offline-cash-applied` y `customers.offline-cash-applied` que escucha `business-overview`
(su diseño, § 5).

## 8. Pantallas

Lógica en `src/app/modules/offline/`; dibujo en `src/app/views/v15/offline/` con piezas de `ui/`. Los
textos, en `offline/texts.ts`, largos en la computadora y cortos en el celular.

- **Configuración → «Trabajar sin conexión»** (R5, R10.6, E29 a E34, E71; maqueta
  `device-settings`): la sección de la etapa a (offline.md, § 7) suma, en su modelo
  `useOfflineSetting()`: la opción también en la computadora, sin huella (R5.2); al prender, el tamaño
  (`dryRun`) y, con datos móviles, la pregunta (E32); «Bajando la copia…» con el avance en MB (E34); el
  celular que no puede cifrar, «Este celular no puede guardar tus datos de forma segura» (E33); sin
  lugar, cuánto falta (E40); prendida, de cuándo es la copia, cuánto ocupa, cuántas cosas hay sin
  mandar y hasta cuándo se puede trabajar (E71), y «Ponerla al día con datos · baja 6,2 MB». Apagarla
  borra la copia y avisa que lo sin mandar queda (E42).
- **La luz y lo que está por enviar** (R10.1, R10.3, E23, E44, E67): el marco los dibuja; `offline` le
  da `useOfflineStatus()`: `{ pending, oldestAt, red, until, sending }` y la lista (qué es, de cuándo,
  quién) para la tarjeta, con `describe` de la copia del dispositivo. Es lo que pide el marco
  ([frame.md](frame.md), § 11).
- **La copia en cada pantalla que la usa** (R6.2, R6.6, E22, E39): `useCopyAge(part)` da de cuándo es y
  si está vieja; la pieza `views/v15/offline/CopyAge` la dibuja con «Ponerla al día con datos».
- **«Sin mandar» y «En revisión»** (R10.2, R10.5, E23, E70; 15 · E70): `useOfflineMarks(kind)`; cada
  lista los suma a lo que trae del servidor. Lo de los demás es lo del último contacto, con su hora.
  Lo «En revisión» no se puede cambiar: su acción está apagada con el porqué.
- **El aviso al salir** (R7.8, E51): `signOutWarning()` da cuántas hay; lo dibuja el diálogo del marco.
- **El aviso de algo rechazado, perdido, en revisión o vencido** (R10.4, E68, E69, E83): al abrir con conexión, si la `w` trae
  avisos, `useOfflineNotices()` los pide y los muestra de a uno, en un diálogo que no se cierra solo:
  qué fue, por qué y qué hizo el sistema, con «Entendido». Lo pone `offline` en el lugar de los
  diálogos de la aplicación del marco (§ 12).
- **«Hecho sin conexión»** en Anomalías (R11, E72 a E76; maqueta `anomalies`, «Abrir el envío»):
  `OfflineBatchCard` en el lugar `anomalies.action`, con su modelo `useOfflineBatch(anomaly)`: la
  persona, el dispositivo, las dos horas y cada cosa con lo que es, su hora, por qué no pasó, el otro
  lado si chocó, «Aceptar» y «Rechazar» (o «Visto» y «Rechazar», si su comando no tiene `accept`: el
  cierre de caja que chocó); abajo «Aceptar las N» (saltea los que no tienen `accept`) y «Rechazar las N».
  Rechazar confirma con `rejectSays`. El motivo se ve con su texto: «Sesión cortada», «Pasado el tope de
  horas», «Dado de baja»… Lo propio sale sin botones, con «Lo decide otra persona» (E74).
- **Lo que se espeja** (valores con nombre): la cosa elegida del envío y la confirmación abierta. **Del
  servidor:** el envío, con `useMirroredQuery` y `refetch` después de decidir. **Local:** la cola y la
  copia, que son de cada dispositivo.
- **Teclado:** en la tarjeta, ↑ ↓ recorren las cosas y Alt + A, Alt + R aceptan y rechazan la elegida,
  en `shortcuts/offline-batch.ts`; en el aviso, Enter es «Entendido» (como la maqueta).

## 9. Administración

Dos ajustes en el registro (`src/shared/contracts/settings/offline.ts`, grupo «Sin conexión», `see` y
`change`: `settings.change`), con su rango de Zócalo 06 · R21:

| `id` | Qué | De arranque | Rango |
|---|---|---|---|
| `offline.stale-days` | A los cuántos días una copia avisa que está vieja (R6.6) | 3 | 1 a 30 |
| `offline.red-hours` | A las cuántas horas de algo sin mandar la luz se pone en rojo (R10.3) | 4 | 1 a 24 (E78) |

Las horas para trabajar son `offlineHours` de hoy (Zócalo 06 · R21.1). `offline` no pone una pantalla
en `administration.screens`: lo suyo se decide en Anomalías (§ 12).

## 10. Seguridad

- **Qué datos toca:** en el servidor, los comandos en revisión (lo que la persona hizo: productos,
  cantidades, importes, el nombre del cliente) y los avisos. En el dispositivo, la copia (sin costos,
  márgenes, proveedor de cada producto ni datos privados fuera de la excepción del CUIT) y la cola.
- **Quién puede:** mandar comandos, solo quien tiene la llave de prueba de una sesión o entrada
  (§ 4, paso 3); cada uno, con su permiso al llegar (§ 4, paso 6); decidir, `anomalies.review` y nunca lo propio
  (E73, E74); los avisos y «En revisión», cada uno los suyos.
- **Lo que entra de afuera:** todo el comando. Zod estricto con el esquema del módulo; los `id` que
  nombra (productos, clientes, conteos) los valida el módulo; nada se da por bueno por venir del
  dispositivo, y un valor «de la copia» se compara con el del servidor (R8.5). El `id` repetido con
  otro contenido se rechaza. El tamaño, como mucho 64 KB por comando, salvo el que declara su `maxBytes`.
- **Sin cookie, pero no abierto:** la ruta de los comandos no abre sesión ni devuelve datos; sin una
  firma válida no aplica nada (E60). Copiar la cola de un celular no sirve en otro: la llave de prueba no
  se exporta y la cola está cerrada para el servidor.
- **El permiso conocido** viaja firmado por el servidor (HMAC, § 12): el dispositivo no puede
  inventarse uno que nunca tuvo para mandar algo a revisión en lugar de al rechazo.
- **Lo guardado** (ADR-103): con el celular en otra mano, nada se lee sin la huella de esa persona
  (E41); en la computadora, sin entrar como esa persona (E80). Un celular sin PRF no prende la opción
  (E33).
- **Secretos:** la llave del servidor para sin conexión, la de los permisos firmados y la de la
  computadora salen de `SECRETS_KEY` por derivación (`platform/secrets.ts`, ADR-030), sin tabla.
- **Lo que se acepta, por la regla («el servidor no frena, revisa»):** quien toque el código del
  dispositivo puede encolar lo que quiera con su propia sesión, pero el servidor lo valida todo y lo
  ata a esa persona; si su cuenta se da de baja, va a revisión.
- **Auditoría:** § 5.

## 11. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Sin conexión»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta |
|---|---|
| Un comando al llegar | Como mucho 4 consultas propias (repetido, la prueba por la fachada, anotar, revisión) más las de su módulo; menos de 30 ms sin el módulo |
| La copia de los productos | Con 100.000 productos, unos 5 MB comprimida (unos 50 bytes por producto en columnas cortas); se mide en `pnpm perf` con el catálogo de prueba |
| La copia de los clientes | Con 3.000 clientes activos, unos 150 KB |
| Poner al día | Solo las cubetas cambiadas: un cambio de precio, una cubeta de los productos (unos 20 KB); una lista de precios de 5.000 productos, la copia casi entera |
| La memoria de las huellas | Una huella de 8 bytes por cubeta; recalcular una cubeta de 400 productos, menos de 5 ms |
| Arrancar | Leer cada parte una vez: con 100.000 productos, menos de 2 s, sin frenar el arranque (corre después de abrir el puerto) |
| La cabecera | Unos 15 bytes por respuesta, ninguna consulta |
| Abrir lo guardado | Una huella (celular) o un pedido de 100 bytes (computadora); descifrar la copia de los productos, menos de 1 s en el celular de Carlos |
| Buscar en la copia | El mismo índice de `src/shared/search/` que con conexión, armado en un `worker` al abrir lo guardado |

Lo que baja y sube solo va en [mobile-data.md](../mobile-data.md).

## 12. Lo que ofrezco y lo que pido

### Lo que ofrezco

- **Los registros** `OfflineCommandDef` y `OfflineCopyPartDef` (§ 7.2, § 7.5), con su prueba de forma al
  arrancar: los `kind` y `part` empiezan con el nombre de su módulo y no se repiten.
- **La fachada del servidor:** `notify(trx, personId, says, kind)`, para el aviso informativo de un
  módulo (la caja: «Tu cierre llegó», que pide [business-overview-cash.md](business-overview-cash.md)).
- **La fachada de la aplicación:** `useOfflineCommand`, `useOfflineWindow`, `useOfflineStatus`,
  `useOfflineMarks`, `useCopy(part)` (las filas descifradas), `useCopyAge`, `pendingCount`.
- **Los tipos de anomalía** `offline.done-offline` (grupo «Sin conexión», `decided`, `counts: true`,
  con su tarjeta en `anomalies.action`) y `offline.impossible-time` (`counts: false`: se abre ya
  revisada).
- **El campo `w`** de la cabecera; el permiso `offline.work` (offline.md, § 13); los dos ajustes; el
  grupo de la auditoría «Sin conexión».
- **A `tickets`** ([tickets.md](tickets.md), § 11): con la opción prendida, su comando `tickets.send` va en
  la cola con sus imágenes (el registro acepta `maxBytes` por comando: 3 MB para el suyo); sin la opción,
  su propia bandeja, que `sendPending()` manda después de la cola (offline.md, § 13).
- **A `sign-in`** ([sign-in.md](sign-in.md), § 18.4): `offline` se lleva `sign-in/offline/` y el permiso
  (offline.md, § 13), con las pruebas de Zócalo 01 · E50 y E51.
- **Al manual:** el capítulo «Sin conexión» (`offline`), con el ícono `cloud-off`.
- **A la caja** ([business-overview-cash.md](business-overview-cash.md), § 11): los dos comandos entran
  por el registro tal cual; el aviso de «tu cierre llegó» con `notify`; el cierre que chocó con otro,
  ver «Lo que decidió Carlos», 3.
- **A `sales`, `customers`, `stock-counts` y `purchases`:** sus comandos entran por el registro tal
  cual; el aviso de lo rechazado (10 · R8.7, 13 · R11.2) y de lo perdido con el sector y cuántos
  renglones (16 · R8.5) salen de su `reject` y de su `lost`; el resultado `ask` (§ 7.2); `remember` para
  lo visto y las partes de cada persona (§ 7.6); el borrador de una recepción sin conexión queda en la
  cola como cualquier comando hasta que el servidor contesta (lo pide `purchases`).
- **Lo que piden los demás diseños** (juntado en la 3d, T164): la parte `stock.levels` de `stock` aparte de
  `catalog.products`; la fila del tema `catalog.duplicates-search` y los campos del avance de una lista
  (`waitingFor: 'ai'`, `ai`, `asking`) en `mobile-data.md`; la copia trae `offerEndsOn` y
  `regularSaleCents`, y el dispositivo muestra el precio normal pasada la fecha (E143); lo de la luz y el
  tope de horas que tenía el marco es `useOfflineStatus` y `useOfflineWindow`; «Hecho sin conexión» muestra
  los dos lados de una venta que cambió; `mobile-data.md` no suma nada por el marco ni por los atajos.

### Lo que pido a otros módulos

- **A `sign-in`:** `proofOf`, `wasCut`, `grant`, el campo `h` en la computadora, la ventana y la PRF:
  resuelto en [sign-in.md](sign-in.md), § 18.4.
- **A la base:** `derive`, `isUuidV7` y `offline` en el `Actor`: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) y
  [la arquitectura](../architecture.md), «La plata, los identificadores y lo que se hace sin conexión».
- **A `audit-log`:** la marca «Hecho sin conexión»: resuelto en [audit-log.md](audit-log.md), § 14.8.
- **A `anomalies`:** abrirla ya revisada: resuelto en [anomalies.md](anomalies.md), § 10 (`reviewed: true`).
- **A `frame`:** `frame.pinned-dialogs`, la tarjeta de la luz y sacar `offline` de
  `administration.screens`: resuelto en [frame.md](frame.md), § 10 y [la arquitectura](../architecture.md), «Los lugares con nombre».
- **A `device-link`:** `offline.enqueue` por `peer`: resuelto en [device-link.md](device-link.md), § 23.7.
- **A `catalog`:** la parte `catalog.products`, con el stock en la parte `stock.levels` de `stock`:
  resuelto en [catalog-c.md](catalog-c.md), § 10 y [stock.md](stock.md), § 10.
- **A `sales`:** los comandos que faltan con `accept`, `reject`, `describe` y `rejectSays`: resuelto en
  [sales.md](sales.md), § 10.
- **A `customers`, `stock-counts`, `purchases` y `business-overview`:** lo mismo y su parte de la copia:
  resuelto en [customers.md](customers.md), § 10, [stock-counts.md](stock-counts.md), § 10, [purchases.md](purchases.md), § 12 y
  [business-overview-cash.md](business-overview-cash.md), § 11. El cierre que chocó con otro: solo «Rechazar» o «Visto» («Lo que decidió Carlos», 3).
- **A `tickets`:** nada más que su comando.

## 13. Escenarios y pruebas

Cada prueba nombra su escenario: `offline-E44` los de Zócalo 08 y `offline-15-E55` los de Ferrebress.

| Escenarios | Prueba |
|---|---|
| Zócalo 08 · E22 a E28; 15 · E22 a E26 | Unitarias de `useOfflineWindow` con el reloj falso y del registro del marco con la red cortada |
| Zócalo 08 · E29 a E34, E90, E91 | De la sección de Configuración, con `dryRun` y el estado de la red simulado; E90 y E91 con el permiso `offline.work` quitado y puesto |
| Zócalo 08 · E35, E36, E95; 15 · E35, E36, E89 | La prueba de privacidad de cada parte (§ 7.5), con una persona con «Ver costos» |
| Zócalo 08 · E37 a E40, E43; 15 · E43 | Unitarias de la puesta al día por cubetas con Wi-Fi, datos y sin lugar; la ruta con `dryRun` |
| Zócalo 08 · E41, E80 | De `sealed-store` (ADR-103): sin la llave no se lee nada; en la computadora, con la clave del servidor |
| Zócalo 08 · E42 | Apagar con cosas sin mandar |
| Zócalo 08 · E44 a E47, E51 a E54 | Unitarias de `sendPending` con la cola; la ruta, con el mismo comando dos veces y con otra huella |
| Zócalo 08 · E48, E49, E79, E86, E87; 15 · E48 | Unitarias de `resolveMadeAt` y de la ruta con la hora de llegada falsa |
| Zócalo 08 · E57, E58, E60 a E62; 15 · E61 | La ruta, con un módulo de prueba que choca, firmas de verdad y una sin firma |
| Zócalo 08 · E63 a E66, E81; 15 · E64, E65, E81 | La ruta y las de revisión, con la persona dada de baja, el celular denunciado y el permiso quitado |
| Zócalo 08 · E67 a E71; 15 · E23, E70 | De `useOfflineStatus`, `useOfflineMarks` y `useOfflineNotices` |
| Zócalo 08 · E72 a E78; Zócalo 06 · E74 a E76, E81 | Las rutas de revisión y la tarjeta; E78, del registro de ajustes |
| Zócalo 08 · E88, E89; 15 · E88 | Del vínculo con un `peer` de prueba |
| 15 · E50, E55, E56, E59, E82 a E84 | Las escriben `sales` (S14), `customers` (CL13) y `stock-counts` (tarea 10) con su comando, sobre el módulo de prueba de esta |
| 15 · E85 | La escribe `sales` con «No llevó» ([sales-quotes-orders.md](sales-quotes-orders.md)) |
| 15 · E103, E104 | La ruta con una sesión cortada (y una cerrada con «Salir», que pasa) y con un comando hecho después del tope de horas |
| Lo de las revisiones | La ruta con un comando sin `accept` («Visto»), el aviso `review`, uno vencido (`expired`) y la firma antes del repetido; el límite por dirección con dispositivos inventados; el vínculo que no firma lo que no valida |
| De punta a punta (se le justifica a Carlos antes) | Vender sin conexión en el celular, volver la red y ver que llega una vez; rechazar desde Anomalías y ver el aviso |
| Pantallas | Capturas de la sección, la luz en rojo, el aviso, la tarjeta del envío y «Sin mandar» en una lista, en claro y oscuro |

**No aplican:** Zócalo 08 · E92 a E94 (desinstalar «Sin conexión»): en Ferrebress no hay extensiones,
la etapa b es parte del monolito y «Sin conexión» es el permiso `offline.work` (arquitectura). E90 y
E91 se prueban como quitar y dar ese permiso.

## 14. Tareas

1. **La página de prueba del cifrado con la huella** (PRF) en el celular de Carlos, como la de la etapa
   a (offline.md, tarea 1). Si su celular no la tiene, se para y se le pregunta.
2. **Lo que pide a la base y a los genéricos:** lo de `sign-in` y `anomalies` de § 12, y mudar
   `sign-in/offline/` a `offline` con sus pruebas (offline.md, § 13). `derive`, `isUuidV7` y el `Actor` con
   `offline` ya están: los hace la base ([frame.md](frame.md), tarea 14, y [audit-log.md](audit-log.md),
   § 14.10, tarea 3), y esta etapa los usa. Depende de nada.
3. **El servidor de `offline`:** las tablas, los registros con su prueba, la ruta de los comandos con un
   módulo de prueba (pasa, anomalía, revisión, perdido, inválido), la hora, la prueba, el permiso
   firmado y la auditoría. Depende de 2.
4. **La revisión:** las rutas de decidir, los avisos, el tipo de anomalía y su tarjeta. Depende de 3.
5. **La copia en el servidor:** las cubetas en la memoria, la ruta con `dryRun` y el flujo, la versión en
   la cabecera, la prueba de privacidad. Depende de 3 (los registros de las partes de la copia).
6. `[P]` **Lo guardado en la aplicación:** `sealed-store` con los dos modos de abrir. Depende de 1.
7. **La cola en la aplicación:** `useOfflineCommand`, `useOfflineWindow`, `sendPending` con la cola,
   salir con cosas sin mandar, apagarse sola. Depende de 3 y 6.
8. **La copia en la aplicación:** bajarla, ponerla al día por Wi-Fi, el lugar, `useCopy` y el índice de
   búsqueda en el `worker`. Depende de 5 y 6.
9. **Las pantallas:** la sección de Configuración, la luz, las marcas, el aviso, la tarjeta. Depende de
   4, 7 y 8.
10. **El vínculo:** `offline.enqueue` por `peer`. Depende de 7.
11. **Los comandos y las partes de la copia de cada módulo** se programan y se registran en esta entrega,
    cada uno en la carpeta de su dueño, y ninguna entrega anterior los hace: `sales` (S14: cobrar y dejar en
    espera; D8: anular, corregir y cambiar; Q1: «No llevó»; F8: la factura de lo hecho sin conexión),
    `customers` (CL13), `business-overview` (C10 y C11), `purchases` (P17), `stock-counts` (tarea 10),
    `tickets` (`tickets.send`), y las partes de la copia de `stock` (`stock.levels`) y de `catalog`, con
    sus `accept`, `reject`, `describe` y `rejectSays`. Depende de 3 y 5.
12. La prueba de punta a punta, `what-needs-internet.md` y `mobile-data.md` con lo medido; las
    revisiones del código y de seguridad. Depende de 9 a 11.

**Tarea 13, lo que piden los demás diseños** (entrega: 15 b; va después de las tareas de arriba que toca): Las filas de `mobile-data.md` de § 12, la parte `stock.levels` y la oferta en la copia (§ 12).

## Lo que decidió Carlos

1. **La huella para abrir lo guardado** se pide una vez por apertura de la aplicación, cuando una pantalla
   necesita la copia, o en la misma huella de la entrada sin conexión.
2. **Un celular sin PRF** no prende «Trabajar sin conexión» (y no entra sin conexión), y dice por qué.
3. **El cierre de caja que chocó con otro** tiene solo «Rechazar» o «Visto» (el dinero queda como diferencia,
   R11.5), con el porqué a la vista, y se le avisa a quien cerró: su comando no tiene `accept` (§ 7.2).
4. **Dos correcciones de lo mismo:** se aplica la que llega primero y la otra va a revisión con los dos lados.
   Zócalo 08 · R8.3 y E58 se reescriben en Ferrebress con ese número.
5. **La computadora que se recarga sin conexión** sigue andando mientras no se cierre la pestaña: la clave
   va en `sessionStorage`.
6. **Lo que llega más de 30 días después** de cerrada su sesión se rechaza y se avisa a quien lo mandó
   (`expired`, § 4, paso 2).
7. **El E89 de 15** pasa al primer número libre: cada prueba nombra uno solo.
8. **Se avisa también lo que va a revisión**, además de lo rechazado y lo perdido; se corrige R10.4 (el aviso
   `review`, § 4, paso 8).
9. **«Hecho sin conexión»** se revisa con «Revisar las anomalías».

**Lo que contesto de otros diseños:** la pregunta 3 de [customers.md](customers.md) (qué lleva la copia de
cada cliente) ya la contesta 15 · R6.3, que nombra la condición frente al IVA, el saldo, el límite, el
descuento y «atrasado»: lo corto es solo el resumen de 15. Lo único que `customers` suma fuera de esa
lista es si tiene la cuenta habilitada, que no es un dato privado y hace falta para vender en cuenta sin
conexión (R6.2: lo mínimo para R4.1).
