# Versión 2 · Inventario de pantallas

Las mismas pantallas que la versión 1, con **los mismos ids** (son fijos: el nombre de la carpeta
`desktop/<id>/` y `phone/<id>/`, el destino de `data-go="<id>"` y lo que se anota en `desktop/ready.js` y
`phone/ready.js` cuando la pantalla está hecha). La entrada (01) no se rediseña. El manual queda afuera:
Carlos lo suspendió.

**Dónde vive:** si tiene carpeta propia, si es parte del kit (`common/kit.js`: la abre cualquier
pantalla), si es un módulo compartido (`common/modules/`: lo usan varias pantallas, en los dos
dispositivos) o si es una hoja o un diálogo de otra pantalla (vive en la carpeta de esa).

**Computadora** y **Celular:** «Hecha» quiere decir que está en el `ready.js` de ese dispositivo y tiene su
`screenshot.png`, o que vive en el kit o en una pantalla que lo está. «Por hacer», que todavía no está.
«No va», que ese dispositivo no la tiene (por regla). **Bloque:** el grupo de pantallas que conviene
encargarle junto a un mismo diseñador (ver «Cómo seguir» en `design-notes.md`); cada bloque hace las dos
columnas.

Las piezas del kit, todas juntas y en todos sus estados (las pestañas incluidas), en
[`common/index.html`](common/index.html).


## 00 · La aplicación

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `app-notices` | Los avisos del marco, con su texto largo (computadora) y corto (celular) | `desktop/app-notices/`, `phone/app-notices/` (módulo `app-showcase.js`); los pone el kit (`frameNotices`) en cualquier pantalla: versión nueva, hay que actualizar, rechazado, sin conexión, más de 24 horas, algo salió mal | Hecha | Hecha | A |
| `app-frame` | El marco: menú de seis partes, pestañas con «Más», luz de conexión, vínculo, persona | `desktop/app-frame/`, `phone/app-frame/` (cada parte, explicada y para probar); el marco en sí es el kit: `common/kit.js` (`FB2.screen`), `desktop.css`, `phone.css` | Hecha | Hecha | A |
| `more` | Más: sus opciones, «Pronto», números (solo lo que pide algo; Mejoras y errores lleva el suyo aparte) | Kit: menú flotante al lado del menú (computadora); hoja con la lista (celular) | Hecha | Hecha | A |
| `person-menu` | El menú de la persona: «Avisar» y «Salir» | Kit (`FB2.personMenu`), arriba a la derecha; en el celular, dentro de «Más» | Hecha | Hecha | A |
| `pending` | El detalle de lo pendiente, la luz en rojo | Kit (`FB2.pendingDetail`): el chip de la conexión | Hecha | Hecha | A |
| `offline` | Sin conexión: lo gris, «Reintentar» | Kit: `body.offline` y `data-net` (gris), «Reintentar» | Hecha | Hecha | A |
| `new-version` | La versión nueva y el bloqueo «Hay que actualizar» | Kit (`frameNotices`, `?notice=new-version` y `must-update`) | Hecha | Hecha | A |
| `manual` | El manual | Fuera: suspendido por Carlos («Pronto» en Más) | Fuera | Fuera | — |
| `waiting` | La espera | Kit (`FB2.busy`, `.waitbar`, `.skel`) | Hecha | Hecha | A |
| `something-wrong` | Algo salió mal | Kit (`FB2.somethingWrong`) | Hecha | Hecha | A |
| `shortcuts` | Las teclas a la vista | Kit (Alt, «Las teclas» al pie del menú) | Hecha | No va (00 · R2) | A |
| `keyboard-mark` | La marca del teclado | Kit (`.is-marked`, `FB2.setMark`) | Hecha | No va (00 · R2) | A |

## 02 · Personas

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `users` | Más → Usuarios → Usuarios | `desktop/users/`, `phone/users/` | Hecha | Hecha | A |
| `roles` | Más → Usuarios → Roles | `desktop/roles/`, `phone/roles/` | Hecha | Hecha | A |
| `person-roles` | Los roles de una persona | Hoja en `users` | Hecha | Hecha | A |
| `no-permission` | Sin permiso | Kit (`FB2.noPermission`, `perm` en `FB2.screen` y en los ítems del «…»); a la vista en `desktop/app-no-permission/` y `phone/app-no-permission/`, con cuatro permisos de ejemplo | Hecha | Hecha | A |

## 03 · Celular y computadora

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Kit (`FB2.linkDetail`): el chip del vínculo; sus cinco estados, en `desktop/device-link-indicator/` y `phone/device-link-indicator/` | Hecha | Hecha | A |
| `barcode-reader` | El lector de códigos | Kit (`FB2.scanner`, con «Uno por vez» y «Contar escaneando») | Hecha | Hecha | A |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | Kit (`FB2.photoRequest`); la abren la ficha de `products`, `receive-goods` y «Buscar con una foto» en `sale` y `products` | Hecha | Hecha | A |

## 04 · Configuración del dispositivo

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `device-settings` | Más → Configuración | `desktop/device-settings/`, `phone/device-settings/` | Hecha | Hecha | A |
| `my-devices` | Lo mío, en Configuración | Dentro de `device-settings` | Hecha | Hecha | A |
| `install-prompt` | El aviso para instalar | Solo celular | No va | Hecha | A |

## 05 · Quién hizo qué

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | `desktop/audit-log/`, `phone/audit-log/` | Hecha | Hecha | A |
| `audit-tape` | La cinta | `desktop/audit-tape/`, `phone/audit-tape/` | Hecha | Hecha | A |

## 06 · Administración

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `administration` | Más → Administración | `desktop/administration/`, `phone/administration/` | Hecha | Hecha | B |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | `desktop/anomalies/`, `phone/anomalies/` | Hecha | Hecha | B |
| `list-files` | Administración → Archivos de listas | `desktop/list-files/`, `phone/list-files/` | Hecha | Hecha | B |
| `ai-settings` | Administración → IA | `desktop/ai-settings/`, `phone/ai-settings/` | Hecha | Hecha | B |
| `readers` | Administración → Lectores (08 · 5) | `desktop/readers/`, `phone/readers/` | Hecha | Hecha | B |

## 07 · Catálogo

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `products` | Catálogo → Productos | `desktop/products/`, `phone/products/` | Hecha | Hecha | C |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | Dentro de `products`: al lado de la lista (computadora), a pantalla completa (celular) | Hecha | Hecha | C |
| `duplicates` | Catálogo → Duplicados | `desktop/duplicates/`, `phone/duplicates/` | Hecha | Hecha | C |
| `merge-products` | Unir | Diálogo en `duplicates` | Hecha | Hecha | C |
| `unmerge-product` | Separar | Diálogo en la ficha de `products` | Hecha | Hecha | C |
| `product-history` | Historia | Hoja en la ficha de `products` | Hecha | Hecha | C |
| `photo-search` | Buscar con una foto | Módulo `common/modules/photo-search.js`: el botón de la cámara junto a la búsqueda de `sale` y de `products`. En el celular abre la cámara (a la vista en `phone/photo-search/`); en la computadora, solo con un celular vinculado, le pide la foto con `photo-request` (caso «Sin celular vinculado» en Estados: no se ve) | Hecha | Hecha | C |

## 08 · Listas de precios

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | `desktop/price-lists/`, `phone/price-lists/` | Hecha | Hecha | C |
| `upload-price-list` | Subir una lista | Diálogo en `price-lists` | Hecha | Hecha | C |
| `price-list-review` | Ver qué cambia y aplicar | `desktop/price-list-review/`, `phone/price-list-review/` | Hecha | Hecha | C |
| `supplier` | El proveedor | `desktop/supplier/`, `phone/supplier/` | Hecha | Hecha | C |
| `reader-chat` | El chat con la IA | Módulo `common/modules/` (lo abren `price-list-review`, `price-lists` y `supplier`) | Hecha | Hecha | C |
| `supplier-offers` | Las ofertas | Dentro de `supplier` | Hecha | Hecha | C |
| `own-list` | La lista propia | `desktop/own-list/`, `phone/own-list/` | Hecha | Hecha | C |

## 09 · Stock

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `stock` | Depósito → Stock | `desktop/stock/`, `phone/stock/` | Hecha | Hecha | D |
| `stock-adjust` | «Hay N» y «Sacar N» | Módulo `common/modules/stock-adjust.js` (`FB2.openStockAdjust`: lo abren `stock`, la ficha de `products` y el detalle de `anomalies`) | Hecha | Hecha | D |
| `stock-history` | La historia del stock | Hoja en `stock` y en la ficha de `products` | Hecha | Hecha | D |
| `faulty` | Depósito → Fallados | `desktop/faulty/`, `phone/faulty/` | Hecha | Hecha | D |

## 10 · Vender

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `sale` | Vender | `desktop/sale/`, `phone/sale/`; módulo `sale-model.js` | Hecha | Hecha | E |
| `charge` | Cobrar | `desktop/charge/`, `phone/charge/`; módulo `common/modules/charge.js` (`FB2.openCharge`) | Hecha | Hecha | E |
| `send-invoice` | Mandar la factura | `desktop/send-invoice/`, `phone/send-invoice/`; módulo `common/modules/send-invoice.js` (`FB2.openSendInvoice`) | Hecha | Hecha | E |
| `today-sales` | Vender → Ventas del día | `desktop/today-sales/`, `phone/today-sales/` | Hecha | Hecha | E |
| `return-exchange` | Cambiar o devolver | Diálogo en `today-sales` | Hecha | Hecha | E |
| `quotes` | Vender → Presupuestos | `desktop/quotes/`, `phone/quotes/` | Hecha | Hecha | E |
| `customer-orders` | Vender → Pedidos de clientes | `desktop/customer-orders/`, `phone/customer-orders/` | Hecha | Hecha | E |
| `not-sold` | Negocio → Lo que no se vendió | `desktop/not-sold/`, `phone/not-sold/` | Hecha | Hecha | E |
| `free-items` | Catálogo → Ítems libres | `desktop/free-items/`, `phone/free-items/` | Hecha | Hecha | E |

## 11 · Compras

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | `desktop/to-buy/`, `phone/to-buy/` | Hecha | Hecha | D |
| `purchase-orders` | Depósito → Pedidos a proveedores | `desktop/purchase-orders/`, `phone/purchase-orders/` | Hecha | Hecha | D |
| `purchase-order` | El pedido | `desktop/purchase-order/`, `phone/purchase-order/` | Hecha | Hecha | D |
| `receive` | Depósito → Recibir | `desktop/receive/`, `phone/receive/` | Hecha | Hecha | D |
| `receive-goods` | Recibir mercadería | `desktop/receive-goods/`, `phone/receive-goods/` | Hecha | Hecha | D |
| `purchase` | La compra | `desktop/purchase/`, `phone/purchase/` | Hecha | Hecha | D |
| `suppliers-debt` | Negocio → Proveedores | `desktop/suppliers-debt/`, `phone/suppliers-debt/` | Hecha | Hecha | D |
| `supplier-account` | El proveedor: deuda, facturas y pagos | `desktop/supplier-account/`, `phone/supplier-account/` | Hecha | Hecha | D |

## 12 · Mejoras y errores

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | `desktop/tickets/`, `phone/tickets/` | Hecha | Hecha | A |
| `new-ticket` | El aviso nuevo («Avisar») | Kit (`FB2.newTicket`, «Avisar») | Hecha | Hecha | A |
| `ticket` | El aviso | `desktop/ticket/`, `phone/ticket/` | Hecha | Hecha | A |
| `all-tickets` | Todos | `desktop/all-tickets/`, `phone/all-tickets/` | Hecha | Hecha | A |
| `unreported-errors` | Errores sin aviso | `desktop/unreported-errors/`, `phone/unreported-errors/` | Hecha | Hecha | A |

## 13 · Clientes

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `customers` | Negocio → Clientes | `desktop/customers/`, `phone/customers/` | Hecha | Hecha | E |
| `customer` | La ficha del cliente | `desktop/customer/`, `phone/customer/` | Hecha | Hecha | E |
| `new-customer` | Dar de alta un cliente | Diálogo en `customers` | Hecha | Hecha | E |
| `collect-account` | Cobrar una cuenta | Módulo `common/modules/charge.js` (`FB2.openCharge({mode: "account"})`); `charge?case=account` | Hecha | Hecha | E |
| `account-statement` | El resumen de cuenta | Hoja en `customer` | Hecha | Hecha | E |
| `to-remember` | Para recordar | `desktop/to-remember/`, `phone/to-remember/` | Hecha | Hecha | E |
| `merge-customers` | Unir dos clientes | Diálogo en `customer` | Hecha | Hecha | E |
| `pick-customer` | Elegir un cliente en la venta | Dentro de `sale` (Alt + L en la computadora) | Hecha | Hecha | E |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `cash-register` | Caja → Caja: la caja abierta | `desktop/cash-register/`, `phone/cash-register/` | Hecha | Hecha | F |
| `cash-movement` | Retiro, gasto e ingreso | Diálogo en `cash-register` | Hecha | Hecha | F |
| `close-register` | Cerrar la caja | `desktop/close-register/`, `phone/close-register/` | Hecha | Hecha | F |
| `register-closings` | Caja → Cierres (en el celular, dentro de Caja: el botón del reloj y el «…») | `desktop/register-closings/`, `phone/register-closings/` | Hecha | Hecha | F |
| `register-closing` | El cierre | Hoja en `register-closings` | Hecha | Hecha | F |
| `register-adjustment` | Ajuste de caja | Diálogo en `register-closing` | Hecha | Hecha | F |
| `overview` | Negocio → Resumen | `desktop/overview/`, `phone/overview/`; módulos `chart.js` y `business.js` | Hecha | Hecha | F |
| `business-sales` | Negocio → Ventas | `desktop/business-sales/`, `phone/business-sales/` | Hecha | Hecha | F |
| `business-purchases` | Negocio → Compras | `desktop/business-purchases/`, `phone/business-purchases/` | Hecha | Hecha | F |
| `inventory` | Negocio → Inventario | `desktop/inventory/`, `phone/inventory/` | Hecha | Hecha | F |
| `expenses` | Negocio → Gastos | `desktop/expenses/`, `phone/expenses/` | Hecha | Hecha | F |
| `accountant` | Negocio → Para el contador | `desktop/accountant/`, `phone/accountant/` | Hecha | Hecha | F |

## 15 · Sin conexión

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Es la entrada (01): no se rediseña | No va | No va | A |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Dentro de `device-settings` | Hecha | Hecha | A |
| `pending` | La luz y lo que está por enviar | Kit (`FB2.pendingDetail`): el chip de la conexión | Hecha | Hecha | A |
| `catalog-copy` | La copia en las pantallas que la usan | En cada pantalla que la usa: `sale`, `products` y `count` (con «Trabajar sin conexión» en `?ow=1` y `?net=off`) | Hecha | Hecha | A |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Kit (etiqueta «pendiente»); en `count`, `today-sales`, `cash-register`, `close-register`, `receive`, `purchase`, `customer` y `tickets` | Hecha | Hecha | A |
| `offline-limit` | Pasado el tope de horas | Kit (`?net=late`: chip rojo y aviso) | Hecha | Hecha | A |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Kit (`signOut`, desde la persona) | Hecha | Hecha | A |
| `rejected-notice` | El aviso de algo rechazado o perdido | Kit (`?notice=rejected`) | Hecha | Hecha | A |
| `offline-review` | «Hecho sin conexión» | Dentro de `anomalies` | Hecha | Hecha | A |

## 16 · Conteos

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | `desktop/counts/`, `phone/counts/` | Hecha | Hecha | D |
| `sectors` | Los sectores | `desktop/sectors/`, `phone/sectors/` | Hecha | Hecha | D |
| `sector` | El sector | Hoja en `sectors` | Hecha | Hecha | D |
| `count` | El conteo | `desktop/count/`, `phone/count/`; módulo `count-model.js` | Hecha | Hecha | D |
| `count-review` | Revisar y cerrar | `desktop/count-review/`, `phone/count-review/` | Hecha | Hecha | D |
| `count-history` | El historial y un conteo cerrado | `desktop/count-history/`, `phone/count-history/` | Hecha | Hecha | D |

## 17 · Procesos

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `processes` | Más → Procesos | `desktop/processes/`, `phone/processes/` | Hecha | Hecha | B |
| `process` | El proceso | `desktop/process/`, `phone/process/` | Hecha | Hecha | B |
| `process-editor` | El editor | `desktop/process-editor/`, `phone/process-editor/` | Hecha | Hecha | B |

## Las originales del visor

Las maquetas del visor que no son de la versión 1 (salvo las de la entrada, que no se rediseña) y dónde
quedan en la versión 2 (en `index.json`, con el id `v2-<id>`):

| En el visor | Es, en la versión 2 | Estado |
|---|---|---|
| `app-frame` | `app-frame` (carpeta propia; el marco es el kit) | Hecha |
| `app-notices` | `app-notices` (carpeta propia): versión nueva, hay que actualizar, rechazado, sin conexión, más de 24 horas, algo salió mal; texto largo y corto | Hecha |
| `app-no-permission` | `app-no-permission` (carpeta propia; la pieza es `no-permission`, del kit) | Hecha |
| `device-link-indicator` | `device-link-indicator` (carpeta propia; la pieza es `device-link`, del kit) | Hecha |
| `users-a`, `users-a2`, `users-a3` | `users` | Hecha |
| `users-roles` | `roles` | Hecha |
| `users-person-roles` | `person-roles` (hoja en `users`) | Hecha |
| `users-who-did-what` | `audit-log` | Hecha |
| `device-settings-a` | `device-settings` | Hecha |
| `device-settings-b` | `my-devices` (dentro de `device-settings`) | Hecha |
| `device-settings-install` | `install-prompt` (solo celular) | Hecha |
| `administration-settings` | `administration` | Hecha |
| `price-lists-suppliers` | `price-lists` y `upload-price-list` | Hecha |
| `manual` | `manual` | Fuera: suspendido |
