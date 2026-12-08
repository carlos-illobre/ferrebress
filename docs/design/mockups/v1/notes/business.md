# Notas del bloque «números del negocio» (v1, computadora)

Pantallas hechas, del capítulo 14: `cash-register` (con el diálogo `cash-movement` y el «Ajuste de
caja» adentro), `close-register`, `register-closings` (con la hoja `register-closing` y el diálogo
`register-adjustment` adentro), `overview`, `business-sales`, `business-purchases`, `inventory`,
`expenses` y `accountant`. Cada una tiene su `screenshot.png` en su carpeta.

**Para que se pueda navegar**, `desktop/ready.js` tiene que sumar `cash-register`,
`close-register`, `register-closings`, `overview`, `business-sales`, `business-purchases`,
`inventory`, `expenses` y `accountant` (no lo toqué porque lo editan otros diseñadores).

Lo que quedó afuera: nada del capítulo 14 que sea de computadora. Las pestañas Clientes,
Proveedores y «Lo que no se vendió» son de otros bloques.

Lo que comparten:

- Las seis pestañas de «Cómo va el negocio» usan `overview/business.js` y `overview/business.css`.
- Las tres de la caja usan `cash-register/cash.js` y `cash-register/cash.css`.
- Hoy es martes 8 de diciembre de 2026, 11:32. La caja abierta arrancó ayer a las 20:12 con
  $ 20.000 de fondo, y debería haber $ 117.500.

## Lo que Carlos tiene que mirar

### Las pestañas de Negocio (`overview` a `accountant`)

- **La barra del período**, igual en las seis:
  - Hoy, Esta semana, Este mes, Este año y Rango… (`Alt 1` a `Alt 5`). Las fechas van como
    dd/mm/aaaa y se validan.
  - A la derecha, «Números de las 11:32» y «Actualizar» (`Alt A`).
  - En Inventario el período no aplica y lo dice. En Para el contador se elige el mes (`Alt E`).
- **Cada número viene con dos comparaciones:** contra el período anterior y contra el mismo período
  del año pasado, con flecha y color: verde si mejora, rojo si empeora.
  - Las devoluciones van aparte, con borde punteado.
  - Lo que se abre en su cuenta tiene subrayado punteado (00 · R8.1).
- **Resumen (`overview`):**
  - Arriba, un párrafo que lo cuenta en palabras.
  - El único gráfico de la aplicación: ventas y ganancia por día o por mes, con el período anterior
    en contorno. `Alt T` lo cambia a tabla.
  - A la derecha, «Ganancia y resultado» y lo «A hoy»: lo invertido y la deuda.
- **Ventas (`business-sales`):**
  - Por medio de pago, con el crédito por cuotas, la cuenta corriente y el saldo a favor.
  - Por persona, por día de la semana y por hora.
  - El ranking: se ordena por unidades (`Alt U`), pesos (`Alt S`) o ganancia (`Alt G`) y se filtra por
    proveedor (`Alt R`) o marca (`Alt M`).
  - Las ventas sin costo cargado se cuentan aparte.
- **Compras (`business-purchases`):** lo del período, lo «a hoy» y la tabla por proveedor, que lleva
  a la cuenta del proveedor.
- **Inventario (`inventory`):**
  - Lo invertido, a hoy.
  - «Quedan afuera 34» (sin costo), que lleva al depósito.
  - Tablas por proveedor y por marca.
  - «Lo que no rota».
- **Gastos (`expenses`):**
  - «Para confirmar este mes»: los gastos de todos los meses que se proponen solos, con Confirmar o
    «Este mes no», los dos con Deshacer.
  - La lista con categorías.
  - «Nuevo gasto» (`Alt N`): importe, fecha, categoría, medio, nota y «Todos los meses».
  - El menú de cada fila tiene Cambiar y Anular (con motivo). Un gasto pagado de la caja dice «Ir a
    la caja».
- **Para el contador (`accountant`):**
  - El IVA de las ventas y el de las compras, y «la cuenta aproximada» marcada con ≈.
  - Las planillas de ventas (`Alt V`) y de compras (`Alt C`), con «Otros impuestos y percepciones»
    en su columna.
  - Las facturas pendientes o rechazadas en ARCA, que quedan afuera, con «Verlas».
- **Bajar** (`Alt B`, o la letra de cada tabla) baja la tabla elegida.
- **Estados** (panel «Estados» o en la dirección):
  - «Permisos en Negocio»: `?perms=profit`, `business`, `debt` o `expenses`.
  - «Los números»: `?data=full`, `empty`, `loading` o `short` (un negocio con menos de un año).
  - Sin conexión, con el marco.

### `cash-register` (Negocio → Caja), con `cash-movement`

- **Arriba:** «Caja abierta / Cierres» (← → cambian de vista) y desde cuándo está abierta.
- **A la izquierda, los movimientos:**
  - Hora, qué es, quién e importe.
  - Marcas «Sin mandar» y «Anulado», con el motivo.
  - Filtros Tipo (`Alt T`) y Persona (`Alt O`). Separador por día si la caja viene de antes.
  - Enter abre el menú de la fila. Las ventas y los cobros llevan a donde se corrigen. Lo propio
    (retiro, gasto, ingreso, ajuste) se anula con motivo y con conexión.
- **A la derecha:**
  - «Debería haber en efectivo», grande, con su cuenta y con fondo, entró y salió.
  - Retiro `Alt R`, Gasto `Alt G` e Ingreso `Alt I` (`cash-movement`: un solo diálogo con las
    tres pestañas).
  - «Cerrar la caja» (`Alt C`, la única acción naranja) y «Ajuste de caja» (`Alt J`).
  - Debajo, los medios electrónicos hasta ahora.
- **Con solo «Mover dinero de la caja»:** se ven solo retiros, gastos e ingresos, sin ningún total,
  y lo dice (R1.3).
- **Sin conexión:** retiro, gasto e ingreso se guardan «Sin mandar». Cerrar, anular y ajustar
  quedan en gris con «necesita conexión».
- **Estados:**
  - «Permisos en la caja»: `?caja=all`, `close`, `move`, `view` o `adjust`.
  - «Desde cuándo está abierta»: `?since=old` es la caja no cerrada desde el jueves 3, con su aviso.
  - «Los movimientos»: `?mov=empty`.

### `close-register` (Cerrar la caja)

- **Los cinco pasos**, a la izquierda: Contar, Ver la diferencia, El fondo, Medios electrónicos y
  Guardar. Enter avanza y, en el último, guarda. Esc vuelve y, en el primero, sale sin cerrar
  (pregunta si ya contaste). Los pasos hechos se pueden volver a abrir.
- **Contar es a ciegas.** No hay ningún total de la caja a la vista hasta el paso 2.
  - La ayuda por billete y moneda arma el total sola. Tab la recorre.
  - Billetes de $ 20.000 a $ 10 y monedas de $ 10 a $ 1.
- **La diferencia:**
  - Contado, «Debería haber» (con su cuenta) y «Da justo», «Sobran» o «Faltan».
  - Aviso si pasa el tope.
  - «Volver a contar» (`Alt V`), que deja a la vista lo que dio cada recuento.
  - Nota opcional.
- **El fondo:**
  - Propone $ 20.000, o todo si no llega.
  - «Se saca al cerrar» se calcula solo.
  - No deja dejar más de lo contado.
- **Medios electrónicos:**
  - Las tablas por medio y por persona.
  - La comparación opcional con el posnet y el banco, que dice al tipear si coincide.
  - Los reintegros sin hacer, con «Hecho».
- **Guardar:** un repaso y «Guardar el cierre». Queda el resumen (pantalla 5) con «Enviar por
  WhatsApp» (`Alt W`) y «Volver a la caja».
- **Estados:**
  - `?race=other`: otra persona cerró mientras contabas (R4.8).
  - Para la captura: `?step=2&counted=116300`.
  - Sin conexión, dice que cerrar necesita conexión.

### `register-closings` (Caja → Cierres), con `register-closing` y `register-adjustment`

- **La tabla:**
  - Fecha, hora, quién cerró, contado, esperado y la diferencia en color (⚠ si pasó el tope).
  - Las marcas «Con ventas que llegaron después» y «Con ajuste».
  - Filtros Persona (`Alt O`), Desde (`Alt D`), Hasta (`Alt H`) y «Con diferencia» (`Alt F`).
  - «Ver más cierres».
- **Enter abre el cierre en una hoja ancha (`register-closing`):**
  - Lo contado, lo esperado con su cuenta y la diferencia, y la nota.
  - Lo que llegó después y cómo queda la diferencia.
  - Los ajustes que lo corrigen y los recuentos.
  - El fondo, y los movimientos agrupados por tipo.
  - Los medios, por persona.
  - La comparación, o «Sin comparar» con «Tipear la comparación».
  - Los reintegros pendientes.
  - Abajo, «Enviar por WhatsApp» y «Ajuste de caja» (`Alt J`, con «Ajustar la caja»).
- **El ajuste (`register-adjustment`):**
  - Viene con el cierre ya elegido; pide Suma o Resta, importe y motivo obligatorio.
  - Al guardar, el cierre muestra «Con ajuste» y un aviso con Deshacer.
  - Desde la caja abierta es el mismo diálogo, con el cierre a elegir.
- **Estados:**
  - `?closings=empty`.
  - `?open=c1` (con ajuste y recuentos), `?open=c3` (sobra, pasa el tope) y `?open=c5` (con una
    venta que llegó después).

## Reglas que me parecieron malas para el diseño

- **«Hoy» contra «ayer completo»** (R9): a las 11:32 siempre da una caída enorme. Hoy dio −63 %.
  Mejor comparar contra ayer hasta la misma hora.
- **«Este año»:** el período anterior y el mismo del año pasado son iguales, así que muestro una
  sola comparación. Conviene decirlo en la regla.
- **Negocio tiene diez pestañas** en una fila: entran justo a 1366 y no queda lugar para nada más.
  Caja podría ser su propia parte del menú. Es la que más se usa y la única que usa quien no es
  administrador.
- **Gastos con solo «Cargar gastos»** no ve ningún total, ni siquiera lo que cargó en el mes. Le
  muestro solo su lista, con un aviso. Habría que decidir si ve al menos el total de lo suyo.
- **Los centavos (00 · R8.2)** en Para el contador y en los costos hacen tablas muy anchas y
  difíciles de leer. En pantalla alcanzaría con pesos enteros y los centavos en la planilla.
- **El mes por defecto en Para el contador:** la regla no lo dice. Puse el mes anterior, que es el
  que se le manda al contador.
- **El fondo de arranque es $ 0** (R5.1): con eso, el primer cierre propone sacar todo. Mostré la
  maqueta con $ 20.000 fijado por Administración, que es lo real.
- **Sin conexión no se puede cerrar la caja** (R4.1). Si a las 20 no hay internet, la caja queda
  abierta hasta el día siguiente y aparece como «no se cerró» (R7.5), aunque se haya contado. Haría
  falta un camino para eso.
- **«Volver a contar»** solo aparece si hay diferencia (R4.5). Si da justo, no hace falta, y está
  bien.

## Piezas que agregué (en mis carpetas, no en el kit)

- **En `overview/business.css` y `business.js`:**
  - La barra del período.
  - El número con sus comparaciones (`.kpi`, `.cmp`, `.delta`).
  - La tabla en tarjeta con «Bajar» (`.tcard`).
  - El resumen en palabras.
  - El gráfico: barras, contorno del período anterior y línea de ganancia, con leyenda, tabla y
    tooltip. Los colores pasaron el validador de daltonismo.
  - La fila de gasto propuesto.
  - Los esqueletos de carga.
  - El ícono `trending-down`, agregado desde `business.js`.
- **En `cash-register/cash.css` y `cash.js`:**
  - La fila de movimiento con su ícono de entrada o salida.
  - «Debería haber», con fondo, entró y salió.
  - La píldora de diferencia (justo en verde, faltan en rojo, sobran en ámbar).
  - El resumen de un cierre en bloques.
  - Los diálogos de movimiento, anulación, ajuste, comparación y WhatsApp.
- **En `close-register/close.css`:** el paso a paso vertical y la ayuda por billete y moneda.
- **Estados nuevos en el panel:** «Permisos en Negocio», «Los números», «Permisos en la caja»,
  «Desde cuándo está abierta», «Los movimientos», «Mientras contás» y «Los cierres».
