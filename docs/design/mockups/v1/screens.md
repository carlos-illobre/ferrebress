# Versión 1 · Inventario de pantallas

Todas las pantallas de la aplicación en la computadora (1366 × 768), salvo la entrada (01), que no
se rediseña. **Los ids son fijos:** son el nombre de la carpeta (`desktop/<id>/index.html`), el
destino de `data-go="<id>"` y lo que se anota en `desktop/ready.js` cuando la pantalla está hecha.
No se renombran; una pantalla nueva suma una fila.

**Dónde vive** dice si la pantalla tiene carpeta propia, si es parte del kit (`common/frame.js`, la
abre cualquier pantalla) o si es un diálogo u hoja de otra pantalla (vive en la carpeta de esa).
Las pestañas son las de 00 · R1.2, con los nombres del menú del kit.

**Estado:** «Hecha» quiere decir que está en `ready.js`, con su `screenshot.png` (o, si no tiene carpeta, que la pantalla que la contiene está hecha). Las 58 carpetas de `desktop/` están hechas; se recorrieron todas desde el menú, con las dos personas, sin errores en la consola.

## 00 · La aplicación

| Id | Pantalla | Sección de `screens.md` | Dónde vive | Estado |
|---|---|---|---|---|
| `app-frame` | El marco: menú de cinco partes, pestañas, luz de conexión, vínculo, persona | Tabla, «El marco (computadora)» | Kit | Hecha |
| `more` | Más: sus opciones, «Pronto», números | Tabla, «Más» | Kit (menú flotante) | Hecha |
| `person-menu` | El menú de la persona: «Avisar» y «Salir» | Tabla, «Más» (R1.10) | Kit (menú flotante) | Hecha |
| `pending` | El detalle de lo pendiente, la luz en rojo | Tabla, «El detalle de lo pendiente» | Kit (menú flotante) | Hecha |
| `offline` | Sin conexión: lo gris, «Reintentar» | Tabla, «Sin conexión» | Kit | Hecha |
| `new-version` | La versión nueva y el bloqueo «Hay que actualizar» | Tabla, «La versión nueva» | Kit | Hecha |
| `manual` | El manual | Tabla, «El manual» | `desktop/manual/` (hoy «Pronto» en Más) | Fuera de la etapa 2 |
| `waiting` | La espera | Tabla, «La espera» | Kit (`FB.busy`) | Hecha |
| `something-wrong` | Algo salió mal | Tabla, «Algo salió mal» | Kit | Hecha |
| `shortcuts` | Las teclas a la vista | Tabla, «Las teclas a la vista» | Kit | Hecha |
| `keyboard-mark` | La marca del teclado | Tabla, «La marca del teclado» | Kit | Hecha |

## 02 · Personas

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `users` | Más → Usuarios → Usuarios | Fila 1 | `desktop/users/` | Hecha |
| `roles` | Más → Usuarios → Roles | Fila 2 | `desktop/roles/` | Hecha |
| `person-roles` | Los roles de una persona | Fila 3 | Diálogo en `users` (`Alt L`) | Hecha |
| `no-permission` | Sin permiso | Fila 4 | Kit (`FB.noPermission`, `data-perm`) | Hecha |

## 03 · Celular y computadora

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Fila 1 | Kit (menú flotante) | Hecha |
| `barcode-reader` | El lector de códigos | 2 | Kit (`FB.scanner`) | Hecha |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | 3 | Diálogo en la ficha del producto (`products`) | Hecha |

## 04 · Configuración del dispositivo

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `device-settings` | Más → Configuración | Fila 1 | `desktop/device-settings/` | Hecha |
| `my-devices` | Lo mío, en Configuración | Fila 3 | Dentro de `device-settings` | Hecha |
| `install-prompt` | El aviso para instalar | Fila 2 | Solo celular: no va en la computadora | — |

## 05 · Quién hizo qué

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | Fila 1 | `desktop/audit-log/` | Hecha |
| `audit-tape` | La cinta | Fila 2 | `desktop/audit-tape/` | Hecha |

## 06 · Administración

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `administration` | Más → Administración | Fila 1 | `desktop/administration/` | Hecha |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | Fila 2 | `desktop/anomalies/` | Hecha |
| `list-files` | Administración → Archivos de listas | Fila 3 | `desktop/list-files/` | Hecha |
| `ai-settings` | Administración → IA | Fila 4 | `desktop/ai-settings/` | Hecha |
| `readers` | Administración → Lectores (08 · 5) | 08 · 5 | `desktop/readers/` | Hecha |

## 07 · Catálogo

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `products` | Catálogo → Productos | 1 | `desktop/products/` | Hecha |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | 2 | Panel al lado de la lista, en `products` | Hecha |
| `duplicates` | Catálogo → Duplicados | 3 | `desktop/duplicates/` | Hecha |
| `merge-products` | Unir | 4 | Diálogo en `duplicates` | Hecha |
| `unmerge-product` | Separar | 5 | Diálogo en la ficha, en `products` | Hecha |
| `product-history` | Historia | 6 | Hoja en la ficha, en `products` | Hecha |
| `photo-search` | Buscar con una foto | 7 | Solo celular: no va en la computadora | — |

## 08 · Listas de precios

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | 1 | `desktop/price-lists/` | Hecha |
| `upload-price-list` | Subir una lista | 2 | Diálogo en `price-lists` | Hecha |
| `price-list-review` | Ver qué cambia y aplicar | 3 | `desktop/price-list-review/` | Hecha |
| `supplier` | El proveedor | 4 | `desktop/supplier/` | Hecha |
| `reader-chat` | El chat con la IA | 6 | Hoja `FB.openReaderChat` (`price-list-review/reader-chat.js`), la abren `price-list-review`, `price-lists` y `supplier` | Hecha |
| `supplier-offers` | Las ofertas | 7 | Dentro de `supplier` | Hecha |
| `own-list` | La lista propia | 8 | `desktop/own-list/` | Hecha |

## 09 · Stock

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `stock` | Depósito → Stock | 1 | `desktop/stock/` | Hecha |
| `stock-adjust` | «Hay N» y «Sacar N» | 3 | Kit (`FB.openStockAdjust`, `common/stock-adjust.js`): lo abren `stock`, la ficha de `products` y `anomalies` | Hecha |
| `stock-history` | La historia del stock | 4 | Hoja en `stock` | Hecha |
| `faulty` | Depósito → Fallados | 5 | `desktop/faulty/` | Hecha |

## 10 · Vender

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `sale` | Vender | 1 | `desktop/sale/` | Hecha |
| `charge` | Cobrar | 2 | `desktop/charge/` (módulo `FB.openCharge`, lo usan `sale`, `customer-orders` y `collect-account`) | Hecha |
| `send-invoice` | Mandar la factura | 3 | `desktop/send-invoice/` (módulo `FB.openSendInvoice`, lo usan `sale` y `today-sales`) | Hecha |
| `today-sales` | Vender → Ventas del día | 4 | `desktop/today-sales/` | Hecha |
| `return-exchange` | Cambiar o devolver | 5 | Diálogo en `today-sales` | Hecha |
| `quotes` | Vender → Presupuestos | 6 | `desktop/quotes/` | Hecha |
| `customer-orders` | Vender → Pedidos de clientes | 7 | `desktop/customer-orders/` | Hecha |
| `not-sold` | Negocio → Lo que no se vendió | 8 | `desktop/not-sold/` | Hecha |
| `free-items` | Catálogo → Ítems libres | 9 | `desktop/free-items/` | Hecha |

## 11 · Compras

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | 1 | `desktop/to-buy/` | Hecha |
| `purchase-orders` | Depósito → Pedidos a proveedores | 2 | `desktop/purchase-orders/` | Hecha |
| `purchase-order` | El pedido | 3 | `desktop/purchase-order/` | Hecha |
| `receive` | Depósito → Recibir | 4 | `desktop/receive/` | Hecha |
| `receive-goods` | Recibir mercadería | 5 | `desktop/receive-goods/` | Hecha |
| `purchase` | La compra | 6 | `desktop/purchase/` | Hecha |
| `suppliers-debt` | Negocio → Proveedores | 7 | `desktop/suppliers-debt/` | Hecha |
| `supplier-account` | El proveedor: deuda, facturas y pagos | 8 | `desktop/supplier-account/` | Hecha |

## 12 · Mejoras y errores

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | 1 | `desktop/tickets/` | Hecha |
| `new-ticket` | El aviso nuevo («Avisar») | 2 | Kit (`FB.newTicket`) | Hecha |
| `ticket` | El aviso | 3 | `desktop/ticket/` | Hecha |
| `all-tickets` | Todos | 4 | `desktop/all-tickets/` | Hecha |
| `unreported-errors` | Errores sin aviso | 5 | `desktop/unreported-errors/` | Hecha |

## 13 · Clientes

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `customers` | Negocio → Clientes | 1 | `desktop/customers/` | Hecha |
| `customer` | La ficha del cliente | 2 | `desktop/customer/` | Hecha |
| `new-customer` | Dar de alta un cliente | 3 | Diálogo en `customers` (el alta rápida de la venta vive en `sale`) | Hecha |
| `collect-account` | Cobrar una cuenta | 4 | Diálogo `FB.openCharge({mode: "account"})`: desde `sale` y `customer` | Hecha |
| `account-statement` | El resumen de cuenta | 5 | Hoja en `customer` | Hecha |
| `to-remember` | Para recordar | 6 | `desktop/to-remember/` | Hecha |
| `merge-customers` | Unir dos clientes | 7 | Diálogo en `customer` | Hecha |
| `pick-customer` | Elegir un cliente en la venta | 8 | Diálogo en `sale` | Hecha |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `cash-register` | Negocio → Caja: la caja abierta | 1 | `desktop/cash-register/` | Hecha |
| `cash-movement` | Retiro, gasto e ingreso | 2 | Diálogo en `cash-register` (`Alt R`, `Alt G`, `Alt I`) | Hecha |
| `close-register` | Cerrar la caja | 3 | `desktop/close-register/` | Hecha |
| `register-closings` | Caja → Cierres | 4 | `desktop/register-closings/` | Hecha |
| `register-closing` | El cierre | 5 | Hoja en `register-closings` | Hecha |
| `register-adjustment` | Ajuste de caja | 6 | Diálogo en `register-closing` | Hecha |
| `overview` | Negocio → Resumen | 7 | `desktop/overview/` | Hecha |
| `business-sales` | Negocio → Ventas | 8 | `desktop/business-sales/` | Hecha |
| `business-purchases` | Negocio → Compras | 9 | `desktop/business-purchases/` | Hecha |
| `inventory` | Negocio → Inventario | 10 | `desktop/inventory/` | Hecha |
| `expenses` | Negocio → Gastos | 11 | `desktop/expenses/` | Hecha |
| `accountant` | Negocio → Para el contador | 12 | `desktop/accountant/` | Hecha |

## 15 · Sin conexión

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Fila 1 | Es la entrada (01) y del celular: no va | — |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Filas 2 y 3 | Dentro de `device-settings` (`Alt T`) | Hecha |
| `pending` | La luz y lo que está por enviar | Fila 4 | Kit (ver 00) | Hecha |
| `catalog-copy` | La copia en las pantallas que la usan | Fila 5 | En cada pantalla que la usa (`sale`, `products`, `stock`…) | Hecha |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Fila 6 | Pastillas del kit, en cada lista (`today-sales`, `customers`, `cash-register`, `receive`, `purchase`, `tickets`…) | Hecha |
| `offline-limit` | Pasado el tope de horas | Fila 7 | Kit (luz roja) y cada pantalla que vende o guarda | Hecha |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Fila 8 | Kit (`FB.signOut`) | Hecha |
| `rejected-notice` | El aviso de algo rechazado o perdido | Fila 9 | Kit | Hecha |
| `offline-review` | «Hecho sin conexión» | Fila 10 | Dentro de `anomalies` | Hecha |

## 16 · Conteos

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | 1 | `desktop/counts/` | Hecha |
| `sectors` | Los sectores | 2 | `desktop/sectors/` | Hecha |
| `sector` | El sector | 3 | Hoja en `sectors` | Hecha |
| `count` | El conteo | 4 | `desktop/count/` | Hecha |
| `count-review` | Revisar y cerrar | 5 | `desktop/count-review/` | Hecha |
| `count-history` | El historial y un conteo cerrado | 6 | `desktop/count-history/` | Hecha |

## 17 · Procesos

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `processes` | Más → Procesos | 1 | `desktop/processes/` | Hecha |
| `process` | El proceso | 2 | `desktop/process/` | Hecha |
| `process-editor` | El editor | 3 | `desktop/process-editor/` | Hecha |

## Lo que otros capítulos suman a pantallas existentes

Las secciones «Lo que se agrega a otras pantallas» y «Lo que se agrega a Administración» de cada
capítulo no son pantallas: las hace quien hace la pantalla que las recibe, leyendo esas secciones.
