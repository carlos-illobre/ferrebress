# 13 · Clientes: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista es intercambiable y se cambia sin tocar la lógica (constitución, «Cómo se trabaja»). Las
reglas están en [rules.md](rules.md); acá se nombran por su número.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md).

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (Zócalo 00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (Zócalo 13; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado.
- **Los estados de siempre:** cargando (Zócalo 00 · R7); sin conexión (lo último que se supo, con su hora;
  lo que necesita conexión, gris, R11.5); sin permiso (Zócalo 00 · R1.8; Zócalo 02 · R7.7); y vacía (su título y la acción; la
  explicación en «?», Zócalo 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.7).
- **Lo que no se puede usar no se ve:** cada acción aparece solo para quien tiene su permiso (R1.2).
- **Cada importe dice de dónde sale** al tocarlo (R5.8, R8.5).

## 1. Negocio → Clientes

La lista de clientes.

**Muestra:**

- Arriba, el total que deben todos los clientes y el total en saldo a favor. Cada uno filtra la
  lista al tocarlo; tocarlo de nuevo saca el filtro (R1.10).
- Un buscador por nombre, teléfono o CUIT, que filtra mientras se escribe (R1.9).
- Los filtros «Con deuda», «Atrasados», «Con saldo a favor» y «Dados de baja»; este último, con la
  opción «con deuda o saldo» (R10.4). Son excluyentes: uno por vez (R1.10).
- Los clientes, en orden alfabético, cada uno con su nombre, su teléfono y su saldo, que es un
  único número: lo que debe, lo que tiene a favor o nada (R8.6); y la marca «Atrasado» con los días
  de lo más viejo (R5.5).
- El acceso a «Para recordar», con cuántos atrasados hay, sin los dados de baja (pantalla 6; R10.3).

**Se puede:**

- Abrir un cliente (pantalla 2).
- Dar de alta un cliente, con «Administrar clientes» (pantalla 3). «Dar de alta» está a la vista,
  sin letra, además de en «Otras cosas» de la pantalla (Zócalo 00 · R2.14).
- Cobrarle a un cliente desde su renglón, con «Cobrar cuentas corrientes» (pantalla 4).

**Vacía:** sin clientes, dice que un cliente se guarda al venderle (el alta rápida) o desde acá,
según los permisos de quien mira. Un filtro sin resultados dice cuál es y ofrece sacarlo.

**Sin conexión:** la lista del dispositivo que tiene «Trabajar sin conexión», con el saldo y su hora
(R11.1); en los demás, gris con lo último que se vio y «Reintentar».

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para ir al buscador y para cobrarle al cliente elegido;
↑ ↓ recorren los clientes sin sacar el cursor del buscador; Enter abre el elegido. En «Otras cosas» de la
pantalla, dar de alta, «Para recordar» y los filtros («Con deuda», «Atrasados», «Con saldo a favor»
y «Dados de baja»).

## 2. La ficha del cliente

Todo lo de un cliente. Se llega desde la lista, desde «Para recordar», desde una venta o desde una
anomalía.

**Muestra, en partes:**

- **Arriba, siempre:** el nombre, el teléfono y el saldo, con la marca «Atrasado» si corresponde; y
  si está dado de baja o es «Cliente borrado».
- **Datos** (con «Ver clientes»): DNI o CUIT, condición frente al IVA, razón social, domicilio,
  correo y nota (R2.1).
- **Cuenta:** si tiene la cuenta corriente habilitada; el límite y cuánto le queda; el descuento; las
  ventas impagas, de la más vieja a la más nueva, con fecha, factura, importe, lo que falta y sus
  días; la «Deuda anterior», si tiene, con sus días contados desde que se cargó (R5.7), y la anulada, a la vista como anulada, con su motivo (R6.4);
  y la antigüedad repartida en «hasta 30», «31 a 60» y «más de 60» (R5.7). Un cliente sin la cuenta
  habilitada que debe muestra igual su deuda (R5.9).
- **Saldo a favor,** si tiene, con sus sumas y restas, también lo que se aplicó solo a una deuda
  (R8.5, R8.6).
- **Pagos:** cada uno con su fecha, su importe, sus medios, quién lo cobró y a qué ventas se aplicó;
  los anulados, a la vista como anulados, con su motivo (R7.8).
- **Compras** (con «Ver clientes»): sus ventas, sus presupuestos y sus pedidos, cada uno con acceso a
  verlo (10); y «Lo que más compra» (R2.7).

**Se puede:**

- «Cobrar», con «Cobrar cuentas corrientes» (pantalla 4).
- «Resumen» y «Recordar», con «Cobrar cuentas corrientes» o «Administrar clientes», desde el «…»
  («Otras cosas») de la ficha, en el celular y en la computadora (pantalla 5, R2.6, R9.4).
- Mandar de nuevo el recibo de un pago y anular un pago, con su motivo (R7.7, R7.8). El pago con
  medio electrónico anulado después del cierre de su caja dice qué hacer afuera y lleva el tilde
  de «hecho» (R7.9). Si el saldo a
  favor que dejó el pago ya se usó, dice que no se puede anular y por qué (R7.11).
- «Devolver saldo a favor», con ese permiso: propone todo el saldo y deja cambiar el importe (R8.4).
- Con «Administrar clientes»: cambiar cada dato, que se guarda al cambiarlo con «Deshacer» (R1.8);
  habilitar o quitar la cuenta corriente, con el aviso de lo que debe si se la quita con deuda, y
  poner el límite (R5.1, R5.2, R5.9); poner el descuento (R4.1); cargar la «Deuda anterior» y
  anularla, con su motivo y, si ya tenía pagos, viendo antes a dónde va lo pagado (R6.4); «Unir con…» (pantalla 7); «Dar de baja», con el aviso de lo que
  debe o tiene (R10.4); «Reactivar», en un cliente dado de baja (R10.8); y «Borrar sus datos», con
  su confirmación o con el motivo por el que no se puede (R10.6, R10.7).

**Los avisos en el lugar:** nombre o teléfono que ya tiene otro cliente, con cuál es (R2.2); CUIT
repetido o que no vale (R2.3, R2.4); límite o descuento que no vale (E28, E31).

**Sin conexión:** se ven el nombre, el teléfono, el CUIT, el saldo con su hora, el límite y el
descuento; se puede cobrar; todo lo demás, gris (R11).

**Atajos de arranque (computadora, con «Atajos de teclado»):** seis letras fijas: una para cada parte, Alt + D (Datos), Alt + U
(Cuenta), Alt + F (Saldo a favor), Alt + P (Pagos) y Alt + M (Compras), y Alt + C para «Cobrar». Lo demás está en «Otras cosas» de la ficha (Zócalo 00 · R2.14): «Resumen»,
«Recordar», «Devolver saldo a favor» y, con «Administrar clientes», habilitar o quitar la cuenta
corriente, poner el límite, poner el descuento, cargar la «Deuda anterior», «Unir con…», «Dar de
baja» o «Reactivar», y «Borrar sus datos». En «Otras cosas» de cada pago, mandar de nuevo el recibo y
anularlo; en el de la «Deuda anterior», anularla. Los datos se cambian llegando a cada uno con Tab,
en la parte Datos. «Cargar deuda anterior» y «Devolver saldo a favor», cada uno con su permiso, están
además a la vista en la ficha, sin letra (Zócalo 00 · R2.14).

**Celular:** a la vista, lo de arriba (el nombre, el teléfono y el saldo), las partes y «Cobrar».
Lo secundario va en «Otras cosas» de la ficha: configurar la cuenta corriente (habilitarla o quitarla, el
límite, el descuento y la «Deuda anterior»), «Unir con…», «Dar de baja» o «Reactivar» y «Borrar sus
datos», junto con «Resumen», «Recordar» y «Devolver saldo a favor». Se puede lo mismo que en la
computadora, con los mismos permisos (Zócalo 00 · R1.5). Los datos se cambian en la parte Datos y se
guardan al cambiarlos, con «Deshacer», igual que en la computadora (R1.8).

## 3. Dar de alta un cliente

Dos entradas, con la misma lógica y distinto largo.

- **El alta rápida, desde la venta** (R3.1): nombre y teléfono, sin salir de la venta. Si ya hay un
  cliente con ese nombre o ese teléfono, lo muestra con «Usar este» y «Es otro» (R3.2). Al guardar,
  el cliente queda elegido en la venta. La hace quien tiene «Vender». Funciona sin conexión (R11.4).
- **El alta completa, desde Negocio → Clientes:** el nombre y, si se quiere, los demás datos (R2.1),
  con los mismos avisos de repetido. Pide «Administrar clientes» y conexión.

En la venta, tipear un CUIT para una factura A trae los datos del padrón y guarda al cliente sin
pasar por ninguna de las dos (R3.3); esa parte de la pantalla es de Vender (10).

**Atajos de arranque (computadora, con «Atajos de teclado»):** Enter guarda; Esc cierra sin guardar.

## 4. Cobrar una cuenta

Se abre con «Cobrar» en la ficha o en la lista, y con «Cobrar cuenta» en Vender, que primero pide
elegir al cliente. No sale de la pantalla donde se abrió. Es el mismo diálogo que Cobrar una venta
(10 · pantalla 2), en su forma de cuenta: los mismos medios y las mismas piezas, con lo de abajo en
lugar de los renglones.

**Muestra:** el cliente, lo que debe y sus ventas impagas, de la más vieja a la más nueva.

**El recorrido:**

1. El importe: de arranque, toda la deuda; se cambia (R7.2).
2. Si se quiere, se eligen las ventas que se pagan; si no, se cancela lo más viejo primero (R7.4).
3. Los medios de pago, como en una venta: uno o varios, viendo lo que falta, y «Paga con» para el
   vuelto en efectivo (R7.3). No hay recargos ni descuentos.
4. Si el importe supera la deuda, dice cuánto queda como saldo a favor (R7.6).
5. «Cobrar». Queda el pago hecho, con «Deshacer» (R7.8) y «Enviar recibo» (R7.7).

**Sin conexión:** se cobra igual; el pago queda «Sin mandar» y el recibo se manda cuando llegó
(R11.2).

**Atajos de arranque (computadora, con «Atajos de teclado»):** el mismo de cobrar una venta (10): Enter cobra, Esc cierra.

## 5. El resumen de cuenta

Se abre con «Resumen» en la ficha.

**Muestra:** el período, de arranque desde la última vez que la cuenta quedó en cero (R9.2), y lo
que va a llevar el PDF: el saldo, las ventas impagas y los pagos del período (R9.1).

**Se puede:** cambiar el período; ver el PDF; y mandarlo por WhatsApp con un toque, al teléfono del
cliente o a uno tipeado en el momento. Necesita conexión.

## 6. Para recordar

Los clientes atrasados. Se llega desde Negocio → Clientes y desde «Cómo va el negocio» (14).

**Muestra:** cada cliente atrasado con su nombre, su teléfono, lo que debe, cuánto de eso está
atrasado y los días de lo más viejo, del que más días lleva al que menos (R9.3). Los dados de baja
no están (R10.3).

**Se puede:** «Recordar» en cada uno, que abre WhatsApp con el mensaje armado y el resumen (R9.4);
sin teléfono, dice que falta. Abrir la ficha. Cobrarle, con «Cobrar cuentas corrientes».

**Vacía:** dice que no hay nadie atrasado.

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren la lista; Enter abre la ficha; letras fijas para «Recordar»
y para «Cobrar» en el renglón elegido.

## 7. Unir dos clientes

Se abre con «Unir con…» en la ficha o desde la anomalía «Posible cliente duplicado», con
«Administrar clientes».

**El recorrido:**

1. Se busca el otro cliente, como en la lista.
2. Se ven los dos, lado a lado en la computadora y uno debajo del otro en el celular, con sus datos,
   su deuda y su saldo, y se elige cuál queda (R10.1).
3. Se ve qué pasa del otro (cuántas ventas, pagos, pedidos y presupuestos), qué datos vacíos se
   completan (R10.2) y cómo quedan la deuda y el saldo, en un único número (R8.6).
4. Se avisa que la unión no se deshace, y se confirma con un botón que dice lo que va a pasar
   («Unir: queda Juan Pérez»). Después de unir no hay «Deshacer» (R10.1).

## 8. Elegir un cliente en la venta

La pantalla es de Vender (10); acá va lo que tiene que mostrar de un cliente.

- Al buscar: nombre, teléfono y saldo de cada uno; los dados de baja no aparecen (R10.3).
- Al elegirlo: su saldo; su descuento, aplicado a los precios calculados (R4.2), y el descuento de
  la venta, si hay, sobre lo que queda (R4.3); el aviso «Atrasado», con cuánto debe y de hace
  cuánto (R5.6); y, si la venta va en cuenta corriente y se pasa del límite, por cuánto, y que
  hace falta «Vender sobre el límite» para quien no lo tiene (R5.3).
- «Cuenta corriente» entre los medios de pago, solo si tiene la cuenta habilitada (R5.1, R5.9).
- «Saldo a favor» entre los medios de pago, solo si tiene (R8.3).
- «Cliente nuevo», que abre el alta rápida (pantalla 3), y «Cobrar cuenta» (pantalla 4).

## Lo que se agrega a otras pantallas

- **Administración** ([capítulo 06](../06-administration/screens.md)): el ajuste de los días desde
  los que una cuenta está atrasada (R5.5), y las tres anomalías de este capítulo en la pantalla de
  anomalías (R12.2).
- **La caja** (14): los cobros de cuenta corriente, el «Saldo a favor devuelto» y el «Ajuste de
  caja» de un pago anulado después del cierre (R7.5, R7.9, R8.4).
