# ADR-081: La cuenta del cliente, movimientos que se aplican unos a otros

**Estado:** propuesto (etapa 3, grupo G5)

## Contexto

La cuenta corriente de un cliente (13 · R5 a R8) tiene que decir en todo momento lo que debe o lo que tiene a
favor, **nunca los dos** (R8.6); qué ventas siguen impagas y cuánto falta de cada una (R5.7); cuál es la más
vieja, para el atraso (R5.5); y de dónde sale cada número (R5.8, R8.5). Un pago cancela primero lo elegido y
después lo más viejo (R7.4); lo que sobra queda a favor (R7.6); un saldo a favor que aparece cuando hay deuda la
baja solo (R8.6); anular una deuda anterior pasa lo que se le había pagado a las demás (R6.4); y un pago cuyo
excedente ya se usó no se anula (R7.11). Dos cobros a la vez no pueden pisarse (E58).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Movimientos (débitos y créditos) y lo que cada crédito cancela de cada débito**, con un saldo guardado por cliente | Lo que falta de cada venta, el atraso, de dónde sale cada número y si un pago se puede anular salen de los datos, sin reglas especiales | Dos tablas más y una regla que reparte |
| Un saldo y una lista de movimientos, sin aplicaciones | Simple | No dice qué ventas están impagas ni cuánto falta de cada una; el atraso y la antigüedad serían una estimación |
| Lo que falta en cada venta, como columna | Directo para la lista de impagas | El pago que cancela varias, anular una deuda anterior y el saldo que se aplica solo serían actualizaciones en cadena sin rastro |

## Decisión

- **`account_entries`:** cada cosa que cambia la cuenta es un movimiento, débito (`sale`, `opening-debt`,
  `credit-use`, `credit-refund`) o crédito (`payment`, `sale-reduction`, `store-credit`), con su importe
  positivo y lo que lo causó (diseño de [customers](../modules/customers.md), § 2).
- **`payment_allocations`:** cuánto de cada crédito cancela cada débito, y qué escritura lo hizo (`made_by`).
  Lo que falta de un débito y lo libre de un crédito se restan de ahí. **La deuda** es lo que falta de los
  débitos; **el saldo a favor**, lo libre de los créditos.
- **Una sola regla pura reparte** (`rules/account.ts`, que usa `allocate` de `src/shared/payments/allocate.ts`,
  la misma de las compras, ADR-091): después de cada escritura aplica lo libre a lo que
  falta, primero lo que pidió quien escribe (las ventas elegidas de un pago, la venta de su reducción) y
  después de lo más viejo a lo más nuevo, hasta que uno de los dos lados queda en cero. Así nunca hay deuda y
  saldo a la vez, sin casos especiales: un pago de más deja crédito libre; una venta en cuenta con saldo a
  favor lo consume; anular una deuda anterior borra sus aplicaciones y la regla vuelve a repartir.
- **Un pago se anula** solo si todas sus aplicaciones las hizo él mismo (R7.11): si otra escritura usó su
  crédito libre, se rechaza con cuánto dejó y cuánto queda.
- **`balances`**, una fila por cliente con la deuda, el saldo, la fecha del impago más viejo y la última vez
  en cero, se pone al día en la misma transacción. **Es la fila que se traba** (`select … for update`) antes de
  tocar la cuenta: todo lo de un cliente pasa de a uno; dos clientes, a la vez.

## Consecuencias

- La lista de clientes, sus filtros, «Para recordar» y el total que deben salen de `balances`, sin recorrer
  movimientos (diseño, § 9).
- El atraso se calcula al leer con el ajuste del momento (E38), y la antigüedad, con las fechas de cada débito.
- `sales` escribe en la cuenta por la fachada (`accounts.charge`, `credit`, `useCredit`, `reverse`) dentro de
  su transacción; nunca toca estas tablas.
- Las propiedades (nunca deuda y saldo a la vez, lo aplicado nunca pasa lo que falta ni lo libre) se prueban
  sobre la regla pura con secuencias al azar.
