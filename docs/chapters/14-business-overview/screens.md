# 14 · Números del negocio: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista es intercambiable y se cambia sin tocar la lógica (constitución, «Cómo se trabaja»). Las
reglas están en [rules.md](rules.md); acá se nombran por su número.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md).

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (Zócalo 00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (Zócalo 13; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado.
- **Los estados de siempre:** cargando, con su avance si tarda (Zócalo 00 · R7); sin conexión (gris con lo
  último que se vio, su hora y «Reintentar», R9.6); sin permiso (Zócalo 00 · R1.8; Zócalo 02 · R7.7); y vacía (su título y la acción;
  la explicación en «?», Zócalo 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.5, R9.9).
- **Lo que no se puede usar no se ve:** cada pestaña, cada número y cada acción aparecen solo para
  quien tiene su permiso (R1.2, R9.2).
- **Cada número dice de dónde sale** al tocarlo (Zócalo 00 · R8.1).

## La caja

## 1. Caja: la caja abierta

Aparece solo para quien puede hacer algo en ella: «Mover dinero de la caja», «Ver los cierres de
caja» o «Cerrar la caja» (R1.3); en el celular, como pestaña de Vender.

**Muestra:**

- Desde cuándo está abierta: la fecha y la hora del último cierre. Si no se cerró el día anterior,
  «La caja no se cerró desde el martes 3», bien a la vista (R7.5).
- **Para quien tiene «Ver los cierres de caja»:** cuánto efectivo debería haber, con su cuenta
  (R2.4), y todos los movimientos de la caja abierta, del más nuevo al más viejo: ventas en
  efectivo, cobros de cuenta corriente, reintegros, retiros, gastos, ingresos, pagos a proveedores,
  saldo a favor devuelto y ajustes; y los totales de los medios electrónicos hasta ahora, en un
  desplegable (R8.4).
- **Para quien no lo tiene:** solo los retiros, los gastos y los ingresos de la caja abierta, sin
  ningún total: el cajón tapado, con un texto que dice quién lo puede ver (R1.3).
- De cada movimiento: la hora, qué es, su importe con su signo, su motivo o categoría, quién lo hizo
  y, si corresponde, las marcas «Sin mandar» (R3.4) y «Anulado», con el motivo (R3.7).
- Los movimientos que llegan de otros capítulos llevan a donde se hicieron: la venta (10), el pago a
  proveedor (11), el pago del cliente (13).

**Se puede:**

- «Retiro», «Gasto» e «Ingreso», con «Mover dinero de la caja» (pantalla 2).
- Anular un retiro, un gasto o un ingreso de la caja abierta, con su motivo (R3.7).
- «Ajuste de caja», con «Ajustar la caja», que incluye ver los cierres (pantalla 6, R1.2).
- «Cerrar la caja», con ese permiso (pantalla 3).
- Filtrar los movimientos por tipo y por persona.

**Vacía:** dice que todavía no pasó nada desde el último cierre, y qué se puede anotar.

**Sin conexión:** en el dispositivo que tiene «Trabajar sin conexión» se anotan retiros, gastos e
ingresos, que quedan «Sin mandar»; lo de los demás se ve como estaba en el último contacto, con su
hora (15). «Cerrar la caja» anda, sin lo esperado ni la diferencia (R4.10); anular y «Ajuste de
caja» se ven grises (R3.7).

**Atajos de arranque (computadora, con «Atajos de teclado»):** una letra fija para cada una de «Retiro», «Gasto», «Ingreso» y «Cerrar
la caja»; ← → cambian entre la caja abierta y «Cierres»; ↑ ↓ recorren los movimientos; Enter abre el
elegido. En «Otras cosas» de cada movimiento, anularlo; en «Otras cosas» de la pantalla, «Ajuste de caja» y los
filtros por tipo y por persona.

## 2. Retiro, gasto e ingreso

Se abren desde la pantalla 1, sin salir de ella. Las tres piden lo mínimo:

| | Pide | Regla |
|---|---|---|
| Retiro | El importe y el motivo: «Depósito en el banco», «Retiro del dueño» u «Otro»; con «Otro», una nota | R3.1 |
| Gasto | El importe, la categoría de la lista de gastos (en el celular, con más de 8, de una lista con búsqueda, R14.8) y, si se quiere, una nota | R3.2 |
| Ingreso | El importe y el motivo, escrito | R3.3 |

Un importe que no vale o una nota que falta se dicen en el lugar. Al guardar, el movimiento aparece
en la lista, con «Deshacer» durante 5 segundos (R3.7). Funcionan sin conexión (R3.4).

**Atajos de arranque (computadora, con «Atajos de teclado»):** el cursor arranca en el importe; Enter guarda; Esc cierra sin guardar. En
el celular, el cursor no arranca en la caja de texto (Zócalo 00 · R2.12).

## 3. Cerrar la caja

Un recorrido de pocos pasos, en este orden. Mientras dura no se ve ningún total de la caja (R4.2).

**Sin conexión** (R4.10): solo los pasos 1, 3 y 5, con el aviso de que no hay conexión a la vista en
todos, en el celular y en la computadora. Al guardar, el cierre queda «Sin mandar» y dice
que lo esperado y la diferencia se ven cuando vuelva la conexión.

1. **Contar:** se tipea el total contado. Al lado, la ayuda opcional por billete y moneda: cuántos
   hay de cada uno, y el total se arma solo (R4.3). En el celular, a la vista los cinco billetes de
   mayor valor; el resto, en «Más billetes y monedas».
2. **Ver la diferencia:** aparecen lo esperado, con su cuenta, y «Da justo», «Sobran $ 500» o
   «Faltan $ 1.200» (R4.4). Si hay diferencia: «Volver a contar», que vuelve al paso 1 y deja a la
   vista lo que dio cada recuento (R4.5); y una nota opcional (R4.7). Si la diferencia pasa el tope,
   dice que se guarda igual y que queda para revisar (R4.6).
3. **El fondo:** cuánto queda en el cajón, con el fondo de Administración ya propuesto, y cuánto se
   saca, calculado (R5.1). No deja pasar de lo contado (R5.3).
4. **Los medios electrónicos:** el total y la cantidad de cada medio, lo vendido en cuenta
   corriente, lo pagado con saldo a favor y lo cobrado por cada persona (R6.1). Opcional: tipear el
   total del posnet y lo que entró por transferencia o QR, que dice «coincide», «revisá» o «no
   coincide» (R6.3). Los
   reintegros electrónicos sin el tilde de «hecho», y los pagos de cuenta corriente con medio
   electrónico anulados después del cierre, con acceso a tildarlos para quien puede (R6.4,
   10).
Cada paso tiene «Siguiente», que pasa al otro (R4.1).
5. **Guardar.** Queda el resumen del cierre (pantalla 5), con «Enviar por WhatsApp» (R8.5).

**Se puede:** salir en cualquier paso sin guardar: no hubo cierre (R4.1). Si otra persona cerró
mientras tanto, dice quién y a qué hora (R4.8).

**Atajos de arranque (computadora, con «Atajos de teclado»):** Enter pasa al paso siguiente y, en el último, guarda; Esc vuelve al paso
anterior y, en el primero, sale; Tab recorre los billetes de la ayuda.

## 4. Caja → Cierres

El historial, para quien tiene «Ver los cierres de caja» (R8.2).

**Muestra:** los cierres, del más nuevo al más viejo, cada uno con la fecha, la hora, quién cerró,
lo contado, lo esperado y la diferencia, y las marcas «con ventas que llegaron después» y «con
ajuste».

**Se puede:** filtrar por persona, por fechas y por «con diferencia»; abrir un cierre (pantalla 5).

**Vacía:** dice que todavía no se cerró ninguna caja.

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren los cierres; Enter abre el elegido. Los filtros (por
persona, por fechas y «con diferencia»), en «Otras cosas» de la pantalla.

## 5. El cierre

Un cierre guardado. Lo ve quien lo acaba de hacer, recién guardado, y después quien tiene «Ver los
cierres de caja» (R8.1).

**Muestra** (R8.3): arriba, a la vista, lo contado, lo esperado con su cuenta y la diferencia. Lo
demás, en desplegables cerrados, salvo lo que pide algo (la comparación con el posnet y el banco sin
hacer, los reintegros electrónicos pendientes), que se ve abierto. En el título, a la vista, la
fecha y la hora, quién cerró y desde cuándo cubre. En los desplegables: la nota; los recuentos, con lo que dio cada uno; el fondo que
quedó y lo que se sacó; los movimientos, agrupados por tipo y con su total; los medios electrónicos
y lo cobrado por cada persona; la comparación con el posnet y el banco, o «sin comparar»; los
reintegros electrónicos pendientes; las ventas, los cobros de cuenta corriente y los movimientos que
llegaron después, con cómo queda la diferencia (R7.4, R7.7); y los ajustes posteriores que lo
corrigen (R7.2). Lo que se sacó no lleva motivo ni figura como retiro (R5.4).

**Se puede:** enviar el resumen por WhatsApp, con lo contado, la diferencia y el enlace al PDF
(R8.5); tipear la comparación con el posnet y el banco,
si no se hizo (R6.3); y, con «Ajustar la caja», anotar un «Ajuste de caja» que corrige este cierre
(pantalla 6). Nada del cierre se cambia (R7.1).

## 6. Ajuste de caja

Una hoja que se abre encima, desde un cierre o desde la caja abierta, con «Ajustar la caja» (R7.2).
Esc la cierra sin guardar y deja la pantalla como estaba.

**Pide:** si suma o resta, el importe, el motivo (obligatorio) y el cierre que corrige, ya elegido
si se abrió desde uno. Al guardar, aparece entre los movimientos de la caja abierta, con «Deshacer»,
y el cierre corregido muestra «con ajuste».

El ajuste que deja la anulación de un pago de cuenta corriente (R7.3) o de un pago a un proveedor
(R7.8) aparece solo, sin pasar por esta pantalla.

## Cómo va el negocio

Las seis pestañas comparten, arriba: el período (hoy, esta semana, este mes, este año o un rango,
R10.1), que vale para todas, salvo «Para el contador», que elige el mes, y Gastos para quien solo
tiene «Cargar gastos», que es siempre «este mes» (R14.7); «Actualizar» y de qué hora son los números (R9.5); y, en cada tabla,
«Bajar planilla» (R9.8).

**Atajos de arranque (computadora, con «Atajos de teclado»), en las seis:** ← → cambian de pestaña; Alt + P y después la letra del período (la primera de su nombre);
↑ ↓ recorren las tablas; Enter abre el detalle. «Bajar planilla», a la vista en cada tabla, sin letra, y en su «Otras cosas»
(Zócalo 00 · R2.14);
«Actualizar», en «Otras cosas» de la pantalla.

## 7. Negocio → Resumen

Con «Ver cómo va el negocio».

**Muestra:**

- El resumen en palabras (R10.5).
- El total vendido, la cantidad de ventas y el promedio por venta, cada uno comparado con el período
  anterior y con el mismo período del año pasado. Si el período no terminó, contra los mismos días
  del otro, y dice contra qué días es; «hoy» se compara con ayer hasta la misma hora (R10.2). En la
  computadora y en el celular, a la vista solo la del período anterior; la del año pasado, al tocar
  el número.
- El único gráfico (R9.7): las ventas por día del período contra el anterior y, con «Ver la ganancia», la
  ganancia bruta (R10.4). Sus números se leen también como tabla.
- Con «Ver la deuda con proveedores»: la deuda con proveedores y lo que vence en 7 días (R9.10).
- Con «Ver la ganancia»: la ganancia bruta, los gastos y el resultado; el dinero invertido; y de
  los clientes, el total que deben, lo atrasado y el
  saldo a favor, con un toque para ir a «Para recordar» (R10.6, R15.2).

**Se puede:** tocar cada número para ir a su pestaña o a su detalle.

**Vacía:** sin ventas en el período, lo dice y ofrece elegir otro.

## 8. Negocio → Ventas

Con «Ver cómo va el negocio».

**Muestra:**

- El total, la cantidad y el promedio por venta, con sus comparaciones; y lo devuelto, aparte
  (R11.1 a R11.3).
- El reparto por medio de pago, por persona, por día de la semana y por hora, cada uno en su tabla
  (R11.1, R11.5). Una barra fina en cada fila puede mostrar su parte: no cuenta como gráfico (R9.7).
- «Lo que más se vende»: el ranking de productos, con las unidades, los pesos y, con «Ver la
  ganancia», la ganancia (R11.4).
- Con «Ver la ganancia»: la ganancia bruta en pesos y en porcentaje, y lo vendido «sin costo»
  (R12.5, R12.6).

**Se puede:** ordenar el ranking por unidades, por pesos o por ganancia; filtrarlo por proveedor y
por marca; abrir un producto del ranking en su ficha (07).

## 9. Negocio → Compras

Con «Ver la deuda con proveedores», que «Ver la ganancia» incluye, y «Cómo va el negocio completo»,
los dos (R9.3, R9.10, R15.1). Quien tiene solo la deuda la ve en Negocio → Proveedores (11).

**Muestra:** lo comprado en el período por proveedor, de mayor a menor; los pagos hechos en el
período; la deuda con proveedores a la fecha; lo que vence en 7 y en 30 días, este con las de 7 y
diciéndolo corto («Con las de 7», R15.1); lo ya vencido,
aparte; y el saldo a favor con proveedores, aparte de la deuda, en total y por proveedor.

**Se puede:** tocar un proveedor o un número para ir a Proveedores (11).

**Vacía:** sin compras en el período, lo dice; la deuda y los vencimientos se ven igual.

## 10. Negocio → Inventario

**Muestra:**

- Con «Ver la ganancia»: el dinero invertido, en total (con «Lo que cuesta reponerlo hoy: cantidad ×
  costo de la lista vigente, sin IVA» y cuántos productos suma, igual en los dos dispositivos, R13.1),
  por proveedor y por marca, y cuántos
  productos quedan afuera por estar «sin contar», con acceso a verlos en Stock (R13.1 a R13.3, 09).
- «Lo que no rota»: los productos con stock y sin ventas en los días del ajuste, con su cantidad y
  la fecha de su última venta; con «Ver la ganancia», también lo que vale lo parado (R13.4).

**Se puede:** abrir un producto en su ficha (07). El período no cambia esta pestaña: son números de
hoy, y lo dice.

**Vacía:** sin stock contado, dice que el dinero invertido aparece cuando se cuentan los productos
(16).

## 11. Negocio → Gastos

Con «Ver la ganancia» o «Cargar gastos».

**Muestra:**

- Arriba, «Para confirmar este mes»: los gastos de «todos los meses» que todavía no se cargaron, con
  el importe del mes anterior (R14.6). Con «Cargar gastos». En el celular no van arriba de todo:
  van en una franja, «3 gastos para confirmar», que se abre al tocarla.
- Con «Ver la ganancia»: el total de gastos del período, con sus comparaciones; el total por
  categoría; el resultado (R12.3); y los retiros del dueño, aparte (R12.4).
- La lista de gastos, del más nuevo al más viejo: fecha, categoría, importe, medio, nota, quién lo
  cargó, y las marcas «todos los meses» y «Anulado» (R14.4). Quien tiene solo «Cargar gastos» ve los
  cargados acá, sin totales y sin selector de período: su vista dice «este mes» (R14.7).

**Se puede**, con «Cargar gastos»:

- «Nuevo gasto»: fecha, categoría, importe, medio, nota y «todos los meses» (R14.3). En el celular,
  con más de 8 categorías, la categoría se elige de una lista con búsqueda (R14.8).
- Confirmar un gasto propuesto, cambiando el importe si hace falta, o «Este mes no» (R14.6).
- Cambiar o anular un gasto cargado acá (R14.5). Un gasto de la caja lleva a la caja.
- Filtrar la lista por categoría.

**Vacía:** dice que acá van los gastos que no salen de la caja, y que los de la caja aparecen
solos.

**Atajos de arranque (computadora, con «Atajos de teclado»):** una letra fija para «Nuevo gasto»; Enter guarda; Esc cierra sin guardar.
En «Otras cosas» de cada gasto, cambiarlo y anularlo, y en el de un gasto propuesto, confirmarlo y «Este
mes no»; el filtro por categoría, en «Otras cosas» de la pantalla.

## 12. Negocio → Para el contador

Con «Ver la ganancia» (R16). En vez del período, se elige el mes, entre los últimos 12; se abre en
el anterior y el actual se marca «en curso» (R16.1).

**Muestra:**

- Las ventas del mes: neto, IVA por tasa y total, separadas en facturas A y B, con las notas de
  crédito; y cuántas facturas pendientes o rechazadas quedan afuera, con acceso a verlas (R16.2,
  10).
- Las compras del mes: neto, IVA por tasa, «Otros impuestos y percepciones» en su columna y total,
  por tipo de factura (R16.1, R16.3). Las facturas B y C llevan su total como neto, marcado «IVA
  incluido», y no entran en la cuenta aproximada.
- La cuenta aproximada: IVA de las ventas menos IVA de las compras, «a pagar» o «a favor», con
  «aproximada» a la vista; que no cuenta los otros impuestos y percepciones ni las compras con
  factura B o C, en su «?» (R16.4).

**Celular:** un bloque por comprobante, con su neto, su IVA y su total, en vez de las tablas; el
detalle completo, en la planilla (R16.6).

**Se puede:** bajar la planilla de ventas y la de compras, que es la misma de Compras, con el CUIT
de cada proveedor y la columna «Otros impuestos y percepciones» (R16.5, 11).

**Vacía:** un mes sin facturas lo dice.

## Lo que se agrega a otras pantallas

- **Administración** ([capítulo 06](../06-administration/screens.md)): el tope de la diferencia de
  caja (R4.6), el fondo para el cambio (R5.1), los días sin cerrar la caja (R7.5), los días sin
  ventas de «lo que no rota» (R13.4) y las categorías de gastos (R14.1, R14.2); y las cuatro
  anomalías de este capítulo en la pantalla de anomalías (R17.2).
- **Compras** (11): el pago en efectivo a un proveedor aparece en la caja como «Pago a proveedor»
  (R3.6), y su anulación después del cierre, como un «Ajuste de caja» (R7.8).
- **Clientes** (13): los cobros de cuenta corriente, el «Saldo a favor devuelto» y el ajuste de un
  pago anulado aparecen en la caja (R3.6, R7.3).
