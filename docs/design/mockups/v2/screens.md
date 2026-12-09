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
| `app-notices` | Los avisos del marco (id nuevo: agrupa los avisos que el visor tenía como «app-notices») | Kit (`frameNotices`): versión nueva, hay que actualizar, rechazado, sin conexión, más de 24 horas | Hecha | Hecha | A |
| `app-frame` | El marco: menú de seis partes, pestañas, luz de conexión, vínculo, persona | Kit: `common/kit.js` (`FB2.screen`), `desktop.css`, `phone.css` | Hecha | Hecha | A |
| `more` | Más: sus opciones, «Pronto», números | Kit: menú flotante al lado del menú (computadora); hoja con la lista (celular) | Hecha | Hecha | A |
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
| `users` | Más → Usuarios → Usuarios | `desktop/users/`, `phone/users/` | Por hacer | Por hacer | A |
| `roles` | Más → Usuarios → Roles | `desktop/roles/`, `phone/roles/` | Por hacer | Por hacer | A |
| `person-roles` | Los roles de una persona | Hoja en `users` | Por hacer | Por hacer | A |
| `no-permission` | Sin permiso | Kit (`FB2.noPermission`, `perm` en `FB2.screen` y en los ítems del «…») | Hecha | Hecha | A |

## 03 · Celular y computadora

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Kit (`FB2.linkDetail`): el chip del vínculo | Hecha | Hecha | A |
| `barcode-reader` | El lector de códigos | Kit (`FB2.scanner`, con «Uno por vez» y «Contar escaneando») | Hecha | Hecha | A |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | Kit (`FB2.photoRequest`); la abre la ficha de `products` | Hecha | Hecha | A |

## 04 · Configuración del dispositivo

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `device-settings` | Más → Configuración | `desktop/device-settings/`, `phone/device-settings/` | Por hacer | Por hacer | A |
| `my-devices` | Lo mío, en Configuración | Dentro de `device-settings` | Por hacer | Por hacer | A |
| `install-prompt` | El aviso para instalar | Solo celular | No va | Por hacer | A |

## 05 · Quién hizo qué

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | `desktop/audit-log/`, `phone/audit-log/` | Por hacer | Por hacer | A |
| `audit-tape` | La cinta | `desktop/audit-tape/`, `phone/audit-tape/` | Por hacer | Por hacer | A |

## 06 · Administración

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `administration` | Más → Administración | `desktop/administration/`, `phone/administration/` | Por hacer | Por hacer | B |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | `desktop/anomalies/`, `phone/anomalies/` | Por hacer | Por hacer | B |
| `list-files` | Administración → Archivos de listas | `desktop/list-files/`, `phone/list-files/` | Por hacer | Por hacer | B |
| `ai-settings` | Administración → IA | `desktop/ai-settings/`, `phone/ai-settings/` | Por hacer | Por hacer | B |
| `readers` | Administración → Lectores (08 · 5) | `desktop/readers/`, `phone/readers/` | Por hacer | Por hacer | B |

## 07 · Catálogo

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `products` | Catálogo → Productos | `desktop/products/`, `phone/products/` | Hecha | Hecha | C |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | Dentro de `products`: al lado de la lista (computadora), a pantalla completa (celular) | Hecha | Hecha | C |
| `duplicates` | Catálogo → Duplicados | `desktop/duplicates/`, `phone/duplicates/` | Por hacer | Por hacer | C |
| `merge-products` | Unir | Diálogo en `duplicates` | Por hacer | Por hacer | C |
| `unmerge-product` | Separar | Diálogo en la ficha de `products` | Por hacer | Por hacer | C |
| `product-history` | Historia | Hoja en la ficha de `products` | Por hacer | Por hacer | C |
| `photo-search` | Buscar con una foto | Solo celular: en el «…» de `sale` (hoy solo avisa) | No va | Por hacer | C |

## 08 · Listas de precios

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | `desktop/price-lists/`, `phone/price-lists/` | Por hacer | Por hacer | C |
| `upload-price-list` | Subir una lista | Diálogo en `price-lists` | Por hacer | Por hacer | C |
| `price-list-review` | Ver qué cambia y aplicar | `desktop/price-list-review/`, `phone/price-list-review/` | Por hacer | Por hacer | C |
| `supplier` | El proveedor | `desktop/supplier/`, `phone/supplier/` | Por hacer | Por hacer | C |
| `reader-chat` | El chat con la IA | Módulo `common/modules/` (lo abren `price-list-review`, `price-lists` y `supplier`) | Por hacer | Por hacer | C |
| `supplier-offers` | Las ofertas | Dentro de `supplier` | Por hacer | Por hacer | C |
| `own-list` | La lista propia | `desktop/own-list/`, `phone/own-list/` | Por hacer | Por hacer | C |

## 09 · Stock

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `stock` | Depósito → Stock | `desktop/stock/`, `phone/stock/` | Por hacer | Por hacer | D |
| `stock-adjust` | «Hay N» y «Sacar N» | Módulo `common/modules/` (lo abren `stock`, la ficha de `products` y `anomalies`) | Por hacer | Por hacer | D |
| `stock-history` | La historia del stock | Hoja en `stock` | Por hacer | Por hacer | D |
| `faulty` | Depósito → Fallados | `desktop/faulty/`, `phone/faulty/` | Por hacer | Por hacer | D |

## 10 · Vender

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `sale` | Vender | `desktop/sale/`, `phone/sale/`; módulo `sale-model.js` | Hecha | Hecha | E |
| `charge` | Cobrar | `desktop/charge/`, `phone/charge/`; módulo `common/modules/charge.js` (`FB2.openCharge`) | Hecha | Hecha | E |
| `send-invoice` | Mandar la factura | `desktop/send-invoice/`, `phone/send-invoice/`; módulo `common/modules/send-invoice.js` (`FB2.openSendInvoice`) | Hecha | Hecha | E |
| `today-sales` | Vender → Ventas del día | `desktop/today-sales/`, `phone/today-sales/` | Por hacer | Por hacer | E |
| `return-exchange` | Cambiar o devolver | Diálogo en `today-sales` | Por hacer | Por hacer | E |
| `quotes` | Vender → Presupuestos | `desktop/quotes/`, `phone/quotes/` | Por hacer | Por hacer | E |
| `customer-orders` | Vender → Pedidos de clientes | `desktop/customer-orders/`, `phone/customer-orders/` | Por hacer | Por hacer | E |
| `not-sold` | Negocio → Lo que no se vendió | `desktop/not-sold/`, `phone/not-sold/` | Por hacer | Por hacer | E |
| `free-items` | Catálogo → Ítems libres | `desktop/free-items/`, `phone/free-items/` | Por hacer | Por hacer | E |

## 11 · Compras

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | `desktop/to-buy/`, `phone/to-buy/` | Por hacer | Por hacer | D |
| `purchase-orders` | Depósito → Pedidos a proveedores | `desktop/purchase-orders/`, `phone/purchase-orders/` | Por hacer | Por hacer | D |
| `purchase-order` | El pedido | `desktop/purchase-order/`, `phone/purchase-order/` | Por hacer | Por hacer | D |
| `receive` | Depósito → Recibir | `desktop/receive/`, `phone/receive/` | Por hacer | Por hacer | D |
| `receive-goods` | Recibir mercadería | `desktop/receive-goods/`, `phone/receive-goods/` | Por hacer | Por hacer | D |
| `purchase` | La compra | `desktop/purchase/`, `phone/purchase/` | Por hacer | Por hacer | D |
| `suppliers-debt` | Negocio → Proveedores | `desktop/suppliers-debt/`, `phone/suppliers-debt/` | Por hacer | Por hacer | D |
| `supplier-account` | El proveedor: deuda, facturas y pagos | `desktop/supplier-account/`, `phone/supplier-account/` | Por hacer | Por hacer | D |

## 12 · Mejoras y errores

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | `desktop/tickets/`, `phone/tickets/` | Por hacer | Por hacer | A |
| `new-ticket` | El aviso nuevo («Avisar») | Kit (`FB2.newTicket`, «Avisar») | Hecha | Hecha | A |
| `ticket` | El aviso | `desktop/ticket/`, `phone/ticket/` | Por hacer | Por hacer | A |
| `all-tickets` | Todos | `desktop/all-tickets/`, `phone/all-tickets/` | Por hacer | Por hacer | A |
| `unreported-errors` | Errores sin aviso | `desktop/unreported-errors/`, `phone/unreported-errors/` | Por hacer | Por hacer | A |

## 13 · Clientes

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `customers` | Negocio → Clientes | `desktop/customers/`, `phone/customers/` | Por hacer | Por hacer | E |
| `customer` | La ficha del cliente | `desktop/customer/`, `phone/customer/` | Por hacer | Por hacer | E |
| `new-customer` | Dar de alta un cliente | Diálogo en `customers` | Por hacer | Por hacer | E |
| `collect-account` | Cobrar una cuenta | Módulo `common/modules/charge.js` (`FB2.openCharge({mode: "account"})`); `charge?case=account` | Hecha | Hecha | E |
| `account-statement` | El resumen de cuenta | Hoja en `customer` | Por hacer | Por hacer | E |
| `to-remember` | Para recordar | `desktop/to-remember/`, `phone/to-remember/` | Por hacer | Por hacer | E |
| `merge-customers` | Unir dos clientes | Diálogo en `customer` | Por hacer | Por hacer | E |
| `pick-customer` | Elegir un cliente en la venta | Dentro de `sale` (Alt + L en la computadora) | Hecha | Hecha | E |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `cash-register` | Caja → Caja: la caja abierta | `desktop/cash-register/`, `phone/cash-register/` | Por hacer | Por hacer | F |
| `cash-movement` | Retiro, gasto e ingreso | Diálogo en `cash-register` | Por hacer | Por hacer | F |
| `close-register` | Cerrar la caja | `desktop/close-register/`, `phone/close-register/` | Por hacer | Por hacer | F |
| `register-closings` | Caja → Cierres | `desktop/register-closings/`, `phone/register-closings/` | Por hacer | Por hacer | F |
| `register-closing` | El cierre | Hoja en `register-closings` | Por hacer | Por hacer | F |
| `register-adjustment` | Ajuste de caja | Diálogo en `register-closing` | Por hacer | Por hacer | F |
| `overview` | Negocio → Resumen | `desktop/overview/`, `phone/overview/`; módulos `chart.js` y `business.js` | Hecha | Hecha | F |
| `business-sales` | Negocio → Ventas | `desktop/business-sales/`, `phone/business-sales/` | Por hacer | Por hacer | F |
| `business-purchases` | Negocio → Compras | `desktop/business-purchases/`, `phone/business-purchases/` | Por hacer | Por hacer | F |
| `inventory` | Negocio → Inventario | `desktop/inventory/`, `phone/inventory/` | Por hacer | Por hacer | F |
| `expenses` | Negocio → Gastos | `desktop/expenses/`, `phone/expenses/` | Por hacer | Por hacer | F |
| `accountant` | Negocio → Para el contador | `desktop/accountant/`, `phone/accountant/` | Por hacer | Por hacer | F |

## 15 · Sin conexión

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Es la entrada (01): no se rediseña | No va | No va | A |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Dentro de `device-settings` | Por hacer | Por hacer | A |
| `pending` | La luz y lo que está por enviar | Kit (`FB2.pendingDetail`): el chip de la conexión | Hecha | Hecha | A |
| `catalog-copy` | La copia en las pantallas que la usan | En cada pantalla que la usa; hecha en `sale` y `products` | En parte | En parte | A |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Kit (etiqueta «pendiente»); hecha en `count`, falta en cada lista | En parte | En parte | A |
| `offline-limit` | Pasado el tope de horas | Kit (`?net=late`: chip rojo y aviso) | Hecha | Hecha | A |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Kit (`signOut`, desde la persona) | Hecha | Hecha | A |
| `rejected-notice` | El aviso de algo rechazado o perdido | Kit (`?notice=rejected`) | Hecha | Hecha | A |
| `offline-review` | «Hecho sin conexión» | Dentro de `anomalies` | Por hacer | Por hacer | A |

## 16 · Conteos

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | `desktop/counts/`, `phone/counts/` | Por hacer | Por hacer | D |
| `sectors` | Los sectores | `desktop/sectors/`, `phone/sectors/` | Por hacer | Por hacer | D |
| `sector` | El sector | Hoja en `sectors` | Por hacer | Por hacer | D |
| `count` | El conteo | `desktop/count/`, `phone/count/`; módulo `count-model.js` | Hecha | Hecha | D |
| `count-review` | Revisar y cerrar | `desktop/count-review/`, `phone/count-review/` | Por hacer | Por hacer | D |
| `count-history` | El historial y un conteo cerrado | `desktop/count-history/`, `phone/count-history/` | Por hacer | Por hacer | D |

## 17 · Procesos

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `processes` | Más → Procesos | `desktop/processes/`, `phone/processes/` | Por hacer | Por hacer | B |
| `process` | El proceso | `desktop/process/`, `phone/process/` | Por hacer | Por hacer | B |
| `process-editor` | El editor | `desktop/process-editor/`, `phone/process-editor/` | Por hacer | Por hacer | B |

## Lo que otros capítulos suman a pantallas existentes

| Id | Pantalla | Dónde vive | Computadora | Celular | Bloque |
|---|---|---|---|---|---|

## Las originales del visor

Las maquetas del visor que no son de la versión 1 (salvo las de la entrada, que no se rediseña) y dónde
quedan en la versión 2:

| En el visor | Es, en la versión 2 | Estado |
|---|---|---|
| `app-frame` | `app-frame` (kit) | Hecha |
| `app-notices` | `app-notices` (kit): `new-version`, `something-wrong`, `waiting`, `pending` | Hecha |
| `app-no-permission` | `no-permission` (kit) | Hecha |
| `device-link-indicator` | `device-link` (kit) | Hecha |
| `users-a`, `users-a2`, `users-a3` | `users` | Por hacer (bloque A) |
| `users-roles` | `roles` | Por hacer (bloque A) |
| `users-person-roles` | `person-roles` | Por hacer (bloque A) |
| `users-who-did-what` | `audit-log` | Por hacer (bloque A) |
| `device-settings-a` | `device-settings` | Por hacer (bloque A) |
| `device-settings-b` | `my-devices` | Por hacer (bloque A) |
| `device-settings-install` | `install-prompt` | Por hacer (bloque A, solo celular) |
| `administration-settings` | `administration` | Por hacer (bloque B) |
| `price-lists-suppliers` | `price-lists` y `upload-price-list` | Por hacer (bloque C) |
| `manual` | `manual` | Fuera: suspendido |

