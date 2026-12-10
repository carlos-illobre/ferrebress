# ADR-084: Lo que le pasa a una venta: cambios que se guardan y dinero que no se pisa

**Estado:** propuesto (etapa 3, grupo G5)

## Contexto

Una venta cobrada no se borra ni se pisa: se corrige hasta el cierre de su caja, se cambia, se devuelve o se
anula, y lo anterior queda a la vista (10 · R12.4, R14.6, R15.13). El dinero vuelve por donde entró, cada medio
por lo suyo y sin pasarse de lo pagado menos lo ya reintegrado (R13.5, R15.7); lo devuelto cuenta el día en que
se devolvió (R12.2); y la caja lee lo cobrado y lo devuelto de cada módulo con dos horas, la de cuando pasó y la
de cuando llegó, también lo anulado, sin que nadie escriba en ella (ADR-090): **ningún módulo cambia un cobro
de una caja cerrada**. Sin conexión, dos dispositivos pueden cambiar la misma venta (R13.8, R14.8).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **La venta como quedó, una fila por cada cambio con lo que cambió, y el dinero como movimientos que no se cambian** | «Como quedó» se lee directo; lo de antes está en el cambio; la caja lee el dinero por hora sin sorpresas | Tres tablas para lo que pasa después |
| Una venta nueva por cada corrección | La venta original intacta | La factura, el stock y la caja tendrían que entender cadenas de ventas; «Ventas del día» contaría dos |
| Pisar la venta y guardar la historia solo en Quién hizo qué | Lo más corto | La auditoría no es una fuente de datos; la caja perdería lo cobrado de antes |

## Decisión

- **La venta y sus renglones están como quedaron;** un renglón agregado en una corrección o un cambio dice de
  qué cambio viene, y cada renglón lleva cuánto se devolvió. `version` sube con cada cambio: lo hecho sobre una
  versión vieja no se aplica (con conexión, `409` con cómo quedó; sin conexión, a «Hecho sin conexión»).
- **`sales.changes`:** una fila por corrección, cambio, devolución, anulación o cambio sin la venta, con su
  hora, su día, quién, lo de antes (la corrección), lo que volvió y lo que se llevó, la diferencia y cómo se
  arregló.
- **`sales.payments`:** cada cobro (`sale`, `deposit`, `difference`) y cada reintegro (`refund`, con importe
  negativo) es una fila con su medio, sus dos horas y quién. **Nunca se cambia**, salvo para anotar su
  anulación y el tilde de «hecho»: una corrección que baja el total devuelve con filas nuevas; una que cambia el
  medio devuelve por uno y cobra por el otro.
- **Anular** pone la anulación en todas las filas de dinero de la venta (cobros, diferencias y reintegros), y la
  caja arma la contrapartida a la hora de la anulación (ADR-090): antes del cierre se ve «Anulado» y no cuenta;
  después, sale de la caja de hoy. Si una devolución anterior dejó saldo a favor, ese saldo no vuelve (R13.7):
  la anulación agrega una fila que lo descuenta del reintegro, en su medio.
- **Lo que suma «Ventas del día»:** lo vendido es la venta como quedó y lo que se llevó en un cambio ese día; lo
  devuelto, el valor de lo que volvió ese día; lo anulado, aparte (R12.2).

## Consecuencias

- `CashSources` de `sales` lee `sales.payments` por sus índices de hora y de anulación; nada más.
- El detalle de una venta (R12.4) se arma con la venta, sus renglones, sus cambios y su dinero, en cuatro
  consultas.
- La factura sigue a los cambios: nota de crédito por lo que baja o vuelve, factura por lo que sube o se lleva
  (diseño de [la factura](../modules/sales-invoicing.md)).
