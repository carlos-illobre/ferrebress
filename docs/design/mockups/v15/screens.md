# Versión 1.5 · Inventario de pantallas

Los mismos ids que la versión 1 (`v1/screens.md`), con el mismo lugar donde vive cada pantalla, más la
entrada (`sign-in`). La 1.5 es la versión 1 con otra piel (paleta, letra, ayuda «?», desplegables y el modo
oscuro); las reglas son las mismas.

**Estado (computadora) y Celular:** «Hecha» quiere decir que la carpeta tiene su `index.html`, su
`screenshot.png` (claro) y su `screenshot-dark.png` (oscuro), o que vive dentro de una pantalla hecha o del
kit. Las 64 carpetas con página de `desktop/` y las 63 de `phone/` (todas las de la computadora menos
`keyboard-shortcuts`, que es solo de la computadora) están hechas y se abrieron todas en claro y en oscuro sin
errores en la consola. Aparte: `soon/` («Próximamente», en los dos) no es una pantalla de `v1/screens.md` sino la
página que toma cualquier id que todavía no está en `ready.js`, y tiene sus capturas; en `index.json` va como
`v15-soon`; `send-invoice/` es solo el módulo `FB.openSendInvoice` (sin página ni capturas propias: se ve en
`sale` y en `today-sales`). Las capturas de los estados que no se ven al abrir una pantalla están en `shots/`.
«Fuera de la etapa 2» y «No» se copian de la versión 1.

`ready.js` lista las pantallas con marco a las que lleva el menú; la entrada no está ahí porque no tiene
marco: se llega con «Salir» (`FB.go("sign-in")`) o abriendo `desktop/sign-in/` o `phone/sign-in/`.

## 01 · Entrar

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `sign-in` | Entrar: el QR y Google en la computadora; Google, la huella y escanear en el celular, con sus avisos, hojas y «Entrando» | 1, 1b y 1c | `desktop/sign-in/` y `phone/sign-in/`, sin marco, con el sol y la luna en un rincón | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 00 · La aplicación

| Id | Pantalla | Sección de `screens.md` | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `app-frame` | El marco: menú de seis partes, pestañas, luz de conexión, vínculo, persona | Tabla, «El marco (computadora)» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `more` | Más: sus opciones, «Pronto», números | Tabla, «Más» | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `person-menu` | El menú de la persona: «Avisar» y «Salir» | Tabla, «Más» (R1.10) | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `pending` | El detalle de lo pendiente, la luz en rojo | Tabla, «El detalle de lo pendiente» | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `offline` | Sin conexión: lo gris, «Reintentar» | Tabla, «Sin conexión» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `new-version` | La versión nueva y el bloqueo «Hay que actualizar» | Tabla, «La versión nueva» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `manual` | El manual: el marco de referencia, sin contenido (dispositivo, índice, buscador, paso a paso, todos los pasos, sus estados) | Tabla, «El manual» | `desktop/manual/` y `phone/manual/`, sin marco; Más → Manual y «Ver el manual» de la entrada siguen con «Pronto» hasta conectarlos | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `waiting` | La espera | Tabla, «La espera» | Kit (`FB.busy`) | Hecha (kit) | Sí · hecha (kit) |
| `something-wrong` | Algo salió mal | Tabla, «Algo salió mal» | Kit | Hecha (kit) | Sí · hecha (kit) |
| `shortcuts` | Las teclas a la vista | Zócalo 13 · pantalla 3 | Kit | Hecha (kit) | No: en el celular no hay teclas (00 · R2) |
| `keyboard-mark` | La marca del teclado | Zócalo 13 · pantalla 4 | Kit | Hecha (kit) | No: en el celular no hay marca (00 · R2) |

## 02 · Personas

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `users` | Más → Usuarios → Usuarios | Fila 1 | `desktop/users/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `roles` | Más → Usuarios → Roles | Fila 2 | `desktop/roles/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `person-roles` | Los roles de una persona | Fila 3 | Diálogo en `users` (`Alt L`, con la extensión «Atajos de teclado») | Hecha (vive en `users`) | Sí · hecha (vive en `users`) |
| `no-permission` | Sin permiso | Fila 4 | Kit (`FB.noPermission`, `data-perm`) | Hecha (kit) | Sí · hecha (kit) |

## 03 · Celular y computadora

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Fila 1 | Kit (menú flotante) | Hecha (kit) | Sí · hecha (kit) |
| `barcode-reader` | El lector de códigos | 2 | Kit (`FB.scanner`) | Hecha (kit) | Sí · hecha (kit) |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | 3 | Diálogo en la ficha del producto (`products`) | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |

## Zócalo 04 · Configuración del dispositivo

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `device-settings` | Más → Configuración | Fila 1 | `desktop/device-settings/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `my-devices` | Lo tuyo, en Configuración | Fila 3 | Dentro de `device-settings` | Hecha (vive en `device-settings`) | Sí · hecha (vive en `device-settings`) |
| `install-prompt` | El aviso para instalar | Fila 2 | Solo celular: no va en la computadora | — | Sí, solo en el celular · hecha, en `phone/device-settings/` (`?prompt=install`) |

## 05 · Quién hizo qué

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | Fila 1 | `desktop/audit-log/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `audit-tape` | La cinta | Fila 2 | `desktop/audit-tape/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 06 · Administración

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `administration` | Más → Administración | Fila 1 | `desktop/administration/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | Fila 2 | `desktop/anomalies/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `list-files` | Administración → Archivos de listas | 06 · 3 | `desktop/list-files/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `ai-settings` | Administración → IA | Zócalo 10 · 1 | `desktop/ai-settings/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `readers` | Administración → Lectores (08 · 5) | 08 · 5 | `desktop/readers/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 07 · Catálogo

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `products` | Catálogo → Productos | 1 | `desktop/products/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | 2 | Panel al lado de la lista, en `products` | Hecha (vive en `products`) | Sí · hecha (vive en `products`) |
| `duplicates` | Catálogo → Duplicados | 3 | `desktop/duplicates/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `merge-products` | Unir | 4 | Diálogo en `duplicates` | Hecha (vive en `duplicates`) | Sí · hecha (vive en `duplicates`) |
| `unmerge-product` | Separar | 5 | Diálogo en la ficha, en `products` | Hecha (vive en `products`) | Sí · hecha (vive en `products`) |
| `product-history` | Historia | 6 | Hoja en la ficha, en `products` | Hecha (vive en `products`) | Sí · hecha (vive en `products`) |
| `photo-search` | Buscar con una foto | 7 | La cámara al lado de la búsqueda de `products` y de `sale`. En la computadora, la foto la saca el celular vinculado (el kit pone el botón en `[data-photo-slot]`); sin celular vinculado, «Vinculá el celular». Solo con «Duplicados e historia» e «IA» | Hecha (vive en `products` y `sale`) | Sí · hecha (vive en `products` y `sale`) |

## 08 · Listas de precios

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | 1 | `desktop/price-lists/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `upload-price-list` | Subir una lista | 2 | Diálogo en `price-lists` | Hecha (vive en `price-lists`) | Sí · hecha (vive en `price-lists`) |
| `price-list-review` | Ver qué cambia y aplicar | 3 | `desktop/price-list-review/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `supplier` | El proveedor | 4 | `desktop/supplier/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `reader-chat` | El chat con la IA | 6 | Hoja `FB.openReaderChat` (`price-list-review/reader-chat.js`), la abren `price-list-review`, `price-lists` y `supplier` | Hecha (vive en `price-list-review`, `price-lists` y `supplier`) | Sí · hecha (vive en `price-list-review`, `price-lists` y `supplier`) |
| `supplier-offers` | Las ofertas | 7 | Dentro de `supplier` | Hecha (vive en `supplier`) | Sí · hecha (vive en `supplier`) |
| `own-list` | La lista propia | 8 | `desktop/own-list/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 09 · Stock

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `stock` | Depósito → Stock | 1 | `desktop/stock/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `stock-adjust` | «Hay N» y «Sacar N» | 3 | Kit (`FB.openStockAdjust`, `common/stock-adjust.js`): lo abren `stock`, la ficha de `products` y `anomalies` | Hecha (kit) | Sí · hecha (kit) |
| `stock-history` | La historia del stock | 4 | Hoja en `stock` | Hecha (vive en `stock`) | Sí · hecha (vive en `stock`) |
| `faulty` | Depósito → Fallados | 5 | `desktop/faulty/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 10 · Vender

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `sale` | Vender | 1 | `desktop/sale/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `charge` | Cobrar | 2 | `desktop/charge/` (módulo `FB.openCharge`, lo usan `sale`, `customer-orders` y `collect-account`) | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `send-invoice` | Mandar la factura | 3 | `desktop/send-invoice/` (módulo `FB.openSendInvoice`, lo usan `sale` y `today-sales`) | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `today-sales` | Vender → Ventas del día | 4 | `desktop/today-sales/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `return-exchange` | Cambiar o devolver | 5 | Diálogo en `today-sales` | Hecha (vive en `today-sales`) | Sí · hecha (vive en `today-sales`) |
| `quotes` | Vender → Presupuestos | 6 | `desktop/quotes/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `customer-orders` | Vender → Pedidos de clientes | 7 | `desktop/customer-orders/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `not-sold` | Negocio → Lo que no se vendió | 8 | `desktop/not-sold/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `free-items` | Catálogo → Ítems libres | 9 | `desktop/free-items/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 11 · Compras

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | 1 | `desktop/to-buy/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `purchase-orders` | Depósito → Pedidos a proveedores | 2 | `desktop/purchase-orders/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `purchase-order` | El pedido | 3 | `desktop/purchase-order/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `receive` | Depósito → Recibir | 4 | `desktop/receive/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `receive-goods` | Recibir mercadería | 5 | `desktop/receive-goods/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `purchase` | La compra | 6 | `desktop/purchase/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `suppliers-debt` | Negocio → Proveedores | 7 | `desktop/suppliers-debt/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `supplier-account` | El proveedor: deuda, facturas y pagos | 8 | `desktop/supplier-account/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## Zócalo 09 · Mejoras y errores

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | 1 | `desktop/tickets/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `new-ticket` | El aviso nuevo («Avisar») | 2 | Kit (`FB.newTicket`) | Hecha (kit) | Sí · hecha (kit) |
| `ticket` | El aviso | 3 | `desktop/ticket/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `all-tickets` | Todos | 4 | `desktop/all-tickets/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `unreported-errors` | Errores sin aviso | 5 | `desktop/unreported-errors/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 13 · Clientes

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `customers` | Negocio → Clientes | 1 | `desktop/customers/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `customer` | La ficha del cliente | 2 | `desktop/customer/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `new-customer` | Dar de alta un cliente | 3 | Diálogo en `customers` (el alta rápida de la venta vive en `sale`) | Hecha (vive en `customers`) | Sí · hecha (vive en `customers`) |
| `collect-account` | Cobrar una cuenta | 4 | Diálogo `FB.openCharge({mode: "account"})`: desde `sale` y `customer` | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `account-statement` | El resumen de cuenta | 5 | Hoja en `customer` | Hecha (vive en `customer`) | Sí · hecha (vive en `customer`) |
| `to-remember` | Para recordar | 6 | `desktop/to-remember/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `merge-customers` | Unir dos clientes | 7 | Diálogo en `customer` | Hecha (vive en `customer`) | Sí · hecha (vive en `customer`) |
| `pick-customer` | Elegir un cliente en la venta | 8 | Diálogo en `sale` | Hecha (vive en `sale`) | Sí · hecha (vive en `sale`) |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `cash-register` | Caja → Caja: la caja abierta | 1 | `desktop/cash-register/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `cash-movement` | Retiro, gasto e ingreso | 2 | Diálogo en `cash-register` (`Alt R`, `Alt G`, `Alt I`, con la extensión «Atajos de teclado») | Hecha (vive en `cash-register`) | Sí · hecha (vive en `cash-register`) |
| `close-register` | Cerrar la caja | 3 | `desktop/close-register/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `register-closings` | Caja → Cierres | 4 | `desktop/register-closings/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `register-closing` | El cierre | 5 | Hoja en `register-closings` | Hecha (vive en `register-closings`) | Sí · hecha (vive en `register-closings`) |
| `register-adjustment` | Ajuste de caja | 6 | Diálogo en `register-closing` (en `register-closings`) | Hecha (vive en `register-closings`) | Sí · hecha (vive en `register-closings`) |
| `overview` | Negocio → Resumen | 7 | `desktop/overview/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `business-sales` | Negocio → Ventas | 8 | `desktop/business-sales/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `business-purchases` | Negocio → Compras | 9 | `desktop/business-purchases/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `inventory` | Negocio → Inventario | 10 | `desktop/inventory/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `expenses` | Negocio → Gastos | 11 | `desktop/expenses/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `accountant` | Negocio → Para el contador | 12 | `desktop/accountant/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 15 · Sin conexión

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Fila 1 | Es la entrada del celular (01) | — | Sí · hecha, en `phone/sign-in/` (estados «Sin conexión, con la huella» y «No se pudo confirmar») |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Filas 2 y 3 | Dentro de `device-settings` (`Alt T`, con la extensión «Atajos de teclado») | Hecha (vive en `device-settings`) | Sí · hecha (vive en `device-settings`) |
| `pending` | La luz y lo que está por enviar | Fila 4 | Kit (ver 00) | Hecha (kit) | Sí · hecha (kit) |
| `catalog-copy` | La copia en las pantallas que la usan | Fila 5 | En cada pantalla que la usa (`sale`, `products`, `stock`…) | Hecha (vive en una pantalla hecha) | Sí · hecha (vive en una pantalla hecha) |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Fila 6 | Pastillas del kit, en cada lista (`today-sales`, `customers`, `cash-register`, `receive`, `purchase`, `tickets`…) | Hecha (vive en cada lista) | Sí · hecha (vive en cada lista) |
| `offline-limit` | Pasado el tope de horas | Fila 7 | Kit (luz roja) y cada pantalla que vende o guarda | Hecha (kit) | Sí · hecha (kit) |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Fila 8 | Kit (`FB.signOut`) | Hecha (kit) | Sí · hecha (kit) |
| `rejected-notice` | El aviso de algo rechazado o perdido | Fila 9 | Kit | Hecha (kit) | Sí · hecha (kit) |
| `offline-review` | «Hecho sin conexión» | Fila 10 | Dentro de `anomalies` | Hecha (vive en `anomalies`) | Sí · hecha (vive en `anomalies`) |

## 16 · Conteos

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | 1 | `desktop/counts/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `sectors` | Los sectores | 2 | `desktop/sectors/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `sector` | El sector | 3 | Hoja en `sectors` | Hecha (vive en `sectors`) | Sí · hecha (vive en `sectors`) |
| `count` | El conteo | 4 | `desktop/count/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `count-review` | Revisar y cerrar | 5 | `desktop/count-review/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `count-history` | El historial y un conteo cerrado | 6 | `desktop/count-history/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 17 · Procesos

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `processes` | Más → Procesos | 1 | `desktop/processes/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `process` | El proceso | 2 | `desktop/process/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `process-editor` | El editor | 3 | `desktop/process-editor/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## 18 · Tienda de extensiones

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `extension-store` | Más → Extensiones: la lista, los pedidos y la ficha | 1 a 5 | `desktop/extension-store/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia; la ficha, en una página) |
| `extension-install` | Instalar (también varias juntas), descargar, reiniciar y fallar | 2 y 3 | Diálogo y avance en `extension-store` | Hecha (vive en `extension-store`) | Sí · hecha (vive en `extension-store`) |
| `extension-uninstall` | Desinstalar y borrar sus datos | 4 | Diálogos en `extension-store` | Hecha (vive en `extension-store`) | Sí · hecha (vive en `extension-store`) |
| `reconnecting` | «Reconectando…» mientras se reinicia el servidor | 5 | Kit (`FB.reconnecting`, aviso del marco) | Hecha (kit) | Sí · hecha (kit) |
| `core-versions` | Las versiones del núcleo de 02, 04, 06 y 14 | — | Estado «Extensiones instaladas» del panel, en `users`, `device-settings`, `administration` y `overview` | Hecha (vive en cada pantalla) | Sí · hecha (vive en cada pantalla) |

## 19 · Conectar una IA

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `ai-authorize` | Autorizar una IA (sin el marco) | 1 | `desktop/ai-authorize/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |
| `my-ai` | Mis IA conectadas | 2 | Configuración → Lo tuyo, en `device-settings` (`?mine=ai`) | Hecha (vive en `device-settings`) | Sí · hecha (vive en `device-settings`) |
| `ai-requests` | Lo que pide la IA | 3 | — | Afuera: llega con las funciones que cambian algo | Afuera |
| `ai-connections` | Más → Administración → IA conectadas | 4 | `desktop/ai-connections/` | Hecha (carpeta propia) | Sí · hecha (carpeta propia) |

## Zócalo 13 · Atajos de teclado (extensión)

| Id | Pantalla | Sección | Dónde vive | Estado | Celular |
|---|---|---|---|---|---|
| `keyboard-shortcuts` | Configuración → Atajos de teclado: cambiar la tecla de cada acción, el aviso «la usa…», «Volver a como viene» y el mapa para imprimir | 1 | `desktop/keyboard-shortcuts/` | Hecha (carpeta propia) | No va: el celular no tiene teclado |
| `eye` | El ojo de la barra de arriba: tapa los importes sensibles | Zócalo 00 · R1.13 a R1.16 | Kit (`FB.eye`, en el marco) | Hecha (kit) | Sí · hecha (kit) |

## Lo que otros capítulos suman a pantallas existentes

Las secciones «Lo que se agrega a otras pantallas» y «Lo que se agrega a Administración» de cada
capítulo no son pantallas: las hace quien hace la pantalla que las recibe, leyendo esas secciones.
