# ADR-091: La deuda con proveedores, por comprobante, con imputaciones guardadas

**Estado:** propuesto (etapa 3, grupo G6)

## Contexto

Lo que se le debe a un proveedor se lleva por comprobante (11 · R8.1): cada factura debe su total menos lo
que le bajaron los pagos, las notas de crédito y el saldo a favor; un pago se imputa a las facturas que se
eligen o, si no se elige, a las más viejas por vencimiento; lo que sobra queda como saldo a favor, que se
imputa solo a lo que se deba después (R8.5, R8.10). Anular un pago devuelve a cada factura lo que le había
bajado; el saldo a favor que ya se usó no se puede anular (R8.11 a R8.13).

La aplicación muestra, antes de confirmar un pago o una recepción, cómo queda cada factura y cuánto suma
a la deuda (11 · E63, E107, E182), sin pedirle nada al servidor. La cuenta corriente de un cliente tiene
una regla parecida y su propio diseño (ADR-081, del grupo de Clientes).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Cada imputación es una fila (factura, de dónde, cuánto) y la factura guarda lo que debe; la regla de imputar es una función pura en `src/shared/purchases/`, en el servidor y en la aplicación** | Anular es borrar las filas de ese origen y devolver lo suyo; la lista de la deuda es una consulta por índice; lo que muestra la pantalla es lo que va a hacer el servidor | Hay que poner al día lo que debe cada factura en la misma transacción |
| El libro de débitos y créditos de la cuenta corriente de clientes (ADR-081), reusado | Una sola forma para las dos cuentas | Clientes no tiene vencimientos ni comprobantes con letra y número; la deuda por vencimiento (R8.8) sería otra consulta encima |
| La deuda como saldo único, sin imputar | Simple | No dice qué factura vence ni cuál está vencida (R8.8), ni qué devuelve anular un pago |
| Calcular las imputaciones al leer | Nada guardado | Un pago elegido para una factura no se puede rehacer; cada lectura recorre toda la historia |

## Decisión

- **`allocate(open, amount, { chosen? })`** en `src/shared/payments/allocate.ts`, la misma que usa la cuenta de los clientes (ADR-081): recibe las facturas que
  deben (con su vencimiento y lo que deben), el importe y las elegidas, y devuelve qué baja de cada una y
  lo que sobra. Sin elegir, de la más vieja a la más nueva por vencimiento. Es pura, en centavos.
- **`purchases.allocations`** guarda cada imputación (factura, origen y cuánto, con la parte del descuento
  por pronto pago); cada factura guarda lo que debe hoy, puesto al día en la misma transacción.
- **El saldo a favor** es una fila por origen (pago, nota de crédito, factura anulada) con lo que queda;
  usarlo es una imputación más. Al llegar una factura, se le imputa lo que haya, del saldo más viejo al más
  nuevo.
- **Anular** borra las imputaciones de su origen y devuelve a cada factura lo suyo; si su saldo a favor ya
  se imputó, se rechaza con la factura donde se usó.

## Consecuencias

- Una prueba de propiedades comprueba que, para cualquier secuencia de comprobantes, pagos y anulaciones,
  lo que deben las facturas menos el saldo a favor es el total de las facturas menos el de los pagos y las
  notas sin anular.
- `allocate` es una sola pieza para las dos cuentas (proveedores y clientes): lo que cambia entre ellas es
  qué se le pasa (el orden por vencimiento o por fecha), no la regla.
