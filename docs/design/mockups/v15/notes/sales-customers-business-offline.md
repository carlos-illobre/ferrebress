# Versión 1.5 · Vender, Clientes, el negocio y la caja, y sin conexión

Bloque de los capítulos 10 (menos `sale`, `charge` y `send-invoice`), 13, 14 y 15 (menos
`offline-sign-in`). Cada pantalla parte de la de la versión 1, con la piel del kit y las decisiones del
piloto (`../design-notes.md`). Están en la computadora y en el celular.

## Lo común del bloque

- **El pie de cada lista** dice solo cuántas hay, chico y apagado. El orden de la lista y los atajos
  pasaron al «?» o a «Las teclas a la vista». Así quedó también Catálogo en el piloto.
- **Los números de arriba que filtran** (Pedidos de clientes, Clientes) son píldoras blancas y
  chicas. El color va solo en el número, y la elegida lleva el borde violeta. En el celular pasa
  lo mismo con `.sc-stats`.
- **Los avisos** (`.notice`) dicen el hecho en una línea, y el porqué va en un «?» a la derecha.
  Ejemplos: «Factura pendiente: ARCA no contestó», «Sin retirar desde el 05/11».
- **La acción de la pantalla es la única turquesa:** Cobrar en un presupuesto, en un pedido y en
  la ficha del cliente; Cerrar la caja; Nuevo gasto; «Es este producto…» en Ítems libres. Lo que
  sigue en frecuencia va en botones lila suave (`btn-soft`) y lo demás, en botones lisos.
- **Cómo va el negocio** (`overview/business.js`, que usan las seis pestañas):
  - la barra del período muestra solo la fecha, y contra qué se compara va en un «?»;
  - la comparación con el año pasado va más chica y apagada que la del período anterior;
  - el subtítulo de cada tabla pasó a un «?» al lado del título;
  - en lo que va aparte, el porqué pasó a un «?» al lado del rótulo.

### Piezas armadas acá, para pasar al kit

1. **Reubicar la píldora de las pestañas cuando carga la letra.** Es un bloque al final de
   `customers/customers-data.js`, `cash-register/cash.js` y `overview/business.js`, en los dos
   dispositivos. Kanit cambia el ancho de las pestañas después de que el marco ubicó la píldora, y
   la píldora quedaba corrida, sobre todo en las pantallas con miga (la ficha del cliente, Para
   recordar). Habría que pasarlo a `placeInk()` del kit, con `document.fonts.ready`.
   - En «Próximamente» (`desktop/soon/`) pasa lo mismo y no lo toqué.
   - De paso, `overview/business.js` tenía el ajuste de la tinta de la versión 1 (`scaleX`), que
     en la 1.5 deformaba la píldora. Lo pasé a ancho y `translateX`, como el kit.
2. **El desplegable dentro de una tarjeta con números** (`.day-more` en Ventas del día y
   `.media-card` en Caja): un `details.disclosure` que, abierto, ocupa todo el ancho de la tarjeta.
   Recuerda en la sesión si se dejó abierto.
3. **`.stats.compact` como píldoras** (en `customers/sales-customers.css` y `customers/sc.css`):
   podría ser una variante del kit, `.stat-pills`.

## Por pantalla

### Ventas del día (`today-sales`, con Cambiar o devolver)

**Tarea:** encontrar una venta ya cobrada y hacer algo con ella.

- **A la vista:**
  - el total vendido, las ventas, el promedio y la ganancia, en una tarjeta baja;
  - el buscador y la lista;
  - la venta abierta, con su total en 30 px.
- **Se guardó:**
  - en el desplegable «Medios y aparte», lo cobrado con cada medio, lo devuelto, lo anulado y los
    cobros de cuenta corriente;
  - la historia de la venta, en «Lo que le pasó · N»; queda abierta si le pasó algo;
  - en «?», por qué no se corrige con la caja cerrada, el plazo de cambios y qué pasa con una
    factura pendiente, un reintegro o algo «Sin mandar».
- **Se achicó:**
  - «Mandar la factura» y «Cambiar o devolver» son lila suave; «Corregir» y «Anular» son lisos
    (Anular, en rosa);
  - el buscador dice «Buscá una venta», y con qué datos busca va en el «?».

### Presupuestos (`quotes`)

**Tarea:** encontrar un presupuesto y cobrarlo.

- **A la vista:** el buscador, las pastillas de estado (las pide la regla) y la lista. En el
  presupuesto abierto, «Cobrar» en turquesa y grande.
- **Se guardó:** en «?», que no reserva stock, qué pasa al cobrar uno vencido o con un producto
  dado de baja, y que el convertido no se edita.
- **Se achicó:** «Llevar a Vender» y «Mandar» son lila suave; «PDF», «Editar» y «Borrar» son lisos.
  En el celular, cada renglón de la lista dice solo cuántos renglones tiene y hasta cuándo vale.

### Pedidos de clientes (`customer-orders`)

**Tarea:** ver qué llegó y cobrarlo o avisar.

- **A la vista:**
  - Pendientes, Llegaron y Sin retirar, como píldoras que filtran;
  - el buscador y la lista;
  - en el pedido abierto, «Cobrar» en turquesa.
- **Se guardó:** en «?», qué significa «Sin retirar», que lo que llegó está apartado, que el
  atrasado está en «Para comprar», cómo se descuenta la seña, y el orden de la lista.
- **Se achicó:** los avisos, a una línea («Sin retirar desde el 05/11», «Llegó todo (…) · avisado»).

### Lo que no se vendió (`not-sold`)

**Tarea:** ver qué se pidió y no había, y pasarlo a comprar.

- **A la vista:** el período, los motivos, la lista y, en el grupo abierto, «Pasar a para comprar».
- **Se guardó:** en «?», el orden de la lista. El texto de la vacía quedó en una línea.
- **En el celular** sumé la pastilla «Motivo», a la vista y al lado de la hora. En la versión 1
  estaba solo en «…», y 10 · pantalla 8 la pide a la vista. Sigue también en «…».

### Ítems libres (`free-items`)

**Tarea:** decir a qué producto corresponde cada ítem libre.

- **A la vista:** «Por revisar / Revisados», la lista y, en el renglón elegido, «Es este producto…»
  en turquesa.
- **Se guardó:** la línea «Anotar el producto no cambia la venta…», en un «?», y los atajos del pie.

### Clientes (`customers`, con Dar de alta)

**Tarea:** encontrar un cliente.

- **A la vista:** el buscador grande, los filtros y la lista, con el saldo en color.
- **Se achicó:**
  - lo que deben todos y lo que tienen a favor, como píldoras que filtran;
  - «Cobrar» de cada renglón, en lila suave;
  - en el celular, «Para recordar» es una fila baja que dice solo cuántos atrasados hay.
- **Se sacó del renglón** «Cuenta corriente · sin límite», que la regla no pide en la lista y se ve
  en la ficha. El orden y que los dados de baja no se ven van en «?».

### La ficha del cliente (`customer`, con Cobrar una cuenta, el resumen y Unir)

**Tarea:** ver cuánto debe y cobrarle.

- **A la vista:**
  - el saldo grande (34 px) con lo atrasado debajo;
  - «Cobrar», en turquesa: arriba a la derecha en la computadora y abajo, a todo lo ancho, en el
    celular;
  - las partes.
- **Se guardó:**
  - «Resumen» y «Recordar», en «…» de la ficha, como pide el teclado de 13 · pantalla 2. Antes
    eran botones al lado de «Cobrar».
  - En «?», qué es la cuenta habilitada, cómo se guardan los datos y para qué sirve el saldo a
    favor.
- **Se achicó:** el nombre no se repite en la tarjeta (ya es el título) y «cliente desde» va apagado.

### Para recordar (`to-remember`)

**Tarea:** mandarle el recordatorio a cada atrasado.

- **A la vista:** lo atrasado y la lista, con «Recordar» en lila suave en cada uno.
- **Se guardó:** desde cuántos días se cuenta el atraso (de Administración), en un «?»; los atajos
  del pie, afuera.
- **Se achicó:** «Cobrar» de cada renglón es liso y la tarjeta del celular es más baja.

### Caja (`cash-register`, con Retiro, gasto e ingreso, y el ajuste)

**Tarea:** anotar lo que entra y sale, y cerrar la caja.

- **A la vista:** «Debería haber en efectivo» en 44 px, Retiro, Gasto e Ingreso, «Cerrar la caja»
  en turquesa y la lista de movimientos.
- **Se guardó:**
  - los medios electrónicos, en el desplegable «Medios electrónicos»;
  - «Se cuenta a ciegas», en dos palabras y con «?»;
  - el aviso de quien no ve los totales («El cajón está tapado») y los de «sin cerrar» y «Sin
    mandar», en una línea con «?».
- **Se achicó:** «Ajuste de caja» es un botón liso.

### Cerrar la caja (`close-register`)

**Tarea:** tipear lo contado y seguir.

- **A la vista:** en cada paso, una frase corta y el número. En el paso 1, el total contado grande,
  en 36 px.
- **Se guardó:**
  - en la computadora, la ayuda por billete y moneda, plegada en «Contar por billete y moneda»;
    se abre sola si ya se usó;
  - la explicación de cada paso, el corte y lo de «a ciegas», en «?»;
  - los subtítulos de cada paso, en el costado.

### Cierres (`register-closings`, con el cierre y el ajuste de caja)

**Tarea:** encontrar un cierre y abrirlo.

- **Cambió poco:** la lista ya era la tarea. Se acortaron la vacía y el encabezado del celular, y
  «Lo que se saca no es un retiro» pasó a un «?» en el cierre.
- **El cierre** sigue mostrando todo lo que pide 14 · R8.3 (ver abajo).

### Resumen, Ventas, Compras, Inventario, Gastos y Para el contador (`overview`, `business-sales`, `business-purchases`, `inventory`, `expenses`, `accountant`)

**Tarea:** ver de un vistazo cómo va el negocio en el período.

- **A la vista:** los números grandes, en Kanit de 34 px, y la comparación con el período anterior.
- **Resumen:** el resumen en palabras muestra la primera frase; las demás, en «N más». Antes era un
  bloque violeta de cinco renglones.
- **Gastos:** «Nuevo gasto» es la acción turquesa.
- **Para el contador:** la aclaración de la cuenta aproximada queda a la vista, en una línea,
  porque la pide la regla. Que la liquidación la hace el contador va en «?».
- **Se guardó:** contra qué se compara, el subtítulo de cada tabla y el porqué de lo que va aparte.

### Sin conexión (15)

No tiene pantallas propias en este bloque. `offline-settings` vive en Configuración, que es de otro
bloque; las marcas «Sin mandar» y «En revisión» (`offline-marks`) ya están en las listas de la
versión 1 (Ventas del día, Clientes, Caja) y se mantuvieron.

## Lo que en la documentación frena el minimalismo

1. **Las dos comparaciones de cada número (14 · R10.2).** En la computadora, cada número lleva la
   comparación con el período anterior y con el año pasado: son dos renglones con su pastilla,
   en cada tarjeta.
   - **Lo que hice:** dejé las dos y apagué la del año pasado.
   - **Propuesta:** que en la computadora sea como en el celular, la del año pasado al tocar el
     número.
2. **Los medios electrónicos de la caja abierta (14 · pantalla 1).** La regla los muestra junto a
   lo esperado.
   - **Lo que hice:** los guardé en un desplegable.
   - **Propuesta:** que la regla diga «a un toque» en vez de «a la vista».
3. **El cierre guardado (14 · R8.3)** pide doce cosas en la misma hoja: lo contado, los recuentos,
   el fondo, los movimientos, los medios, el posnet, los reintegros, lo que llegó después y los
   ajustes.
   - **Lo que hice:** las dejé todas.
   - **Propuesta:** arriba lo contado, lo esperado y la diferencia; el resto, en desplegables
     cerrados, salvo los que piden algo (reintegros sin hacer, posnet sin comparar).
4. **Lo que va aparte en Ventas del día (10 · R12.2)** pide lo devuelto, lo anulado y los cobros de
   cuenta corriente arriba, con el total.
   - **Lo que hice:** van en el desplegable «Medios y aparte».
   - **Propuesta:** que la regla acepte «a un toque».
5. **Las pastillas de estado de Presupuestos, «a la vista en la computadora» (10 · R17.7).** Son
   cinco pastillas con número al lado del buscador.
   - **Propuesta:** un solo selector «Sin convertir ⌄».
6. **La aclaración de la cuenta aproximada (14 · R16.4)** tiene que verse siempre. La acorté a una
   línea.
   - **Propuesta:** que la regla pida «que diga que es aproximada», y lo que no cuenta, en la ayuda.
7. **El filtro por motivo en el celular (10 · pantalla 8).** La regla lo pide a la vista y la
   versión 1 lo tenía en «…».
   - **Lo que hice:** sumé una pastilla «Motivo».
   - **Pregunta:** ¿alcanza con «…»?
8. **El teclado de la ficha del cliente:** «Resumen» y «Recordar» van en «Otras cosas», según
   13 · pantalla 2. Lo seguí. Si Carlos los quiere a la vista, vuelven como botones lisos al lado
   de «Cobrar».
