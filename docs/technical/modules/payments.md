# Diseño técnico · Cobrar (`payments`, solo en la aplicación)

El diálogo **Cobrar**, que usan Vender ([capítulo 10](../../chapters/10-sales/rules.md), R5 y pantalla 2),
los pedidos de clientes (seña y retiro, R18.4, R18.8), los cambios que cobran una diferencia (R14.4, R15.6)
y cobrar una cuenta corriente ([capítulo 13](../../chapters/13-customers/rules.md), R7 y pantalla 4). Es un
módulo de la aplicación sin servidor, que va antes que `customers` y `sales` (arquitectura, «Los diálogos
compartidos»), con su regla en `src/shared/payments/`, que usan también los servidores de `sales` y
`customers` para controlar lo que les llega.

Lo base, como está: la [arquitectura](../architecture.md) («Los diálogos compartidos», «La plata, los
identificadores y lo que se hace sin conexión»), [ADR-019](../adr/ADR-019-swappable-views.md) (la vista
separada) y [ADR-026](../adr/ADR-026-view-v15.md) (la vista 1.5). La cuenta del total de la venta, de la
que Cobrar recibe su punto de partida, está en [ADR-080](../adr/ADR-080-sale-arithmetic-once.md).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| 10 · R5.1 a R5.8 | Los medios, Efectivo de arranque, varios medios, lo que falta, «Paga con» y el vuelto, el recargo o descuento por medio, las cuotas, cuenta corriente y saldo a favor como medios con su motivo | 10 · E063 a E075, E077, E078, E325 a E331 (la parte del cobro) |
| 10 · R3.7, R3.8 | El recargo y el redondeo único sobre todo lo cobrado, en sus dos casos | 10 · E284 a E286, E316, E325 a E331 (con [ADR-080](../adr/ADR-080-sale-arithmetic-once.md)) |
| 13 · R7.2, R7.3, R7.6 | La forma «cuenta»: el importe editable, los medios sin recargo ni redondeo, lo que queda a favor | 13 · E44, E45, E47 (la parte del diálogo) |
| 10 · pantalla 2; 13 · pantalla 4 | El diálogo, sus textos cortos con su ayuda, sus atajos y el espejo | 10 · E083, E350 (la parte del diálogo) |

**Lo que no resuelve:** qué se manda al servidor y qué hace él (lo hace quien abre el diálogo: `sales` o
`customers`); los datos de la factura (DNI, factura A, padrón) y qué ventas paga un cobro de cuenta, que
el dueño pone dentro del diálogo por un lugar con nombre (§ 7).

## 2. Entidades

Ninguna: no tiene servidor ni guarda nada. Lo que ocupa mientras está abierto vive en valores con nombre
(§ 7). La regla es de `src/shared/payments/`:

| Archivo | Qué tiene |
|---|---|
| `methods.ts` | Los medios, con los nombres del glosario (`cash`, `debit`, `credit`, `transfer`, `creditAccount`, `storeCredit`), cuáles mueven el cajón (`cash`), cuáles son electrónicos (los tres del medio, para los reintegros de 10 · R15.7) y cuáles no tienen recargo (`storeCredit`, R5.5) |
| `settle.ts` | `settle(bill, parts, rates)`: el recargo o descuento de cada parte, el redondeo único, lo cobrado con cada medio, lo que falta o sobra (§ 2.1) |
| `change.ts` | `changeFor(tendered, cashCharged)`: el vuelto; `null` si «Paga con» es menor (R5.4) |
| `bill.ts` | `Bill` y cómo se arma desde los renglones con el descuento del total repartido (ADR-080) |
| `prorate.ts` | El reparto proporcional de un importe entre partes, sin perder centavos |
| `allocate.ts` | Imputar un crédito a lo más viejo: deudas, créditos, las elegidas primero, lo que sobra queda a favor; la usan `customers` (ADR-081) y `purchases` (ADR-091) |
| `types.ts` | `Part`, `Rates`, `Settlement`, `MethodState` (§ 2.2) |

### 2.1. La cuenta

`Bill` es lo que el dueño le pasa: `{ roundable, exact, step }` en centavos, donde `roundable` es lo que
sale de precios calculados y `exact` lo que no se redondea (precio a mano, ítem libre, servicio, con su
parte de los descuentos), ya con los descuentos de los renglones, del cliente y del total (ADR-080); `step`
es el paso del redondeo, o `null` en la forma cuenta y en la seña (sin redondeo). Se llama `pre` a
`roundable + exact` y `T0` al total sin medio: `roundUp(roundable, step) + exact`.

Cada parte que carga la persona es `{ method, base, installments? }`: `base` es la porción de `T0` que paga
con ese medio (la que se tipea, como en la maqueta y en E327: «$ 20.000 en Efectivo y el resto con
Débito»). Las partes suman `T0` exacto para poder cobrar (R5.3).

1. **Recargo o descuento de cada parte:** `S_i = round(base_i × pre / T0 × rate_i)`, al centavo, mitad para
   arriba. Se calcula sobre lo de antes del redondeo: el redondeo no lleva recargo (R5.5). `rate` en
   centésimos de punto (`500` = 5 %), negativo para un descuento; el de Crédito es el de sus cuotas (R5.6).
2. **El redondeo, una sola vez** (R3.8, R5.5):
   - si alguna parte tiene recargo (`rate > 0`), se redondea todo: `final = roundUp(pre + ΣS, step)`;
   - si no, lo exacto queda exacto con su parte de los descuentos (`sExact = round(ΣS × exact / pre)`) y se
     redondea el resto: `final = roundUp(roundable + ΣS − sExact, step) + exact + sExact`.

   El renglón «Redondeo» es `final − (pre + ΣS)`; no se muestra si es 0.
3. **Lo cobrado con cada medio** es `base_i + S_i`, y la diferencia del redondeo (`final − T0 − ΣS`) la
   cubre la última parte, la que paga lo que falta (R5.5). Sin recargos ni descuentos, lo cobrado es lo
   tipeado.
4. **Lo que falta** es `T0 − Σ base`: positivo, «Faltan»; negativo, «Te pasaste», y no se cobra (R5.3).

Los escenarios de la cuenta (10 · E284 a E286, E316, E325 a E331) son pruebas de `settle.ts`, una por
escenario, más las propiedades: lo cobrado suma `final`, con recargo `final` es múltiplo del paso, sin
recargo lo exacto queda exacto.

### 2.2. Qué se puede elegir

`MethodState` dice, de cada medio, si se puede elegir y, si no, su motivo corto (tres o cuatro palabras) y
el largo de su ayuda «?» (R5.7): lo arma quien abre el diálogo, que sabe del permiso, del cliente y de su
cuenta, y Cobrar solo lo muestra. Los topes van con el medio: `creditAccount` lleva `max` (lo que queda hasta
el límite, o `null` con «Vender sobre el límite»); `storeCredit`, el saldo del cliente (R5.8).

## 3. API

Ninguna ruta: Cobrar no habla con el servidor. Lo que devuelve al confirmar es `ChargeResult { parts,
settlement, tendered? }`, y quien lo abrió manda su comando con las partes (`base`, `method`,
`installments`): el servidor recalcula con `settle.ts` y rechaza lo que no coincide (los diseños de
[sales](sales.md) § 3 y [customers](customers.md) § 3).

## 4. Eventos

Ninguno: no escribe nada, así que no anota nada en Quién hizo qué. La venta, la seña o el cobro los anota
su dueño, con los medios y sus importes (10 · R9.1; 13 · R12.1).

## 5. Conexiones

Ninguna propia. Con el celular y la computadora vinculados, el diálogo abierto y lo cargado se espejan por
sus valores con nombre (§ 7), sobre `peer` (R1.8, R6.1).

## 6. Sin conexión

Anda igual: es pura cuenta en la aplicación. Lo que cambia sin conexión lo decide quien lo abre (el saldo
del cliente es el último conocido, 10 · R8.3, y el motivo de un medio que pide conexión). `src/shared/payments/`
viaja con la aplicación y sirve sin red.

## 7. Pantallas

| Pantalla | Modelo | Piezas de `ui/` | Espejado (valores con nombre) | Local |
|---|---|---|---|---|
| Cobrar (10 · pantalla 2; 13 · pantalla 4) | `useCharge` (máquina de `state.ts`) | `sheet/` en el celular, `dialog/` en la computadora; `payment-method/` (cada medio con su color, el mismo en toda la aplicación, 00 · R11.10), `amount/` (el total y lo que se paga, no sensibles: es lo que paga el cliente, 00 · R1.13), `help/` (la cuenta del total y el motivo de cada medio), `toast/` | `payments.charge.open` (el pedido de quien lo abrió, sin funciones), `payments.charge.parts`, `payments.charge.tendered`, `payments.charge.amount` (el importe, en la forma cuenta) | Dónde está el cursor; en el celular no arranca en un campo (Zócalo 00 · R2.12) |

- **Cómo se abre:** `charge.open(request, onConfirm)` desde el modelo del dueño. `request` es `ChargeRequest
  { mode, bill, rates, methods: MethodState[], customer?, editableAmount?, extra? }`, con `mode` `sale`,
  `deposit`, `difference` o `account`; `extra` nombra el lugar donde el dueño pone lo suyo dentro del diálogo
  (`sales.charge-invoice`, los datos de la factura; `customers.charge-allocations`, qué ventas paga) con su
  `blockedBy(): string | null`, que Cobrar muestra en el botón y que frena cobrar mientras dice algo
  («Falta el DNI del comprador»). `onConfirm` vive en la memoria de quien abrió y no se espeja: con el
  vínculo, cobra el dispositivo donde se tocó «Cobrar», y el otro ve el resultado por el espejo del dueño
  (10 · R6.2).
- **La máquina** (`state.ts`): `editing → confirming → done`, con `add(method)`, `setBase(i, cents)`,
  `remove(i)`, `setInstallments(i, n)`, `setTendered(cents)` y, en la forma cuenta, `setAmount(cents)`. Al
  abrir, una parte Efectivo por todo `T0` (R5.2); tocar otro medio con una sola parte la reemplaza; tocar uno
  más agrega una parte que propone lo que falta (R5.3); saldo a favor propone `min(saldo, lo que falta)`
  (R5.8). Cerrar sin cobrar guarda lo cargado en el valor espejado mientras el dueño no cambie la venta
  (pantalla 2, «Volver a la venta»).
- **La forma cuenta** (13 · pantalla 4): `bill = { roundable: 0, exact: amount, step: null }`, sin `rates`;
  el importe arranca en toda la deuda y se cambia (R7.2); sin `creditAccount` ni `storeCredit`. Si el importe
  pasa la deuda, dice cuánto queda a favor (R7.6), con el número que manda `customers` en el pedido.
- **Textos** (`texts.ts`): los de la maqueta, cortos, con la larga en la ayuda «?» (pantalla 2; Zócalo 00 ·
  R3.2): «Faltan $ …», «Te pasaste $ …: bajá algún importe», «Está todo cubierto», y los motivos de cada
  medio que manda el dueño.
- **Atajos** (`shortcuts/charge.ts`), con «Atajos de teclado»: Enter cobra y Esc vuelve; una letra fija por
  medio, otra para «Paga con» y otra que el dueño le da a su `extra` (en la venta, «Factura A»): ocho en
  total, las letras con la maqueta (pantalla 2; Zócalo 13 · R3.1). Sin el permiso, todo con el mouse y
  «Cobrar» se toca (10 · R20.5, E350).
- **Cobrar no pide confirmación** (10 · R1.9): el botón cobra.

## 8. Seguridad

- **Qué datos toca:** importes y, si el dueño lo manda, el nombre y el saldo del cliente que quien vende ya
  ve (10 · R4.1). Nada se guarda.
- **Quién puede:** lo decide el dueño al armar `methods` (el permiso de cuenta corriente, el límite); el
  diálogo no deja elegir lo que viene apagado, y **el servidor del dueño vuelve a controlar todo** con la
  misma regla (`src/shared/payments/`) y los permisos de la sesión: nada de lo que arma la aplicación se cree.
- **Lo que entra de afuera:** lo tipeado, como enteros de centavos (`parseCents` de `src/shared/money/`),
  mayores que cero y con tope (`settings.ts` del dueño).
- **Secretos y auditoría:** ninguno.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Vender»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- Cargar un importe y ver lo que falta: < 16 ms en la aplicación (es una cuenta sobre pocas partes).
- El diálogo baja con la pantalla que lo abre (< 12 KB comprimido, sin la vista).

## 10. Lo que ofrezco

- **La fachada de la aplicación** (`src/app/modules/payments/index.ts`): `charge.open(request, onConfirm)` y
  los tipos de `ChargeRequest` y `ChargeResult`.
- **La regla compartida** (`src/shared/payments/`): `settle`, `changeFor`, los medios y sus tipos, para la
  aplicación y para los servidores de `sales` y `customers`.
- **El lugar dentro del diálogo** para lo del dueño (`extra`, por nombre: `sales.charge-invoice`,
  `customers.charge-allocations`), que se registra como cualquier lugar (`views/v15/slots/`).

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Los lugares `sales.charge-invoice` y `customers.charge-allocations`** ([la arquitectura](../architecture.md), «Los lugares con nombre»).
- **La pieza `payment-method/` del kit** recibe el motivo corto y la ayuda larga de un medio apagado (R5.7)
  ([la arquitectura](../architecture.md), «El kit, en piezas»).

## 11. Lo que pido a otros módulos

- **A la base:** el motivo corto y la ayuda larga en `payment-method/`: resuelto en [la arquitectura](../architecture.md), «El kit, en piezas».
- **A Administración:** nada: los recargos y las cuotas son ajustes de `sales` ([sales.md](sales.md), § 10).

## 12. Tareas

Cada una con sus pruebas primero, que nombran sus escenarios.

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| P0 | `src/shared/payments/bill.ts`, `prorate.ts` y `allocate.ts`: la `Bill`, el reparto proporcional (ADR-080) e imputar un crédito a lo más viejo (ADR-081, ADR-091), sin la venta. Va en **E4** | — | 10 · E284 a E286 (el reparto), las propiedades de la `Bill` y de `allocate` (lo imputado nunca pasa lo que falta; las elegidas primero) |
| P1 | `src/shared/payments/`: medios, `settle`, `changeFor`, tipos; y `parseCents` en `src/shared/money/` (lo tipeado a enteros de centavos, § 8), que todavía no existe. Va en **E4** (Cobrar llega con la cuenta corriente de 13) | P0 | 10 · E284 a E286, E316, E325 a E331 (la cuenta), E066, E067, E068, E070 (lo que falta, «Paga con», el vuelto, el recargo) y las propiedades de § 2.1 |
| P2 | Módulo de la aplicación: `state.ts`, `useCharge`, `texts.ts`, `shortcuts/charge.ts`; las formas venta, seña, diferencia y cuenta | P1 | 10 · E063 a E065, E069, E071 a E075, E077, E078 (con un `MethodState` de mentira); 13 · E44, E45, E47 (la forma cuenta) |
| P3 | Vista 1.5: Cobrar, celular y computadora, claro y oscuro, con el lugar `extra` | P2 | Capturas del diálogo en sus cuatro formas; 10 · E350 (sin atajos, «Cobrar» se toca) |
| P4 | El espejo: lo cargado en un dispositivo se ve en el otro; cobra el que tocó | P2 | 10 · E083 (la parte del cobro), con la prueba del espejo de cualquier valor con nombre |

| P5 | Lo que piden los demás diseños: el motivo corto y la ayuda larga de `payment-method/` (§ 10). Va en **E4** | P3 | Capturas |

P2 a P4 también van en **E4**: el diálogo de Cobrar lo estrena el pago de una cuenta corriente.

