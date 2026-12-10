# ADR-073: El esperado de un conteo es el stock del momento en que se contó

**Estado:** propuesto

## Contexto

Se cuenta por sector, con el local abierto: entre que se cuenta un producto y se cierra el conteo se
vende y se recibe (16 · R5.3). La regla dice que cada producto se compara con el stock del momento en
que se contó («esperado») y que lo vendido o recibido después se aplica encima: contados 20 a las 10
con 18 en stock, vendidos 3 a las 11, al cerrar a las 12 el stock queda en 17 (E37). Lo contado sin
conexión llega después, con la hora en que se contó (R8.3), y se compara con el stock de esa hora
(E73). La base no guarda el stock de cada momento (constitución, V): la historia está en Quién hizo
qué (09 · R10).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Guardar el esperado en el renglón al contarlo y cerrar con `actual + (contado − esperado)`** | El cierre no necesita saber qué pasó en el medio: lo que se movió ya está en el actual; una sola cuenta para todos | Lo contado sin conexión necesita el stock de una hora pasada |
| Cerrar con «contado» y aplicar encima los movimientos posteriores | Igual de exacto | Hay que leer cada movimiento posterior de cada producto al cerrar |
| Congelar el stock del sector mientras se cuenta | Sin cuentas | Contradice que el local siga vendiendo (16, «Lo que no está acá») |

## Decisión

- **Al guardar un renglón** con conexión, `stock-counts` le pide a `stock` el stock de ese momento
  (`stock.countSnapshot(trx, ids)`, leído de la base en la misma transacción) y lo guarda como
  `expected`; `null` si el producto estaba «sin contar». Con «Sumar» el esperado queda el de la primera
  vez; con «Reemplazar», el de ahora (R5.3).
- **Lo contado sin conexión** trae su hora estimada del servidor (ADR-007). El esperado es el stock de
  esa hora: `stock.levelAt(ids, at)` toma el actual y le resta lo que movieron las acciones posteriores
  a esa hora, leídas de la historia del producto en Quién hizo qué (la misma que muestra «Historia del
  stock», 09 · R10.2), **incluida la tanda que todavía no se escribió** (lo pide el diseño de
  [stock](../modules/stock.md) a `audit-log`). Si la hora no está confirmada, vale la de llegada.
- **Al cerrar,** cada renglón contado aplica `max(actual + contado − esperado, 0)`; el que estaba «sin
  contar» toma lo contado (R6.7); «No hay ninguno» es contar 0 en el momento de cerrar (R6.4), con
  esperado igual al actual. Lo calcula `rules/close.ts`, sin tecnología, y lo escribe
  `stock.setCounted` en la transacción del cierre.

## Consecuencias

- La diferencia que se muestra en «Revisar» es `contado − esperado`, la del momento del conteo, que es
  lo que pide R6.2.
- Un movimiento que no es venta ni compra (un «Hay N» sobre un producto ya contado en un conteo
  abierto) también se aplica encima. Si Carlos decide otra cosa, cambia solo `rules/close.ts`
  (pregunta abierta en el diseño de [stock-counts](../modules/stock-counts.md)).
- Si lo que se vendió después de contar deja la cuenta debajo de 0, el stock queda en 0 (09 · R4.2);
  qué pasa con lo que faltó es otra pregunta abierta del mismo diseño.
