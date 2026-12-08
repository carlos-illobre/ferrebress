# Notas del celular · Después de vender y Clientes (capítulos 10 y 13)

Pantallas del bloque «sales-customers» en `phone/`, a 390 × 844, con el kit del celular y los mismos datos
de ejemplo que la computadora (`desktop/<id>/`). Hoy es martes 8/12/2026. Cada pantalla tiene su panel
«Estados» a la derecha para ver los vacíos, las hojas abiertas y los otros clientes; con «Quién entró» se ve
lo que ve el vendedor (Tomás, sin «Ver lo que no se vendió», «Cargar listas», «Administrar clientes» ni
«Devolver saldo a favor»).

| Id | Pantalla | Capítulo y pantalla | Dónde está en el menú |
|---|---|---|---|
| `today-sales` | Ventas del día, con «Cambiar o devolver» adentro | 10 · pantallas 4 y 5 | Vender → pestaña |
| `quotes` | Presupuestos | 10 · pantalla 6 | Vender → pestaña |
| `customer-orders` | Pedidos de clientes | 10 · pantalla 7 | Vender → pestaña |
| `not-sold` | Lo que no se vendió | 10 · pantalla 8 | Negocio → pestaña |
| `free-items` | Ítems libres | 10 · pantalla 9 | Catálogo → pestaña |
| `customers` | Clientes, con «Dar de alta» adentro | 13 · pantallas 1 y 3 | Negocio → pestaña |
| `customer` | La ficha, con Cobrar, el resumen, Recordar y Unir adentro | 13 · pantallas 2, 4, 5 y 7 | Se abre desde Clientes |
| `to-remember` | Para recordar | 13 · pantalla 6 | Se abre desde Clientes |

## Para el kit (lo tiene que hacer quien arma el kit)

- **Registrar los 8 ids en `phone/ready.js`.** `FB.go` solo navega a los ids que están ahí, y yo no podía
  tocarlo. Mientras tanto, `customers/customers-data.js` los suma a `window.FB_READY` (un bloque de cuatro
  líneas al principio, con su comentario). Cuando estén registrados, se borra.
- **La hoja de Cobrar del piloto (`phone/charge/`) necesita cuatro opciones más**, que hoy agrego por fuera
  desde `SC.charge` (en `customers/customers-data.js`):
  - `title`: hoy dice siempre «Cobrar»; para un presupuesto o un pedido conviene «Cobrar el pedido
    N.º 0091». Lo cambio después de abrirla, tocando su `h2`.
  - `head` (algo arriba del total): la nota de la seña ya descontada o de los precios que cambiaron, y el
    recuadro «Llevar a Vender» (10 · R17.8, R18.8). Lo inserto al principio del cuerpo.
  - `noAccount`: la seña de un pedido no se cobra en cuenta corriente (10 · R18.4). Hoy lo escondo con la
    clase `no-account` y una regla de CSS en `sc.css`.
  - `unpaid` en la forma de cuenta: la hoja arma sola la lista de ventas impagas (tres si la deuda pasa de
    $ 85.000, una si no), así que para Construcciones Medina muestra una venta que no es la suya. Tendría
    que recibir las ventas impagas del cliente (están en `CUSTOMERS.get(id).unpaid`).
- **Al cerrarla sin cobrar, la hoja dice «Volviste a la venta…»**, también cuando se abrió desde un
  presupuesto, un pedido o la lista de clientes, donde no hay venta. Propongo que el texto lo pase quien
  la abre, o que diga «No se cobró».
- **Piezas que conviene pasar al kit**, porque las usan las ocho pantallas y otros bloques las van a
  necesitar (están en `customers/sc.css` y en `window.SC`):
  - la barra de abajo con buscador y botón (`sc-pb`), como la de Productos;
  - los filtros que se corren (`sc-chips`) y el contador de la lista (`sc-count`);
  - el renglón con número a la izquierda, importe a la derecha y marcas debajo (`sc-row`);
  - los resúmenes de arriba que filtran al tocarlos, con la «i» que explica (`sc-stats`, `stat .info`);
  - la cabecera de una página de detalle con su rótulo chico (`dh`, `dh .kicker`) y el pie de dos
    botones parejos (`pf`);
  - los renglones de un comprobante (`mini-line`), las cuentas (`kv`), la historia (`history`), las
    opciones en tarjeta (`choice`) y los pasos (`steps`, `step-title`);
  - el punto de color de cada medio de pago (`mp`), que el kit tiene como color pero no como pieza;
  - `SC.page`: una página entera con su «…» arriba a la derecha.
- **La vuelta de una página entera mide 96 px** (`.page-head .side`): «Presupuestos» o «No se vendió» se
  partían en dos líneas. En `sc.css` la dejo crecer cuando la página no tiene título; conviene que el kit
  lo haga siempre.
- **Faltan íconos** que usé en la computadora: `clipboard-plus` y `search-x`. Usé `plus` y `search`.

## Por pantalla: lo que conviene que Carlos mire

### Ventas del día (`today-sales`)

- Arriba, el total del día con ventas, promedio y ganancia; la barra de los medios de pago con sus
  importes; y lo devuelto, lo anulado y los cobros de cuenta corriente. Cada número se toca y explica cómo
  sale.
- El vendedor ve solo lo que cobró él, con el aviso arriba, y no ve la ganancia.
- Cada venta ocupa la pantalla. Abajo están «Mandar la factura» y «Cambiar o devolver»; lo demás va al
  «…»: corregir, reintentar la factura, emitirla con fecha de hoy, marcar hecho y anular.
- «Cambiar o devolver» es una hoja entera con tres pasos: qué vuelve, qué se lleva y la diferencia. El
  botón de abajo dice qué va a pasar («Devolver $ 4.500 en efectivo», «Cobrar $ 3.200»). Conviene probarla
  con una mano.

### Presupuestos (`quotes`)

- Los filtros llevan su número.
- Al abrir uno vencido, cada renglón que cambió de precio lo dice («Hoy $ 19.000 · + 1.000»), y abajo
  aparece «Con los precios de hoy».
- «Cobrar» va arriba y a lo ancho, con el importe que se va a cobrar. Debajo están WhatsApp y «Llevar a
  Vender».
- Cobrar abre la hoja del piloto, que avisa si los precios cambiaron y tiene arriba «Llevar a Vender» por
  si el cliente quiere sumar algo.

### Pedidos de clientes (`customer-orders`)

- Pendientes, llegaron y sin retirar filtran al tocarlos. Los pedidos van del más viejo al más nuevo y el
  prometido vencido se marca en rojo.
- En el pedido abierto, cada renglón muestra cuánto llegó con una barra.
- «Cobrar $ X» cobra solo lo que llegó, con la seña ya descontada, y lo dice arriba de la hoja.
- «Tomar un pedido» es una hoja entera:
  - Los renglones son del catálogo, con sugerencias mientras se tipea, o una descripción libre.
  - El nombre busca entre los clientes guardados.
  - El día prometido viene a una semana y tiene «Sin día».
  - La seña, si se carga, cambia el botón a «Tomar y cobrar la seña de $ X» y abre Cobrar sin cuenta
    corriente.

### Lo que no se vendió (`not-sold`)

- El período va en un control de cuatro: Hoy, Semana, Mes y Rango…; el rango se elige en una hoja.
- Cada renglón muestra cuántas veces se pidió, en grande a la derecha, y su motivo principal.
- Al abrir uno se ven sus veces, unidades, último precio y «Cada vez».
- «Pasar a para comprar» se pide con «Encargar compras» y tiene «Deshacer».
- En una descripción libre, abajo aparece «Juntar con…», que se elige en tarjetas, y en el «…» está
  «Separar».

### Ítems libres (`free-items`)

- Tiene «Por revisar» (con su número) y «Revisados».
- Cada ítem lleva sus dos acciones a lo ancho: «Es este producto…», que abre una hoja con el buscador del
  catálogo, y «Revisado», con «Deshacer».

### Clientes (`customers`)

- «Deben todos» y «A favor» filtran al tocarlos; la «i» explica la cuenta cliente por cliente.
- Debajo está «Para recordar», con cuántos están atrasados y cuánto suma lo vencido.
- La lista va de la A a la Z, con un solo saldo, «Atrasado N días» y «Cobrar» en el renglón, para quien
  tiene «Cobrar cuentas».
- El DNI o CUIT no se muestra en el renglón (no entra en el celular), pero se puede buscar por él con
  «Ver clientes».
- «Dar de alta» (el botón oscuro de abajo) es una hoja entera:
  - Avisa en el momento si el nombre o el teléfono ya existen.
  - Comprueba el CUIT mientras se tipea.
  - Sin conexión no se abre, y dice que el alta rápida de Vender sí anda.
- Sin conexión aparece «Saldos de las 12:40, lo último que se supo».

### La ficha (`customer`)

- Arriba, siempre: el teléfono, las marcas y el saldo grande, que explica cómo se forma; luego «Resumen» y
  «Recordar». Sin teléfono, «Recordar» pasa a «Falta el teléfono» y lleva a Datos.
- «Cobrar · debe $ X» va abajo, a mano del pulgar, y es lo único que anda sin conexión.
- Las partes (Cuenta, Datos, Pagos, Saldo a favor y Compras) van en una tira que se corre.
  - El vendedor ve las que le da «Ver clientes».
  - Saldo a favor aparece solo si hubo alguno.
- En Cuenta, primero las ventas impagas (lo que más se mira); después, cuánto tiene la deuda por
  antigüedad, y al final la configuración de la cuenta corriente.
- El resumen de cuenta es una página entera, con lo que va a llevar el PDF.
- Unir es una hoja entera con pasos: los datos de los dos, uno al lado del otro en tarjetas, y «La unión
  no se deshace».
- En el «…» están Unir con…, Dar de baja, Reactivar y Borrar sus datos.

### Para recordar (`to-remember`)

- Tarjetas en lugar de una tabla: cuánto debe, cuánto está atrasado y desde hace cuántos días, con
  «Recordar» y «Cobrar» a lo ancho. Tocar el nombre abre la ficha.
- Después de mandar el recordatorio queda «Le recordaste hoy a las 12:52».

## Reglas que me parecieron malas para el celular (las respeté igual)

- **La ficha tiene demasiadas cosas para un celular (13 · pantalla 2).** Cinco partes, la cuenta corriente
  con límite y descuento, la deuda anterior, anular pagos, devolver saldo, unir, dar de baja y borrar.
  - Lo ordené para que lo de todos los días (saldo, Cobrar, Recordar) esté arriba y lo demás, más abajo o
    en el «…».
  - **Propuesta:** en el celular, la configuración de la cuenta corriente y Unir, Dar de baja y Borrar
    podrían quedar solo en la computadora, como pasa con otras tareas de administración. El vendedor no
    las usa en el mostrador.
- **En Datos, cada campo se guarda solo al cambiarlo, sin «Guardar» (13 · R1.8).** En el celular, «salir del campo» pasa
  sin querer: al cerrar el teclado, al correr la pantalla.
  - **Propuesta:** en el celular, editar los datos en una hoja con «Guardar».
- **El día prometido de un pedido es opcional y sin día «no vence nunca» (10 · R18.2).** Un pedido sin día
  queda abierto para siempre y nadie lo reclama. En la maqueta viene a una semana, con «Sin día» al lado.
  - **Propuesta:** que sea obligatorio, con una semana de arranque.
- **La seña no puede ir en cuenta corriente (10 · R18.4)**, pero la hoja de Cobrar no sabe esconder un
  medio de pago.
  - **Resuelto:** la hoja de Cobrar del kit ya tiene la opción de esconder un medio de pago.
- **Corregir una venta (10 · R14)** es una hoja con cantidades y un cobro de la diferencia. En el celular es
  mucho para hacer con el cliente esperando.
  - **Propuesta:** en el celular, solo anular y volver a vender, y corregir en la computadora.
- **Lo que no se vendió tiene cuatro períodos y cinco motivos (10 · R19.4).** En 390 px los motivos se
  corren de costado, y el «Rango…» pide fechas a mano.
  - **Propuesta:** en el celular, solo Hoy, Semana y Mes, y el rango en la computadora.
