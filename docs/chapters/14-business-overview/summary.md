# 14 · Números del negocio: resumen

La caja del día y su cierre, y «Cómo va el negocio»: ventas, compras, inventario y gastos. Reglas completas en [rules.md](rules.md).

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** la caja, entera, y «Cómo va el negocio» en su versión simplificada, cualquiera que los use, con sus permisos; la versión completa, quien tiene además el permiso «Cómo va el negocio completo». Quien no tiene «Atajos de teclado» (Zócalo 13) hace todo con el mouse (R18; 02 · R9.2).

## Lo decidido hasta ahora: la caja

### Qué es una caja

- **Una sola caja para todo el local, sin abrirla:** una caja es todo lo que pasa entre un cierre y el
  siguiente. Cada venta lleva quién la cobró (10).
- **Cerrar la caja no frena nada:** lo que se cobra después va a la caja siguiente (10).
- **Se puede cerrar más de una vez por día:** cada cierre cubre lo que pasó desde el anterior.
- **Entra en la caja** lo cobrado en efectivo, también los cobros de cuenta corriente (13). **No
  entra** lo vendido en cuenta corriente ni lo pagado con saldo a favor (10).
- **Las ventas en espera** no son ventas: el cierre no las cuenta (10).

### Contar y cerrar

- **Cierra quien tiene «Cerrar la caja»;** al instalar, el Administrador (Zócalo 02 · R7.4). Se puede
  sin conexión: se cuenta con el aviso de sin conexión a la vista en cada paso, en los dos
  dispositivos, y el cierre se manda al volver, y lo esperado y la diferencia se ven recién
  entonces. Si al llegar otra persona ya cerró esa caja, choca y va a «Hecho sin conexión», donde
  solo se rechaza o se marca «Visto», y se avisa a quien lo cerró. El corte es el momento en que se toca «Cerrar la caja»: lo cobrado mientras se
  cuenta va a la caja siguiente.
- **Se cuenta a ciegas:** primero se tipea lo contado, y después aparecen lo esperado y la diferencia.
- **Lo contado se tipea como total,** con una ayuda opcional que suma por billete y moneda; en el
  celular, a la vista los cinco billetes de mayor valor y el resto en «Más billetes y monedas». Los
  billetes y las monedas vienen con la aplicación; no son un ajuste.
- **Si hay diferencia, se puede volver a contar** antes de guardar; queda cuántas veces se contó y qué
  dio cada vez.
- **Una diferencia hasta el tope** que fija Administración (06), de arranque $ 1.000, se guarda sin
  más; si lo pasa, sobrante o faltante, se guarda igual y va a las anomalías.
- **La nota de la diferencia** se puede escribir siempre y nunca es obligatoria.
- **El fondo para el cambio:** al cerrar se dice cuánto efectivo queda en el cajón (de arranque, el
  monto que fija Administración, 06, que no tiene valor de arranque: se carga al instalar) y cuánto
  se saca. Lo que queda es el punto
  de partida de la caja siguiente. Lo que se saca es parte del cierre: no pide motivo ni es un
  retiro.
- **Un día que no se cerró** se ve en la pantalla de la caja («La caja no se cerró desde el…») y se
  cierra todo junto; si pasan los días que fija Administración (06), de arranque 2, va a las
  anomalías.
- **Un cierre guardado no se cambia:** lo mal contado se corrige con un «Ajuste de caja», con motivo,
  en la caja siguiente, con la referencia al cierre que corrige. Lo anota quien tiene «Ajustar la
  caja», que incluye «Ver los cierres de caja», en una hoja que se abre encima, desde la caja o
  desde un cierre.
- **Devolver dinero hoy por una venta de un día cerrado** sale de la caja de hoy; aquel cierre no
  cambia.
- **Una venta hecha sin conexión que llega después del cierre de su día** cuenta en su día: el cierre
  queda marcado «con ventas que llegaron después» y la diferencia va a las anomalías (10). Lo mismo
  vale para un cobro de cuenta corriente, un retiro, un gasto o un ingreso hechos sin conexión.

### Dinero que entra y sale sin ser una venta

- **«Retiro»:** importe y un motivo de una lista («Depósito en el banco», «Retiro del dueño», «Otro»,
  con nota). Resta de lo esperado.
- **«Gasto»:** importe, una categoría de una lista corta y una nota opcional. Resta de lo esperado y
  aparece en los gastos de «Cómo va el negocio».
- **«Ingreso»:** importe y motivo. Suma a lo esperado.
- **El pago en efectivo a un proveedor** se registra en Compras (11), con el permiso de Compras, y
  desde ahí resta de la caja, donde se ve como «Pago a proveedor».
- **El reintegro en efectivo** de una devolución resta de la caja (10).
- **Los anota quien tiene «Mover dinero de la caja»;** al instalar, el Administrador. Se anotan
  también sin conexión y se mandan al volver.
- **Se corrigen** con «Deshacer»; después, hasta el cierre, se anulan con un motivo y quedan a la
  vista como anulados. Después del cierre no se tocan.

### Los medios electrónicos

- **El cierre informa** el total y la cantidad de operaciones de cada medio (débito, crédito por
  cantidad de cuotas, transferencia o QR), lo vendido en cuenta corriente, lo pagado con saldo a
  favor y lo cobrado por cada persona.
- **La comparación con el posnet y el banco es opcional:** se tipea el total del cierre del posnet y
  lo que entró por transferencia o QR, y dice «coincide» (sin diferencia), «revisá» (hasta el tope de
  la caja) o «no coincide» (pasa el tope, y va a las anomalías).
- **Los reintegros electrónicos sin el tilde de «hecho»** (10) se listan en el cierre; los que quedan
  pendientes pasan a la caja siguiente. Igual la parte electrónica de un pago de cuenta corriente
  anulado después del cierre (13).

### Qué ve cada uno

- **Quien cierra ve solo el cierre que está haciendo.** El historial, las diferencias de otros días y
  cuánto efectivo debería haber durante el día los ve quien tiene «Ver los cierres de caja»; al
  instalar, el Administrador. Sin ese permiso, en la caja se ven solo los retiros, los gastos, los
  ingresos, sin ventas ni totales: el cajón se ve tapado, con un texto que dice quién lo puede ver.
- **El historial de cierres** es una lista con fecha, hora, quién cerró, contado, esperado y
  diferencia, con filtros por persona y por «con diferencia». Al abrir un cierre se ven arriba, en el
  título, la fecha, quién cerró y desde cuándo cubre, y lo contado, lo esperado y la diferencia, y en desplegables cerrados todos sus movimientos: ventas en
  efectivo, cobros, reintegros, retiros, gastos, ingresos, recuentos y la comparación con el posnet;
  lo que pide algo se ve abierto.
- **El resumen del cierre** es un PDF que se manda por WhatsApp con un toque, como la factura (10); el
  mensaje lleva solo lo contado, la diferencia y el enlace.

### Quién hizo qué (05)

- **Se anota** cada retiro, gasto, ingreso, anulación de un movimiento, recuento, cierre, comparación
  con el posnet y ajuste de caja, con sus importes y quién lo hizo.

### Las pantallas

- **Caja,** solo para quien puede hacer algo en ella («Mover dinero de la caja», «Ver los cierres de
  caja» o «Cerrar la caja»; en el celular, pestaña de Vender): los movimientos de la caja abierta (los medios electrónicos, en un desplegable) y
  «Retiro», «Gasto», «Ingreso» y «Cerrar la caja»; y la pestaña «Cierres», con el historial.

## Lo decidido hasta ahora: «Cómo va el negocio»

### Períodos y ventas

- **Períodos:** hoy, esta semana, este mes, este año o un rango de hasta 3 años. Cada número se compara con el
  período anterior y con el mismo período del año pasado; un período que no terminó, contra los
  mismos días del otro, y «hoy», contra ayer hasta la misma hora. En la computadora y en el celular, a la vista
  la del período anterior; la del año pasado, al tocar el número.
- **De las ventas se ve** el total, la cantidad, el promedio por venta, y el reparto por medio de
  pago, por persona, por día de la semana y por hora; lo devuelto, aparte.
- **Lo que más se vende:** un ranking por unidades, por pesos y por ganancia, que se filtra por
  proveedor y marca.

### Ganancia y resultado

- **La ganancia se calcula con el costo guardado en cada renglón** en el momento de vender.
- **«Ganancia bruta»** es lo vendido sin IVA menos el costo. **«Resultado»** es la ganancia bruta
  menos los gastos. Los retiros del dueño se muestran aparte y no restan.
- **Lo vendido sin costo** (ítems libres y servicios) cuenta en las ventas y, en la ganancia, va
  aparte como «sin costo».

### El stock en dinero

- **El stock vale** su cantidad por el costo de la lista vigente: lo que cuesta reponerlo. Lo «sin
  contar» (09) no se suma, y se dice cuántos productos quedan afuera.
- **El dinero invertido** se ve en total, por proveedor y por marca; debajo, «Lo que cuesta
  reponerlo hoy…», igual en los dos dispositivos.
- **Lo que no rota:** los productos con stock y sin ventas en los días que fija Administración (06),
  de arranque 90, ordenados por lo que vale lo parado.

### Gastos

- **Las categorías** son una sola lista, para la caja y para Negocio, que arma un Administrador; de
  arranque: Sueldos, Alquiler, Servicios, Impuestos, Flete, Mantenimiento, Limpieza, Librería, Comida y Otros.
- **Los gastos que no salen de la caja** se cargan en Negocio → Gastos, con fecha, categoría, importe
  y medio. Los que se repiten se marcan «todos los meses», y cada mes se proponen para confirmar el
  importe (en el celular, en una franja «N gastos para confirmar» que se abre al tocarla).
- **En el celular, con más de 8 categorías,** se eligen de una lista con búsqueda en vez de botones.
- **Los carga** quien tiene «Cargar gastos»; los de la caja, quien tiene «Mover dinero de la caja».
  Quien solo tiene «Cargar gastos» ve lo que se cargó, sin totales ni selector de período: «este mes».
- **Una categoría con gastos** se da de baja, no se borra.

### Compras, cuentas e impuestos

- **De las compras se ve** lo comprado por proveedor (las facturas por su fecha, menos sus notas de
  crédito), los pagos hechos, la deuda a la fecha y lo que
  vence en 7 y en 30 días, plazos fijos, el de 30 con las de 7 y diciéndolo (11); el saldo a favor con proveedores, aparte de la deuda.
  La deuda se ve con «Ver la deuda con proveedores», en todos lados; la pestaña Compras pide además
  «Cómo va el negocio completo», y sin él la deuda se ve en Negocio → Proveedores (11).
- **De los clientes se ve** el total que deben, lo atrasado y el saldo a favor (un cliente dado de
  baja suma su deuda en el total, pero no en lo atrasado), con un toque para ir a
  «Para recordar» (13).
- **«Para el contador»:** por mes, elegido entre los últimos 12 (el actual, «en curso»), las ventas
  (de las facturas de ARCA) y las compras, cada una con su IVA por tasa, y una cuenta aproximada de
  lo que queda a pagar o a favor, que dice «aproximada» a la vista y lo que no cuenta, en «?». Las compras llevan «Otros impuestos y percepciones» en una columna
  aparte, fuera de esa cuenta. Una compra con factura B o C no separa el IVA: su total va como neto,
  «IVA incluido», y no entra en la cuenta. La planilla de compras es la misma de Compras (11), con
  el CUIT de cada proveedor. En el celular, un bloque por comprobante; el detalle completo, en la
  planilla.
- **Cada tabla se baja como planilla,** con el mismo permiso con que se ve; «Bajar planilla», a la
  vista en cada tabla, sin letra (Zócalo 00 · R2.14).

### Permisos (02)

- **«Ver cómo va el negocio»:** ventas, rankings y lo que no rota, sin costos. **«Ver la ganancia»:**
  toda ganancia, también la del día en «Ventas del día» (10), gastos, resultado, dinero invertido,
  lo que deben los clientes e IVA; incluye «Ver costos» (08) y «Ver la deuda con proveedores» (11).
  **«Cargar gastos».** Al instalar, todos van al Administrador (Zócalo 02 · R7.4).

### Cómo se usa

- **Los números se calculan al abrir y al tocar «Actualizar»;** no se actualizan solos (constitución,
  III). Necesita conexión: sin ella se ve en gris lo último que se vio, con «Reintentar».
- **Un solo gráfico,** en Resumen: ventas y ganancia por día del período, contra el anterior. Lo
  demás, en números y tablas; las barras finas de reparto dentro de una tabla y los dibujos sin
  escala (la balanza, los billetes del cajón) no cuentan como gráfico. Cada número abre su detalle y dice de dónde sale.
- **El resumen en palabras** se arma con frases de reglas fijas, sin IA.
- **En Quién hizo qué** (05) se anotan los gastos cargados, cambiados o anulados, los cambios de
  categorías y cada exportación, con qué y de qué período. Mirar no se anota.

### Las pantallas

- **Negocio → Resumen, Ventas, Compras, Inventario, Gastos y «Para el contador».**

## Lo que ve cada rol

- **«Cómo va el negocio completo»:** sin ese permiso, la caja entera y Negocio → Resumen (hoy,
  semana, mes o año; ventas, medios de pago, ganancia, gastos y resultado contra el período anterior; enlaces
  a lo que deben los clientes y a la deuda con proveedores) y Gastos, sin «todos los meses». El permiso
  suma Ventas, Compras, Inventario, Para el contador, Lo que no se vendió, el rango, el año pasado, el gráfico,
  el resumen en palabras, los gastos que se repiten y las planillas (R18).

## Lo que falta decidir

Nada.
