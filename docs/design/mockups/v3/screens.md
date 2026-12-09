# Versión 3 · Inventario de pantallas

Las mismas pantallas que las versiones 1 y 2, con **los mismos ids** (son fijos: el nombre de la carpeta
`desktop/<id>/` y `phone/<id>/`, el destino de `data-go="<id>"` y lo que se anota en `desktop/ready.js` y
`phone/ready.js` cuando la pantalla está hecha). La entrada (01) no se rediseña. El manual queda afuera.

**Dónde vive:** si tiene carpeta propia, si es parte del kit (`common/kit.js`: la abre cualquier pantalla),
si es un módulo (`common/modules/`) o si es una hoja de otra pantalla (vive en la carpeta de esa).

**Computadora** y **Celular:** «Hecha» quiere decir que está en el `ready.js` de ese dispositivo y tiene su
`screenshot.png`, o que vive en el kit o en una pantalla que lo está. «Por hacer», que todavía no está.
«No va», que ese dispositivo no la tiene, por regla.

**Bloque:** el encargo de cada artista que sigue. Cada bloque hace las dos columnas, la computadora y el
celular, con el kit tal como está (`common/`) y el mundo de `design-notes.md`. «Piloto» es lo que ya está
hecho en este primer encargo.

| Bloque | Qué es | Lugar de la ferretería |
|---|---|---|
| A | El marco que falta, personas, vínculo, configuración, quién hizo qué, mejoras y errores, sin conexión | La trastienda y los objetos del marco |
| B | Administración y procesos | La trastienda: el tablero de Administración y el de los procesos |
| C | Catálogo: duplicados, ítems libres, historia, buscar con foto; listas de precios y proveedores | La cajonera |
| D | Depósito: fallados, compras y recepción, conteos y sectores | Los estantes |
| E | Vender: ventas del día, cambios, presupuestos, pedidos, factura; clientes | El mostrador |
| F | Caja: cerrar, cierres, ajuste; Negocio: ventas, compras, inventario, gastos, contador, proveedores, lo que no se vendió | La registradora y la oficina |

Las piezas del kit, todas juntas, en [`common/index.html`](common/index.html).

## 00 · La aplicación

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `app-notices` | Los avisos del marco, con su texto largo (computadora) y corto (celular) | Por dibujar: `desktop/app-notices/`, `phone/app-notices/` | Por hacer | Por hacer | A |
| `app-frame` | El marco: menú de seis partes, pestañas con «Más», luz de conexión, vínculo, persona | `desktop/app-frame/`, `phone/app-frame/` (el pizarrón que enseña a moverse y un banco para probar); el marco en sí es el kit: `V3.screen` en `common/kit.js`, `desktop.css`, `phone.css` | Hecha | Hecha | Piloto |
| `more` | Más: sus opciones, «Pronto», números (solo lo que pide algo; Mejoras y errores lleva el suyo aparte) | Kit (`common/kit.js`): la trastienda, un tablero perforado con las herramientas colgadas (computadora); una hoja con el tablero y la persona (celular) | Hecha | Hecha | Piloto |
| `person-menu` | El menú de la persona: «Avisar» y «Salir» | Kit (`common/kit.js`): el gafete colgante, con el buzón («Avisar») y el reloj de fichar («Salir») | Hecha | Hecha | Piloto |
| `pending` | El detalle de lo pendiente, la luz en rojo | Kit (`common/kit.js`): el foco; tocarlo abre lo que está por enviar | Hecha | Hecha | Piloto |
| `offline` | Sin conexión: lo gris, «Reintentar» | Kit (`common/kit.js`): todo en gris y el cartel colgado «Sin conexión» con «Reintentar» (`?net=off`) | Hecha | Hecha | Piloto |
| `new-version` | La versión nueva y el bloqueo «Hay que actualizar» | Kit (`common/kit.js`): el paquete que llega (`?notice=new-version`) y la persiana que baja (`?notice=must-update`) | Hecha | Hecha | Piloto |
| `manual` | El manual | Fuera: suspendido por Carlos («Pronto» en la trastienda) | — | — | — |
| `waiting` | La espera | Kit (`common/kit.js`) (`V3.busy`): la tuerca que gira en el botón y avanza por el bulón; `.skel` | Hecha | Hecha | Piloto |
| `something-wrong` | Algo salió mal | Kit (`common/kit.js`) (`V3.somethingWrong`): el tornillo roto (`?notice=something-wrong`) | Hecha | Hecha | Piloto |
| `shortcuts` | Las teclas a la vista | Kit (`common/kit.js`): con Alt aparecen las chapitas con la letra de cada cosa | Hecha | No va | Piloto |
| `keyboard-mark` | La marca del teclado | Kit (`common/kit.js`) (`V3.markList`): el contorno de resaltador amarillo | Hecha | No va | Piloto |

## 02 · Personas

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `users` | Más → Usuarios → Usuarios | Por dibujar: `desktop/users/`, `phone/users/` | Por hacer | Por hacer | A |
| `roles` | Más → Usuarios → Roles | Por dibujar: `desktop/roles/`, `phone/roles/` | Por hacer | Por hacer | A |
| `person-roles` | Los roles de una persona | Por dibujar: hoja en `users` | Por hacer | Por hacer | A |
| `no-permission` | Sin permiso | Kit (`common/kit.js`) (`V3.noPermission`, `perm` en `V3.screen` y en los ítems del cajón): la puerta con candado, y quién tiene la llave | Hecha | Hecha | Piloto |

## 03 · Celular y computadora

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Kit (`common/kit.js`): las latas con hilo, un estado por cada estado del vínculo (`?link=`), y su detalle con la tira del día | Hecha | Hecha | Piloto |
| `barcode-reader` | El lector de códigos | Kit (`common/kit.js`) (`V3.scanner`): el celular dibujado en la computadora; la cámara con el láser en el celular | Hecha | Hecha | Piloto |
| `photo-request` | La foto para la computadora (lo que se ve en la computadora) | Por dibujar: en el kit | Por hacer | Por hacer | A |

## 04 · Configuración del dispositivo

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `device-settings` | Más → Configuración | Por dibujar: `desktop/device-settings/`, `phone/device-settings/` | Por hacer | Por hacer | A |
| `my-devices` | Lo mío, en Configuración | Por dibujar: dentro de `device-settings` | Por hacer | Por hacer | A |
| `install-prompt` | El aviso para instalar | Por dibujar: solo celular | No va | Por hacer | A |

## 05 · Quién hizo qué

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | Por dibujar: `desktop/audit-log/`, `phone/audit-log/` | Por hacer | Por hacer | A |
| `audit-tape` | La cinta | Por dibujar: `desktop/audit-tape/`, `phone/audit-tape/` | Por hacer | Por hacer | A |

## 06 · Administración

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `administration` | Más → Administración | Por dibujar: `desktop/administration/`, `phone/administration/` | Por hacer | Por hacer | B |
| `anomalies` | Administración → Anomalías (con «Hecho sin conexión», 15 · 10) | Por dibujar: `desktop/anomalies/`, `phone/anomalies/` | Por hacer | Por hacer | B |
| `list-files` | Administración → Archivos de listas | Por dibujar: `desktop/list-files/`, `phone/list-files/` | Por hacer | Por hacer | B |
| `ai-settings` | Administración → IA | Por dibujar: `desktop/ai-settings/`, `phone/ai-settings/` | Por hacer | Por hacer | B |
| `readers` | Administración → Lectores (08 · 5) | Por dibujar: `desktop/readers/`, `phone/readers/` | Por hacer | Por hacer | B |

## 07 · Catálogo

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `products` | Catálogo → Productos | `desktop/products/`, `phone/products/`; módulo `common/modules/products.js`: el fichero de tarjetas | Hecha | Hecha | Piloto |
| `product-detail` | La ficha del producto (con su stock, 09 · 2) | Dentro de `products`: la etiqueta grande colgada al lado del fichero (computadora), a pantalla completa (celular), con la perilla del margen y la tira de la sumadora | Hecha | Hecha | Piloto |
| `duplicates` | Catálogo → Duplicados | Por dibujar: `desktop/duplicates/`, `phone/duplicates/` | Por hacer | Por hacer | C |
| `merge-products` | Unir | Por dibujar: hoja en `duplicates` | Por hacer | Por hacer | C |
| `unmerge-product` | Separar | Por dibujar: hoja en la ficha de `products` | Por hacer | Por hacer | C |
| `product-history` | Historia | Por dibujar: hoja en la ficha de `products` | Por hacer | Por hacer | C |
| `photo-search` | Buscar con una foto | Por dibujar: módulo en `common/modules/` | Por hacer | Por hacer | C |

## 08 · Listas de precios

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | Por dibujar: `desktop/price-lists/`, `phone/price-lists/` | Por hacer | Por hacer | C |
| `upload-price-list` | Subir una lista | Por dibujar: hoja en `price-lists` | Por hacer | Por hacer | C |
| `price-list-review` | Ver qué cambia y aplicar | Por dibujar: `desktop/price-list-review/`, `phone/price-list-review/` | Por hacer | Por hacer | C |
| `supplier` | El proveedor | Por dibujar: `desktop/supplier/`, `phone/supplier/` | Por hacer | Por hacer | C |
| `reader-chat` | El chat con la IA | Por dibujar: módulo en `common/modules/` | Por hacer | Por hacer | C |
| `supplier-offers` | Las ofertas | Por dibujar: dentro de `supplier` | Por hacer | Por hacer | C |
| `own-list` | La lista propia | Por dibujar: `desktop/own-list/`, `phone/own-list/` | Por hacer | Por hacer | C |

## 09 · Stock

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `stock` | Depósito → Stock | `desktop/stock/`, `phone/stock/`; módulo `common/modules/stock.js`: los estantes con las cajas de cartón | Hecha | Hecha | Piloto |
| `stock-adjust` | «Hay N» y «Sacar N» | Dentro de `stock` (la tarjeta de estiba: «Hay N» y «Sacar N»); falta llamarlo desde la ficha de `products` | Hecha | Hecha | Piloto |
| `stock-history` | La historia del stock | Hoja en `stock` (el libro de la estiba) | Hecha | Hecha | Piloto |
| `faulty` | Depósito → Fallados | Por dibujar: `desktop/faulty/`, `phone/faulty/` | Por hacer | Por hacer | D |

## 10 · Vender

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `sale` | Vender | `desktop/sale/`, `phone/sale/`; módulo `common/modules/sale.js`: el mostrador con la impresora de tickets | Hecha | Hecha | Piloto |
| `charge` | Cobrar | `desktop/charge/`, `phone/charge/`; módulo `common/modules/charge.js` (`V3.openCharge`): la bandeja y el cajón | Hecha | Hecha | Piloto |
| `send-invoice` | Mandar la factura | Por dibujar: `desktop/send-invoice/`, `phone/send-invoice/` | Por hacer | Por hacer | E |
| `today-sales` | Vender → Ventas del día | Por dibujar: `desktop/today-sales/`, `phone/today-sales/` | Por hacer | Por hacer | E |
| `return-exchange` | Cambiar o devolver | Por dibujar: hoja en `today-sales` | Por hacer | Por hacer | E |
| `quotes` | Vender → Presupuestos | Por dibujar: `desktop/quotes/`, `phone/quotes/` | Por hacer | Por hacer | E |
| `customer-orders` | Vender → Pedidos de clientes | Por dibujar: `desktop/customer-orders/`, `phone/customer-orders/` | Por hacer | Por hacer | E |
| `not-sold` | Negocio → Lo que no se vendió | Por dibujar: `desktop/not-sold/`, `phone/not-sold/` | Por hacer | Por hacer | F |
| `free-items` | Catálogo → Ítems libres | Por dibujar: `desktop/free-items/`, `phone/free-items/` | Por hacer | Por hacer | C |

## 11 · Compras

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | Por dibujar: `desktop/to-buy/`, `phone/to-buy/` | Por hacer | Por hacer | D |
| `purchase-orders` | Depósito → Pedidos a proveedores | Por dibujar: `desktop/purchase-orders/`, `phone/purchase-orders/` | Por hacer | Por hacer | D |
| `purchase-order` | El pedido | Por dibujar: `desktop/purchase-order/`, `phone/purchase-order/` | Por hacer | Por hacer | D |
| `receive` | Depósito → Recibir | Por dibujar: `desktop/receive/`, `phone/receive/` | Por hacer | Por hacer | D |
| `receive-goods` | Recibir mercadería | Por dibujar: `desktop/receive-goods/`, `phone/receive-goods/` | Por hacer | Por hacer | D |
| `purchase` | La compra | Por dibujar: `desktop/purchase/`, `phone/purchase/` | Por hacer | Por hacer | D |
| `suppliers-debt` | Negocio → Proveedores | Por dibujar: `desktop/suppliers-debt/`, `phone/suppliers-debt/` | Por hacer | Por hacer | F |
| `supplier-account` | El proveedor: deuda, facturas y pagos | Por dibujar: `desktop/supplier-account/`, `phone/supplier-account/` | Por hacer | Por hacer | D |

## 12 · Mejoras y errores

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `tickets` | Más → Mejoras y errores → Mis avisos | Por dibujar: `desktop/tickets/`, `phone/tickets/` | Por hacer | Por hacer | A |
| `new-ticket` | El aviso nuevo («Avisar») | Kit (`common/kit.js`) (`V3.avisar`): la carta que se echa al buzón | Hecha | Hecha | Piloto |
| `ticket` | El aviso | Por dibujar: `desktop/ticket/`, `phone/ticket/` | Por hacer | Por hacer | A |
| `all-tickets` | Todos | Por dibujar: `desktop/all-tickets/`, `phone/all-tickets/` | Por hacer | Por hacer | A |
| `unreported-errors` | Errores sin aviso | Por dibujar: `desktop/unreported-errors/`, `phone/unreported-errors/` | Por hacer | Por hacer | A |

## 13 · Clientes

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `customers` | Negocio → Clientes | Por dibujar: `desktop/customers/`, `phone/customers/` | Por hacer | Por hacer | E |
| `customer` | La ficha del cliente | Por dibujar: `desktop/customer/`, `phone/customer/` | Por hacer | Por hacer | E |
| `new-customer` | Dar de alta un cliente | Por dibujar: hoja en `customers` | Por hacer | Por hacer | E |
| `collect-account` | Cobrar una cuenta | Por dibujar: módulo en `common/modules/` | Por hacer | Por hacer | E |
| `account-statement` | El resumen de cuenta | Por dibujar: hoja en `customer` | Por hacer | Por hacer | E |
| `to-remember` | Para recordar | Por dibujar: `desktop/to-remember/`, `phone/to-remember/` | Por hacer | Por hacer | E |
| `merge-customers` | Unir dos clientes | Por dibujar: hoja en `customer` | Por hacer | Por hacer | E |
| `pick-customer` | Elegir un cliente en la venta | Dentro de `sale` (Alt + L en la computadora) | Hecha | Hecha | Piloto |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `cash-register` | Caja → Caja: la caja abierta | `desktop/cash-register/`, `phone/cash-register/`; módulo `common/modules/cash.js`: el cajón de la registradora y el rollo de papel | Hecha | Hecha | Piloto |
| `cash-movement` | Retiro, gasto e ingreso | Hoja en `cash-register`: el sobre del retiro, la boleta pinchada del gasto, el billete que entra | Hecha | Hecha | Piloto |
| `close-register` | Cerrar la caja | Por dibujar: `desktop/close-register/`, `phone/close-register/` | Por hacer | Por hacer | F |
| `register-closings` | Caja → Cierres (en el celular, dentro de Caja: el botón del reloj y el «…») | Por dibujar: `desktop/register-closings/`, `phone/register-closings/` | Por hacer | Por hacer | F |
| `register-closing` | El cierre | Por dibujar: hoja en `register-closings` | Por hacer | Por hacer | F |
| `register-adjustment` | Ajuste de caja | Por dibujar: hoja en `register-closing` | Por hacer | Por hacer | F |
| `overview` | Negocio → Resumen | `desktop/overview/`, `phone/overview/`; módulo `common/modules/overview.js`: la perilla, el pizarrón, los contadores de paletas, el papel milimetrado y la balanza | Hecha | Hecha | Piloto |
| `business-sales` | Negocio → Ventas | Por dibujar: `desktop/business-sales/`, `phone/business-sales/` | Por hacer | Por hacer | F |
| `business-purchases` | Negocio → Compras | Por dibujar: `desktop/business-purchases/`, `phone/business-purchases/` | Por hacer | Por hacer | F |
| `inventory` | Negocio → Inventario | Por dibujar: `desktop/inventory/`, `phone/inventory/` | Por hacer | Por hacer | F |
| `expenses` | Negocio → Gastos | Por dibujar: `desktop/expenses/`, `phone/expenses/` | Por hacer | Por hacer | F |
| `accountant` | Negocio → Para el contador | Por dibujar: `desktop/accountant/`, `phone/accountant/` | Por hacer | Por hacer | F |

## 15 · Sin conexión

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Es la entrada (01): no se rediseña | No va | No va | — |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Por dibujar: dentro de `device-settings` | Por hacer | Por hacer | A |
| `pending` | La luz y lo que está por enviar | Kit (`common/kit.js`): el foco; tocarlo abre lo que está por enviar | Hecha | Hecha | Piloto |
| `catalog-copy` | La copia en las pantallas que la usan | Por dibujar | Por hacer | Por hacer | E |
| `offline-marks` | «Sin mandar» y «En revisión» en las listas | Kit (`common/kit.js`): la etiqueta gris «Sin mandar»; a la vista en `cash-register`. Falta en las pantallas de los otros bloques | Hecha | Hecha | Piloto |
| `offline-limit` | Pasado el tope de horas | Kit (`common/kit.js`): el foco rojo y la nota (`?net=late`) | Hecha | Hecha | Piloto |
| `sign-out-pending` | El aviso al salir con cosas sin mandar | Kit (`common/kit.js`): al fichar la salida con cosas sin mandar | Hecha | Hecha | Piloto |
| `rejected-notice` | El aviso de algo rechazado o perdido | Kit (`common/kit.js`): el sobre sellado DEVUELTO (`?notice=rejected`) | Hecha | Hecha | Piloto |
| `offline-review` | «Hecho sin conexión» | Por dibujar: dentro de `anomalies` | Por hacer | Por hacer | A |

## 16 · Conteos

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | Por dibujar: `desktop/counts/`, `phone/counts/` | Por hacer | Por hacer | D |
| `sectors` | Los sectores | Por dibujar: `desktop/sectors/`, `phone/sectors/` | Por hacer | Por hacer | D |
| `sector` | El sector | Por dibujar: hoja en `sectors` | Por hacer | Por hacer | D |
| `count` | El conteo | Por dibujar: `desktop/count/`, `phone/count/` | Por hacer | Por hacer | D |
| `count-review` | Revisar y cerrar | Por dibujar: `desktop/count-review/`, `phone/count-review/` | Por hacer | Por hacer | D |
| `count-history` | El historial y un conteo cerrado | Por dibujar: `desktop/count-history/`, `phone/count-history/` | Por hacer | Por hacer | D |

## 17 · Procesos

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Bloque |
|---|---|---|---|---|---|
| `processes` | Más → Procesos | Por dibujar: `desktop/processes/`, `phone/processes/` | Por hacer | Por hacer | B |
| `process` | El proceso | Por dibujar: `desktop/process/`, `phone/process/` | Por hacer | Por hacer | B |
| `process-editor` | El editor | Por dibujar: `desktop/process-editor/`, `phone/process-editor/` | Por hacer | Por hacer | B |

## Las originales del visor

Las muestras del marco que el visor tiene como pantallas propias.

| Original | En la versión 3 | Estado |
|---|---|---|
| `app-frame` | `app-frame` (carpeta propia: el pizarrón y el banco de prueba; el marco es el kit) | Hecha |
| `app-notices` | Por dibujar en el bloque A. Mientras, cada aviso se ve en cualquier pantalla con el panel «Estados» (`?notice=` y `?net=`) | Por hacer |
| `app-no-permission` | Por dibujar en el bloque A. La pieza ya está: `?who=seller` en `overview` | Por hacer |
| `device-link-indicator` | Por dibujar en el bloque A. La pieza ya está: las latas, con `?link=` en cualquier pantalla | Por hacer |
| `users-a`, `users-a2`, `users-a3` | `users` (bloque A) | Por hacer |
| `users-roles` | `roles` (bloque A) | Por hacer |
| `users-person-roles` | `person-roles` (bloque A) | Por hacer |
| `users-who-did-what` | `audit-log` (bloque A) | Por hacer |
| `device-settings-a` | `device-settings` (bloque A) | Por hacer |
| `device-settings-b` | `my-devices` (bloque A) | Por hacer |
| `device-settings-install` | `install-prompt` (bloque A, solo celular) | Por hacer |
| `administration-settings` | `administration` (bloque B) | Por hacer |
| `price-lists-suppliers` | `price-lists` y `upload-price-list` (bloque C) | Por hacer |
| `manual` | `manual` | Fuera: suspendido |
