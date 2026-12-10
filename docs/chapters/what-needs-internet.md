# Qué necesita internet

Qué funciona sin conexión y qué no, en lo que suma Ferrebress. **Cada módulo actualiza esta tabla en
su paso 1**. Lo que trae Zócalo (el marco, entrar, el vínculo, Configuración, Quién hizo qué,
Administración, Sin conexión, Mejoras y errores, Procesos, la tienda y la IA) está en su tabla:
[qué necesita internet, en Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/what-needs-internet.md).

«Sin conexión» vale solo en un dispositivo, celular o computadora, que tiene prendido «Trabajar sin
conexión» en su Configuración (Zócalo 08 · R5), y hasta el tope de horas desde su último contacto con
el servidor (Zócalo 08 · R4.3); qué se puede hacer sin conexión en la ferretería, en 15 · R4.1.

| Módulo | Qué | Sin conexión | Por qué |
|---|---|---|---|
| Todos · La IA | Todo lo que usa Claude: leer una lista, el chat con la IA, los duplicados, buscar con una foto y leer la foto de un comprobante | No | Claude es un servicio de afuera: el servidor le habla en `api.anthropic.com`, que tiene que estar permitido en la red del servidor (constitución, XIV; 06 · R13) |
| 07 · Catálogo | Buscar un producto para vender, recibir o contar, con su precio y su stock | Sí, en la copia del catálogo, que dice de cuándo es: sin costos, y con las fotos que el dispositivo ya había mostrado (15 · R6.2, R6.4) | Buscar precios es atender el mostrador; la copia lleva lo mínimo |
| 07 · Catálogo | La pantalla Catálogo: la lista, la ficha, cambiar datos, márgenes y fotos, leer un código para cargarlo | No | El catálogo vive en el servidor y lo que se cambia vale para todos; sin conexión se ve gris lo último que se vio, con «Reintentar» (07 · R6.2) |
| 07 · Catálogo | El proveedor en uso, Duplicados, unir, separar, la historia de un producto y buscar con una foto | No | Están en el servidor, y buscar con una foto usa la IA (07 · R16.4) |
| 08 · Listas de precios | Ver los proveedores, sus listas y sus productos; subir, aplicar y descartar una lista | No | Están en el servidor y cambian los costos de todos; sin conexión se ve gris lo último que se vio, con «Reintentar» |
| 08 · Listas de precios | Leer una lista con la IA, el chat con la IA, cargar ofertas, la lista propia y la cotización del dólar | No | Están en el servidor y cambian los precios de todos; la IA es un servicio de afuera |
| 08 · Listas de precios | Vender con el precio de oferta | Sí: la copia trae el precio de oferta con su fecha de fin, y el normal (08 · R13.12) | Que una oferta valga también sin conexión |
| 09 · Stock | Ver el stock de un producto | Sí, el de la copia, con su hora (09 · R1.5) | Es lo último que el dispositivo conoció; lo vendido y recibido sin conexión mueve el stock al llegar (09 · R4.9) |
| 09 · Stock | Ajustar («Hay N», «Sacar N»), cerrar un fallado, cambiar un mínimo y ver la historia del stock | No | Ajustar cambia un número que vale para todos y lo tiene que ver el servidor en el momento |
| 10 · Vender | Vender, cobrar con cualquier medio (también en cuenta corriente) y dejar en espera | Sí, hasta el tope de horas (Zócalo 08 · R4.3) | El mostrador no para; el servidor revisa al volver (10 · R8) |
| 10 · Vender | Anular, corregir y cambiar una venta que el dispositivo tiene | Sí | Es atender al cliente; si otro dispositivo tocó la misma venta, se aplica lo que llega primero al servidor y lo otro va a «Hecho sin conexión», donde lo decide una persona (15 · R8.3) |
| 10 · Vender | Anotar «No llevó» | Sí; pasarlo a «Para comprar» y mirar «Lo que no se vendió», no | Se anota en el momento, con el cliente adelante; lo demás está en el servidor |
| 10 · Vender | La factura de una venta hecha sin conexión | La venta sí; la factura se emite sola al volver, con la fecha de la venta, o con la del día si ARCA ya no acepta esa (10 · R10.8) | La emite ARCA; no hay talonario en papel |
| 10 · Vender | Cambiar un margen, buscar con una foto, «Pasar a la caja», una devolución sin llevarse otra cosa, el cambio sin la venta, los presupuestos, los pedidos de clientes, mandar la factura, traer los datos del padrón, «Ventas del día» de los demás y «Lo que no se vendió» | No | Cambian o leen cosas que están en el servidor o en un servicio de afuera (10 · R8.6) |
| 11 · Compras | Recibir mercadería a mano, sin pedido | Sí | Es atender al proveedor; el stock y la comparación con la lista los resuelve el servidor al llegar (11 · R11) |
| 11 · Compras | Lo recibido sin conexión: el stock, la comparación con la lista, el comprobante repetido y lo apartado para clientes | Se resuelven al llegar; lo que el servidor rechaza va a «Hecho sin conexión» | Los tiene que ver el servidor (11 · R11.3) |
| 11 · Compras | La foto de un comprobante, «Para comprar», los pedidos, recibir contra un pedido, dar de alta un proveedor, unir una factura a sus remitos, corregir, anular, los pagos, las notas de crédito, sus anulaciones y la deuda | No | Están en el servidor; leer la foto usa la IA (11 · R11.4) |
| 13 · Clientes | Elegir un cliente y ver su saldo | Sí, en la copia de los clientes, con la hora del saldo (13 · R11.1) | Hace falta para vender en cuenta corriente y cobrar |
| 13 · Clientes | Cobrar un pago y dar de alta un cliente con el alta rápida | Sí | Es atender al cliente; el recibo se manda cuando el pago llegó al servidor, y un alta cuyo teléfono ya existía va a las anomalías (13 · R11.2, R11.4) |
| 13 · Clientes | Cambiar datos, habilitar o quitar la cuenta, el límite, el descuento, cargar o anular la «Deuda anterior», anular un pago, devolver saldo a favor, el resumen, el recordatorio, unir, dar de baja, reactivar y borrar datos | No | Es administrar: vale para todos y lo tiene que ver el servidor (13 · R11.5) |
| 14 · Números del negocio | Anotar retiros, gastos e ingresos de la caja | Sí | Pasan en el mostrador; se mandan solos al volver, y el que llega después del cierre de su caja cuenta en esa caja, como las ventas y los cobros (14 · R3.4, R7.4, R7.7) |
| 14 · Números del negocio | Cerrar la caja | Sí, contando: lo esperado y la diferencia se ven cuando el cierre llega al servidor (14 · R4.10) | La caja se cierra a la hora de cerrar; lo esperado depende de lo que cobraron los demás |
| 14 · Números del negocio | Anular un movimiento, el ajuste de caja, la comparación con el posnet y ver los cierres | No | Cambian o leen lo que está en el servidor (14 · R3.7) |
| 14 · Números del negocio | Resumen, ventas, compras, inventario, ganancia, gastos, lo que no rota y lo del contador | No | Se calculan en el servidor; sin conexión se ve gris lo último que se vio, con su hora (14 · R9.6) |
| 16 · Conteos | Contar en un conteo que el dispositivo ya tenía abierto | Sí; lo que llega con el conteo ya cerrado o descartado se pierde, con un aviso a quien contó | Se cuenta en el depósito, donde puede no haber señal (16 · R8.1, R8.5) |
| 16 · Conteos | Crear, renombrar, ordenar y borrar sectores, ponerle el sector a un producto, empezar un conteo, «Revisar y cerrar», descartar, el PDF, «Para contar» y el historial | No | Cambian el stock de todos o se calculan en el servidor (16 · R8.2) |
