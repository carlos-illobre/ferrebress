# Notas del bloque «después de vender y clientes» (v1, computadora)

Pantallas hechas, de los capítulos 10 y 13. Cada carpeta tiene su `screenshot.png`:

- **Del 10:** `today-sales` (con el diálogo `return-exchange` adentro), `quotes`, `customer-orders`,
  `not-sold` y `free-items`.
- **Del 13:** `customers` (con el diálogo `new-customer` adentro) y `customer`. `customer` tiene
  adentro `collect-account`, la hoja `account-statement` y el diálogo `merge-customers`.
  También `to-remember`.

**Para que se pueda navegar**, `desktop/ready.js` tiene que sumar `today-sales`, `quotes`,
`customer-orders`, `not-sold`, `free-items`, `customers`, `customer` y `to-remember`. No lo toqué
porque lo editan otros diseñadores. Mientras no estén, los enlaces entre estas pantallas igual
andan: van por la dirección del archivo.

Lo que quedó afuera:

- `pick-customer` y el alta rápida, que ya estaban hechos en `sale`.
- Nada más del bloque.

Hoy es martes 8/12/2026 y el negocio es «Ferretería El Tornillo». Todos los datos son inventados:
los teléfonos son 11 5555-01xx y 221 555-01xx, y los CUIT y DNI no son de nadie. El CUIT del negocio
en el resumen es 30-00000000-0.

## Lo que agregué fuera de cada pantalla

Todo vive en `desktop/customers/`, porque lo usan varias pantallas del bloque:

- `sales-customers.css` tiene las piezas que comparten las pantallas:
  - La lista con el detalle al lado (`.split`, `.detail`).
  - Los resúmenes de arriba más bajos (`.stats.compact`, `button.stat` que filtra).
  - Las líneas de un comprobante (`.mini-line`) y de una cuenta (`.kv`).
  - El punto de color de cada medio de pago (`.mp.pay-*`), siempre el mismo.
  - La historia de algo (`.history`), el paso a paso (`.steps`), las opciones en tarjeta
    (`.choice`) y la tabla apretada (`.table.tight`).

  Está armado solo con los tokens del kit.
- `send-whatsapp.js` (`FB.openWhatsApp`) es el mismo diálogo de «Mandar la factura», pero para lo
  que no es factura: presupuesto, aviso de pedido, recibo, resumen y recordatorio. Tiene el
  teléfono editable (que no se guarda), la vista previa del mensaje, «Bajar el PDF» (Alt B) y
  «Abrir WhatsApp» (Alt W). Sin conexión queda gris.
- `customers-data.js` tiene los catorce clientes de la maqueta, con sus ventas impagas, el atraso
  y la antigüedad ya calculados, `collect()` (Cobrar una cuenta) y `sendReceipt()`. Los primeros
  cinco son los mismos que los de `sale`.

**Cambios en `desktop/charge/` (es de otro diseñador).** Para que «Cobrar una cuenta» use el mismo
`FB.openCharge` con las reglas del 13, toqué `charge.js` y `charge.css`:

- **El modo `account` ahora tiene:**
  - El importe editable, que arranca en toda la deuda (R7.2, Alt I).
  - La lista de ventas impagas, de la más vieja, con un tilde para elegir cuáles se pagan; si no se
    elige ninguna, se cancela lo más viejo (R7.4).
  - El aviso de lo que queda a favor si se paga de más (R7.6).
  - «Cuenta corriente» no aparece como medio.
- **`onCharged` además recibe** `applied` (cuánto fue a cada venta) y `credit`.
- **Una opción nueva, `backLabel`,** para el texto del botón de cerrar. Desde la ficha dice «Cerrar
  sin cobrar»; desde la venta sigue diciendo «Volver a la venta».

Es compatible con lo que ya llamaba `sale`: «Cobrar» en la venta y «Cobrar cuenta» desde la venta
abren sin errores en la consola. Lo comprobé abriéndolos después de los cambios.

## Lo que Carlos tiene que mirar

### Ventas del día (`today-sales`)

- **La lista y el detalle:** la lista va a la izquierda y la venta abierta a la derecha (R12.4).
  Arriba están los números del día. Cada número abre su cuenta: total, ventas, promedio, ganancia,
  devuelto, anulado y cobros de cuenta corriente. Debajo, una barra por medio de pago.
- **«Otro día»** y la búsqueda, que busca en todos los días.
- **Quien vende ve solo sus ventas, sin totales.** Probalo con Estados → Quién entró → Vendedor.
- **En el detalle, cada acción aparece solo si corresponde:**
  - Factura (F), Cambiar o devolver (D), Corregir (G, solo con la caja abierta) y Anular (N).
  - «Reintentar» o «Emitir con la fecha de hoy» en la factura rechazada (T).
  - «Hecho» en lo que hay que hacer afuera (M).
- **Estados:** hoy, ayer (con la caja cerrada) y sin ventas. `?open=return` abre «Cambiar o
  devolver» y `?open=nosale` abre el cambio sin la venta.
- **Cambiar o devolver** tiene tres columnas: lo que vuelve, lo que se lleva y la diferencia.
  - La devolución propone primero el efectivo, sin pasarse de lo pagado con cada medio.
  - Se puede dejar como saldo a favor, con un alta rápida si no es cliente.
  - El botón dice lo que va a pasar.

### Presupuestos (`quotes`)

- **Filtros:** «Sin convertir» de arranque (Alt 1 a Alt 5) y búsqueda (Alt B).
- **Uno vencido** muestra el precio de hoy y la diferencia en cada renglón.
- **Acciones:** convertir en venta (V), mandar por WhatsApp (W), PDF (D), editar (E) y borrar con
  «Deshacer» (X).

### Pedidos de clientes (`customer-orders`)

- **Los tres números de arriba** (pendientes, llegaron y sin retirar) filtran la lista (Alt 1 a
  Alt 3).
- **El selector** Abiertos / Retirados / Cancelados / Todos.
- **La lista va del más viejo al más nuevo.** El día prometido vencido va en rojo.
- **El detalle:**
  - Cada renglón con lo que llegó y lo que falta.
  - La seña, y qué precio vale al retirarlo.
  - Los avisos de «llegó», «sin retirar» y «prometido vencido».
- **Acciones:**
  - Convertir en venta lo que llegó (V).
  - Avisar por WhatsApp (A).
  - Cancelar (X): explica que la seña queda a favor y que, si no era cliente, se lo da de alta.
- **«Tomar un pedido» (Alt T)** tiene:
  - Renglones del catálogo o con descripción libre.
  - Nombre o cliente guardado, y teléfono obligatorio.
  - Día prometido como dd/mm, que se valida.
  - Seña opcional, que se cobra con `FB.openCharge({mode: "deposit"})`.
- **Estados:** `?orders=empty` y `?open=new`.

### Lo que no se vendió (`not-sold`)

- **El período:** Hoy / Esta semana / Este mes (de arranque) / Un rango… (Alt P). Está el filtro
  por motivo (Alt M) y «Actualizar» con la hora (Alt A).
- **Los grupos van de lo más pedido a lo menos.** Lo que no está en el catálogo se agrupa por
  descripción.
- **El detalle** muestra cada vez: cuándo, quién atendía, cantidad, precio y motivo.
- **«Pasar a para comprar»** (Alt C) es solo para quien tiene «Encargar compras». Lo ya pasado dice
  «En para comprar», y lo que no está en el catálogo dice por qué no se puede.

### Ítems libres (`free-items`)

- **«Por revisar» y «Revisados».** Las acciones aparecen solo en la fila elegida, así Alt P y Alt R
  son de una fila sola.
- **«Es este producto…»** busca en el catálogo; Enter elige el primero. **«Revisado»** tiene
  «Deshacer».

### Clientes (`customers`) y el alta (`new-customer`)

- **Arriba,** «Deben todos» y «A favor de los clientes». Cada uno filtra al tocarlo (Alt 1 y Alt 2),
  y su número abre la cuenta cliente por cliente.
- **Filtros:** Con deuda / Atrasados / Con saldo a favor / Dados de baja (Alt 3 a Alt 6). Dados de
  baja tiene «con deuda o saldo».
- **Un único saldo por cliente:** «Debe», «A favor» o «Al día». Al lado, «Atrasado N días» o los
  datos de la cuenta corriente.
- **«Cobrar»** en el renglón; Alt C cobra el elegido.
- **Arriba a la derecha,** «Para recordar» con el número (Alt P) y «Dar de alta» (Alt A).
- **Quien vende** busca por nombre y teléfono, sin ver el CUIT ni los botones.
- **Sin conexión,** dice de qué hora son los saldos.
- **El alta** tiene todos los datos:
  - Avisa si ya hay alguien con ese nombre o teléfono, con «Ver su ficha», y deja seguir.
  - Comprueba el CUIT (el dígito verificador y que no se repita).
  - Valida el DNI y el correo.
  - `?open=new` lo abre.

### La ficha del cliente (`customer`, `?c=…`)

- **Arriba, siempre:** nombre, teléfono, marcas y el saldo grande. Tocar el saldo explica de dónde
  sale.
- **Las partes van de Alt 1 a Alt 5.** Quien vende ve solo Cuenta, Pagos y Saldo a favor (R2.6).
  - **Cuenta:**
    - El interruptor de la cuenta corriente; si debe, avisa antes de quitarla.
    - Límite y cuánto le queda, o por cuánto se pasó.
    - Descuento.
    - La antigüedad en tres tramos.
    - Las ventas impagas, con la «Deuda anterior» y la anulada (tachada, con su motivo).
    - «Cargar deuda anterior» (Alt D) y «Anular», con motivo y a dónde va lo pagado.
  - **Datos:** se guarda al salir de cada campo, con «Deshacer». Valida en el lugar y avisa de un
    teléfono repetido o un CUIT de otro.
  - **Pagos:**
    - Cada pago dice con qué medios se pagó y a qué ventas se aplicó.
    - Se puede reenviar el recibo.
    - Anular explica el ajuste de caja y lo que hay que hacer afuera (R7.9).
    - Con `?c=dp`, el pago cuyo excedente ya se usó no se anula (R7.11).
  - **Saldo a favor:** cada suma y cada resta, y «Devolver saldo a favor» (Alt E).
  - **Compras:** ventas, lo que más compra, presupuestos y pedidos.
- **Arriba a la derecha:** Cobrar (C), Resumen (R) y Recordar (W). Sin teléfono, el botón dice
  «Falta el teléfono» y lleva a Datos.
- **El «…» (Alt O)** tiene Unir con…, Dar de baja / Reactivar y Borrar sus datos. Borrar se niega
  si debe o tiene saldo a favor.
- **El resumen de cuenta** es una hoja con el período (de arranque, desde que quedó en cero), la
  vista previa del PDF, «Ver el PDF» y «Mandar por WhatsApp».
- **Unir** tiene tres pasos: buscar al otro, elegir cuál queda (lado a lado) y ver cómo queda. Avisa
  que no se deshace, y el botón dice «Unir: queda …».
- **Clientes de ejemplo:**
  - `rq`: atrasado.
  - `ae`: deuda anterior y una anulada, pasada del límite.
  - `oo`: a favor, con CUIT.
  - `dp`: saldo ya usado.
  - `fv`: sin teléfono.
  - `gb`: sin cuenta.
  - `mf`: dada de baja.
- **Para abrir algo de entrada:** `?open=statement|merge|collect|remind`.

### Para recordar (`to-remember`)

- **Los atrasados,** del que más días lleva al que menos, con lo que deben y cuánto está
  atrasado.
- **Recordar (Alt W) y Cobrar (Alt C)** son del renglón elegido. Sin teléfono, dice «Falta el
  teléfono» y ofrece abrir la ficha.
- **Enter abre la ficha.** Hay un estado vacío.

## Reglas que me parecieron malas para el diseño (para que decida Carlos)

1. **Negocio está escondido para quien vende, pero 13 · R1.3 y R9.3 dicen que la lista de clientes
   y «Para recordar» las ve cualquiera con sesión.** El menú del kit pide el permiso «business»
   para toda la parte Negocio, así que el vendedor nunca llega a Clientes. Las pantallas lo dejan
   entrar si abre la dirección. Hay que decidir una de dos cosas:
   - Que Clientes salga de Negocio (por ejemplo, a Vender).
   - Que Negocio muestre solo esa pestaña a quien vende.
2. **Corregir una venta solo con la caja abierta (10 · R14.2)** deja a la persona sin el botón
   apenas cierra la caja, aunque sea un error de tipeo. Lo mostré con una nota que explica qué
   queda por hacer: cambiar, devolver o anular.
3. **Convertir un presupuesto o un pedido «en venta» lleva a Vender** y saca a la persona de la
   lista. Una alternativa es convertirlo en el lugar, con el diálogo de Cobrar.
4. **Demasiados atajos con letra en pantallas cargadas.** La ficha del cliente llega a doce:
   C, R, W, O, 1 a 5, D, E y los del diálogo. Para que no choquen, en las listas los atajos de un
   renglón (Cobrar, Recordar, Revisado) solo existen en el renglón elegido.
5. **«Lo que no se vendió» agrupa lo que no está en el catálogo solo por el texto,** sin acentos ni
   mayúsculas. «tarugo nylon 12» y «tarugo de nylon 12 mm» quedan como dos grupos. Convendría
   poder juntarlos a mano.
6. **El día prometido de un pedido puede quedar vacío (R18).** Con eso, el pedido nunca aparece
   como «vencido» y se olvida. Sugiero proponer de arranque una semana.
7. **Dar de baja deja al cliente en «Deben todos» si debe.** Lo mostré así, con la aclaración en la
   cuenta del número, porque si no el total no cierra con lo que hay que cobrar.
