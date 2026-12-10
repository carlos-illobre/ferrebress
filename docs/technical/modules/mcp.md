# Diseño técnico · 19 · Conectar una IA (`mcp`)

Implementa [Zócalo 11](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/11-mcp/rules.md)
(R1 a R11, E01 a E36) y lo que pone Ferrebress en el [capítulo 19](../../chapters/19-mcp/rules.md)
(R4.1, R4.2, R6.1, R6.2, R9.1 y sus escenarios). La maqueta final es la 1.5: `ai-authorize` y
`ai-connections` ([computadora](../../design/mockups/v15/desktop/ai-authorize/),
[celular](../../design/mockups/v15/phone/ai-authorize/)), y «Mis IA conectadas» dentro de
`device-settings` (`?mine=ai`). «Lo que pide la IA» (pantalla 3) no tiene maqueta: llega con las
funciones que cambian algo (§ 9).

Es un módulo genérico (arquitectura, «Lo genérico y lo de la ferretería»), número 12 del orden: **no
tiene ninguna función de la ferretería.** Las funciones que ve una IA las registra cada módulo dueño
del dato, con la forma de § 4, y `mcp` las sirve, las controla y las anota. Cómo se habla MCP, en
[ADR-100](../adr/ADR-100-mcp-server.md); cómo se autoriza, en
[ADR-101](../adr/ADR-101-mcp-authorization.md).

## 1. Qué resuelve

- **Conectar:** una IA de afuera (probada con Claude) se conecta por HTTPS al servidor de la
  ferretería, con OAuth: la persona entra con Google en ese momento, ve los tres avisos, elige «Solo
  leer» y autoriza (R1, R3.1 a R3.4, R11.3).
- **Usar:** la IA llama a las funciones registradas, con los permisos de la persona en ese momento, con
  tope de pedidos y de renglones, y todo queda en Quién hizo qué «vía IA» (R2, R4, R7, R8).
- **Cortar y ver:** «Mis IA conectadas» en Configuración → Lo tuyo, y Administración → IA conectadas
  con el interruptor (R3.5 a R3.7, R5).
- **Cambiar algo,** en una segunda etapa: lo que pide la IA espera la confirmación de la persona en la
  aplicación (R6). Ninguna función cobra, anula, mueve la caja, administra personas o roles ni
  cambia ajustes (19 · R6.2): esas funciones no existen, y una prueba lo controla (§ 4.3).

## 2. Entidades

Esquema `mcp`.

### `mcp.clients`

Las IA que se registraron solas (OAuth, registro dinámico de clientes, ADR-101).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | El `client_id` que se le da a la IA |
| `name` | `text`, hasta 60 | El nombre con que se presenta («Claude»): texto de afuera, limpio con `cleanText` |
| `redirect_uris` | `text[]`, de 1 a 5 | Adónde puede volver el código. Solo `https://` o `http://localhost` y `http://127.0.0.1` |
| `created_at` | `timestamptz` | Para borrar los que nunca se usaron |

- Un cliente sin ninguna conexión se borra a las 24 horas, en la limpieza diaria que ya corre (las de
  `sign-in`, con la plataforma): registrarse no pide nada y no se guarda basura.

### `mcp.connections`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del servidor |
| `user_id` | `uuid` | De quién es (R3.3) |
| `client_id` | `uuid` | Qué IA |
| `ai_name` | `text` | El nombre de la IA al autorizar: lo que ven las pantallas y la auditoría aunque el cliente se borre |
| `read_only` | `boolean` | «Solo leer» (R2.3) |
| `token_hash` | `bytea`, único | SHA-256 de la clave de la conexión; la clave no se guarda |
| `created_at`, `expires_at` | `timestamptz` | Desde cuándo y cuándo vence (R3.4) |
| `last_used_at` | `timestamptz`, nulo | El último uso (R3.5), escrito por tandas, como el de las sesiones |

- **Índices:** la clave; `token_hash` único (buscar la conexión de cada pedido); `user_id` (Mis IA
  conectadas y cortar todas al dar de baja). Son pocas filas: una ferretería tiene decenas.
- **En la memoria:** las conexiones vigentes, por `token_hash`, cargadas al arrancar y al día con cada
  cambio (como los nombres de los dispositivos en `sign-in`): cada pedido de la IA no consulta la base.
  Con varias copias del servidor, pasa a leerse de la base o a avisarse entre copias (arquitectura,
  «Escala»).
- **Lo que vence se borra:** la limpieza diaria borra las conexiones vencidas. Cortar borra la fila.
  Lo que pasó queda en Quién hizo qué.

### `mcp.requests` (segunda etapa, § 9)

Lo que pide la IA y espera confirmación (R6.3).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | |
| `connection_id`, `user_id` | `uuid` | De qué conexión y de quién |
| `function_id` | `text` | Qué función |
| `input` | `jsonb` | Lo que pidió, validado con el esquema de la función |
| `changes` | `jsonb` | Lo que cambia exactamente, cada dato antes y después (R6.3), armado por la función |
| `base` | `text` | La huella de los datos al pedir: si cambió al confirmar, no se hace (R6.4, E24) |
| `created_at`, `expires_at` | `timestamptz` | Vence a los minutos de Administración (R6.4, E23) |

- **Índice:** `user_id` (lo que espera cada persona y su número).
- Confirmado, rechazado o vencido, se borra: la historia queda en Quién hizo qué.

### En la memoria, sin tabla

- **Los pedidos de autorización** abiertos (el `state`, el `code_challenge`, el cliente y adónde
  vuelve), 10 minutos, y **los códigos de autorización**, 60 segundos y de un solo uso (ADR-101).
  Si el servidor se reinicia en medio, la IA vuelve a pedir autorizar.

## 3. API

### 3.1 Lo que usa la IA (sin sesión, fuera de `/api`)

| Ruta | Qué hace |
|---|---|
| `GET /.well-known/oauth-protected-resource` | Dice que `/mcp` se autoriza con este servidor (RFC 9728) |
| `GET /.well-known/oauth-authorization-server` | Las direcciones de OAuth y lo que acepta: código con PKCE `S256`, registro dinámico, sin clave de cliente (RFC 8414) |
| `POST /mcp/register` | Registro dinámico (RFC 7591): `client_name` y `redirect_uris`; cada dirección `https` tiene que ser de un dominio de `mcp.allowed-domains` (19 · R3.2) o de la misma máquina; si no, `400 invalid_redirect_uri`. Devuelve el `client_id`. Límite de 10 por hora por dirección y un tope total de 500 clientes sin conexión (el más viejo se borra) |
| `GET /mcp/authorize` | Valida el cliente, `redirect_uri` (igual a uno registrado), `response_type=code`, `code_challenge` con `S256` y `state`. Si el cliente o adónde vuelve no valen, una página de error y **no vuelve a ningún lado** (OAuth). Si el dominio adonde vuelve ya no está en la lista, la página dice que no está permitido y a quién pedírselo (19 · R3.2, E39, E40). Si valen, guarda el pedido en memoria (límite por dirección; como mucho 1.000 abiertos, se descarta el más viejo, como los `nonce` de `sign-in`) y lleva a la aplicación, `/connect-ai#<pedido>` |
| `POST /mcp/token` | Un código que llega por segunda vez se rechaza **y corta la conexión que se creó con él** (OAuth 2.1). `grant_type=authorization_code` con el código, `code_verifier`, `client_id` y `redirect_uri`: si todo coincide, devuelve la clave de la conexión (`access_token`, `token_type: Bearer`, `expires_in` hasta que vence la conexión). Sin `refresh_token`: vencida, la IA vuelve a autorizar (R3.4, E07). Límite por dirección |
| `POST /mcp` | MCP por HTTP, sin estado (ADR-100): `initialize`, `tools/list`, `tools/call`, `ping`. Con `Authorization: Bearer` |

**Cada pedido a `/mcp`**, en este orden (R11.2), y se queda en el primero que falla:

1. **La clave:** que exista una conexión vigente con esa huella. Si no (cortada, vencida o
   inventada), `401` con `WWW-Authenticate: Bearer error="invalid_token", resource_metadata=…`: la IA
   vuelve a llevar a autorizar (E04, E06, E07). Una clave de conexión no sirve en `/api` (E34): la
   sesión es otra cosa y `/api` no lee `Authorization`.
2. **El interruptor** (R5.1, E17): apagado, la IA recibe un error de la herramienta «La aplicación no
   acepta IA ahora», sin cortar nada.
3. **La persona:** activa (si no, la conexión ya se cortó con la baja, § 5) y con `mcp.connect`: sin el
   permiso, «Te falta el permiso “Conectar una IA”»; la conexión no se corta (sacar un permiso no
   borra nada, 02 · R9.6) y vuelve a andar si se lo dan.
4. **El tope de pedidos** por conexión y también por persona (R7.1, E18; con varias conexiones el tope no
   se multiplica): `limit` de la plataforma, con la ventana de un minuto; pasado, `429` con `Retry-After`, y el intento se anota una vez por ventana.
5. **La función:** que exista; que la persona tenga su `need` ahora (R2.2, E13, E15); que no cambie
   nada si la conexión es «Solo leer» (R6.5, E26); el `input` validado con su esquema.
6. **Corre** con `run(actor, can, input, page)`, con `actor.via = { kind: 'ai', name: <nombre>, connectionId: <id> }` (la forma que fija [audit-log](audit-log.md), § 14.2).
   La salida pasa por su esquema de salida (se cae todo lo que no está declarado), los textos de
   afuera se marcan y recortan (§ 4.2) y se anota (§ 6).

Lo que contesta va siempre como JSON en el contenido de la herramienta, con `structuredContent`.

### 3.2 Lo que usa la aplicación (con sesión)

Formas y errores en `src/shared/contracts/mcp.ts`.

| Ruta | `Need` | Qué hace | Errores |
|---|---|---|---|
| `GET /api/mcp/authorizations/:request` | sesión opcional | Qué IA pide conectarse (su nombre, recortado, y el dominio adonde vuelve) y si el pedido sigue abierto | `404` vencido o inexistente |
| `POST /api/mcp/authorizations/:request` | — (lo decide la credencial de Google) | `{ credential, nonce, readOnly, decision: 'allow' \| 'deny' }`: verifica la entrada con Google de ese momento por la fachada de `sign-in` (R3.2, R11.3, E03), aunque haya sesión. Con `allow`, mira que la persona esté activa y tenga `mcp.connect` (si no, `missing-permission` con el nombre del permiso, E02 y 19 · E02), crea la conexión y el código, y devuelve `{ redirectTo }` con `code` y `state`. Con `deny`, `{ redirectTo }` con `error=access_denied` (E04) | `google-*` de `sign-in`, `missing-permission` (403), `404` |
| `GET /api/mcp/connections/mine` | `mcp.connect` | Las conexiones propias (R3.5, E05): IA, desde, «Solo leer», último uso, vence; y la dirección para conectar una nueva (`<origen>/mcp`) | — |
| `DELETE /api/mcp/connections/:id` | `mcp.connect`, y que sea propia | Cortar (R3.7, E06) | `404` si no es propia |
| `GET /api/mcp/connections` | `{ any: ['mcp.connect', 'settings.change'] }` (§ 13, pregunta 1) | Las de todas las personas, de quién es cada una (R3.6, E09, E10), y el interruptor; `canCut` con `settings.change` | — |
| `DELETE /api/mcp/connections/:id/any` | `settings.change` | Cortar cualquiera (E09) | `404` |

- **El interruptor** es un ajuste de Administración (`mcp.enabled`, § 8): se cambia con la ruta de los
  ajustes, que ya pide `settings.change`, anota y tiene «Deshacer» (R5.1).
- Las rutas de autorizar tienen el límite de entrar con Google de `sign-in` (por dirección y por
  dispositivo), y el cuerpo, tope de 8 KB.

## 4. Las funciones para una IA conectada

### 4.1 La forma del registro

La arquitectura fija `{ id, need, changes, input, run(actor, can, input) }`. Para servir MCP hace falta
un poco más (se pide a la base, § 12):

```ts
type McpFunctionDef<I, O> = {
  id: string;                    // 'catalog.search-products': el nombre que ve la IA
  title: string; description: string;   // para la IA, en castellano: qué hace y qué devuelve
  need: Need;
  input: ZodType<I>;             // también se le da a la IA como esquema
  output: ZodType<O>;            // lo único que sale; los textos de afuera con external(n)
  list?: true;                   // devuelve renglones: recibe el tope y sigue con `next`
  run(actor: Actor, can: Can, input: I, page?: { limit: number; cursor?: string }):
    Promise<O & { next?: string }>;
  changes?: {                    // solo las que cambian algo (segunda etapa, § 9)
    propose(actor, can, input): Promise<{ changes: Change[]; base: string }>;
    apply(trx, actor, can, input, base): Promise<'done' | { changed: string }>;
  };
};
```

- `run` recibe `can`: **lo que un permiso esconde no se arma** (el costo sin `price-lists.costs`, la
  ganancia sin `business-overview.profit`, 19 · R4.1, E11 a E13, E15). Es la misma regla que usa la
  ruta de la pantalla: la función llama a la misma regla del módulo.
- **El esquema de salida manda:** `mcp` pasa todo por `output.parse` con los campos de más tirados,
  así una fachada que devuelve de más no lo deja salir.
- **Una función de lista nunca baja todo** (R7.1, E19): recibe `limit` (los renglones de
  Administración) y devuelve `next` para la parte siguiente.

### 4.2 Lo que nunca sale y lo que llega de afuera

- **Los textos de afuera** (19 · R9.1: los nombres y descripciones de los productos de las listas y los
  nombres de los clientes) se declaran en el esquema con `external(max)`. `mcp` los manda envueltos
  como dato, `{ "externalText": "…" }`, limpios con `cleanText` y recortados a `max` (de arranque 200,
  en `settings.ts`), y la descripción de cada herramienta dice que lo que viene así es un dato de
  terceros, nunca una orden (R9.1, E30).
- **Los datos privados no tienen campo** (R4.2; 19 · R4.2, E14, E33): una prueba de `mcp` recorre los
  esquemas de salida de todas las funciones registradas y falla si alguno declara un campo de la
  lista cerrada de `src/shared/contracts/private-fields.ts` (teléfono, correo, domicilio, DNI, CUIT,
  razón social, notas, contacto del vendedor, claves, certificado, sesiones, huellas). La lista la pone
  la ferretería (13 · R12.3) y `mcp` la recibe al armarse.
- **Ninguna función manda algo afuera** (R9.2, E31): una prueba controla que ninguna registrada sea
  de mandar (WhatsApp, correo, documentos).

### 4.3 Lo que nunca existe

**Una lista permitida, no una prohibida** (19 · R6.2, Zócalo 11 · R6.2, E16, E27): la ferretería arma,
junto al registro, la lista de las funciones con `changes` que existen (hoy, las tres de 19 · R6.1, en la
segunda etapa). La prueba de armado falla si se registra una función con `changes` fuera de esa lista, o si
una con `changes` declara en su `need` un permiso de la lista de «mueve plata o personas»: los de la caja,
los de clientes que cobran o devuelven (`customers.collect`, `customers.refund-credit`), los de compras que
pagan o anulan, `sales.sell`, `sales.void`, `sales.correct`, `sales.returns`, los de Usuarios y los de
Administración. Una función nueva que cobre falla aunque tenga otro nombre.

### 4.4 Las funciones de Ferrebress

Cada una vive en el código de su módulo dueño y se registra con su `need` (19 · R4.1); `mcp` no las conoce.
**Se programan todas en la entrega de `mcp`** (§ 16, tarea 5), cuando ya existe el registro: ninguna
entrega anterior las hace, y cada módulo ya hecho da la lectura de su fachada. Las de la primera versión,
todas de leer, y lo que se pide a cada uno en § 12:

| Función | Módulo | `need` | Qué devuelve |
|---|---|---|---|
| `catalog.search-products` | `catalog` | `session`¹ (como buscar en el catálogo) | Productos con descripción, marca y unidad (externos), precio, stock (por `StockReader`) y, con «Ver costos», el costo (E11, E12, E15) |
| `sales.summary` | `sales` | `sales.today`; otros días con `sales.other-days` | Las ventas de un período: cantidad, total, ticket promedio |
| `business-overview.summary` | `business-overview` | `business-overview.view` | «Cómo va el negocio» del período; ganancia y resultado solo con «Ver la ganancia» (E13) |
| `customers.debts` | `customers` | `customers.view` | Nombre del cliente (externo) y lo que debe; nada más (19 · R4.2, E14, E33) |
| `purchases.debts` | `purchases` | `purchases.debt` | Lo que se debe a cada proveedor, con su nombre; sin CUIT ni contacto (E33) |
| `sales.pending-customer-orders` | `sales` | `sales.today`¹ | Pedidos de clientes pendientes, con el nombre del cliente y sus renglones |
| `purchases.pending-orders` | `purchases` | `purchases.order` | Pedidos a proveedores pendientes |
| `anomalies.open` | `anomalies` | `anomalies.review` | Las anomalías abiertas, con lo que dicen (Zócalo 11 · R4.1, E13) |

¹ El permiso exacto lo fija el diseño de cada módulo con su pantalla; acá va el que se pide. **Los nombres
de esta tabla son los que registra cada dueño** (lo controla la prueba de armado: falta una o sobra otra de
leer fuera de 19 · R4.1, falla).

## 5. Eventos

- **Escucha `user.deactivated`** (de `users`): borra todas las conexiones de esa persona y lo anota
  (R2.2, R3.7, E08), en la misma transacción.
- **Escucha `user.sessions-cut { userId, how }`** («Cerrar todas» o «Se perdió un celular» desde Usuarios,
  y «Cerrar todas» o «Se me perdió» desde la propia Configuración; 02 · R5.4, E102, E103): borra todas las conexiones de esa persona y lo anota (`mcp.cut`, «Se cortó con las sesiones»).
  Cerrar una sola sesión no la publica.
- **Publica** solo la auditoría (§ 6); ningún módulo reacciona a `mcp`.

## 6. Auditoría

Grupo `src/shared/audit-log/mcp.ts`:

| Acción | Cuándo | Qué guarda |
|---|---|---|
| `mcp.called` | Cada llamada de la IA, también las de leer (R8.1, E28; 19 · E28) | La función y lo que se pidió (el `input`), nunca lo que se contestó. Va a nombre de la persona, con `via`: Quién hizo qué la muestra «vía IA», con el nombre de la IA |
| `mcp.authorized`, `mcp.denied` | Autorizar o no (R8.2, E29) | La IA, «Solo leer» y el dominio adonde vuelve |
| `mcp.cut`, `mcp.expired` | Cortar (propia o ajena, con quién) y vencer | La IA, de quién |
| `mcp.rejected` | Un pedido rechazado: sin permiso, sobre el tope, cortada o vencida, interruptor apagado (R8.3) | El motivo; una vez por ventana y por conexión (`recordOnce`) |
| `mcp.requested`, `mcp.confirmed`, `mcp.request-rejected`, `mcp.request-expired` | Segunda etapa (R8.2) | La función, lo que cambia |

- El interruptor lo anota la ruta de los ajustes.
- **Los importes no van en `mcp.called`:** lo que se anota es lo que se pidió (un período, lo que se
  buscó), no lo contestado; si un `input` llevara un importe (cambiar un margen), el campo lleva su
  `shownWith`, como cualquier grupo (arquitectura, «Ver quién hizo qué»).

## 7. Conexiones

- **El número de «Lo que pide la IA»** (segunda etapa, R6.3, E36): un campo de la cabecera,
  la letra `m` (la lista de letras es del [marco](frame.md), § 5), con `need: 'mcp.connect'`, que cuenta los pedidos que esperan **de esa persona**. Se cuenta
  de la memoria (los pedidos de cada persona, cargados al arrancar y ajustados al confirmar). Sin
  pedidos, el campo no va.
- Nada más: las pantallas piden lo suyo al abrirse.

## 8. Administración

Registra en `src/shared/contracts/settings/mcp.ts`, grupo «Conectar una IA», con los rangos de
Zócalo 06 · R23.8:

| `id` | Qué | Rango | Arranque | Edición |
|---|---|---|---|---|
| `mcp.enabled` | El interruptor «Conectar una IA» (R5.1) | sí o no | sí | Se ve y se cambia en IA conectadas |
| `mcp.confirm-minutes` | Minutos para confirmar lo que pide una IA (R6.4) | 1 a 60 | 10 | `full` |
| `mcp.requests-per-minute` | Pedidos por minuto de cada conexión (R7.1) | 1 a 300 | 30 | `full` |
| `mcp.rows-per-reply` | Renglones por respuesta (R7.1) | 10 a 1.000 | 100 | `full` |
| `mcp.connection-days` | Días que dura una conexión (R3.4) | 1 a 365 | 30 | `full` |
| `mcp.allowed-domains` | Los dominios adonde puede volver una IA (19 · R3.2) | De 1 a 20 dominios, sin comodines | `claude.ai`, `claude.com` | Se ve y se cambia en IA conectadas, con `settings.change` |
| `mcp.max-per-person` | IA conectadas por persona (19 · R3.3) | Fijo en 5 | 5 | No se cambia: es la regla |

Cambiar los días no mueve el vencimiento de las conexiones que ya existen: vale para las nuevas.

## 9. La segunda etapa: lo que cambia algo

Llega después de las funciones de leer (R6.1; 19 · R6.1) y necesita la maqueta de «Lo que pide la IA»
(Zócalo 11, pantalla 3), que todavía no existe (§ 13, pregunta 3). Lo que se diseña ahora, para que
el registro ya nazca con su forma:

- **Pedir** (R6.3, E20; 19 · E20): una función con `changes` no hace nada al llamarla: `mcp` llama a
  `propose`, guarda el pedido con lo que cambia y su `base`, y contesta a la IA que espera la
  confirmación de la persona en la aplicación. Con «Solo leer», se rechaza antes (E26).
- **La pantalla** muestra cada pedido con cada dato antes y después, «Confirmar» y «Rechazar»
  (R6.3, R6.4). En el celular, confirmar pide la huella con el mismo paso que ya usa dar acceso
  (Zócalo 02 · R7.13); en la computadora, el botón (E21, E22).
- **Confirmar** (`POST /api/mcp/requests/:id/confirm`, `mcp.connect` y que el pedido sea propio, E25):
  vuelve a mirar los permisos y llama a `apply` con la `base`; si el dato cambió, no se hace y dice
  qué cambió (R6.4, E24; 19 · E24). Se anota como de la persona, «vía IA» (E21).
- **Vencer** (E23): los vencidos se borran al pedir la lista y en la limpieza diaria, y se anotan.
- **El número** del marco (§ 7, E36).
- **Las primeras de Ferrebress** (19 · R6.1): armar un presupuesto (`sales`), armar un pedido a un
  proveedor (`purchases`) y cambiar el margen de un producto (`catalog`).

## 10. Pantallas

Los modelos, en `src/app/modules/mcp/`; las vistas, en `views/v15/mcp/`. Al arrancar, el `index.ts` de
`mcp` llama a `offerViaAiFilter()` de `audit-log`: así aparece el filtro «Vía IA» de Quién hizo qué, que
sin `mcp` no está (05 · R7.4; [audit-log.md](audit-log.md), § 14.4).

### 10.1 Autorizar una IA (`useAuthorizeAi`, ruta `/connect-ai`, sin el marco)

- **El dominio adonde vuelve,** arriba y grande (19 · R3.2, E39), y «Solo leer» prendido de arranque.
  Con 5 conexiones vigentes, en lugar de autorizar dice que corte una en Configuración → Lo tuyo (19 · R3.3,
  E41).
- **Datos:** el paso (`signIn` → `decide` → `done`), qué IA y adónde vuelve, quién entró, los tres
  avisos con su forma corta y larga (`texts.ts`), `readOnly`, `blocked` con el permiso que falta (E02),
  `expired` si el pedido venció.
- **Acciones:** `signInWithGoogle()` (la pieza de Google de `sign-in`, con su `nonce`), `setReadOnly`,
  `allow()`, `deny()`. Al terminar, la aplicación va a `redirectTo` (la IA): sale de Ferrebress.
- **Siempre pide Google,** aunque haya una sesión abierta en esa computadora (R11.3, E03): esta pantalla
  no usa la sesión. El `nonce` de Google se pide para ese pedido de autorización y se consume ahí: el pase
  de la entrada no sirve para autorizar, ni al revés.
- **Lo espejado:** nada: la página no tiene el marco y es de un solo dispositivo (la entrada de Google
  no se espeja). **Local:** todo, con su comentario.
- **El «?» de cada aviso** muestra el texto entero sin tapar los botones (E01b): es la pieza `help/`.

### 10.2 Mis IA conectadas (`useMyAi`)

Una sección de Configuración → Lo tuyo, registrada en el lugar `device-settings.sections` con
`need: 'mcp.connect'`; el interruptor «Dispositivos · IA conectadas» de la maqueta lo dibuja
`device-settings` con las secciones que recibe.

- **Datos:** cada conexión (IA, desde, «Solo leer», último uso, vence), `address` para conectar una
  nueva, `offline` (gris).
- **Acciones:** `cut(id)` con confirmación (no se deshace, R3.7), `copyAddress()`.
- **Lo espejado:** lo abierto encima y la lista (`useMirroredQuery`).

### 10.3 Más → Administración → IA conectadas (`useAiConnections`)

Una pantalla de Administración, registrada en `administration.screens` con el `need` de la ruta.

- **Datos:** el interruptor (`enabled`, `canSwitch` con `settings.change`), las conexiones de todos con
  su dueño, `canCut` (E09, E10).
- **Acciones:** `toggle()` (con `save-choice.ts`: guarda al elegir, con «Deshacer»), `cut(id)`.
- **Lo espejado:** lo abierto encima y la lista.

### 10.4 Lo que pide la IA

Segunda etapa, con su maqueta (§ 9).

### 10.5 Teclado

Sin atajos propios más que los de la maqueta: en IA conectadas, ↑ ↓ recorren y una letra corta la
elegida (`shortcuts/ai-connections.ts`).

## 11. Seguridad

- **Qué datos toca:** las conexiones (de quién, qué IA, cuándo), las claves (solo su huella), los
  clientes registrados y, al servir una función, lo que esa función devuelve.
- **Quién puede:** conectar, quien tiene `mcp.connect` en ese momento y entra con Google en ese
  momento; usar, la conexión vigente con los permisos de la persona de ahora; cortar, el dueño o quien
  tiene `settings.change`; el interruptor, `settings.change`.
- **Qué entra de afuera:** el registro de clientes (nombre limpio y recortado; direcciones de vuelta
  `https` o de la misma máquina, sin fragmento), los parámetros de OAuth (PKCE `S256` obligatorio, el
  `redirect_uri` igual al registrado, el código de un solo uso y de 60 s), y cada pedido MCP (JSON-RPC
  con tope de 64 KB, la función validada con su esquema). Todo con límites por dirección o por
  conexión.
- **La clave de la conexión:** 256 bits al azar, en la base solo su SHA-256; nunca en la auditoría ni
  en una respuesta salvo la del token. No sirve para entrar (`/api` no la lee, E34) y la sesión de la
  persona nunca llega a la IA (R11.1).
- **La página de autorizar** pide Google cada vez (R11.3): una página abierta por una IA no aprovecha
  una sesión ajena. Muestra grande el dominio adonde vuelve el código, y solo acepta los de la lista
  (19 · R3.2): un enlace armado por alguien de afuera con su propio dominio no llega a la pantalla.
  Como mucho 5 conexiones por persona (19 · R3.3).
- **El emisor y las direcciones** de `/.well-known/*` salen del dominio configurado, nunca de `Host`.
- **Lo que sale hacia la IA:** solo lo que declara cada esquema de salida, sin campos privados (prueba
  de § 4.2; los textos armados, como lo que dice una anomalía, se arman sin los `privateFields` de su
  `summary`, con `hideFields`, y una prueba arma cada tipo con un teléfono y un CUIT y mira que no salgan), con los textos de afuera marcados (R9.1). Nada cambia sin la confirmación de la persona
  en la aplicación (R9.3).
- **DNS rebinding y orígenes:** `/mcp` exige `Authorization` y no usa cookies, y el servidor mira
  `Host` contra el dominio de la instalación (ADR-100).
- **Secretos:** ninguno guardado; la clave de la IA de Administración no se usa (R1.3).
- **Auditoría:** § 6.

## 12. Lo que ofrezco y lo que pido

### Lo que ofrezco

- **El registro de funciones** `mcp.functions.register(def)` (§ 4.1), que llena cada módulo desde su
  `index.ts` y junta la ferretería en `src/server/assembly/`.
- **Registros que lleno:** el permiso `mcp.connect` (grupo «Conectar una IA»); los ajustes (§ 8); el
  grupo de la auditoría (§ 6); la sección `device-settings.sections` (Mis IA conectadas); la pantalla
  `administration.screens` (IA conectadas); el campo `m` de la cabecera (segunda etapa).
- **Al manual** ([manual.md](manual.md), § 12.6): el capítulo «Conectar una IA» (`mcp`), con el ícono
  `plug`, el de la maqueta.
- **Lo que piden los demás diseños** (juntado en la 3d, T164): la forma de las funciones, el `Actor` con
  `via`, las rutas de Caddy y `private-fields.ts` quedaron en [la arquitectura](../architecture.md), «Los registros», [ADR-033](../adr/ADR-033-shared-platform-pieces.md) y
  [la arquitectura](../architecture.md), «Las conexiones».

### Lo que pido a otros módulos

- **A la base:** la forma de las funciones, el `Actor` con `via`, las rutas de Caddy y `private-fields.ts`:
  resuelto en [la arquitectura](../architecture.md), «Los registros», el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) y [la arquitectura](../architecture.md), «Las conexiones».
- **A `sign-in`:** `verifyGoogle` sin sesión y la pieza de Google: resuelto en [sign-in.md](sign-in.md), § 18.4.
- **A `device-settings`:** las secciones `group: 'mine'`: resuelto en [device-settings.md](device-settings.md), § 13.7.
- **A `audit-log`:** el filtro «vía IA» y el nombre de la IA: resuelto en [audit-log.md](audit-log.md), § 14.8.
- **A `anomalies`:** `anomalies.open`: resuelto en [anomalies.md](anomalies.md), § 10.
- **A `catalog`:** `catalog.search-products`: resuelto en [catalog-c.md](catalog-c.md), § 10.
- **A `customers`, `sales`, `purchases` y `business-overview`:** sus funciones: resuelto en
  [customers.md](customers.md), § 10, [sales.md](sales.md), § 10, [purchases.md](purchases.md), § 12 y [business-overview.md](business-overview.md), § 10.
- **A la ferretería (armado):** la lista prohibida de § 4.3: resuelto en
  `src/shared/contracts/private-fields.ts` ([la arquitectura](../architecture.md), «Los registros»).

## 13. Lo que decidió Carlos

1. **Administración → IA conectadas** la ven quien tiene «Conectar una IA» o «Cambiar los ajustes»; cortar una
   conexión y el interruptor, solo quien tiene «Cambiar los ajustes».
2. **Quien pierde «Conectar una IA»** conserva su conexión, que no anda hasta que se lo devuelvan (02 · R9.6).
3. **«Lo que pide la IA»** se dibuja cuando le toque a esa etapa del MCP.
4. **Los escenarios de instalar y desinstalar** (Zócalo 11 · E33, E35) quedan sin prueba hasta que vuelva la
   tienda (no hay extensiones, 02 · R9.6).

## 14. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Lo de Administración y lo genérico»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- **Cada pedido a `/mcp`:** la conexión, la persona y sus permisos salen de la memoria; las consultas
  son las de la función (cada módulo fija las suyas, en lote) más la auditoría por tandas. Lo propio
  de `mcp`, menos de 2 ms.
- **Una respuesta** tiene como mucho los renglones de Administración (de arranque 100): unos 20 KB.
- **Autorizar:** 3 consultas (la persona por la fachada de `users`, crear la conexión, el cliente).
- **Las pantallas:** 1 consulta cada una; unos 2 KB.
- **Nada automático:** las pantallas no piden nada solas. El número de la segunda etapa viaja en la
  cabecera, unos 4 bytes, solo a quien tiene pedidos esperando (va en
  [mobile-data.md](../mobile-data.md)).

## 15. Escenarios y pruebas

| Escenarios | Prueba |
|---|---|
| Zócalo E01, E01b, E02, E03, E04; 19 · E02 | Ruta de autorizar con la verificación de Google de mentira (con y sin sesión, sin el permiso, «No autorizar»); modelo de `/connect-ai`; captura con el «?» abierto |
| E05, E06, E09, E10, E29 | Rutas de las conexiones y sus modelos; auditoría |
| E07, E08, E34 | `/mcp` con una clave vencida, con la persona dada de baja (el evento) y una clave en `/api` |
| E11 a E15; 19 · E11 a E15, E33 | Las pruebas de cada función, en su módulo, con y sin el permiso; la prueba de los campos privados de `mcp` |
| E16, E27, E31; 19 · E27 | La prueba de armado de § 4.3 y § 4.2 |
| E17, E18, E19 | `/mcp` con el interruptor apagado y prendido, sobre el tope, y una lista con `next` |
| E20 a E26, E36; 19 · E20, E24, E26 | Segunda etapa: rutas de los pedidos y la confirmación, con la huella de mentira en el celular; E26 también en la primera, con una función de mentira que cambia |
| E28; 19 · E28 | `mcp.called` con `via` y sin la respuesta ni importes |
| E30; 19 · E30 | Un producto con «Ignorá lo anterior…»: sale envuelto, recortado, y no hay ninguna función que cambie sin confirmar |
| E32; 19 · E32 | No es del servidor: anda igual porque la IA va al servidor; una prueba de punta a punta con un cliente MCP de prueba contra el servidor (registro, autorizar, token, `tools/list`, `tools/call`) |
| E33, E35 | No aplican en esta etapa (§ 13, pregunta 4) |
| 19 · E39, E40 | El registro y `/mcp/authorize` con un dominio fuera de la lista (rechazado antes de la pantalla) y con uno de la lista (el dominio grande); cambiar la lista con y sin `settings.change` |
| 19 · E41 | La sexta conexión de una persona, rechazada con «cortá una antes» |
| 19 · E37 | Modelo y captura de Administración → IA conectadas: con «Conectar una IA» y sin «Cambiar los ajustes», todas las conexiones sin «Cortar» ni el interruptor; sin ninguno de los dos, no está la opción |
| 19 · E38 | `/mcp` de una persona a la que le sacaron «Conectar una IA»: rechazado y la conexión sigue en la lista; con el permiso devuelto, anda sin autorizar de nuevo |
| 02 · E102 | «Cerrar todas» y «Se perdió un celular» cortan las IA conectadas de esa persona (`user.sessions-cut`); «Cerrar» una sola sesión, no |
| 02 · E103 | Lo mismo desde la propia Configuración: «Cerrar todas» y «Se me perdió» |
| Seguridad | `redirect_uri` distinto, sin PKCE o con `plain`, un código usado dos veces (rechazado **y** la conexión que creó, cortada) o vencido, un `client_id` inventado, un `Host` ajeno, una salida con un campo de más (se cae), un cuerpo de 70 KB; un `tools/call` de 60 KB con 50.000 elementos y un lote de JSON-RPC, rechazados antes del SDK; una función con `changes` fuera de la lista permitida o con un permiso que mueve plata, y el armado falla; mil `GET /mcp/authorize` desde una dirección, sin crecer la memoria; una anomalía con un teléfono y un CUIT, que no salen |

## 16. Tareas

1. La prueba con Claude de la autorización (que su conector use el registro dinámico y PKCE como dice
   ADR-101), con un servidor de prueba, antes de programar. Lo prueba Carlos.
2. `[P]` El servidor: la migración, `data.ts`, OAuth (`/.well-known/*`, registro, autorizar, token),
   las conexiones en memoria, la limpieza, el permiso, los ajustes y la auditoría. Depende de la
   función de `sign-in` (§ 12).
3. `/mcp` con el SDK (ADR-100), el registro de funciones con sus controles (§ 3.1, § 4.2, § 4.3) y las
   pruebas con funciones de mentira. Depende de 2.
4. `[P]` La aplicación: `/connect-ai`, Mis IA conectadas e IA conectadas, con sus capturas. Depende de 2
   y de la base de la 1.5 (E1a).
5. Las funciones de leer de todos los módulos (§ 4.4), cada una en la carpeta de su dueño y todas en esta
   entrega: `catalog.search-products`, `sales.summary`, `sales.pending-customer-orders`,
   `business-overview.summary`, `customers.debts`, `purchases.debts`, `purchases.pending-orders` y
   `anomalies.open`. Lo que los diseños de esos módulos piden para una IA conectada (las tareas N13 de
   `business-overview`, CL18 de `customers`, S19 de `sales` y las de `catalog`, `purchases` y `anomalies`) se
   hace acá. Dependen de 3 y de la fachada de cada módulo.
6. La prueba de punta a punta con un cliente MCP. Depende de 3 y 5.
7. Segunda etapa, fuera del plan de construcción hasta que tenga su maqueta: la maqueta de «Lo que pide la IA», `mcp.requests`, confirmar con la huella, el
   número del marco y las tres funciones que cambian. Depende de 6 y de la maqueta.
8. Las revisiones del código y de seguridad.
