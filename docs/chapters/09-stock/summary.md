# 09 · Stock: resumen

Cuánto hay de cada producto, cómo se corrige a mano, lo fallado y la anomalía de lo que se vendió
sin estar inventariado. Reglas completas en [rules.md](rules.md).

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** el capítulo entero, cualquiera que use Stock, con sus permisos; quien no tiene «Conteos» no cuenta y corrige el stock a mano, y ve los sectores igual (R11.2); quien no tiene «Atajos de teclado» (Zócalo 13) hace todo con el mouse (R11; 02 · R9.2).

## Lo decidido hasta ahora

### Cómo arranca

- **Cada producto arranca «sin contar»,** que no es lo mismo que 0: venderlo no genera la anomalía «no
  inventariado». Pasa a tener un número con su primer conteo (16) o ajuste.
- **Un producto «sin contar» que recibe una compra** (11) sigue «sin contar» y muestra cuánto entró y
  desde cuándo. No entra en «stock bajo» hasta que se cuenta.

### Qué se ve

- **El stock lo ve cualquiera con sesión,** como los precios.
- **Al vender y en el Catálogo** se ve la cantidad con su unidad en cada resultado de la búsqueda, en
  el renglón de la venta y en la ficha, con las marcas «sin contar», «N apartados» y «stock bajo». El
  aviso de que no alcanza cuenta solo el stock libre: lo que no está apartado.
- **La pantalla de stock muestra solo cantidades;** lo que vale el stock está en «Cómo va el negocio»
  (14). Los productos van agrupados por sector, como se recorre el depósito, y dentro de cada uno en
  orden alfabético; los «Sin sector», al final.
- **Unidades y cantidades:** cada producto tiene su unidad (un., kg, m o L); por unidad, enteras; en
  kg, hasta dos decimales; en m y L, hasta uno (07 y 10).
- **Sector:** un producto puede tener un sector («Estante 4»), que se ve en la ficha y al venderlo.
  Los sectores los define Conteos (16). El stock es uno solo por producto.

### Lo que mueve el stock

- **La venta nunca se frena por stock:** si se vende más de lo que hay, el stock queda en 0 y la
  diferencia va a las anomalías como «no inventariado» (10).
- **No mueven stock** el ítem libre ni los servicios; los presupuestos no lo reservan (10).
- **Un combo** descuenta el stock de sus componentes (10).
- **Lo devuelto o cambiado vuelve al stock,** salvo que esté fallado; anular devuelve lo que la venta
  había descontado (10).
- **Lo apartado para un pedido** se puede vender o ajustar igual, con un aviso; si no queda para el
  pedido, el pedido vuelve a «Pendiente» o a «Llegó en parte», y lo pierde primero el pedido más
  nuevo (10).

### Corregir el stock a mano

- **Dos acciones en la ficha:** «Hay N», que dice cuántas hay y deja que el sistema calcule la
  diferencia, y «Sacar N», para una rotura, un regalo, el uso del local o una devolución al
  proveedor. «Sacar N» por más de lo que hay se rechaza y ofrece «Hay N»; en un producto «sin
  contar» se anota y el producto sigue «sin contar».
- **El motivo** se elige de una lista: «Conté y hay otra cantidad» (solo en «Hay N»), «Rotura», «Robo
  o pérdida», «Uso del local», «Regalo», «Fallado» y «Devolución al proveedor» (los dos, solo en
  «Sacar N») y «Otro». La nota es opcional, y obligatoria solo con «Otro».
- **Ajusta quien tiene «Ajustar stock»;** al instalar, el Administrador (Zócalo 02 · R7.4).
- **Un ajuste grande** (más del porcentaje y de la cantidad que fija Administración, 06; de arranque,
  más del 50 % y más de 10 unidades, las dos a la vez) se guarda igual y además va a las anomalías.
- **«Hay N» no cuenta como conteo** para «Para contar» (16).
- **Se deshace** con «Deshacer», como cualquier cambio de un dato (07); después, con otro ajuste.
- **«Hay N» y «Sacar N» llevan textos cortos** en la computadora y en el celular, con lo que
  explica en su ayuda «?» (00), se abran desde donde se abran.
- **Los ajustes necesitan conexión.** Sin conexión se ve el último stock conocido, con su hora; la
  copia del catálogo para vender sin conexión trae el stock de ese momento (15).

### Fallados

- **Lo fallado no vuelve al stock:** queda en la lista «Fallados», con su proveedor, para reclamarle
  (11). Llega ahí lo que devuelve un cliente (10), lo que llega roto en una compra (11) y lo que se
  encuentra en el estante, con el motivo «Fallado» de «Sacar N». Toma el proveedor en uso del
  producto, y se puede cambiar.
- **Un fallado se cierra,** con «Ajustar stock», como «Lo cambió el proveedor», y lo nuevo entra al
  stock; como «Lo pagó el proveedor», con su nota de crédito (11), que no aparece mientras la
  aplicación no tenga Compras; o como «Se descartó». Los dos últimos no mueven stock. Queda quién lo
  cerró.
- **Se puede cerrar una parte:** de 3 fallados, el proveedor cambia 2 y queda 1 abierto.
- **Un fallado cerrado no se reabre,** salvo que se anule la nota de crédito que lo cerró (11).

### La anomalía «no inventariado» (06)

- **Una sola anomalía abierta por producto,** que va sumando las unidades y las ventas.
- **Se cierra sola** cuando el producto se cuenta (16) o se le hace un «Hay N». Desde la anomalía se
  hace ese «Hay N» con un toque, o se la marca revisada con una nota.
- **Anular una venta que la había generado** devuelve al stock solo lo que la venta había descontado;
  la anomalía resta esas unidades y, si queda en cero, se cierra sola.

### Stock bajo

- **Cada producto puede tener un mínimo,** opcional, cargado a mano por quien tiene «Cambiar los
  datos de un producto» (07). Con el stock libre (lo que hay menos lo apartado) por debajo del
  mínimo, se marca «stock bajo». Cuánto pedir lo sugiere Compras (11).
- **Se ve** con el filtro «Stock bajo» y un número en Depósito; no hay avisos que lleguen solos.

### Productos que cambian

- **Cambiarle la unidad a un producto con stock** lo deja «sin contar»; si tenía apartados, avisa. Se
  cambia aunque haya pedidos o conteos abiertos con él: conservan su cantidad, marcada «en la unidad
  anterior».
- **Un producto dado de baja con stock** sigue vendiéndose (10) y aparece en el filtro «Dados de baja
  con stock»; al llegar a 0, deja de aparecer al buscar (07). Uno dado de baja y «sin contar» no
  aparece al buscar, salvo que haya recibido compras.
- **Al unir dos duplicados** (07) el stock se suma en el que queda (si alguno estaba «sin contar», el
  unido queda «sin contar»); al separarlos, se dice cuánto se lleva el que sale, y lo que no se dice
  queda «sin contar». El que sale no hereda el mínimo; el unido queda con el mínimo del principal o,
  si no tiene, con el del otro.
- **Cuando un artículo pasa a otro proveedor,** el stock no pasa solo: pasa al unirlos como
  duplicados. Mientras tanto, el viejo queda en «Dados de baja con stock».

### La historia (05)

- **La base guarda solo el stock de hoy** (constitución, V). Cada cambio de stock va a Quién hizo qué
  con el producto, el antes y el después, el motivo y lo que lo causó (venta, compra, ajuste,
  devolución, anulación, conteo, fallado); lo de una venta va dentro de la acción de la venta.
- **«Historia del stock»,** en la ficha del producto, muestra cada cambio, quién lo hizo, cuándo y
  por qué. La ve quien ve el stock.

### Las pantallas

- **Depósito → Stock:** la lista con la cantidad y los filtros «Stock bajo», «Sin contar», «Con
  apartados» y «Dados de baja con stock», buscando por texto o escaneando; en la computadora, la
  tarjeta de stock del producto abierto se ve al costado, con la pantalla dividida como en Productos,
  y la lista sigue a la vista.
- **En la ficha:** «Hay N», la acción principal, «Sacar N», «Sector y mínimo» plegado, con los dos
  valores en su resumen, y la historia.
- **Depósito → Fallados.**

## Lo que falta decidir

Nada.
