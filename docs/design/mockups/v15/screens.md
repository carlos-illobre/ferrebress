# Versión 1.5 · Inventario de pantallas

Los mismos ids que la versión 1 (`v1/screens.md`), con el mismo lugar donde vive cada pantalla. La 1.5 es la
versión 1 con otra piel (paleta, letra, ayuda «?» y desplegables); las reglas son las mismas.

**Estado (computadora) y Celular:** «Hecha» quiere decir que la carpeta está en `desktop/ready.js` o
`phone/ready.js`, con su `screenshot.png`, o que vive dentro de una pantalla hecha o del kit. «Próximamente»
quiere decir que todavía no se hizo: el menú y las pestañas llevan a la página «Próximamente» del kit
(`desktop/soon/`, `phone/soon/`), que dice dónde estaría. «Fuera de la etapa 2» y «No» se copian de la versión 1.

Piloto: `sale`, `charge` y `products`, en la computadora y en el celular, más el kit completo.

## 00 · La aplicación

| Id | Pantalla | Sección de `screens.md` | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `app-frame` | El marco: menú de seis partes, pestañas, luz de conexión, vínculo, persona | Tabla, «El marco (computadora)» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `more` | Más: sus opciones, «Pronto», números | Tabla, «Más» | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `person-menu` | El menú de la persona: «Avisar» y «Salir» | Tabla, «Más» (R1.10) | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `pending` | El detalle de lo pendiente, la luz en rojo | Tabla, «El detalle de lo pendiente» | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `offline` | Sin conexión: lo gris, «Reintentar» | Tabla, «Sin conexión» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `new-version` | La versión nueva y el bloqueo «Hay que actualizar» | Tabla, «La versión nueva» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `manual` | El manual | Tabla, «El manual» | `desktop/manual/` (hoy «Pronto» en Más) | Fuera de la etapa 2 | Sí (fuera de la etapa 2) |
| `waiting` | La espera | Tabla, «La espera» | Kit (`FB.busy`) | Hecha (kit) | Sí · hecha (kit) |
| `something-wrong` | Algo salió mal | Tabla, «Algo salió mal» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `shortcuts` | Las teclas a la vista | Tabla, «Las teclas a la vista» | Kit | Hecha (kit) | No: en el celular no hay teclas (00 · R2) |
| `keyboard-mark` | La marca del teclado | Tabla, «La marca del teclado» | Kit | Hecha (kit) | No: en el celular no hay marca (00 · R2) |

## 02 · Personas

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `users` | Más → Usuarios → Usuarios | Fila 1 | `desktop/users/` | Próximamente | Sí · próximamente |
| `roles` | Más → Usuarios → Roles | Fila 2 | `desktop/roles/` | Próximamente | Sí · próximamente |
| `person-roles` | Los roles de una persona | Fila 3 | Diálogo en `users` (`Alt L`) | Próximamente | Sí · próximamente |
| `no-permission` | Sin permiso | Fila 4 | Kit (`FB.noPermission`, `data-perm`) | Hecha (kit) | Sí · hecha (kit) |

## 03 · Celular y computadora

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Fila 1 | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `barcode-reader` | El lector de códigos | 2 | Kit (`FB.scanner`) | Hecha (kit) | Sí · hecha (kit) |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | 3 | Diálogo en la ficha del producto (`products`) | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |

## 04 · Configuración del dispositivo

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `device-settings` | Más → Configuración | Fila 1 | `desktop/device-settings/` | Próximamente | Sí · próximamente |
| `my-devices` | Lo mío, en Configuración | Fila 3 | Dentro de `device-settings` | Próximamente | Sí · próximamente |
| `install-prompt` | El aviso para instalar | Fila 2 | Solo celular: no va en la computadora | Próximamente | Sí · próximamente |

## 05 · Quién hizo qué

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | Fila 1 | `desktop/audit-log/` | Próximamente | Sí · próximamente |
| `audit-tape` | La cinta | Fila 2 | `desktop/audit-tape/` | Próximamente | Sí · próximamente |

## 06 · Administración

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `administration` | Más → Administración | Fila 1 | `desktop/administration/` | Próximamente | Sí · próximamente |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | Fila 2 | `desktop/anomalies/` | Próximamente | Sí · próximamente |
| `list-files` | Administración → Archivos de listas | Fila 3 | `desktop/list-files/` | Próximamente | Sí · próximamente |
| `ai-settings` | Administración → IA | Fila 4 | `desktop/ai-settings/` | Próximamente | Sí · próximamente |
| `readers` | Administración → Lectores (08 · 5) | 08 · 5 | `desktop/readers/` | Próximamente | Sí · próximamente |

## 07 · Catálogo

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `products` | Catálogo → Productos | 1 | `desktop/products/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | 2 | Panel al lado de la lista, en `products` | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `duplicates` | Catálogo → Duplicados | 3 | `desktop/duplicates/` | Próximamente | Sí · próximamente |
| `merge-products` | Unir | 4 | Diálogo en `duplicates` | Próximamente | Sí · próximamente |
| `unmerge-product` | Separar | 5 | Diálogo en la ficha, en `products` | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `product-history` | Historia | 6 | Hoja en la ficha, en `products` | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `photo-search` | Buscar con una foto | 7 | Solo celular: no va en la computadora | Próximamente | Sí · próximamente |

## 08 · Listas de precios

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | 1 | `desktop/price-lists/` | Próximamente | Sí · próximamente |
| `upload-price-list` | Subir una lista | 2 | Diálogo en `price-lists` | Próximamente | Sí · próximamente |
| `price-list-review` | Ver qué cambia y aplicar | 3 | `desktop/price-list-review/` | Próximamente | Sí · próximamente |
| `supplier` | El proveedor | 4 | `desktop/supplier/` | Próximamente | Sí · próximamente |
| `reader-chat` | El chat con la IA | 6 | Hoja `FB.openReaderChat` (`price-list-review/reader-chat.js`), la abren `price-list-review`, `price-lists` y `supplier` | Próximamente | Sí · próximamente |
| `supplier-offers` | Las ofertas | 7 | Dentro de `supplier` | Próximamente | Sí · próximamente |
| `own-list` | La lista propia | 8 | `desktop/own-list/` | Próximamente | Sí · próximamente |

## 09 · Stock

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `stock` | Depósito → Stock | 1 | `desktop/stock/` | Próximamente | Sí · próximamente |
| `stock-adjust` | «Hay N» y «Sacar N» | 3 | Kit (`FB.openStockAdjust`, `common/stock-adjust.js`): lo abren `stock`, la ficha de `products` y `anomalies` | Hecha (kit) | Sí · hecha (kit) |
| `stock-history` | La historia del stock | 4 | Hoja en `stock` | Próximamente | Sí · próximamente |
| `faulty` | Depósito → Fallados | 5 | `desktop/faulty/` | Próximamente | Sí · próximamente |

## 10 · Vender

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `sale` | Vender | 1 | `desktop/sale/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `charge` | Cobrar | 2 | `desktop/charge/` (módulo `FB.openCharge`, lo usan `sale`, `customer-orders` y `collect-account`) | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `send-invoice` | Mandar la factura | 3 | `desktop/send-invoice/` (módulo `FB.openSendInvoice`, lo usan `sale` y `today-sales`) | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `today-sales` | Vender → Ventas del día | 4 | `desktop/today-sales/` | Próximamente | Sí · próximamente |
| `return-exchange` | Cambiar o devolver | 5 | Diálogo en `today-sales` | Próximamente | Sí · próximamente |
| `quotes` | Vender → Presupuestos | 6 | `desktop/quotes/` | Próximamente | Sí · próximamente |
| `customer-orders` | Vender → Pedidos de clientes | 7 | `desktop/customer-orders/` | Próximamente | Sí · próximamente |
| `not-sold` | Negocio → Lo que no se vendió | 8 | `desktop/not-sold/` | Próximamente | Sí · próximamente |
| `free-items` | Catálogo → Ítems libres | 9 | `desktop/free-items/` | Próximamente | Sí · próximamente |

## 11 · Compras

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | 1 | `desktop/to-buy/` | Próximamente | Sí · próximamente |
| `purchase-orders` | Depósito → Pedidos a proveedores | 2 | `desktop/purchase-orders/` | Próximamente | Sí · próximamente |
| `purchase-order` | El pedido | 3 | `desktop/purchase-order/` | Próximamente | Sí · próximamente |
| `receive` | Depósito → Recibir | 4 | `desktop/receive/` | Próximamente | Sí · próximamente |
| `receive-goods` | Recibir mercadería | 5 | `desktop/receive-goods/` | Próximamente | Sí · próximamente |
| `purchase` | La compra | 6 | `desktop/purchase/` | Próximamente | Sí · próximamente |
| `suppliers-debt` | Negocio → Proveedores | 7 | `desktop/suppliers-debt/` | Próximamente | Sí · próximamente |
| `supplier-account` | El proveedor: deuda, facturas y pagos | 8 | `desktop/supplier-account/` | Próximamente | Sí · próximamente |

## 12 · Mejoras y errores

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | 1 | `desktop/tickets/` | Próximamente | Sí · próximamente |
| `new-ticket` | El aviso nuevo («Avisar») | 2 | Kit (`FB.newTicket`) | Hecha (kit) | Sí · hecha (kit) |
| `ticket` | El aviso | 3 | `desktop/ticket/` | Próximamente | Sí · próximamente |
| `all-tickets` | Todos | 4 | `desktop/all-tickets/` | Próximamente | Sí · próximamente |
| `unreported-errors` | Errores sin aviso | 5 | `desktop/unreported-errors/` | Próximamente | Sí · próximamente |

## 13 · Clientes

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `customers` | Negocio → Clientes | 1 | `desktop/customers/` | Próximamente | Sí · próximamente |
| `customer` | La ficha del cliente | 2 | `desktop/customer/` | Próximamente | Sí · próximamente |
| `new-customer` | Dar de alta un cliente | 3 | Diálogo en `customers` (el alta rápida de la venta vive en `sale`) | Próximamente | Sí · próximamente |
| `collect-account` | Cobrar una cuenta | 4 | Diálogo `FB.openCharge({mode: "account"})`: desde `sale` y `customer` | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `account-statement` | El resumen de cuenta | 5 | Hoja en `customer` | Próximamente | Sí · próximamente |
| `to-remember` | Para recordar | 6 | `desktop/to-remember/` | Próximamente | Sí · próximamente |
| `merge-customers` | Unir dos clientes | 7 | Diálogo en `customer` | Próximamente | Sí · próximamente |
| `pick-customer` | Elegir un cliente en la venta | 8 | Diálogo en `sale` | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `cash-register` | Caja → Caja: la caja abierta | 1 | `desktop/cash-register/` | Próximamente | Sí · próximamente |
| `cash-movement` | Retiro, gasto e ingreso | 2 | Diálogo en `cash-register` (`Alt R`, `Alt G`, `Alt I`) | Próximamente | Sí · próximamente |
| `close-register` | Cerrar la caja | 3 | `desktop/close-register/` | Próximamente | Sí · próximamente |
| `register-closings` | Caja → Cierres | 4 | `desktop/register-closings/` | Próximamente | Sí · próximamente |
| `register-closing` | El cierre | 5 | Hoja en `register-closings` | Próximamente | Sí · próximamente |
| `register-adjustment` | Ajuste de caja | 6 | Diálogo en `register-closing` | Próximamente | Sí · próximamente |
| `overview` | Negocio → Resumen | 7 | `desktop/overview/` | Próximamente | Sí · próximamente |
| `business-sales` | Negocio → Ventas | 8 | `desktop/business-sales/` | Próximamente | Sí · próximamente |
| `business-purchases` | Negocio → Compras | 9 | `desktop/business-purchases/` | Próximamente | Sí · próximamente |
| `inventory` | Negocio → Inventario | 10 | `desktop/inventory/` | Próximamente | Sí · próximamente |
| `expenses` | Negocio → Gastos | 11 | `desktop/expenses/` | Próximamente | Sí · próximamente |
| `accountant` | Negocio → Para el contador | 12 | `desktop/accountant/` | Próximamente | Sí · próximamente |

## 15 · Sin conexión

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Fila 1 | Es la entrada (01) y del celular: no va | Próximamente | Sí · próximamente |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Filas 2 y 3 | Dentro de `device-settings` (`Alt T`) | Próximamente | Sí · próximamente |
| `pending` | La luz y lo que está por enviar | Fila 4 | Kit (ver 00) | Hecha (kit) | Sí · hecha (kit) |
| `catalog-copy` | La copia en las pantallas que la usan | Fila 5 | En cada pantalla que la usa (`sale`, `products`, `stock`…) | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Fila 6 | Pastillas del kit, en cada lista (`today-sales`, `customers`, `cash-register`, `receive`, `purchase`, `tickets`…) | Próximamente | Sí · próximamente |
| `offline-limit` | Pasado el tope de horas | Fila 7 | Kit (luz roja) y cada pantalla que vende o guarda | Hecha (kit) | Sí · hecha (kit) |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Fila 8 | Kit (`FB.signOut`) | Hecha (kit) | Sí · hecha (kit) |
| `rejected-notice` | El aviso de algo rechazado o perdido | Fila 9 | Kit | Hecha (kit) | Sí · hecha (kit) |
| `offline-review` | «Hecho sin conexión» | Fila 10 | Dentro de `anomalies` | Próximamente | Sí · próximamente |

## 16 · Conteos

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | 1 | `desktop/counts/` | Próximamente | Sí · próximamente |
| `sectors` | Los sectores | 2 | `desktop/sectors/` | Próximamente | Sí · próximamente |
| `sector` | El sector | 3 | Hoja en `sectors` | Próximamente | Sí · próximamente |
| `count` | El conteo | 4 | `desktop/count/` | Próximamente | Sí · próximamente |
| `count-review` | Revisar y cerrar | 5 | `desktop/count-review/` | Próximamente | Sí · próximamente |
| `count-history` | El historial y un conteo cerrado | 6 | `desktop/count-history/` | Próximamente | Sí · próximamente |

## 17 · Procesos

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `processes` | Más → Procesos | 1 | `desktop/processes/` | Próximamente | Sí · próximamente |
| `process` | El proceso | 2 | `desktop/process/` | Próximamente | Sí · próximamente |
| `process-editor` | El editor | 3 | `desktop/process-editor/` | Próximamente | Sí · próximamente |

## Lo que otros capítulos suman a pantallas existentes

Las secciones «Lo que se agrega a otras pantallas» y «Lo que se agrega a Administración» de cada
capítulo no son pantallas: las hace quien hace la pantalla que las recibe, leyendo esas secciones.
