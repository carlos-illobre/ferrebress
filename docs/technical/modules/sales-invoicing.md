# Diseño técnico · 10 · Vender (`sales`): la factura de ARCA y el comprobante

La factura electrónica de ARCA (R10) y mandarla por WhatsApp o PDF (R11), de las
[reglas de la factura](../../chapters/10-sales/rules-invoicing.md), con la pantalla 3 («Mandar la factura»).
Es la entrega E7 del [plan](../design-plan.md). Es parte del módulo `sales`: lo común (el esquema, la
seguridad, lo que ofrece) está en [sales.md](sales.md).

Lo base, como está: [ADR-032](../adr/ADR-032-arca.md) (el adaptador directo a ARCA, que cumple `InvoiceIssuer`
y `TaxIdRegistry`), [ADR-030](../adr/ADR-030-business-secrets.md) (el certificado sellado),
[ADR-029](../adr/ADR-029-documents.md) (el PDF que se arma al pedirlo, el enlace `/d/<token>`, WhatsApp por
`platform/whatsapp.ts`) y la arquitectura («Los datos»: la factura se arma solo con lo que mostró al
emitirse). Las decisiones propias: la factura se emite de fondo, por una cola en la base, en el orden en que
se cobró ([ADR-082](../adr/ADR-082-invoice-queue.md)); y la clave del certificado nace en el servidor
([ADR-085](../adr/ADR-085-arca-key-born-on-server.md)). El reparto del total entre las tasas de IVA usa la
cuenta de [ADR-080](../adr/ADR-080-sale-arithmetic-once.md).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R10.1 a R10.5 | La factura A o B sola al cobrar, el DNI sobre el monto, el CUIT y el padrón, sin conexión | E130, E132 a E140, E299 |
| R10.6 a R10.8, R10.15 | Los estados, el reintento, el plazo y su anomalía, corregir los datos, lo hecho sin conexión, la fecha que ARCA ya no acepta, el orden | E131, E141 a E148, E159, E160, E300, E348, E318 |
| R10.9, R10.10, R10.12, R10.14 | Notas de crédito y facturas nuevas al anular, corregir, cambiar o devolver; la cuenta corriente y el saldo a favor; la seña | E152 a E156, E301, E302 |
| R10.11 | Lo que dice la factura: renglones, bonificaciones, el reparto entre tasas, el combo, el total | E149 a E151 |
| R10.13, R10.16 | El certificado y quién lo carga; Quién hizo qué | E157, E158 |
| R11 | Mandar la factura: WhatsApp, el PDF, el enlace, lo pendiente, varios comprobantes | E161 a E172, E332 |

## 2. Entidades

### `sales.invoices`

Cada factura y cada nota de crédito, desde que se pide hasta que ARCA la autoriza:

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | Del servidor |
| `seq` | `bigint` identity | El orden de la cola: el orden en que se cobró (R10.15, E148) |
| `sale_id`, `change_id`, `order_id` | `uuid`, `null` | De qué venta, de qué cambio (corrección, cambio, devolución, anulación) o de qué pedido (la seña) |
| `kind` | enum | `invoice` o `credit-note` |
| `letter` | enum | `A` o `B`; la nota de crédito, la de su factura (R10.10) |
| `purpose` | enum | `sale`, `deposit` (adelanto, R10.14), `pickup` (el resto al retirar), `difference` (lo que sube), `return` (lo que baja), `void` (la anulación entera) |
| `associated_id` | `uuid`, `null` | La factura de una nota de crédito |
| `voucher_date` | `date` | La fecha del comprobante: el día del negocio de la venta (R10.8), o el del día en que se emite cuando ARCA ya no acepta esa fecha (R10.7, R10.8) |
| `status` | enum | `pending`, `sending`, `issued`, `rejected` o `cancelled` (la de una venta anulada antes de emitirse, R10.9) |
| `failure` | enum, `null` | `unreachable`, `rejected`, `data-unverified`, `no-certificate`, `buyer-id-missing` |
| `last_error` | `jsonb`, `null` | El código y el mensaje de ARCA, armados a mano (ADR-032) |
| `attempts`, `next_attempt_at`, `first_attempt_at` | | El reintento y el plazo de la anomalía (R10.7) |
| `content` | `jsonb` | Lo que factura, fijado al pedirla: los renglones (descripción, cantidad, precio, bonificación, IVA), los importes por tasa y el total (§ 2.1). Su forma es `InvoiceContent` del contrato |
| `buyer` | `jsonb`, `null` | El comprobante del comprador: CUIT, DNI o consumidor final, razón social, domicilio y condición frente al IVA |
| `number`, `cae`, `cae_due`, `issued_at` | `null` | Lo que devuelve ARCA |
| `snapshot` | `jsonb`, `null` | **Lo que mostró al emitirse:** `content`, el comprador, los datos del negocio de ese momento, el tipo, el número, la fecha y la autorización. El PDF se arma solo de acá (arquitectura, «Los datos») |

- **Índices:** `(seq) where status in ('pending','sending')` para la cola; `(sale_id)`, `(order_id)`; `unique
  (kind, letter, number) where number is not null`, que también sirve para buscar una venta por el número de
  su factura (R12.6); `(voucher_date) where status = 'issued'` para el contador (14 · R16).

### 2.1. Lo que dice la factura

`invoiceContent(lines, totals)` en `src/shared/sales/invoice.ts`, sin tecnología:

- Un renglón por renglón de la venta, con su cantidad, su precio y su IVA; el descuento del renglón va como
  bonificación de ese renglón (R10.11, E149).
- Lo que se aplica sobre el total (el descuento del total, el recargo o descuento por medio y el redondeo) se
  reparte entre las tasas de IVA en proporción a lo que suma cada una, con el reparto de ADR-080 (al centavo,
  sin perder ni sobrar uno: E150).
- Un combo es un renglón; su importe se reparte entre las tasas de sus componentes en proporción a sus
  precios (R10.11).
- El total es siempre lo cobrado (E151). Lo pagado con saldo a favor o en cuenta corriente no cambia la
  factura (R10.12, E152).
- Una nota de crédito o una factura por una diferencia (R10.10) se arma igual, con los renglones que vuelven o
  que se agregan, valuados con R15.5 (lo que se pagó de verdad por eso).
- A ARCA van solo los totales (neto, IVA por alícuota, total); los renglones van al PDF. La factura A
  discrimina el IVA; la B lo lleva incluido.

## 3. API

| Ruta | Qué hace | `Need` | Consultas |
|---|---|---|---|
| `GET /api/sales/:id/invoices` | Los comprobantes de una venta, con su estado y su motivo (R10.6, R11.7) | Poder ver esa venta (R12.1) | 2 |
| `POST /api/sales/:id/invoice-data` | `{ buyerId?, letter?, customerId? }`: corrige los datos de la factura rechazada o sin verificar y la vuelve a la cola (R10.7, E146) | Poder anular esa venta (R14.1) | 4 + el padrón |
| `POST /api/sales/invoices/:id/send` | `{ phone }`: crea el enlace (por `documents`), anota el envío sin el teléfono (05 · R2.5) y devuelve el enlace y el mensaje para WhatsApp (R11.3, R11.9, E161 a E164) | Poder ver esa venta (E171) | 3 |
| `GET /api/sales/arca` | Si el certificado está cargado, hasta cuándo vale y el CUIT (R10.13, E157) | `settings.change` (lo ve el Administrador, sin cambiarlo) | 1 |
| `POST /api/sales/arca/request` | `{ cuit }`: crea la clave en el servidor y devuelve el pedido de certificado (CSR) para pegar en la página de ARCA (ADR-085) | `sales.arca-certificate`, con reautenticación | 2 |
| `PUT /api/sales/arca` | `{ certificate }`: el certificado que dio ARCA; se verifica que sea de esa clave y de ese CUIT (E158) | `sales.arca-certificate`, con reautenticación | 2 |
| `POST /api/sales/arca/test` | «Probar»: pide el pase a WSAA y hace la consulta de prueba de WSFEv1 | `sales.arca-certificate` | 1 + ARCA |

El PDF y el enlace son de `documents`: la clase `sales.invoice` (§ 10). Bajar el PDF no pasa por estas rutas y
no se anota (R11.9).

**Los errores:** `409 not-issued { status, failure? }` al mandar una pendiente o rechazada (R11.5, E168);
`422 invalid-phone` (E164);
`422 certificate-mismatch` (el certificado no es de la clave o del CUIT); `502 arca { code, message }` al
probar.

### 3.1. La cola

`rules/invoicing.ts` y `invoicing/worker.ts` ([ADR-082](../adr/ADR-082-invoice-queue.md)):

1. **Al cobrar** (y al anular, corregir, cambiar, devolver, retirar, señar o cancelar) la regla inserta la
   factura o la nota de crédito `pending`, con su `content`, en la misma transacción. Nunca llama a ARCA ahí:
   la venta queda cobrada y la pantalla libre aunque ARCA no conteste (R10.2, E130, E141).
2. **Un solo trabajador** en el proceso del servidor toma la primera `pending` vencida por `seq` (`for update
   skip locked`), la pasa a `sending` y confirma; llama a `InvoiceIssuer.issue`; guarda el resultado en otra
   transacción. Así nunca hay una transacción abierta mientras se espera a ARCA, y un segundo proceso no toma
   la misma.
3. **El número:** antes de pedir, el adaptador pregunta el último autorizado del punto de venta y el tipo; si
   el intento anterior de esa factura no tuvo respuesta, primero consulta ese número y, si es el suyo, lo toma
   sin pedir otro (ADR-032): un corte no deja dos facturas.
4. **Lo que contesta ARCA:**
   - autorizada: `issued`, con su número, su CAE y la foto (`snapshot`); se cierra su anomalía (E144) y se
     avisa en `sales.invoice:<saleId>` (§ 5);
   - sin respuesta, certificado vencido o sin certificado: sigue `pending`, con el reintento cada vez más
     espaciado (1, 2, 5, 15 minutos, y cada hora); pasado el plazo del ajuste desde el primer intento, abre
     «Factura sin emitir» con el motivo (R10.7, E143, E159);
   - un rechazo que reintentar no arregla (el documento del comprador, por ejemplo): `rejected`, con el motivo,
     y la anomalía enseguida (E145);
   - la fecha anterior a la que ARCA acepta (`date-not-accepted` del adaptador), cuando es la única traba: se
     emite sola con la fecha del día, una sola vez, sin anomalía y sin que nadie lo pida, y Quién hizo qué lo
     dice (`invoice.issued-today`, sin quién). Vale igual para una venta hecha sin conexión que llega tarde
     (R10.8, E300) y para una hecha con conexión cuya factura esperó días a ARCA caída o sin certificado
     (R10.7): el trabajador no mira cómo se cobró. La venta conserva su día en la caja y en los números
     (E348); solo `voucher_date` cambia.
5. **Lo que queda trabado no frena a los demás:** lo `rejected` sale de la cola; lo `pending` por ARCA caída
   frena a todos, porque ninguno puede salir (el orden se conserva, R10.15).
6. **Anular** una venta con la factura `pending` la pasa a `cancelled` (R10.9, E154); con la factura `sending`,
   deja la nota de crédito en la cola detrás de ella, que sale solo si la factura sale. Con la factura
   `issued`, la nota de crédito por toda la factura (E153).
7. **Lo hecho sin conexión** se pone en la cola cuando el servidor lo aplica, con la fecha de la venta (R10.8,
   E111, E139); lo que queda sin aplicar hasta que alguien lo acepta, cuando se acepta (E160). Los datos de
   una factura A tipeados sin conexión se verifican contra el padrón antes de pedirla: si no coinciden, queda
   `rejected` con `data-unverified` y su anomalía (R10.5, E140).
8. **Lo que va en el pedido a ARCA:** el concepto (productos, o productos y servicios si hay un servicio, con
   las fechas del servicio en la de la factura), el tipo y número del documento del comprador (CUIT, DNI o
   consumidor final sin identificar), su condición frente al IVA, los importes por alícuota, la moneda (pesos)
   y, en una nota de crédito, el comprobante asociado.

## 4. Eventos

No publica eventos de dominio. **Quién hizo qué** (grupo «Vender»), cada cosa dentro de la acción de su venta
(R10.16):

| Acción | Texto | Lleva |
|---|---|---|
| `invoice.issued` | «ARCA autorizó la factura B 0003-00001234» | Tipo, número, fecha; del comprador, el CUIT o el DNI y la razón social (R10.16) |
| `invoice.rejected` | «ARCA rechazó la factura: “El documento del comprador no es válido”» | El código y el mensaje |
| `invoice.retried` | «Cambió los datos de la factura y la reintentó» | Qué dato cambió (sin el valor, 13 · R12.3) |
| `invoice.issued-today` | «Se emitió la factura con la fecha del día» | La fecha de la venta y la de la factura |
| `credit-note.issued` | «ARCA autorizó la nota de crédito B 0003-00000045» | Su factura |
| `invoice.sent` | «Mandó la factura 0001-00000123 a <cliente> por WhatsApp» | El comprobante y el cliente, sin el teléfono (R11.9, 05 · R2.5, E162) |
| `arca.certificate-loaded` / `.tested` | «Cargó el certificado de ARCA, vale hasta el 10/12/2027» | Sin el certificado (06 · R16.3) |

## 5. Conexiones

| Tema | Forma | `need` | Por qué |
|---|---|---|---|
| `sales.invoice:<saleId>` | `temporary` | Poder ver esa venta | El resumen de después de cobrar y la venta abierta en «Ventas del día» esperan su factura: al emitirse cambia a «Emitida» y «Mandar la factura» se habilita sola (R11.5, E131, E168). Solo mientras se ve una factura pendiente |

## 6. Sin conexión

- **La factura A sin conexión** (R10.5, E138): el lugar `sales.charge-invoice` de Cobrar muestra las cajas para
  tipear el CUIT, la razón social, el domicilio y la condición; van en `ChargeCommand.invoice.typed` y se
  verifican al llegar (§ 3.1, 7).
- **El DNI sobre el monto** se pide en el dispositivo con el monto de la copia de los ajustes (R10.3).
- **Mandar la factura necesita conexión** (R11.8, E172): gris.

## 7. Pantallas

| Pantalla | Modelo | Piezas de `ui/` | Espejado (valores con nombre) | Local |
|---|---|---|---|---|
| 2. Cobrar, la parte de la factura | `useInvoiceAsk` (en el lugar `sales.charge-invoice`) | La casilla «Factura A», el CUIT con su dígito comprobado al tipear (`src/shared/tax-id/`), los datos del padrón o las cajas para tipearlos, el DNI | `sale.invoiceAsk` | — |
| 3. Mandar la factura | `useSendInvoice` | `sheet/` en el celular, `dialog/` en la computadora; la elección del comprobante (se propone el último, R11.7, E169), el teléfono del cliente o uno tipeado | `sendInvoice.open`, `sendInvoice.which`, `sendInvoice.phone` | — |
| Administración → Factura: el certificado | `useArcaCertificate` (en `administration.screens`) | `setting-row/`, «Cambiar» (los pasos: pedido, pegar en ARCA, subir el certificado) y «Probar» | `arca.step` | El archivo elegido, que solo sube |

- **El CUIT en el cobro:** al completar los once dígitos con su dígito bien, `POST /api/customers/tax-registry`
  trae los datos y elige al cliente (R10.4, E134, E135); mal escrito, lo dice en el lugar (E136); si el padrón
  dice que no es responsable inscripto ni monotributista, la factura es B con su CUIT (E137). Sin padrón, las
  cajas para tipear (R10.5).
- **«Mandar la factura»:** con la factura emitida, abre WhatsApp con `platform/whatsapp.ts` en el dispositivo
  donde se tocó, con el mensaje de `texts.ts` (el nombre del negocio y el enlace, el mismo en los dos tamaños,
  R11.10, E332); «Bajar el PDF» abre el documento. Pendiente o rechazada, dice que todavía no está emitida y
  espera el tema de § 5 (E168).
- **Los atajos** (`shortcuts/send-invoice.ts`): Enter manda, Esc cierra; Alt F la abre desde la venta (pantalla
  4).

## 8. Seguridad

- **El certificado y su clave** (ADR-030, ADR-085): la clave nace en el servidor y nunca sale; los dos se
  guardan sellados en `sales.arca_credentials`, con su dato asociado; no llegan a la aplicación ni se vuelven a
  mostrar: solo si está cargado, el CUIT y hasta cuándo vale (R10.13). Cargarlo pide `sales.arca-certificate`
  (Superadministrador) y reautenticarse; el Administrador lo ve sin cambiarlo (E157).
- **El pase de WSAA** vive solo en la memoria del proceso (ADR-032). El ambiente (homologación o producción),
  en el `.env`.
- **Lo que llega de ARCA:** XML leído sin entidades ni DTD, con tope de tamaño y de tiempo; TLS con la
  verificación prendida; los errores se anotan armados a mano (ADR-032).
- **El enlace** (`/d/<token>`, ADR-029): 128 bits al azar, solo su huella en la base, vence a los días del
  ajuste (R11.4, E165 a E167); muestra solo esa factura, armada de su `snapshot`. Un enlace cambiado o vencido
  no muestra nada de la venta.
- **Quién manda:** quien puede ver esa venta (R11.2); por fuera de la pantalla, el servidor lo controla (E171).
- **El teléfono tipeado** no se guarda en ningún cliente (R11.3, E163); tampoco va a Quién hizo qué: el envío se anota sin el número (05 · R2.5).
- **El comprador:** la factura guarda sus datos porque los exige ARCA; un cliente borrado no cambia una factura
  emitida (13 · R10.6).

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «La factura, los presupuestos y los pedidos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta |
|---|---|
| Cobrar con la factura en la cola | + 1 consulta en la transacción de cobrar; nada de ARCA en el camino |
| Emitir | Lo que tarde ARCA (de 1 a 3 s por comprobante); la cola no espera al mostrador |
| Tomar de la cola | 1 consulta por el índice de `seq` |
| Armar el PDF | < 300 ms, solo de `snapshot` (ADR-029) |

## 10. Lo que ofrezco

- **La fachada:** `invoicesForAccountant(from, to)`: cada factura y nota de crédito emitida del período, con su
  fecha, tipo, número, comprador, neto e IVA por alícuota y total (14 · R16).
- **Lo que registra:**
  - **Documentos** `sales.invoice` y `sales.credit-note` (`documents.register`, dos clases con el mismo `render`;
    la nota dice su factura): `need: 'sales.sell'`, `canRead` = poder ver esa venta
    (R12.1), `render` solo del `snapshot` (con los datos del negocio, el logo, el teléfono, el comprador, los
    renglones, el IVA, la autorización y el código QR que pide ARCA; la nota de crédito, con su factura, R11.6,
    E170), `linkDays` el ajuste `invoiceLinkDays`. Sin `snapshot` (pendiente o rechazada) no hay documento.
  - **Tipos de anomalía:** `buyer-id-threshold-missing` («Falta el monto para pedir el DNI», abierta mientras
    `buyerIdThreshold` no tiene valor, con `action` que lleva al ajuste, `need: 'settings.change'`; se cierra
    sola al cargarlo; «Lo que decidió Carlos», 2); `invoice-not-issued` (con el motivo, sin acción: se corrige desde la venta, R10.7; se
    cierra sola al emitirse, E144; la fecha que ARCA ya no acepta no la abre, R10.7, R10.8) e
    `invoice-data-unverified` (se cierra sola al emitirse, R10.5).
  - **Panel de Administración** «Factura: CUIT y certificado» (`administration.panels`, `need:
    'settings.change'` para verla, `sales.arca-certificate` para cambiarla).
- **El puerto que pide:** `InvoiceIssuer` (lo llena el adaptador de ARCA): `lastAuthorized(pos, letter, kind)`,
  `find(pos, letter, kind, number)`, `issue(request)`, `test()`.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **El panel del CUIT y el certificado de ARCA** en `administration.panels`, con el paso de reautenticación
  de `sign-in`.
- **El documento `sales.invoice`** con el código QR ([documents.md](documents.md), § 10).

## 11. Lo que pido a otros módulos

- **Al adaptador de ARCA:** `InvoiceIssuer` con los rechazos clasificados: resuelto en el [ADR-032](../adr/ADR-032-arca.md) y
  [la arquitectura](../architecture.md), «Los puertos».
- **A `documents`:** el QR y `canRead` con la sesión: resuelto en [documents.md](documents.md), § 10.
- **A `administration`:** los datos del negocio: resuelto en [administration.md](administration.md), § 13.8; la reautenticación en una
  ruta que no es un ajuste: resuelto en [sign-in.md](sign-in.md), § 18.4.

## 12. Tareas

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| F1 | `src/shared/sales/invoice.ts`: el contenido, las bonificaciones, el reparto entre tasas, el combo | S1 | E149 a E152, E352 (el IVA de cada componente del combo, prorrateado) |
| F2 | Migración `invoices` y `arca_credentials`; el certificado en el servidor: pedido, carga y prueba (su pantalla es F10 y F11) | S3; `seal` y `open` de `platform/secrets.ts`, que hace la base ([frame.md](frame.md), tarea 14) | E157, E158 |
| F3 | La cola y el trabajador (ADR-082) con un `InvoiceIssuer` de mentira: orden, reintento, plazo, rechazo, la consulta del último; la fecha que ARCA ya no acepta, emitida sola con la del día | F1, F2 | E130, E131, E141 a E145, E148, E159, E318, E360 |
| F4 | Lo que pide la factura al cobrar: DNI sobre el monto, A con CUIT y padrón, B con CUIT; la anomalía `buyer-id-threshold-missing` | F3, S5, CL5 | E132 a E137, E299, E357 (la anomalía se abre sin el monto y se cierra al cargarlo) |
| F5 | Corregir los datos y reintentar; las dos anomalías | F3 | E145 a E147 |
| F6 | Notas de crédito y facturas por diferencia | F3, D3 a D6 | E153 a E156 |
| F7 | La seña y el retiro; se hace en E8, con Q6 (el cierre de E7 no lo espera) | F3, Q6 | E301, E302 |
| F8 | Sin conexión: los datos tipeados, la fecha de la venta, lo aceptado después; se hace con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11) | F3, S14 | E111, E138 a E140, E160, E300, E348 |
| F9 | El documento y el envío: PDF del `snapshot` con QR, enlace, WhatsApp, varios comprobantes | F3, `documents` | E161 a E171 |
| F10 | Aplicación: `useInvoiceAsk`, `useSendInvoice`, `useArcaCertificate`, textos, atajos | F4, F9 | E172, E332 (unitarias del modelo) |
| F11 | Vista 1.5: la parte de la factura en Cobrar, Mandar la factura, el certificado | F10 | Capturas: E332, E347 |
| F12 | El adaptador contra respuestas grabadas de homologación (ADR-032, T166) | F3 | La consulta del último ante un corte; los rechazos clasificados; el XML con entidades rechazado |

**Tarea F13, lo que piden los demás diseños** (entrega: E7; va después de las tareas de arriba que toca): El panel del CUIT y el certificado, que reutiliza el paso `reauth` de la base ([sign-in.md](sign-in.md), § 18.5, tarea 14), y el QR de la factura (§ 10).

## Lo que decidió Carlos

1. **Una factura que ARCA ya no acepta por su fecha** se emite sola con la fecha del día, sin anomalía ni
   botón, tanto si la venta se hizo sin conexión como si se hizo con conexión y la factura esperó a ARCA; la
   venta conserva su día (en la caja y en los números) y Quién hizo qué lo dice.
2. **Sin el monto para pedir el DNI cargado** no se pide, y Administración avisa con una anomalía hasta
   cargarlo.
3. **Una factura rechazada por sus datos** sale del orden y no frena las siguientes.
