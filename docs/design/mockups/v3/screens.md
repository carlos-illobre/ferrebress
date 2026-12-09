# Versión 3 · Inventario de pantallas

Las mismas pantallas que las versiones 1 y 2, con **los mismos ids**: el nombre de la carpeta `desktop/<id>/` y
`phone/<id>/`, el destino de `data-go="<id>"` y lo que se anota en `desktop/ready.js` y `phone/ready.js`. La
entrada (01) tiene una propuesta en esta versión, `sign-in`, para que Carlos la mire; la aprobada sigue siendo
`sign-in/adapted/` mientras no la elija. El manual queda afuera.

**Dónde vive:** si tiene carpeta propia; si es del kit (`common/kit.js`, la abre cualquier pantalla); o si es
una hoja que se abre encima de otra pantalla (vive en la carpeta de esa, y en todas las que la abren).

**Computadora** y **Celular:** «Hecha» quiere decir que está en el `ready.js` de ese dispositivo y tiene su
`screenshot.png`, o que vive en el kit o en una pantalla que lo está. «No va», que ese dispositivo no la tiene,
por regla. No queda ninguna «Por hacer».

**Módulo:** el archivo de `common/modules/` que la dibuja. Las dos versiones, computadora y celular, usan el
mismo módulo.

Las piezas del kit, todas juntas, en [`common/index.html`](common/index.html).

## 00 · La aplicación

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `app-notices` | Los avisos del marco, largos y cortos | `desktop/app-notices/`, `phone/app-notices/`: la vidriera con un objeto por aviso; tocarlo hace aparecer el aviso de verdad | Hecha | Hecha | `a-showcase.js` |
| `app-frame` | El marco: el plano, los cajones con «Más», el foco, las latas, el gafete | `desktop/app-frame/`, `phone/app-frame/`: el pizarrón que explica el marco y el banco para probar; el marco en sí es el kit | Hecha | Hecha | `app-frame.js` |
| `more` | Más: sus opciones, «Pronto», números | Kit: la trastienda, el tablero perforado con las herramientas colgadas | Hecha | Hecha | kit |
| `person-menu` | «Avisar» y «Salir» | Kit: el gafete, con el buzón y el reloj de fichar | Hecha | Hecha | kit |
| `pending` | Lo pendiente, la luz en rojo | Kit: el foco; tocarlo abre lo que está por mandar | Hecha | Hecha | kit |
| `offline` | Sin conexión: lo gris, «Reintentar» | Kit: lo gris y el cartel colgado «Sin conexión» (`?net=off`) | Hecha | Hecha | kit |
| `new-version` | La versión nueva y «Hay que actualizar» | Kit: el paquete que llega con «Actualizar» y «Ahora no» (`?notice=new-version`) y la persiana que baja (`?notice=must-update`) | Hecha | Hecha | kit |
| `manual` | El manual | Fuera: suspendido por Carlos («Pronto» en la trastienda) | — | — | — |
| `waiting` | La espera | Kit (`V3.busy`): la tuerca que gira en el botón y avanza por el bulón | Hecha | Hecha | kit |
| `something-wrong` | Algo salió mal | Kit (`V3.somethingWrong`): el tornillo roto (`?notice=something-wrong`) | Hecha | Hecha | kit |
| `shortcuts` | Las teclas a la vista | Kit: con Alt aparecen las chapitas con la letra | Hecha | No va | kit |
| `keyboard-mark` | La marca del teclado | Kit (`V3.markList`): el contorno de resaltador | Hecha | No va | kit |

## 01 · Entrar

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `sign-in` | La entrada, con Entrando, Google cargando y las hojas del celular (R2.2, R2.5) | `desktop/sign-in/`, `phone/sign-in/`: la persiana del local con el candado; al entrar, la persiana sube y se pasa a Vender (`sale`). Propuesta: la aprobada sigue siendo `sign-in/adapted/` | Hecha | Hecha | `sign-in.js` |

## 02 · Personas

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `users` | Más → Usuarios → Usuarios | `desktop/users/`, `phone/users/`: el tarjetero del reloj de fichar | Hecha | Hecha | `a-users.js` |
| `roles` | Más → Usuarios → Roles | `desktop/roles/`, `phone/roles/`: el tablero de llaveros; en el celular «Guardar rol» es la acción principal y «Duplicar» y «Borrar» van en «Otras cosas» | Hecha | Hecha | `a-roles.js` |
| `person-roles` | Los roles de una persona | Hoja en `users`: se cuelgan sus llaveros y se ve qué llaves suma y cuáles pierde (`users?case=roles`) | Hecha | Hecha | `a-users.js` |
| `no-permission` | Sin permiso | Kit (`V3.noPermission`, `V3.lostPermission`): la puerta con candado, quién tiene la llave, «Copiar el pedido»; «Ya no tenés permiso» con la mecha que se detiene mientras se lee. A la vista en `app-no-permission` | Hecha | Hecha | kit, `a-showcase.js` |

## 03 · Celular y computadora

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `device-link` | El indicador del vínculo y su detalle | Kit: las latas con hilo (`?link=`), su detalle con «Desvincular», el código para vincular (`V3.linkQR`) y «Leer el código» (`V3.readCode`). A la vista en `device-link-indicator` | Hecha | Hecha | kit, `a-showcase.js` |
| `barcode-reader` | El lector de códigos | Kit (`V3.scanner`): el celular dibujado en la computadora; la cámara con el láser en el celular | Hecha | Hecha | kit |
| `photo-request` | La foto para la computadora | Kit (`V3.photoRequest`): la soga con broches en la computadora; la cámara en el celular. La abren la foto del producto, el comprobante de Recibir mercadería y el aviso de Mejoras y errores | Hecha | Hecha | kit |

## 04 · Configuración del dispositivo

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `device-settings` | Más → Configuración | `desktop/device-settings/`, `phone/device-settings/`: el tablero eléctrico del dispositivo | Hecha | Hecha | `a-settings.js` |
| `my-devices` | Lo mío, en Configuración | Dentro de `device-settings`: sus sesiones y sus celulares con huella | Hecha | Hecha | `a-settings.js` |
| `install-prompt` | El aviso para instalar | `phone/install-prompt/`: el enchufe que entra en el tomacorriente | No va | Hecha | `a-settings.js` |

## 05 · Quién hizo qué

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `audit-log` | Más → Usuarios → Quién hizo qué | `desktop/audit-log/`, `phone/audit-log/`: el libro de actas, con los contadores de mano | Hecha | Hecha | `a-audit.js` |
| `audit-tape` | La cinta | `desktop/audit-tape/`, `phone/audit-tape/`: el rollo de pianola del día | Hecha | Hecha | `a-tape.js` |

## 06 · Administración

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `administration` | Más → Administración | `desktop/administration/`, `phone/administration/`: el cuaderno de la casa, con su índice troquelado; arriba, la repisa de las cinco cosas de Administración | Hecha | Hecha | `b-settings.js` |
| `anomalies` | Anomalías (con «Hecho sin conexión») | `desktop/anomalies/`, `phone/anomalies/`: las bandejas apiladas y el sello «Revisada» | Hecha | Hecha | `b-anomalies.js` |
| `list-files` | Archivos de listas | `desktop/list-files/`, `phone/list-files/`: el archivero, del más nuevo (adelante) al más viejo | Hecha | Hecha | `b-files.js` |
| `ai-settings` | IA | `desktop/ai-settings/`, `phone/ai-settings/`: el tablero de luz con las térmicas | Hecha | Hecha | `b-ai.js` |
| `readers` | Lectores (08 · 5) | `desktop/readers/`, `phone/readers/`: la vitrina de los anteojos | Hecha | Hecha | `b-readers.js` |

## 07 · Catálogo

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `products` | Catálogo → Productos | `desktop/products/`, `phone/products/`: el fichero de madera; «Armar un combo» es la caja de cartón, en «Otras cosas» | Hecha | Hecha | `products.js`, `c-products-extras.js` |
| `product-detail` | La ficha del producto (con su stock) | Dentro de `products`: la etiqueta grande, con «Hay N», «Sacar N» y la historia del stock | Hecha | Hecha | `products.js` |
| `duplicates` | Catálogo → Duplicados | `desktop/duplicates/`, `phone/duplicates/`: el juego de las diferencias sobre el paño verde | Hecha | Hecha | `c-duplicates.js` |
| `merge-products` | Unir | Hoja en `duplicates` y en la ficha de `products`: las dos tarjetas y la abrochadora | Hecha | Hecha | `c-product-sheets.js` |
| `unmerge-product` | Separar | Hoja en la ficha de `products`: el talón que se arranca por la línea picada | Hecha | Hecha | `c-product-sheets.js` |
| `product-history` | Historia | Hoja en la ficha de `products`: el cuaderno con el papel milimetrado | Hecha | Hecha | `c-product-sheets.js` |
| `photo-search` | Buscar con una foto | En `products` y en `sale`: la cámara de fotos instantáneas al lado del anotador | Hecha | Hecha | `c-photo-search.js` |

## 08 · Listas de precios

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `price-lists` | Catálogo → Listas | `desktop/price-lists/`, `phone/price-lists/`: el archivador de carpetas colgantes y la ranura de la puerta | Hecha | Hecha | `c-price-lists.js` |
| `upload-price-list` | Subir una lista | En `price-lists` y en `supplier`: el sobre que entra por la ranura y la mesa de entrada | Hecha | Hecha | `c-upload.js` |
| `price-list-review` | Ver qué cambia y aplicar | `desktop/price-list-review/`, `phone/price-list-review/`: el sobre abierto con sus pilas y la etiquetadora | Hecha | Hecha | `c-review.js` |
| `supplier` | El proveedor | `desktop/supplier/`, `phone/supplier/`: el bibliorato con separadores | Hecha | Hecha | `c-supplier.js` |
| `reader-chat` | El chat con la IA | Hoja en `price-lists` y `price-list-review`: el cuaderno de comunicados | Hecha | Hecha | `c-reader-chat.js` |
| `supplier-offers` | Las ofertas | Dentro de `supplier`: su separador | Hecha | Hecha | `c-supplier.js` |
| `own-list` | La lista propia | `desktop/own-list/`, `phone/own-list/`: el bibliorato verde | Hecha | Hecha | `c-supplier.js` |

## 09 · Stock

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `stock` | Depósito → Stock | `desktop/stock/`, `phone/stock/`: los estantes, por pasillo y dentro alfabético, «Sin sector» al final | Hecha | Hecha | `stock.js` |
| `stock-adjust` | «Hay N» y «Sacar N» | Hoja en `stock`, en la ficha de `products` y en `anomalies`: la misma desde donde se abra | Hecha | Hecha | `d-stock-sheets.js` |
| `stock-history` | La historia del stock | Hoja en `stock` y en la ficha de `products`: el libro de la estiba | Hecha | Hecha | `d-stock-sheets.js` |
| `faulty` | Depósito → Fallados | `desktop/faulty/`, `phone/faulty/`: el rincón de los reclamos | Hecha | Hecha | `d-faulty.js` |

## 10 · Vender

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `sale` | Vender | `desktop/sale/`, `phone/sale/`: el mostrador; «Cobrar cuenta», «Cliente nuevo» y «Tomar un pedido» abren lo de Clientes y Pedidos | Hecha | Hecha | `sale.js` |
| `charge` | Cobrar | `desktop/charge/`, `phone/charge/` y hoja en `sale`: la registradora abierta | Hecha | Hecha | `charge.js` |
| `send-invoice` | Mandar la factura | `desktop/send-invoice/`, `phone/send-invoice/` y hoja en `today-sales` | Hecha | Hecha | `e-sales.js` |
| `today-sales` | Vender → Ventas del día | `desktop/today-sales/`, `phone/today-sales/`: el almanaque de taco y el cordel de los tickets | Hecha | Hecha | `e-sales.js` |
| `return-exchange` | Cambiar o devolver | Hoja en `today-sales`: la balanza de dos platos | Hecha | Hecha | `e-sales.js` |
| `quotes` | Vender → Presupuestos | `desktop/quotes/`, `phone/quotes/`: el corcho | Hecha | Hecha | `e-quotes.js` |
| `customer-orders` | Vender → Pedidos de clientes | `desktop/customer-orders/`, `phone/customer-orders/`: el estante de los encargos | Hecha | Hecha | `e-orders.js` |
| `not-sold` | Negocio → Lo que no se vendió | `desktop/not-sold/`, `phone/not-sold/`: el cuaderno de faltas | Hecha | Hecha | `f-notsold.js` |
| `free-items` | Catálogo → Ítems libres | `desktop/free-items/`, `phone/free-items/`: los vales del talonario | Hecha | Hecha | `c-free-items.js` |

## 11 · Compras

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `to-buy` | Depósito → Para comprar | `desktop/to-buy/`, `phone/to-buy/`: los talonarios de pedido | Hecha | Hecha | `d-orders.js` |
| `purchase-orders` | Depósito → Pedidos a proveedores | `desktop/purchase-orders/`, `phone/purchase-orders/` | Hecha | Hecha | `d-orders.js` |
| `purchase-order` | El pedido | `desktop/purchase-order/`, `phone/purchase-order/` | Hecha | Hecha | `d-orders.js` |
| `receive` | Depósito → Recibir | `desktop/receive/`, `phone/receive/`: el portón de carga | Hecha | Hecha | `d-receive.js` |
| `receive-goods` | Recibir mercadería | `desktop/receive-goods/`, `phone/receive-goods/` (en el celular, por pasos) | Hecha | Hecha | `d-receive.js` |
| `purchase` | La compra | `desktop/purchase/`, `phone/purchase/` | Hecha | Hecha | `d-receive.js` |
| `suppliers-debt` | Negocio → Proveedores | `desktop/suppliers-debt/`, `phone/suppliers-debt/`: las carpetas colgantes por vencimiento | Hecha | Hecha | `f-debt.js` |
| `supplier-account` | El proveedor: deuda, facturas y pagos | `desktop/supplier-account/`, `phone/supplier-account/`: la carpeta sobre el escritorio | Hecha | Hecha | `d-supplier.js` |

## 12 · Mejoras y errores

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `tickets` | Mis avisos | `desktop/tickets/`, `phone/tickets/`: tu buzón de sobres | Hecha | Hecha | `a-tickets.js` |
| `new-ticket` | El aviso nuevo («Avisar») | Kit (`V3.openNewTicket`, `V3.avisar`): la carta al buzón, con «Algo anda mal» y «Quiero una mejora» | Hecha | Hecha | kit |
| `ticket` | El aviso | `desktop/ticket/`, `phone/ticket/` | Hecha | Hecha | `a-tickets.js` |
| `all-tickets` | Todos | `desktop/all-tickets/`, `phone/all-tickets/` | Hecha | Hecha | `a-tickets.js` |
| `unreported-errors` | Errores sin aviso | `desktop/unreported-errors/`, `phone/unreported-errors/` | Hecha | Hecha | `a-tickets.js` |

## 13 · Clientes

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `customers` | Negocio → Clientes | `desktop/customers/`, `phone/customers/`: el fichero rotativo; los filtros, excluyentes | Hecha | Hecha | `e-customers.js` |
| `customer` | La ficha del cliente | `desktop/customer/`, `phone/customer/`: la libreta de tapa dura con el índice troquelado | Hecha | Hecha | `e-customer.js` |
| `new-customer` | Dar de alta un cliente | Hoja (`V3.newCustomer`) en `customers` y en `sale` («Dar de alta rápido») | Hecha | Hecha | `e-kit.js` |
| `collect-account` | Cobrar una cuenta | Hoja (`V3.openCollect`) en `customers`, `customer`, `to-remember` y `sale` | Hecha | Hecha | `e-kit.js` |
| `account-statement` | El resumen de cuenta | Hoja en `customer` (`customer?case=statement`) | Hecha | Hecha | `e-customer.js` |
| `to-remember` | Para recordar | `desktop/to-remember/`, `phone/to-remember/`: los papelitos al lado del teléfono | Hecha | Hecha | `e-remember.js` |
| `merge-customers` | Unir dos clientes | Hoja en `customer` (`customer?case=merge`) | Hecha | Hecha | `e-customer.js` |
| `pick-customer` | Elegir un cliente en la venta | Hoja en `sale` (Alt + L) | Hecha | Hecha | `sale.js` |

## 14 · Cómo va el negocio y la caja

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `cash-register` | Caja: la caja abierta | `desktop/cash-register/`, `phone/cash-register/`: el cajón de la registradora y el rollo; en el celular, Caja es un cajón fijo al lado de Vender | Hecha | Hecha | `cash.js` |
| `cash-movement` | Retiro, gasto e ingreso | Hoja en `cash-register`: el sobre, la boleta pinchada, el billete | Hecha | Hecha | `cash.js` |
| `close-register` | Cerrar la caja | `desktop/close-register/`, `phone/close-register/`: girar la llave | Hecha | Hecha | `f-cash.js` |
| `register-closings` | Caja → Cierres | `desktop/register-closings/`, `phone/register-closings/` (en el celular, desde Caja) | Hecha | Hecha | `f-cash.js` |
| `register-closing` | El cierre | Hoja en `register-closings` y al guardar en `close-register`: la cinta Z | Hecha | Hecha | `f-cash.js` |
| `register-adjustment` | Ajuste de caja | Hoja que se abre encima, desde la caja («Otras cosas» de `cash-register`) y desde un cierre. Su carpeta abre la caja con la hoja encima | Hecha | Hecha | `f-cash.js`, `cash.js` |
| `overview` | Negocio → Resumen | `desktop/overview/`, `phone/overview/`: la oficina, con la perilla del período | Hecha | Hecha | `overview.js` |
| `business-sales` | Negocio → Ventas | `desktop/business-sales/`, `phone/business-sales/`: los informes de la registradora y el podio | Hecha | Hecha | `f-sales.js` |
| `business-purchases` | Negocio → Compras | `desktop/business-purchases/`, `phone/business-purchases/`: los pinches | Hecha | Hecha | `f-purchases.js` |
| `inventory` | Negocio → Inventario | `desktop/inventory/`, `phone/inventory/`: la plata parada en los estantes | Hecha | Hecha | `f-inventory.js` |
| `expenses` | Negocio → Gastos | `desktop/expenses/`, `phone/expenses/`: la soga de boletas y los sobres por categoría | Hecha | Hecha | `f-expenses.js` |
| `accountant` | Negocio → Para el contador | `desktop/accountant/`, `phone/accountant/`: los doce sobres | Hecha | Hecha | `f-accountant.js` |

## 15 · Sin conexión

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `offline-sign-in` | La entrada del celular sin conexión | Dentro de `sign-in` (celular): el farol apagado; con «Trabajar sin conexión», el candado sigue andando con el papel verde (`?net=off&ow=1`); «No se pudo confirmar» (`?case=not-confirmed`) | No va | Hecha | `sign-in.js` |
| `offline-settings` | «Trabajar sin conexión» en Configuración | Dentro de `device-settings`: el tanque de reserva | Hecha | Hecha | `a-settings.js` |
| `pending` | La luz y lo que está por mandar | Kit: el foco | Hecha | Hecha | kit |
| `catalog-copy` | La copia en las pantallas que la usan | Kit: la etiqueta de cartón con la fecha de la copia, en Vender, Cobrar, Productos, Stock, Recibir mercadería, el conteo y Clientes; vieja, ámbar con «Ponerla al día con datos» (`?ow=1&net=off&copy=old`) | Hecha | Hecha | kit |
| `offline-marks` | «Sin mandar» y «En revisión» | Etiquetas del kit: «Sin mandar» gris (`.tag.gray`) en Caja, Ventas del día, Recibir, Conteos y Mejoras y errores; «En revisión» ámbar (`.tag.amber`) en el rollo de la Caja | Hecha | Hecha | kit |
| `offline-limit` | Pasado el tope de horas | Kit: el foco rojo (`?net=late`) | Hecha | Hecha | kit |
| `sign-out-pending` | Salir con cosas sin mandar | Kit: al fichar la salida | Hecha | Hecha | kit |
| `rejected-notice` | Algo rechazado o perdido | Kit: el sobre sellado DEVUELTO (`?notice=rejected`) | Hecha | Hecha | kit |
| `offline-review` | «Hecho sin conexión» | Dentro de `anomalies`: el sobre que llegó tarde (`anomalies?case=offline-sent`) | Hecha | Hecha | `b-anomalies.js` |

## 16 · Conteos

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `counts` | Depósito → Conteos: «Para contar» | `desktop/counts/`, `phone/counts/`: el plano del local como mapa de calor | Hecha | Hecha | `d-counts.js` |
| `sectors` | Los sectores | `desktop/sectors/`, `phone/sectors/`: el recorrido con los carteles colgados | Hecha | Hecha | `d-counts.js` |
| `sector` | El sector | Hoja en `sectors`: el cartel | Hecha | Hecha | `d-counts.js` |
| `count` | El conteo | `desktop/count/`, `phone/count/`: la planilla en la tablilla y el contador de mano | Hecha | Hecha | `d-counts.js` |
| `count-review` | Revisar y cerrar | `desktop/count-review/`, `phone/count-review/` | Hecha | Hecha | `d-counts.js` |
| `count-history` | El historial y un conteo cerrado | `desktop/count-history/`, `phone/count-history/` | Hecha | Hecha | `d-counts.js` |

## 17 · Procesos

| Id | Pantalla | Dónde vive en la versión 3 | Computadora | Celular | Módulo |
|---|---|---|---|---|---|
| `processes` | Más → Procesos | `desktop/processes/`, `phone/processes/`: el estante de los juegos de mesa | Hecha | Hecha | `b-processes.js` |
| `process` | El proceso | `desktop/process/`, `phone/process/`: el tablero con su camino de casilleros | Hecha | Hecha | `b-process-view.js` |
| `process-editor` | El editor | `desktop/process-editor/`, `phone/process-editor/`: el tablero en lápiz y la caja de herramientas | Hecha | Hecha | `b-editor.js` |

## Las originales del visor

Las muestras del marco que el visor tiene como pantallas propias.

| Original | En la versión 3 | Estado |
|---|---|---|
| `app-frame` | `app-frame` | Hecha |
| `app-notices` | `app-notices` (la vidriera de los avisos) | Hecha |
| `app-no-permission` | `app-no-permission` (la puerta con candado y «Ya no tenés permiso») | Hecha |
| `device-link-indicator` | `device-link-indicator` (las latas, en grande) | Hecha |
| `users-a`, `users-a2`, `users-a3` | `users` | Hecha |
| `users-roles` | `roles` | Hecha |
| `users-person-roles` | `person-roles`, hoja en `users` | Hecha |
| `users-who-did-what` | `audit-log` | Hecha |
| `device-settings-a` | `device-settings` | Hecha |
| `device-settings-b` | `my-devices`, dentro de `device-settings` | Hecha |
| `device-settings-install` | `install-prompt` (solo celular) | Hecha |
| `administration-settings` | `administration` | Hecha |
| `price-lists-suppliers` | `price-lists` y `upload-price-list` | Hecha |
| `manual` | `manual` | Fuera: suspendido |
