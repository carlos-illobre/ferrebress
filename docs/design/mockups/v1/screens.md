# Versión 1 · Inventario de pantallas

Todas las pantallas de la aplicación en la computadora (1366 × 768), salvo la entrada (01), que no
se rediseña. **Los ids son fijos:** son el nombre de la carpeta (`desktop/<id>/index.html`), el
destino de `data-go="<id>"` y lo que se anota en `desktop/ready.js` cuando la pantalla está hecha.
No se renombran; una pantalla nueva suma una fila.

**Dónde vive** dice si la pantalla tiene carpeta propia, si es parte del kit (`common/frame.js`, la
abre cualquier pantalla) o si es un diálogo u hoja de otra pantalla (vive en la carpeta de esa).
Las pestañas son las de 00 · R1.2, con los nombres del menú del kit.

**Estado:** «Hecha» quiere decir que está en `ready.js`, con su `screenshot.png`.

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
| `users` | Más → Usuarios → Usuarios | Fila 1 | `desktop/users/` | Por hacer |
| `roles` | Más → Usuarios → Roles | Fila 2 | `desktop/roles/` | Por hacer |
| `person-roles` | Los roles de una persona | Fila 3 | Diálogo en `users` | Por hacer |
| `no-permission` | Sin permiso | Fila 4 | Kit (`FB.noPermission`, `data-perm`) | Hecha |

## 03 · Celular y computadora

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Fila 1 | Kit (menú flotante) | Hecha |
| `barcode-reader` | El lector de códigos | 2 | Kit (`FB.scanner`) | Hecha |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | 3 | Diálogo en quien la pide (`product-detail`) | Por hacer |

## 04 · Configuración del dispositivo

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `device-settings` | Más → Configuración | Fila 1 | `desktop/device-settings/` | Por hacer |
| `my-devices` | Lo mío, en Configuración | Fila 3 | Dentro de `device-settings` | Por hacer |
| `install-prompt` | El aviso para instalar | Fila 2 | Solo celular: no va en la computadora | — |

## 05 · Quién hizo qué

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | Fila 1 | `desktop/audit-log/` | Por hacer |
| `audit-tape` | La cinta | Fila 2 | `desktop/audit-tape/` | Por hacer |

## 06 · Administración

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `administration` | Más → Administración | Fila 1 | `desktop/administration/` | Por hacer |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | Fila 2 | `desktop/anomalies/` | Por hacer |
| `list-files` | Administración → Archivos de listas | Fila 3 | `desktop/list-files/` | Por hacer |
| `ai-settings` | Administración → IA | Fila 4 | `desktop/ai-settings/` | Por hacer |
| `readers` | Administración → Lectores (08 · 5) | 08 · 5 | `desktop/readers/` | Por hacer |

## 07 · Catálogo

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `products` | Catálogo → Productos | 1 | `desktop/products/` | Por hacer |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | 2 | Hoja lateral en `products` | Por hacer |
| `duplicates` | Catálogo → Duplicados | 3 | `desktop/duplicates/` | Por hacer |
| `merge-products` | Unir | 4 | Diálogo en `duplicates` | Por hacer |
| `unmerge-product` | Separar | 5 | Diálogo en `product-detail` | Por hacer |
| `product-history` | Historia | 6 | Hoja en `product-detail` | Por hacer |
| `photo-search` | Buscar con una foto | 7 | Solo celular: no va en la computadora | — |

## 08 · Listas de precios

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | 1 | `desktop/price-lists/` | Por hacer |
| `upload-price-list` | Subir una lista | 2 | Diálogo en `price-lists` | Por hacer |
| `price-list-review` | Ver qué cambia y aplicar | 3 | `desktop/price-list-review/` | Por hacer |
| `supplier` | El proveedor | 4 | `desktop/supplier/` | Por hacer |
| `reader-chat` | El chat con la IA | 6 | Hoja en `price-list-review` | Por hacer |
| `supplier-offers` | Las ofertas | 7 | Dentro de `supplier` | Por hacer |
| `own-list` | La lista propia | 8 | `desktop/own-list/` | Por hacer |

## 09 · Stock

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `stock` | Depósito → Stock | 1 | `desktop/stock/` | Por hacer |
| `stock-adjust` | «Hay N» y «Sacar N» | 3 | Diálogo en `stock` y `product-detail` | Por hacer |
| `stock-history` | La historia del stock | 4 | Hoja en `stock` | Por hacer |
| `faulty` | Depósito → Fallados | 5 | `desktop/faulty/` | Por hacer |

## 10 · Vender

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `sale` | Vender | 1 | `desktop/sale/` | Hecha |
| `charge` | Cobrar | 2 | `desktop/charge/` (módulo `FB.openCharge`, lo usan `sale`, `customer-orders` y `collect-account`) | Hecha |
| `send-invoice` | Mandar la factura | 3 | `desktop/send-invoice/` (módulo `FB.openSendInvoice`, lo usan `sale` y `today-sales`) | Hecha |
| `today-sales` | Vender → Ventas del día | 4 | `desktop/today-sales/` | Por hacer |
| `return-exchange` | Cambiar o devolver | 5 | Diálogo en `today-sales` | Por hacer |
| `quotes` | Vender → Presupuestos | 6 | `desktop/quotes/` | Por hacer |
| `customer-orders` | Vender → Pedidos de clientes | 7 | `desktop/customer-orders/` | Por hacer |
| `not-sold` | Negocio → Lo que no se vendió | 8 | `desktop/not-sold/` | Por hacer |
| `free-items` | Catálogo → Ítems libres | 9 | `desktop/free-items/` | Por hacer |

## 11 · Compras

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | 1 | `desktop/to-buy/` | Por hacer |
| `purchase-orders` | Depósito → Pedidos a proveedores | 2 | `desktop/purchase-orders/` | Por hacer |
| `purchase-order` | El pedido | 3 | `desktop/purchase-order/` | Por hacer |
| `receive` | Depósito → Recibir | 4 | `desktop/receive/` | Por hacer |
| `receive-goods` | Recibir mercadería | 5 | `desktop/receive-goods/` | Por hacer |
| `purchase` | La compra | 6 | `desktop/purchase/` | Por hacer |
| `suppliers-debt` | Negocio → Proveedores | 7 | `desktop/suppliers-debt/` | Por hacer |
| `supplier-account` | El proveedor: deuda, facturas y pagos | 8 | `desktop/supplier-account/` | Por hacer |

## 12 · Mejoras y errores

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | 1 | `desktop/tickets/` | Por hacer |
| `new-ticket` | El aviso nuevo («Avisar») | 2 | Kit (`FB.newTicket`) | Hecha |
| `ticket` | El aviso | 3 | `desktop/ticket/` | Por hacer |
| `all-tickets` | Todos | 4 | `desktop/all-tickets/` | Por hacer |
| `unreported-errors` | Errores sin aviso | 5 | `desktop/unreported-errors/` | Por hacer |

## 13 · Clientes

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `customers` | Negocio → Clientes | 1 | `desktop/customers/` | Por hacer |
| `customer` | La ficha del cliente | 2 | `desktop/customer/` | Por hacer |
| `new-customer` | Dar de alta un cliente | 3 | Diálogo en `customers` (el alta rápida de la venta vive en `sale`) | Por hacer |
| `collect-account` | Cobrar una cuenta | 4 | Diálogo `FB.openCharge({mode: "account"})` | Hecha en parte (desde `sale`) |
| `account-statement` | El resumen de cuenta | 5 | Hoja en `customer` | Por hacer |
| `to-remember` | Para recordar | 6 | `desktop/to-remember/` | Por hacer |
| `merge-customers` | Unir dos clientes | 7 | Diálogo en `customer` | Por hacer |
| `pick-customer` | Elegir un cliente en la venta | 8 | Diálogo en `sale` | Hecha |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `cash-register` | Negocio → Caja: la caja abierta | 1 | `desktop/cash-register/` | Por hacer |
| `cash-movement` | Retiro, gasto e ingreso | 2 | Diálogo en `cash-register` | Por hacer |
| `close-register` | Cerrar la caja | 3 | `desktop/close-register/` | Por hacer |
| `register-closings` | Caja → Cierres | 4 | `desktop/register-closings/` | Por hacer |
| `register-closing` | El cierre | 5 | Hoja en `register-closings` | Por hacer |
| `register-adjustment` | Ajuste de caja | 6 | Diálogo en `register-closing` | Por hacer |
| `overview` | Negocio → Resumen | 7 | `desktop/overview/` | Por hacer |
| `business-sales` | Negocio → Ventas | 8 | `desktop/business-sales/` | Por hacer |
| `business-purchases` | Negocio → Compras | 9 | `desktop/business-purchases/` | Por hacer |
| `inventory` | Negocio → Inventario | 10 | `desktop/inventory/` | Por hacer |
| `expenses` | Negocio → Gastos | 11 | `desktop/expenses/` | Por hacer |
| `accountant` | Negocio → Para el contador | 12 | `desktop/accountant/` | Por hacer |

## 15 · Sin conexión

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Fila 1 | Es la entrada (01) y del celular: no va | — |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Filas 2 y 3 | Dentro de `device-settings` | Por hacer |
| `pending` | La luz y lo que está por enviar | Fila 4 | Kit (ver 00) | Hecha |
| `catalog-copy` | La copia en las pantallas que la usan | Fila 5 | En cada pantalla (`sale` la tiene) | Hecha en `sale` |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Fila 6 | Pastillas del kit, en cada lista | Por hacer |
| `offline-limit` | Pasado el tope de horas | Fila 7 | Kit (luz roja) y cada pantalla (`sale` la tiene) | Hecha en `sale` |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Fila 8 | Kit (`FB.signOut`) | Hecha |
| `rejected-notice` | El aviso de algo rechazado o perdido | Fila 9 | Kit | Hecha |
| `offline-review` | «Hecho sin conexión» | Fila 10 | Dentro de `anomalies` | Por hacer |

## 16 · Conteos

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | 1 | `desktop/counts/` | Por hacer |
| `sectors` | Los sectores | 2 | `desktop/sectors/` | Por hacer |
| `sector` | El sector | 3 | Hoja en `sectors` | Por hacer |
| `count` | El conteo | 4 | `desktop/count/` | Por hacer |
| `count-review` | Revisar y cerrar | 5 | `desktop/count-review/` | Por hacer |
| `count-history` | El historial y un conteo cerrado | 6 | `desktop/count-history/` | Por hacer |

## 17 · Procesos

| Id | Pantalla | Sección | Dónde vive | Estado |
|---|---|---|---|---|
| `processes` | Más → Procesos | 1 | `desktop/processes/` | Por hacer |
| `process` | El proceso | 2 | `desktop/process/` | Por hacer |
| `process-editor` | El editor | 3 | `desktop/process-editor/` | Por hacer |

## Lo que otros capítulos suman a pantallas existentes

Las secciones «Lo que se agrega a otras pantallas» y «Lo que se agrega a Administración» de cada
capítulo no son pantallas: las hace quien hace la pantalla que las recibe, leyendo esas secciones.
