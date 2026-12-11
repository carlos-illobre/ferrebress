# Qué necesita internet

Qué funciona sin conexión y qué no. **Cada módulo actualiza esta tabla en su paso 1.**

«Sin conexión» vale solo en un dispositivo, celular o computadora, que tiene prendido «Trabajar sin
conexión» en su Configuración (15 · R5), y hasta el tope de horas desde su último contacto con
el servidor (15 · R4.3); qué se puede hacer sin conexión en la ferretería, en 15 · R4.1. Un dispositivo
que no lo prendió necesita internet para todo: sin conexión, la pantalla se pone gris y solo deja salir
o mandar un aviso de error o de mejora (12 · R4.1).

| Módulo | Qué | Sin conexión | Por qué |
|---|---|---|---|
| 00 · La aplicación | El marco, el menú y la luz de conexión | Sí | Hacen falta para lo que sí anda sin conexión |
| 00 · La aplicación | Ver lo pendiente por enviar | Sí | Es lo que está en el dispositivo |
| 00 · La aplicación | Buscar y aplicar una versión nueva | No | La versión nueva está en el servidor |
| 00 · La aplicación | El manual | No | No ocupa lugar en el dispositivo |
| 00 · La aplicación | Avisar que algo salió mal | Se guarda y sale al volver la conexión | No se pierde el aviso |
| 01 · Entrar | Entrar (Google, huella, con el celular) | No | Lo verifica el servidor |
| 01 · Entrar | Seguir trabajando con la sesión abierta | Sí | La sesión no vence en el dispositivo mientras se lo use |
| 01 · Entrar | Salir | Sí | El servidor cierra la sesión al volver la conexión |
| 03 · Celular y computadora | Vincular y desvincular | No | El servidor presenta a los dos y guarda el vínculo |
| 03 · Celular y computadora | El espejo, ya conectados | Sí, mientras siga la conexión directa por el Wi-Fi, también si el celular apagó la pantalla unos minutos | Los dos se hablan sin pasar por internet; si la directa se corta, no se vuelven a encontrar hasta que vuelva |
| 04 · Configuración | Ver y cambiar las preferencias del dispositivo | Sí | Se guardan en el dispositivo |
| 04 · Configuración | Lo tuyo: tus dispositivos, cerrar, quitar, «Se me perdió» y el nombre del dispositivo | No | Está en el servidor; sin conexión se ve gris lo último que se vio, con «Reintentar» |
| 05 · Quién hizo qué | Consultar lo que hizo cada persona | No | El registro está en el servidor |
| 06 · Administración | Ver y cambiar los ajustes para todos | No | Están en el servidor y valen para todos; sin conexión se ve gris lo último que se vio, con «Reintentar» |
| 06 · Administración | Ver y revisar las anomalías, también «Hecho sin conexión» | No | Están en el servidor; sin conexión se ve gris lo último que se vio, con «Reintentar» |
| 06 · Administración | Ver y cambiar la clave de la IA, los modelos, el tope y los interruptores | No | Están en el servidor; la IA es un servicio de afuera (06 · R13.1) |
| Todos · La IA | Todo lo que usa Claude: leer una lista, el chat con la IA, los duplicados, buscar con una foto y leer la foto de un comprobante | No | Claude es un servicio de afuera: el servidor le habla en `api.anthropic.com`, que tiene que estar permitido en la red del servidor (constitución, XIV; 06 · R13) |
| 07 · Catálogo | Buscar un producto para vender, recibir o contar, con su precio y su stock | Sí, en la copia del catálogo, que dice de cuándo es: sin costos, y con las fotos que el dispositivo ya había mostrado (15 · R6.2, R6.4) | Buscar precios es atender el mostrador; la copia lleva lo mínimo |
| 07 · Catálogo | La pantalla Catálogo: la lista, la ficha, cambiar datos, márgenes y fotos, leer un código para cargarlo | No | El catálogo vive en el servidor y lo que se cambia vale para todos; sin conexión se ve gris lo último que se vio, con «Reintentar» (07 · R6.2) |
| 07 · Catálogo | El proveedor en uso, Duplicados, unir, separar, la historia de un producto y buscar con una foto | No | Están en el servidor, y buscar con una foto usa la IA (07 · R16.4) |
| 08 · Listas de precios | Ver los proveedores, sus listas y sus productos; subir, aplicar y descartar una lista | No | Están en el servidor y cambian los costos de todos; sin conexión se ve gris lo último que se vio, con «Reintentar» |
| 08 · Listas de precios | Leer una lista con la IA, el chat con la IA, cargar ofertas, la lista propia y la cotización del dólar | No | Están en el servidor y cambian los precios de todos; la IA es un servicio de afuera |
| 08 · Listas de precios | Vender con el precio de oferta | Sí: la copia trae el precio de oferta con su fecha de fin, y el normal (08 · R13.12) | Que una oferta valga también sin conexión |
| 09 · Stock | Ver el stock de un producto | Sí, el de la copia, con su hora (09 · R1.5) | Es lo último que el dispositivo conoció; lo vendido y recibido sin conexión mueve el stock al llegar (09 · R4.9) |
| 09 · Stock | Ajustar («Hay N», «Sacar N»), cerrar un fallado, cambiar un mínimo y ver la historia del stock | No | Ajustar cambia un número que vale para todos y lo tiene que ver el servidor en el momento |
| 10 · Vender | Vender, cobrar con cualquier medio (también en cuenta corriente) y dejar en espera | Sí, hasta el tope de horas (15 · R4.3) | El mostrador no para; el servidor revisa al volver (10 · R8) |
| 10 · Vender | Anular, corregir y cambiar una venta que el dispositivo tiene | Sí | Es atender al cliente; si otro dispositivo tocó la misma venta, se aplica lo que llega primero al servidor y lo otro va a «Hecho sin conexión», donde lo decide una persona (15 · R8.3) |
| 10 · Vender | Anotar «No llevó» | Sí; pasarlo a «Para comprar» y mirar «Lo que no se vendió», no | Se anota en el momento, con el cliente adelante; lo demás está en el servidor |
| 10 · Vender | La factura de una venta hecha sin conexión | La venta sí; la factura se emite sola al volver, con la fecha de la venta, o con la del día si ARCA ya no acepta esa (10 · R10.8) | La emite ARCA; no hay talonario en papel |
| 10 · Vender | Cambiar un margen, buscar con una foto, «Pasar a la caja», una devolución sin llevarse otra cosa, el cambio sin la venta, los presupuestos, los pedidos de clientes, mandar la factura, traer los datos del padrón, «Ventas del día» de los demás y «Lo que no se vendió» | No | Cambian o leen cosas que están en el servidor o en un servicio de afuera (10 · R8.6) |
| 11 · Compras | Recibir mercadería a mano, sin pedido | Sí | Es atender al proveedor; el stock y la comparación con la lista los resuelve el servidor al llegar (11 · R11) |
| 11 · Compras | Lo recibido sin conexión: el stock, la comparación con la lista, el comprobante repetido y lo apartado para clientes | Se resuelven al llegar; lo que el servidor rechaza va a «Hecho sin conexión» | Los tiene que ver el servidor (11 · R11.3) |
| 11 · Compras | La foto de un comprobante, «Para comprar», los pedidos, recibir contra un pedido, dar de alta un proveedor, unir una factura a sus remitos, corregir, anular, los pagos, las notas de crédito, sus anulaciones y la deuda | No | Están en el servidor; leer la foto usa la IA (11 · R11.4) |
| 12 · Mejoras y errores | Mandar un aviso | Se guarda y sale al volver la conexión, en cualquier dispositivo, tenga o no «Trabajar sin conexión» (12 · R4.1) | No se pierde el aviso |
| 12 · Mejoras y errores | Ver los avisos, contestar y atenderlos | No | Están en el servidor; sin conexión se ve gris lo último que se vio, con «Reintentar» |
| 13 · Clientes | Elegir un cliente y ver su saldo | Sí, en la copia de los clientes, con la hora del saldo (13 · R11.1) | Hace falta para vender en cuenta corriente y cobrar |
| 13 · Clientes | Cobrar un pago y dar de alta un cliente con el alta rápida | Sí | Es atender al cliente; el recibo se manda cuando el pago llegó al servidor, y un alta cuyo teléfono ya existía va a las anomalías (13 · R11.2, R11.4) |
| 13 · Clientes | Cambiar datos, habilitar o quitar la cuenta, el límite, el descuento, cargar o anular la «Deuda anterior», anular un pago, devolver saldo a favor, el resumen, el recordatorio, unir, dar de baja, reactivar y borrar datos | No | Es administrar: vale para todos y lo tiene que ver el servidor (13 · R11.5) |
| 14 · Números del negocio | Anotar retiros, gastos e ingresos de la caja | Sí | Pasan en el mostrador; se mandan solos al volver, y el que llega después del cierre de su caja cuenta en esa caja, como las ventas y los cobros (14 · R3.4, R7.4, R7.7) |
| 14 · Números del negocio | Cerrar la caja | Sí, contando: lo esperado y la diferencia se ven cuando el cierre llega al servidor (14 · R4.10) | La caja se cierra a la hora de cerrar; lo esperado depende de lo que cobraron los demás |
| 14 · Números del negocio | Anular un movimiento, el ajuste de caja, la comparación con el posnet y ver los cierres | No | Cambian o leen lo que está en el servidor (14 · R3.7) |
| 14 · Números del negocio | Resumen, ventas, compras, inventario, ganancia, gastos, lo que no rota y lo del contador | No | Se calculan en el servidor; sin conexión se ve gris lo último que se vio, con su hora (14 · R9.6) |
| 15 · Sin conexión | Entrar con la huella en el celular con «Trabajar sin conexión» prendido | Sí, hasta las horas que fija Administración desde el último contacto (de arranque, 24) | El celular verifica la huella y el servidor lo confirma al volver la conexión |
| 15 · Sin conexión | Prender «Trabajar sin conexión» y bajar o poner al día la copia | No | La copia viene del servidor; sola se baja solo por Wi-Fi (15 · R5.5, R6.5) |
| 15 · Sin conexión | Trabajar sin conexión: todo lo que esta tabla marca «Sí» | Sí, en el celular y en la computadora, hasta las horas que fija Administración desde el último contacto (de arranque, 24) | Pasado el tope hace falta que el servidor vuelva a ver el dispositivo (15 · R4.3) |
| 15 · Sin conexión | Entrar a la computadora | No: se sigue solo con la sesión que ya estaba abierta | La computadora no tiene huella propia (15 · R5.2, R5.4) |
| 15 · Sin conexión | Mandar lo hecho | Sale solo apenas vuelve la conexión, también con datos móviles | Hasta entonces vive en el dispositivo, cifrado (15 · R7) |
| 15 · Sin conexión | Aceptar o rechazar lo «Hecho sin conexión» | No | Es una anomalía y está en el servidor (15 · R11) |
| 16 · Conteos | Contar en un conteo que el dispositivo ya tenía abierto | Sí; lo que llega con el conteo ya cerrado o descartado se pierde, con un aviso a quien contó | Se cuenta en el depósito, donde puede no haber señal (16 · R8.1, R8.5) |
| 16 · Conteos | Crear, renombrar, ordenar y borrar sectores, ponerle el sector a un producto, empezar un conteo, «Revisar y cerrar», descartar, el PDF, «Para contar» y el historial | No | Cambian el stock de todos o se calculan en el servidor (16 · R8.2) |
| 17 · Procesos | Ver, dibujar y publicar procesos | No | No es el trabajo de todos los días (17 · R1.5) |
| 17 · Procesos | Bajar como imagen o PDF lo último que se vio de un proceso | Sí | El archivo se arma en el dispositivo con lo que ya estaba en pantalla (17 · R1.5, R5.8) |
| 19 · Conectar una IA | Que una IA conectada use la aplicación | Sí, aunque el negocio no tenga internet: la IA va al servidor (19 · R10.1) | La IA se conecta al servidor, no al dispositivo |
| 21 · Atajos de teclado | Usar los atajos | Sí, con lo último que bajó la computadora (21 · R5.8) | Son de la persona y la computadora guarda una copia |
| 21 · Atajos de teclado | Cambiar los atajos | No | Son de la persona en todas sus computadoras y se guardan en el servidor (21 · R5.7, R5.8) |
