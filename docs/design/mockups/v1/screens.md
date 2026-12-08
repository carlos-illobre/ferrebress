# Versión 1 · Inventario de pantallas

Todas las pantallas de la aplicación en la computadora (1366 × 768), salvo la entrada (01), que no
se rediseña. **Los ids son fijos:** son el nombre de la carpeta (`desktop/<id>/index.html`), el
destino de `data-go="<id>"` y lo que se anota en `desktop/ready.js` cuando la pantalla está hecha.
No se renombran; una pantalla nueva suma una fila.

**Dónde vive** dice si la pantalla tiene carpeta propia, si es parte del kit (`common/frame.js`, la
abre cualquier pantalla) o si es un diálogo u hoja de otra pantalla (vive en la carpeta de esa).
Las pestañas son las de 00 · R1.2, con los nombres del menú del kit.

**Estado:** «Hecha» quiere decir que está en `ready.js`, con su `screenshot.png` (o, si no tiene carpeta, que la pantalla que la contiene está hecha). Las 58 carpetas de `desktop/` están hechas; se recorrieron todas desde el menú, con las dos personas, sin errores en la consola.

**Celular:** si la pantalla va en el celular (390 × 844), según los capítulos: van todas, con las mismas reglas y los textos resumidos (00 · R3.2), salvo lo del teclado. «Hecha» quiere decir que está en `phone/ready.js`, con su `screenshot.png`, o que vive dentro de una pantalla o del kit del celular que lo está. Las 58 carpetas de `phone/` están hechas; se recorrieron todas desde el menú, con el Administrador, con el Vendedor y sin conexión, sin errores en la consola. En el visor (`docs/design/mockups/index.json`), cada «v1-<id>» tiene su variante de celular, «Versión 1». El kit del celular es `common/phone.css`, `common/phone-frame.js` y `common/phone-data.js`, con sus piezas en `common/phone.html`; las pantallas, en `phone/<id>/index.html`, con los mismos ids.

## 00 · La aplicación

| Id | Pantalla | Sección de `screens.md` | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `app-frame` | El marco: menú de seis partes, pestañas, luz de conexión, vínculo, persona | Tabla, «El marco (computadora)» | Kit | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `more` | Más: sus opciones, «Pronto», números | Tabla, «Más» | Kit (menú flotante) | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `person-menu` | El menú de la persona: «Avisar» y «Salir» | Tabla, «Más» (R1.10) | Kit (menú flotante) | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `pending` | El detalle de lo pendiente, la luz en rojo | Tabla, «El detalle de lo pendiente» | Kit (menú flotante) | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `offline` | Sin conexión: lo gris, «Reintentar» | Tabla, «Sin conexión» | Kit | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `new-version` | La versión nueva y el bloqueo «Hay que actualizar» | Tabla, «La versión nueva» | Kit | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `manual` | El manual | Tabla, «El manual» | `desktop/manual/` (hoy «Pronto» en Más) | Fuera de la etapa 2 | Sí (fuera de la etapa 2) |
| `waiting` | La espera | Tabla, «La espera» | Kit (`FB.busy`) | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `something-wrong` | Algo salió mal | Tabla, «Algo salió mal» | Kit | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `shortcuts` | Las teclas a la vista | Tabla, «Las teclas a la vista» | Kit | Hecha | No: en el celular no hay teclas (00 · R2) |
| `keyboard-mark` | La marca del teclado | Tabla, «La marca del teclado» | Kit | Hecha | No: en el celular no hay marca (00 · R2) |

## 02 · Personas

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `users` | Más → Usuarios → Usuarios | Fila 1 | `desktop/users/` | Hecha | Sí · hecha, `phone/users/` |
| `roles` | Más → Usuarios → Roles | Fila 2 | `desktop/roles/` | Hecha | Sí · hecha, `phone/roles/` |
| `person-roles` | Los roles de una persona | Fila 3 | Diálogo en `users` (`Alt L`) | Hecha | Sí · hecha, hoja en `phone/users/` |
| `no-permission` | Sin permiso | Fila 4 | Kit (`FB.noPermission`, `data-perm`) | Hecha | Sí · hecha: kit (`FB.noPermission`) |

## 03 · Celular y computadora

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Fila 1 | Kit (menú flotante) | Hecha | Sí · hecha: kit (el indicador del vínculo) |
| `barcode-reader` | El lector de códigos | 2 | Kit (`FB.scanner`) | Hecha | Sí · hecha: kit (`FB.scanner`, `common/phone-frame.js`) |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | 3 | Diálogo en la ficha del producto (`products`) | Hecha | Sí · hecha: kit (`FB.photoRequest`), lo que se ve en el celular |

## 04 · Configuración del dispositivo

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `device-settings` | Más → Configuración | Fila 1 | `desktop/device-settings/` | Hecha | Sí · hecha, `phone/device-settings/` |
| `my-devices` | Lo mío, en Configuración | Fila 3 | Dentro de `device-settings` | Hecha | Sí · hecha, dentro de `phone/device-settings/` |
| `install-prompt` | El aviso para instalar | Fila 2 | Solo celular: no va en la computadora | — | Sí, solo en el celular · hecha, hoja en `phone/device-settings/` (`?prompt=install`; sobre la aprobada de 04) |

## 05 · Quién hizo qué

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | Fila 1 | `desktop/audit-log/` | Hecha | Sí · hecha, `phone/audit-log/` |
| `audit-tape` | La cinta | Fila 2 | `desktop/audit-tape/` | Hecha | Sí · hecha, `phone/audit-tape/` |

## 06 · Administración

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `administration` | Más → Administración | Fila 1 | `desktop/administration/` | Hecha | Sí · hecha, `phone/administration/` |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | Fila 2 | `desktop/anomalies/` | Hecha | Sí · hecha, `phone/anomalies/` |
| `list-files` | Administración → Archivos de listas | Fila 3 | `desktop/list-files/` | Hecha | Sí · hecha, `phone/list-files/` |
| `ai-settings` | Administración → IA | Fila 4 | `desktop/ai-settings/` | Hecha | Sí · hecha, `phone/ai-settings/` |
| `readers` | Administración → Lectores (08 · 5) | 08 · 5 | `desktop/readers/` | Hecha | Sí · hecha, `phone/readers/` |

## 07 · Catálogo

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `products` | Catálogo → Productos | 1 | `desktop/products/` | Hecha | Sí · hecha, `phone/products/` |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | 2 | Panel al lado de la lista, en `products` | Hecha | Sí · hecha: página en `phone/products/` |
| `duplicates` | Catálogo → Duplicados | 3 | `desktop/duplicates/` | Hecha | Sí · hecha, `phone/duplicates/` |
| `merge-products` | Unir | 4 | Diálogo en `duplicates` | Hecha | Sí · hecha desde «Unir con…» de la ficha (`phone/products/`); falta desde Duplicados |
| `unmerge-product` | Separar | 5 | Diálogo en la ficha, en `products` | Hecha | Sí · hecha: hoja en la ficha, `phone/products/` |
| `product-history` | Historia | 6 | Hoja en la ficha, en `products` | Hecha | Sí · hecha: página en la ficha, `phone/products/` |
| `photo-search` | Buscar con una foto | 7 | Solo celular: no va en la computadora | — | Sí, solo en el celular · hecha, en `phone/products/` y `phone/sale/` |

## 08 · Listas de precios

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | 1 | `desktop/price-lists/` | Hecha | Sí · hecha, `phone/price-lists/` |
| `upload-price-list` | Subir una lista | 2 | Diálogo en `price-lists` | Hecha | Sí · hecha, hoja en `phone/price-lists/` |
| `price-list-review` | Ver qué cambia y aplicar | 3 | `desktop/price-list-review/` | Hecha | Sí · hecha, `phone/price-list-review/` |
| `supplier` | El proveedor | 4 | `desktop/supplier/` | Hecha | Sí · hecha, `phone/supplier/` |
| `reader-chat` | El chat con la IA | 6 | Hoja `FB.openReaderChat` (`price-list-review/reader-chat.js`), la abren `price-list-review`, `price-lists` y `supplier` | Hecha | Sí · hecha: hoja `FB.openReaderChat` (`phone/price-list-review/reader-chat.js`) |
| `supplier-offers` | Las ofertas | 7 | Dentro de `supplier` | Hecha | Sí · hecha, dentro de `phone/supplier/` |
| `own-list` | La lista propia | 8 | `desktop/own-list/` | Hecha | Sí · hecha, `phone/own-list/` |

## 09 · Stock

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `stock` | Depósito → Stock | 1 | `desktop/stock/` | Hecha | Sí · hecha, `phone/stock/` |
| `stock-adjust` | «Hay N» y «Sacar N» | 3 | Kit (`FB.openStockAdjust`, `common/stock-adjust.js`): lo abren `stock`, la ficha de `products` y `anomalies` | Hecha | Sí · hecha: `common/stock-adjust.js` en una hoja, desde la ficha de `phone/products/` |
| `stock-history` | La historia del stock | 4 | Hoja en `stock` | Hecha | Sí · hecha, hoja en `phone/stock/` |
| `faulty` | Depósito → Fallados | 5 | `desktop/faulty/` | Hecha | Sí · hecha, `phone/faulty/` |

## 10 · Vender

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `sale` | Vender | 1 | `desktop/sale/` | Hecha | Sí · hecha, `phone/sale/` |
| `charge` | Cobrar | 2 | `desktop/charge/` (módulo `FB.openCharge`, lo usan `sale`, `customer-orders` y `collect-account`) | Hecha | Sí · hecha, `phone/charge/` (hoja `FB.openCharge`) |
| `send-invoice` | Mandar la factura | 3 | `desktop/send-invoice/` (módulo `FB.openSendInvoice`, lo usan `sale` y `today-sales`) | Hecha | Sí · hecha, `phone/send-invoice/` (hoja `FB.openSendInvoice`) |
| `today-sales` | Vender → Ventas del día | 4 | `desktop/today-sales/` | Hecha | Sí · hecha, `phone/today-sales/` |
| `return-exchange` | Cambiar o devolver | 5 | Diálogo en `today-sales` | Hecha | Sí · hecha, hoja en `phone/today-sales/` |
| `quotes` | Vender → Presupuestos | 6 | `desktop/quotes/` | Hecha | Sí · hecha, `phone/quotes/` |
| `customer-orders` | Vender → Pedidos de clientes | 7 | `desktop/customer-orders/` | Hecha | Sí · hecha, `phone/customer-orders/` |
| `not-sold` | Negocio → Lo que no se vendió | 8 | `desktop/not-sold/` | Hecha | Sí · hecha, `phone/not-sold/` |
| `free-items` | Catálogo → Ítems libres | 9 | `desktop/free-items/` | Hecha | Sí · hecha, `phone/free-items/` |

## 11 · Compras

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | 1 | `desktop/to-buy/` | Hecha | Sí · hecha, `phone/to-buy/` |
| `purchase-orders` | Depósito → Pedidos a proveedores | 2 | `desktop/purchase-orders/` | Hecha | Sí · hecha, `phone/purchase-orders/` |
| `purchase-order` | El pedido | 3 | `desktop/purchase-order/` | Hecha | Sí · hecha, `phone/purchase-order/` |
| `receive` | Depósito → Recibir | 4 | `desktop/receive/` | Hecha | Sí · hecha, `phone/receive/` |
| `receive-goods` | Recibir mercadería | 5 | `desktop/receive-goods/` | Hecha | Sí · hecha, `phone/receive-goods/` |
| `purchase` | La compra | 6 | `desktop/purchase/` | Hecha | Sí · hecha, `phone/purchase/` |
| `suppliers-debt` | Negocio → Proveedores | 7 | `desktop/suppliers-debt/` | Hecha | Sí · hecha, `phone/suppliers-debt/` |
| `supplier-account` | El proveedor: deuda, facturas y pagos | 8 | `desktop/supplier-account/` | Hecha | Sí · hecha, `phone/supplier-account/` |

## 12 · Mejoras y errores

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | 1 | `desktop/tickets/` | Hecha | Sí · hecha, `phone/tickets/` |
| `new-ticket` | El aviso nuevo («Avisar») | 2 | Kit (`FB.newTicket`) | Hecha | Sí · hecha: kit (`FB.newTicket`) |
| `ticket` | El aviso | 3 | `desktop/ticket/` | Hecha | Sí · hecha, `phone/ticket/` |
| `all-tickets` | Todos | 4 | `desktop/all-tickets/` | Hecha | Sí · hecha, `phone/all-tickets/` |
| `unreported-errors` | Errores sin aviso | 5 | `desktop/unreported-errors/` | Hecha | Sí · hecha, `phone/unreported-errors/` |

## 13 · Clientes

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `customers` | Negocio → Clientes | 1 | `desktop/customers/` | Hecha | Sí · hecha, `phone/customers/` |
| `customer` | La ficha del cliente | 2 | `desktop/customer/` | Hecha | Sí · hecha, `phone/customer/` |
| `new-customer` | Dar de alta un cliente | 3 | Diálogo en `customers` (el alta rápida de la venta vive en `sale`) | Hecha | Sí · hecha, hoja en `phone/customers/` |
| `collect-account` | Cobrar una cuenta | 4 | Diálogo `FB.openCharge({mode: "account"})`: desde `sale` y `customer` | Hecha | Sí · hecha: la hoja de `charge` en su forma de cuenta, desde `phone/sale/` |
| `account-statement` | El resumen de cuenta | 5 | Hoja en `customer` | Hecha | Sí · hecha, hoja en `phone/customer/` |
| `to-remember` | Para recordar | 6 | `desktop/to-remember/` | Hecha | Sí · hecha, `phone/to-remember/` |
| `merge-customers` | Unir dos clientes | 7 | Diálogo en `customer` | Hecha | Sí · hecha, hoja en `phone/customer/` |
| `pick-customer` | Elegir un cliente en la venta | 8 | Diálogo en `sale` | Hecha | Sí · hecha, hoja en `phone/sale/` |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `cash-register` | Caja → Caja: la caja abierta | 1 | `desktop/cash-register/` | Hecha | Sí · hecha, `phone/cash-register/` |
| `cash-movement` | Retiro, gasto e ingreso | 2 | Diálogo en `cash-register` (`Alt R`, `Alt G`, `Alt I`) | Hecha | Sí · hecha, hoja en `phone/cash-register/` |
| `close-register` | Cerrar la caja | 3 | `desktop/close-register/` | Hecha | Sí · hecha, `phone/close-register/` |
| `register-closings` | Caja → Cierres | 4 | `desktop/register-closings/` | Hecha | Sí · hecha, `phone/register-closings/` |
| `register-closing` | El cierre | 5 | Hoja en `register-closings` | Hecha | Sí · hecha, hoja en `phone/register-closings/` |
| `register-adjustment` | Ajuste de caja | 6 | Diálogo en `register-closing` | Hecha | Sí · hecha, hoja en `phone/register-closings/` |
| `overview` | Negocio → Resumen | 7 | `desktop/overview/` | Hecha | Sí · hecha, `phone/overview/` |
| `business-sales` | Negocio → Ventas | 8 | `desktop/business-sales/` | Hecha | Sí · hecha, `phone/business-sales/` |
| `business-purchases` | Negocio → Compras | 9 | `desktop/business-purchases/` | Hecha | Sí · hecha, `phone/business-purchases/` |
| `inventory` | Negocio → Inventario | 10 | `desktop/inventory/` | Hecha | Sí · hecha, `phone/inventory/` |
| `expenses` | Negocio → Gastos | 11 | `desktop/expenses/` | Hecha | Sí · hecha, `phone/expenses/` |
| `accountant` | Negocio → Para el contador | 12 | `desktop/accountant/` | Hecha | Sí · hecha, `phone/accountant/` |

## 15 · Sin conexión

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Fila 1 | Es la entrada (01) y del celular: no va | — | Sí: es la entrada (01), no se rehace |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Filas 2 y 3 | Dentro de `device-settings` (`Alt T`) | Hecha | Sí · hecha, dentro de `phone/device-settings/` |
| `pending` | La luz y lo que está por enviar | Fila 4 | Kit (ver 00) | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `catalog-copy` | La copia en las pantallas que la usan | Fila 5 | En cada pantalla que la usa (`sale`, `products`, `stock`…) | Hecha | Sí · hecha en `phone/sale/` |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Fila 6 | Pastillas del kit, en cada lista (`today-sales`, `customers`, `cash-register`, `receive`, `purchase`, `tickets`…) | Hecha | Sí · hecha: kit (las pastillas «Pendiente» y la franja sin conexión, en cada lista) |
| `offline-limit` | Pasado el tope de horas | Fila 7 | Kit (luz roja) y cada pantalla que vende o guarda | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Fila 8 | Kit (`FB.signOut`) | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `rejected-notice` | El aviso de algo rechazado o perdido | Fila 9 | Kit | Hecha | Sí · hecha: kit (`common/phone-frame.js`) |
| `offline-review` | «Hecho sin conexión» | Fila 10 | Dentro de `anomalies` | Hecha | Sí · hecha, dentro de `phone/anomalies/` |

## 16 · Conteos

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | 1 | `desktop/counts/` | Hecha | Sí · hecha, `phone/counts/` |
| `sectors` | Los sectores | 2 | `desktop/sectors/` | Hecha | Sí · hecha, `phone/sectors/` |
| `sector` | El sector | 3 | Hoja en `sectors` | Hecha | Sí · hecha, hoja en `phone/sectors/` |
| `count` | El conteo | 4 | `desktop/count/` | Hecha | Sí · hecha, `phone/count/` |
| `count-review` | Revisar y cerrar | 5 | `desktop/count-review/` | Hecha | Sí · hecha, `phone/count-review/` |
| `count-history` | El historial y un conteo cerrado | 6 | `desktop/count-history/` | Hecha | Sí · hecha, `phone/count-history/` |

## 17 · Procesos

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `processes` | Más → Procesos | 1 | `desktop/processes/` | Hecha | Sí · hecha, `phone/processes/` |
| `process` | El proceso | 2 | `desktop/process/` | Hecha | Sí · hecha, `phone/process/` |
| `process-editor` | El editor | 3 | `desktop/process-editor/` | Hecha | Sí · hecha, `phone/process-editor/` |

## Lo que otros capítulos suman a pantallas existentes

Las secciones «Lo que se agrega a otras pantallas» y «Lo que se agrega a Administración» de cada
capítulo no son pantallas: las hace quien hace la pantalla que las recibe, leyendo esas secciones.
