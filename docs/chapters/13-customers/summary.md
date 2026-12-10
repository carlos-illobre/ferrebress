# 13 · Clientes: resumen

Los clientes guardados, su cuenta corriente, su saldo a favor y lo que deben. Reglas completas en [rules.md](rules.md).

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** el capítulo entero, cualquiera que use Clientes, con sus permisos, salvo sin
conexión («Trabajar sin conexión»); quien no tiene «Atajos de teclado» (Zócalo 13) hace todo con el
mouse (R13; 02 · R9.2).

## Lo decidido hasta ahora

### La ficha

- **El nombre es lo único obligatorio.** Opcionales: teléfono, DNI o CUIT, condición frente al IVA,
  razón social, domicilio, correo y una nota.
- **El alta rápida,** desde la venta, pide nombre y teléfono y la hace cualquiera con «Vender» (10).
  Lo demás se completa en la ficha.
- **Para una factura A,** al tipear el CUIT los datos se traen del padrón de ARCA y el cliente queda
  guardado (10).
- **Dos clientes pueden llamarse igual:** avisa si ya hay uno con el mismo nombre o teléfono. El CUIT
  no se repite.
- **Cambiar datos, habilitar la cuenta corriente y poner el límite y el descuento** pide «Administrar
  clientes».
- **El descuento del cliente** es un porcentaje fijo en su ficha, que se aplica solo a los precios
  calculados al elegirlo en la venta (10): no toca el precio a mano, los ítems libres ni los
  servicios. Un descuento de la venta va sobre lo que queda, uno sobre otro, y para el tope cuenta
  solo ese extra.

### La cuenta corriente

- **Un cliente nuevo no la tiene:** se habilita a mano, con un límite de deuda opcional. Pasarse del
  límite avisa sin frenar y solo lo hace quien tiene «Vender sobre el límite» (10).
- **Quitarle la cuenta a un cliente que debe** se puede: no compra más en cuenta corriente y sigue
  debiendo.
- **Una cuenta está «atrasada»** desde los días que fija Administración (06), de arranque 30, contados
  desde la venta impaga más vieja. Venderle a un cliente atrasado avisa sin frenar.
- **La antigüedad de la deuda** se ve en días y repartida en «hasta 30», «31 a 60» y «más de 60»,
  tramos fijos; la de la «Deuda anterior» cuenta desde que se cargó.
- **La deuda que ya estaba en el cuaderno** se carga como una «Deuda anterior» por cliente, con su
  fecha y su importe: no lleva factura y no mueve stock ni caja. La carga quien tiene «Administrar
  clientes», y la mal cargada se anula con un motivo; si ya tenía pagos, lo pagado pasa a las demás
  ventas impagas y lo que sobra queda a favor.

### Los pagos

- **Se cobran** en la ficha del cliente y desde Vender, con «Cobrar cuenta». Cobra quien tiene «Cobrar
  cuentas corrientes».
- **Con varios medios,** como una venta, y sin recargos ni descuentos por medio de pago: el pago baja
  la deuda por lo que se paga. Entra en la caja del día con su medio (14).
- **Se aplica a la deuda total,** cancelando primero las ventas más viejas; se pueden elegir ventas
  puntuales.
- **Lo que supera la deuda** queda como saldo a favor.
- **El recibo** es un PDF (no es factura), con lo pagado y el saldo que queda, que se manda por
  WhatsApp con un toque.
- **Un pago mal cargado** se deshace con «Deshacer»; después se anula con motivo, con el permiso de
  cobrar, y la deuda vuelve. Si fue en efectivo y esa caja ya se cerró, se compensa con un ajuste en
  la caja abierta (14); si fue con un medio electrónico, antes o después del cierre, lleva un tilde
  de «hecho», como los reintegros. Un pago cuyo excedente quedó como saldo a favor y ya se usó no se anula.

### El saldo a favor

- **Queda siempre en la ficha de un cliente** y se usa como el medio de pago «Saldo a favor» (10).
- **No vence.**
- **Un cliente no debe y tiene saldo a favor a la vez:** el saldo se aplica solo a la deuda y queda
  un único número.
- **Se devuelve en efectivo** con «Devolver saldo a favor», y sale de la caja (14). Si el cliente tiene
  saldo de un cambio sin la venta, devolverlo abre una anomalía (R8.4, R12.2).

### Reclamar

- **El resumen de cuenta** es un PDF con el saldo, las ventas impagas (fecha, factura e importe) y los
  pagos del período, que se manda por WhatsApp con un toque. El período se elige; de arranque, desde
  la última vez que la cuenta quedó en cero.
- **«Para recordar»** lista los atrasados; cada uno tiene un botón que abre WhatsApp con un mensaje
  armado y el resumen. Nada sale solo.

### Duplicados, baja y datos personales

- **Unir dos clientes** pide «Administrar clientes»: se elige cuál queda, y ventas, pagos, deuda,
  saldo, pedidos y presupuestos pasan a ese. Se confirma antes y no se deshace.
- **Un cliente no se borra: se da de baja.** Si tiene deuda o saldo, avisa y deja hacerlo, y queda en
  el filtro «Dados de baja con deuda o saldo». No aparece en ninguna lista (la de clientes, «Para
  recordar», al elegir cliente en la venta) salvo en ese filtro, ni se le vende en cuenta corriente.
  Aunque esté atrasado, no cuenta en «Atrasados» ni en «Para recordar»; su deuda sí suma en el total
  que deben los clientes. Se lo puede reactivar.
- **Quien vende no tiene «Ver clientes»:** ve solo el nombre, el teléfono y el saldo. El domicilio, el correo, las notas y las
  compras del cliente se ven con «Ver clientes».
- **Si un cliente pide que se borren sus datos** y no tiene deuda ni saldo, con «Administrar clientes»
  se borran sus datos personales, también de sus presupuestos, sus pedidos y sus ventas sin factura,
  y sus ventas quedan a nombre de «Cliente borrado». Las facturas ya emitidas no cambian.

### Permisos (02)

- **Clientes trae:** «Administrar clientes», «Ver clientes», «Cobrar cuentas corrientes» y «Devolver
  saldo a favor». Al instalar, todos van al Administrador (Zócalo 02 · R7.4). «Vender en cuenta corriente»
  y «Vender sobre el límite» son de Vender (10).
- **Resumen y recordatorio** los manda quien tiene «Cobrar cuentas corrientes» o «Administrar
  clientes».

### Sin conexión (15)

- **Se ve el último saldo conocido,** con su hora. Los pagos se cobran sin conexión y se mandan al
  volver; el que llega después del cierre de su caja cuenta en esa caja (14). El alta rápida
  funciona; si al volver ya existía un cliente con ese teléfono, va a las anomalías como posible
  duplicado. Cambiar datos y habilitar la cuenta necesitan conexión.

### Quién hizo qué (05) y anomalías (06)

- **Se anotan** las altas, los cambios de datos, habilitar o quitar la cuenta, el límite, el
  descuento, la «Deuda anterior» y su anulación, los pagos y sus anulaciones, el saldo devuelto, las
  uniones, las bajas, las reactivaciones y los borrados.
- **Los datos personales, una sola lista** (R12.3): del cliente, el nombre, el teléfono, el DNI o
  CUIT, la razón social, el domicilio, el correo y la nota; del proveedor, su CUIT, su razón social,
  su nota y el contacto de su vendedor. Quién hizo qué guarda qué dato cambió, sin los valores; la
  captura los tapa, con el saldo; la copia sin conexión lleva solo el nombre, el teléfono y el CUIT
  (excepción, por la factura A); a una IA conectada sale solo el nombre.
- **Van a las anomalías:** pasarse del límite, la venta sin conexión sobre el límite y el posible
  duplicado.

### Las pantallas

- **Negocio → Clientes:** la lista, que se busca por nombre, teléfono o CUIT, con los filtros «Con
  deuda», «Atrasados», «Con saldo a favor» y «Dados de baja», excluyentes (uno por vez), y arriba el total que deben y el total
  en saldo a favor; y «Para recordar».
- **La ficha:** los datos; el saldo con su cuenta; las ventas, los pagos, los presupuestos y los
  pedidos; lo que más compra; y «Cobrar», a la vista, y «Resumen» y «Recordar», en el «…» de la ficha. En
  la computadora, con «Atajos de teclado», Alt + D, U, F, P y M van a Datos, Cuenta, Saldo a favor, Pagos y Compras, y Alt + C cobra. En el celular, lo secundario
  (configurar la cuenta, Unir, Dar de baja y Borrar) va en «Otras cosas» de la ficha.
- **Desde Vender:** elegir el cliente, el alta rápida y «Cobrar cuenta».

## Lo que falta decidir

De Clientes, nada.
