# Diseño técnico · Los documentos que salen (`documents`)

Implementa lo común de los documentos que salen de la aplicación: el PDF de cada clase, el enlace que vence
para mandarlo sin sesión, las planillas y la hoja única para mandar por WhatsApp. Lo piden 10 · R11 y
R17.11 a R17.14 (la factura, la nota de crédito y el presupuesto), 10 · R18 (el aviso de un pedido), 11 ·
R4.4 y R6.7 (el pedido al proveedor y la planilla para el contador), 13 · R7.7 y R9 (el recibo y el resumen
de cuenta), 14 · R8.5, R9.8, R16.5 y R17.1 (el resumen del cierre y las planillas) y 16 · R4.7 (el sector
para contar en papel). Sigue el [ADR-029](../adr/ADR-029-documents.md). El módulo es nuevo y no tiene
pantalla propia: tiene una pieza, la hoja para mandar, que usan todos.

## 1. Qué resuelve

| Reglas | Escenarios | Quién los prueba |
|---|---|---|
| El enlace: imposible de adivinar, sin sesión, solo ese documento, vence a los días de su clase, vencido lo dice (10 · R11.4) | 10 · E165, E166, E167 | `documents`, con una clase de prueba, y `sales` con la factura |
| Quien no puede ver el dato no baja su documento ni crea su enlace (10 · R11.2; ADR-029) | 10 · E171 | `documents` (la regla) y cada dueño (su `canRead`) |
| Mandar por WhatsApp es uno solo, con textos cortos y su «?» (10 · R11.3, R11.10) | 10 · E161, E163, E164, E332, E250; 13 · E65 a E68 | `documents` (la hoja y el número) y cada dueño (su mensaje) |
| Lo que lleva cada PDF y cuándo no hay PDF (10 · R11.5 a R11.7, R17.11; 11 · R4.4; 13 · R7.7, R9; 14 · R8.5; 16 · R4.7) | 10 · E168 a E170, E249; 11 · E34 a E37; 16 · E30 | Cada dueño |
| Cada envío a Quién hizo qué, sin el teléfono; bajar no se anota (10 · R11.9, R17.12) | 10 · E162 | `documents` |
| Sin conexión, en gris (10 · R11.8) | 10 · E172 | La hoja |
| Borrar un presupuesto corta su enlace; «Deshacer» lo devuelve (10 · R17.14) | 10 · E de R17.14 | `sales`, con la regla de § 3 |
| Las planillas, con el mismo permiso que la tabla, completas, con cada celda de su tipo (11 · R6.7; 14 · R9.8, R16.5, R17.1) | 14 · los de sus planillas | Cada dueño, con `documents.sheet` |

## 2. Entidades

### `documents.links` (migración `001-links`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7 del servidor; con él se corta un enlace desde donde se creó |
| `token_hash` | `bytea`, `not null`, único | El SHA-256 del token; el token no se guarda (ADR-029) |
| `kind` | `text`, `not null` | La clase de documento (`sales.invoice`) |
| `subject` | `text`, `not null` | El identificador del dato en su módulo |
| `created_by` | `uuid`, `not null` | Quién lo creó: lo que se ve es lo que podía ver esa persona |
| `created_at`, `expires_at` | `timestamptz`, `not null` | Cuándo se creó y cuándo vence (los días de su clase) |
| `cut_at` | `timestamptz` | Si se cortó antes, desde donde se creó |

- **Índices:** el único de `token_hash`, que es como se busca al abrir (una sola fila); `(kind, subject)`,
  para listar y cortar los de un dato desde su pantalla; `(expires_at)`, para la limpieza.
- **La limpieza:** una vez por día se borran los vencidos o cortados hace más de un día. Un token que ya no
  está contesta lo mismo que uno vencido (§ 3), así que borrarlos no cambia nada para quien abre.
- **No se guarda el PDF** (constitución, V; ADR-029): se arma cada vez que se pide.

## 3. API

| Ruta | Qué hace | Permiso | Consultas |
|---|---|---|---|
| `GET /api/documents/:kind/:id` | El PDF para bajar (`attachment`). No se anota (10 · R11.9) | El `need` de la clase y después su `canRead` | Las de `canRead` y `render` del dueño |
| `POST /api/documents/:kind/:id/links` | `{ phone? }`: crea un enlace nuevo para mandarlo; devuelve `{ linkId, url, expiresAt }` y anota el envío | Los mismos | 1 más las del dueño |
| `POST /api/documents/links/:linkId/cut` | Corta un enlace antes de que venza | Quien lo creó, o el `need` y el `canRead` de su clase | 2 |
| `GET /d/:token` | El PDF del enlace (`inline`), sin sesión | Ninguno: el token | 1 más las del dueño |

- **El orden de las rutas con sesión:** sesión; `kind` contra el registro (`Object.hasOwn`); `id` con la
  forma que declara la clase; `need`; `canRead(person, can, id)`. **Un `id` que no existe y uno que no se
  puede ver contestan igual, `404`** (ADR-029, 10 · E171). Una clase cuyo documento todavía no existe (la
  factura pendiente o rechazada, 10 · R11.5) contesta `409 document-not-ready`, que solo puede ver quien ya
  pasó `canRead`.
- **El enlace:** el token son 16 bytes de `crypto.randomBytes` en base64url (22 caracteres); la base guarda
  su SHA-256. `url` es `<origen>/d/<token>`: el token sale una sola vez, en esa respuesta.
- **`GET /d/:token`:**
  1. Un token que no tiene 22 caracteres base64url no consulta nada.
  2. Busca por `token_hash`. Lo abre si existe, no venció, no se cortó, **quien lo creó sigue activo**
     (`users`, que va antes en el orden; así los enlaces de una persona dada de baja dejan de andar sin
     cortarlos uno por uno) y **el dato sigue existiendo** (`render` devuelve `undefined` para uno borrado:
     un presupuesto borrado deja de andar y vuelve con «Deshacer», 10 · R17.14).
  3. Si abre: `render` del dueño con lo que se ve sin sesión (el mismo documento que vio quien lo creó,
     ADR-029), `Content-Disposition: inline` con un nombre sin datos personales (`factura-0001-00001234.pdf`).
     Las clases que salen de un `snapshot` que no cambia (la factura y la nota de crédito) declaran
     `etag(id)` (la huella del `snapshot`): si el pedido trae `If-None-Match` igual, contesta `304` sin armar
     nada (el cliente que vuelve a abrirlo, la vista previa de WhatsApp). El resumen de cuenta, que cambia, no.
  4. Si no: una página HTML corta y siempre igual, «Este enlace ya no está disponible. Pedíselo de nuevo
     al negocio.», con el nombre del negocio y sin decir de qué era (10 · E166, E167). Contesta igual y en
     un tiempo parecido el token que no existe, el vencido, el cortado y el de un dato borrado: la consulta
     es la misma y la página no depende de cuál fue.
  5. Cabeceras: `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`,
     `X-Content-Type-Options: nosniff` y la política de contenido de ADR-029. Caddy no anota `/d/*`.
  6. Límites: 30 pedidos por minuto por dirección y 10 por minuto por enlace (`guards.limit`); pasado,
     `429` con la misma página.
- **El teléfono** de `links` lo valida la regla común (§ 7): un número que no parece un teléfono da `400
  invalid-phone` (10 · E164). No se guarda en el enlace ni en ningún cliente (10 · R11.3): va solo en la
  línea de Quién hizo qué.
- **Errores comunes:** `400` con el `id` de otra forma o campos de más; `403` sin el `need`, anotado;
  `404`; `409 document-not-ready`; `429`.

### Las planillas

`documents.sheet({ name, sheets: [{ title, columns, rows }] })` devuelve la respuesta para bajar
(`attachment`, `.xlsx`, con `platform/download.ts`). Cada columna dice su tipo (`text`, `integer`, `money`,
`micro-money`, `date`, `percent`): cada celda se escribe con ese tipo en SheetJS, el texto siempre como
texto y nunca como fórmula (ADR-029); un texto que empieza con `=`, `+`, `-` o `@` queda como texto igual,
porque la celda es de texto. La llama la ruta del dueño, con su permiso, y anota la bajada si su capítulo lo
pide (14 · R17.1). Tope: 200.000 filas por planilla; pasado, el dueño parte por fechas.

## 4. Eventos

- **Publica y escucha:** ninguno.
- **Quién hizo qué,** en el grupo de la clase (`group` de su registro):
  - `documents.sent`: «Mandó <la clase> <número> a <cliente> por WhatsApp» (10 · R11.9, R17.12, E162), con
    `kind` y `subject`, sin el teléfono (05 · R2.5); el número del documento lo pone el dueño con
    `describe(id)`;
  - `documents.link-cut`: «Cortó el enlace de <la clase> <número>»;
  - `documents.link-opened`: «Se abrió el enlace de <la clase> <número>», con autor `outsider`, quien lo
    creó en `targets` y la dirección (ADR-029); los rechazos de `/d/`, una vez por ventana (`recordOnce`).
- **Bajar un PDF no se anota** (10 · R11.9; Zócalo 05 · R1.3).

## 5. Conexiones

Solo `request`. Ningún campo de la cabecera ni tema.

## 6. Sin conexión

Nada. Bajar un PDF, crear un enlace y mandar por WhatsApp necesitan conexión (10 · R11.8): la hoja se ve en
gris con «Hace falta conexión» (10 · E172). Lo impreso tampoco sale sin conexión (ADR-029).

## 7. Pantallas

No tiene pantalla. Tiene **la hoja para mandar** («Mandar la factura» en la maqueta 1.5,
[`send-invoice`](../../design/mockups/v15/desktop/send-invoice/)), una sola para toda la aplicación
(10 · R11.10):

- **El modelo** (`src/app/modules/documents/`):
  - `api.ts`: bajar el PDF (con `platform/view/save-file.ts`), crear el enlace y cortarlo.
  - `rules.ts`: el número del teléfono, con la regla común `src/shared/phone/` (§ 8); si se puede mandar
    (conexión, documento listo, teléfono válido); el mensaje final, que arma el dueño.
  - `useSendDocument.ts`: lo abre el dueño con `{ kind, id, phone?, message(url), choices? }` (`choices`
    para elegir el comprobante cuando hay más de uno, 10 · R11.7, con el último propuesto).
  - `texts.ts`: textos cortos en los dos dispositivos, con lo que explica en el «?» (10 · E332).
- **La vista** (`views/v15/documents/SendDocument.tsx` y `.css`): el teléfono (el del cliente, que se
  puede cambiar, o uno tipeado), el mensaje como va a salir, «WhatsApp» y «Bajar el PDF». Al tocar
  «WhatsApp», crea el enlace y abre WhatsApp con `platform/whatsapp.ts`.
- **`platform/whatsapp.ts`** (aplicación, sin negocio): recibe un número ya normalizado y un texto, arma
  `https://wa.me/<número>?text=<texto codificado>` y lo abre: en el celular, en la misma pestaña (abre la
  aplicación de WhatsApp); en la computadora, en una pestaña nueva con `noopener`. El mismo mensaje en los
  dos (10 · E332).
- **Lo que se espeja:** el teléfono escrito y el comprobante elegido (03 · R6); el enlace creado no se
  espeja: lo crea el dispositivo que manda.
- **La captura** (ADR-051): el teléfono y el nombre del cliente van marcados `data-private`.

## 8. Seguridad

- **Qué datos toca:** facturas, presupuestos, cuentas corrientes, cierres de caja y pedidos, con datos
  personales de clientes y de proveedores. `documents` no los lee: los arma el `render` de cada dueño.
- **Quién puede:** bajar y crear un enlace, quien pasa el `need` y el `canRead` de la clase, con la misma
  regla que la pantalla del dueño (ADR-029); una prueba por clase pide el `id` de otro día o de otro dueño y
  recibe el `404`. Abrir un enlace, quien tiene el token, mientras vale.
- **El enlace** es la única ruta que sirve datos del negocio sin sesión: 128 bits al azar, guardado como
  SHA-256, que vence, se corta, deja de andar si quien lo creó se da de baja o el dato se borra, con
  límites por dirección y por enlace, sin listado posible, y sin decir de qué era cuando no abre.
- **Lo que entra de afuera:** `kind` y `id` contra el registro y su forma; el teléfono, con la regla
  común; el token, con su forma antes de consultar.
- **pdfmake cerrado** (ADR-029): `setUrlAccessPolicy` y `setLocalAccessPolicy` en «nada», puestos una vez al
  registrar el módulo; las imágenes y la letra como bytes leídos por el servidor; el logo en PNG o WebP
  pasado por `images`. Prueba: un documento con un SVG o una imagen que apunta a un archivo o a una
  dirección no la incluye.
- **El número de teléfono** (`src/shared/phone/`): se sacan espacios, guiones, paréntesis y puntos; queda
  entre 8 y 15 dígitos con el `+` opcional; sin código de país se le pone el del negocio (54) y, para
  Argentina, el 9 de los celulares que pide WhatsApp; «abc» o tres dígitos no se aceptan (10 · E164).
- **El teléfono en Quién hizo qué:** no se anota (05 · R2.5): el envío por WhatsApp dice a qué cliente y
  qué documento, sin el número.
- **Secretos:** ninguno nuevo.
- **Auditoría:** § 4.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «La factura, los presupuestos y los pedidos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- Un PDF de una página: menos de 100 ms en la notebook del local; uno de diez páginas (un resumen de cuenta
  largo), menos de 500 ms. Todos se arman en `platform/workers/` (256 MB y 10 s como mucho), nunca en el
  proceso que atiende los pedidos (ADR-029), igual que las planillas.
- `GET /d/:token`: 1 consulta por clave única más las del dueño; el rechazo, 1 consulta y menos de 10 ms.
- `POST …/links`: 1 inserción más las de `canRead`.
- Una planilla de 10.000 filas: menos de 1 s y menos de 50 MB de memoria.
- La aplicación: la hoja se baja con el primer módulo que la usa, unos 4 KB comprimida; pdfmake y SheetJS no
  llegan a la aplicación.

## 10. Lo que ofrezco

- **El registro** `documents.register(kind)` con `DocumentKind { kind, group, name, need, idSchema,
  canRead(person, can, id), describe(id), render(id), linkDays() }`, validado al arrancar (ids únicos y con el
  nombre del módulo adelante).
- **`documents.sheet(...)`** para las planillas.
- **Las piezas del PDF** (`src/server/modules/documents/layout.ts`): el encabezado con el logo y los datos
  del negocio, el pie con las páginas, las tablas, los totales y el QR, en Manrope y los colores neutros de la
  impresión, para que cada dueño arme solo su cuerpo.
- **La hoja para mandar** (`useSendDocument`) y `platform/whatsapp.ts`, para cualquier envío por WhatsApp,
  también los que no llevan un PDF (el aviso de un pedido de 10 · R18, el recordatorio de 13): sin `kind`,
  manda solo el mensaje.
- **Los tipos de Quién hizo qué** de § 4.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`DocumentKind`** con `group`, `name`, `idSchema`, `describe(id)`, `render(id)` que devuelve `undefined`
  cuando el dato ya no existe (contesta `404`) y **`linkDays` opcional:** sin él, la clase solo se baja
  (`purchases.order`, `stock-counts.sector-sheet`) ([la arquitectura](../architecture.md), «Los registros»).
- **`canRead(person, can, id)`** ya recibe a la persona: alcanza para la caja y la factura.
- **El código QR** en `render`, con el nodo `qr` de pdfmake ([ADR-029](../adr/ADR-029-documents.md)).
- **`documents.sheet`** imprime una lista de filas en claro: la usa el mapa de teclas.
- **Las clases:** `sales.invoice`, `sales.credit-note`, `sales.quote`, `purchases.order`, `customers.receipt`,
  `customers.statement`, `business-overview.closing`, `stock-counts.sector-sheet` y `processes.flow` (el dibujo
  de un proceso, sin enlace; [processes.md](processes.md), § 8.3).
- **El otro encabezado de seguridad** si un navegador no muestra el PDF con `sandbox`, en el
  [ADR-029](../adr/ADR-029-documents.md); `users.isActive(userId)` en [users.md](users.md), § 25.9.

## 11. Lo que pido a otros módulos

- **A la base:** `group`, `name`, `idSchema`, `describe` y `render` con `undefined`: resuelto en
  [la arquitectura](../architecture.md), «Los registros» y [documents.md](documents.md), § 10.
- **A la base (ADR-029):** el PDF con `sandbox` y el otro encabezado si no se ve: resuelto en el [ADR-029](../adr/ADR-029-documents.md).
- **A `users`:** `isActive(userId)`: resuelto en [users.md](users.md), § 25.9.
- **A `administration`:** los datos del negocio y el código del país: resuelto en [administration.md](administration.md), § 13.8.
- **A cada dueño:** sus clases con `canRead`, `render` y pruebas: resuelto en [sales.md](sales.md), § 10,
  [sales-invoicing.md](sales-invoicing.md), § 10, [customers.md](customers.md), § 10, [purchases.md](purchases.md), § 12,
  [business-overview-cash.md](business-overview-cash.md), § 10 y [stock-counts.md](stock-counts.md), § 4 (las clases, con los nombres de
  [documents.md](documents.md), § 10).
- **Al diseño de operación:** que Caddy no anote `/d/*`: resuelto en [la arquitectura](../architecture.md), «Las conexiones».
- **El teléfono en Quién hizo qué:** lo decidió Carlos: el envío se anota sin el teléfono (05 · R2.5; se
  corrige 10 · R11.9).

## 12. Tareas

1. **El registro y el tapado de pdfmake** (código común): `DocumentKind`, la validación al arrancar, pdfmake
   con sus políticas, Manrope en TTF (`src/server/modules/documents/fonts/`, de la misma fuente que la
   letra de la aplicación) y `layout.ts`. Pruebas: el SVG con un archivo no sale; un registro repetido no
   deja arrancar. Depende de nada.
2. **El servidor:** la migración, las cuatro rutas, el token, la limpieza diaria, los límites, la auditoría y
   `sheet`. Pruebas con una clase de prueba: E165 (abre sin sesión y muestra solo ese documento), E166 (un
   token cambiado en una letra no muestra nada y contesta lo mismo que uno vencido), E167 (a los 31 días,
   «ya no está disponible»; el nuevo anda), E171 (el `404` igual para el que no existe y el que no se ve),
   E162 (el envío anotado sin el teléfono; bajar no se anota), el enlace de una persona dada de baja y el de
   un dato borrado no abren, cortar, los límites, las cabeceras, la planilla con un texto que empieza con
   `=`. Depende de 1.
3. **La aplicación:** `src/shared/phone/` con sus pruebas (E164, con y sin código de país),
   `platform/whatsapp.ts`, `useSendDocument` y la hoja 1.5. Pruebas: E163 (un número tipeado no se guarda),
   E332 (los textos y el mismo mensaje en los dos), E172 (sin conexión, en gris); de captura en la
   computadora y el celular. Depende de 2 y del kit 1.5 (G1).
4. **Las clases de cada capítulo:** las hace cada dueño con su trabajo (§ 11). Depende de 1.
5. **La documentación:** «Qué necesita internet» (WhatsApp lo abre el dispositivo), el `Caddyfile` y la
   arquitectura donde nombra `documents`. Depende de 2.

**Tarea 6, lo que piden los demás diseños** (entrega: E1b, con las tareas 1, 2 y 3, antes de las entregas que usan los documentos: Clientes, la caja, la factura, presupuestos y pedidos, y Compras; va después de las tareas de arriba que toca): `DocumentKind` con `group`, `name`, `idSchema`, `describe`, `render` que devuelve `undefined` y `linkDays` opcional; el QR; `documents.sheet` para el mapa de teclas (§ 10). Pruebas: un `render` sin dato contesta `404`; una clase sin `linkDays` no crea enlace.

