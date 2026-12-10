# Diseño técnico · 14 · La caja (`business-overview`, primera parte)

La caja del local y su cierre: las secciones 1 a 8 de las [reglas de 14](../../chapters/14-business-overview/rules.md),
las categorías de gastos (R14.1, R14.2, R14.8; 06 · R20.2, R20.3), que la caja necesita para «Gasto», y
lo de la caja de R17 y R18. Es la entrega E6 del [plan](../design-plan.md), que va antes que Compras: la
caja suma los pagos a proveedores cuando llega `purchases`, sin tocar nada de acá. «Cómo va el negocio»
y los gastos que no salen de la caja están en [business-overview.md](business-overview.md), el mismo
módulo.

Lo base, como está: la [arquitectura](../architecture.md) («Lo que cruza entre módulos», con el puerto
`CashSources`), [ADR-028](../adr/ADR-028-module-contract.md) (fachada hacia atrás, puerto hacia
adelante), [ADR-027](../adr/ADR-027-role-permissions.md) (los permisos) y
[ADR-029](../adr/ADR-029-documents.md) (el PDF del cierre). La decisión propia de esta parte, cómo se
arma la caja leyendo a los demás, está en [ADR-090](../adr/ADR-090-cash-register-by-time-windows.md).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R1, R18.1, R18.5 | La pantalla Caja, sus cuatro permisos, lo tapado sin «Ver los cierres de caja» | E01 a E06, E146 |
| R2 | Qué es una caja, lo esperado, qué entra y qué no | E07 a E14, E44 |
| R3 | Retiro, gasto e ingreso; «Deshacer», anular, repetir | E15 a E27, E113 |
| R4, R5 | Contar a ciegas, recontar, el tope, el fondo, cerrar sin conexión | E28 a E43, E128 a E131, E148, E157 a E160, E114 |
| R6 | Los medios electrónicos y la comparación con el posnet | E46 a E52, E120, E141 |
| R7 | Después del cierre: ajustes, lo que llega tarde, la caja sin cerrar, lo rechazado | E53 a E61, E115 a E118, E121, E142 |
| R8 | El historial, el cierre y su resumen en PDF | E45, E62 a E66, E132, E144, E147 |
| R14.1, R14.2, R14.8 | Las categorías de gastos y cómo se eligen | E102, E103, E135, E143 |

**Lo que no resuelve:** el gasto que no sale de la caja, los gastos «todos los meses» y lo que se ve en
Negocio → Gastos (R14.3 a R14.7) están en [business-overview.md](business-overview.md); este diseño solo
le da el gasto de la caja (`cashExpensesBetween`, § 10).

## 2. La idea técnica

- **La caja no copia lo de los otros: lo lee por ventanas de tiempo** ([ADR-090](../adr/ADR-090-cash-register-by-time-windows.md)).
  Una caja es todo lo que pasó entre el corte de un cierre y el corte del siguiente. Lo cobrado y lo
  pagado de cada módulo llega por el puerto `CashSources` (`customers`, `sales`, `purchases`), cada cosa
  con dos horas: **cuándo pasó** (`at`, la del servidor o la estimada sin conexión) y **cuándo la
  confirmó el servidor** (`recordedAt`). Lo propio de la caja (retiros, gastos, ingresos y ajustes) tiene
  las mismas dos horas. Así un módulo que llega después (Compras) suma lo suyo sin que nadie escriba en
  la caja.
- **Todo se reduce a puntos:** un cobro es un punto `(at, recordedAt, centavos)`; su anulación es otro
  punto, con el importe al revés, en la hora en que se anuló. Una regla pura (`rules/windows.ts`) pone
  cada punto en la caja cuya ventana contiene su `at`:
  - si esa caja está abierta, cuenta en ella;
  - si esa caja ya se cerró y el punto llegó antes de guardarse el cierre, es parte de ese cierre;
  - si llegó después, es «llegó después» de ese cierre (R7.4, R7.7): no entra en la caja abierta.

  De ahí sale todo, sin casos especiales: la venta anulada antes del cierre se ve «Anulado» y no cuenta
  (los dos puntos en la misma caja, E12); el pago de un cliente o de un proveedor anulado después del
  cierre deja su punto al revés en la caja abierta, que la pantalla llama «Ajuste de caja» con la
  referencia al pago (R7.3, R7.8, E57, E118); el reintegro de una venta de un día cerrado sale de la caja
  de hoy (E13); y la venta sin conexión del lunes que llega el martes queda en el cierre del lunes (E58).
- **El cierre guarda su foto.** Al guardarlo se calculan lo esperado y los totales (por tipo, por medio,
  por persona) y se guardan en la fila del cierre (`summary`): un cierre guardado no cambia (R7.1), aunque
  después cambien las reglas de cálculo, y abrirlo no recalcula nada. Sus renglones se vuelven a leer de
  las fuentes con la misma ventana y «confirmado antes de guardar»: como ningún módulo cambia un cobro de
  una caja cerrada (corregir se puede hasta el cierre, 10 · R14.2; después, solo anular, que es otro
  punto), lo leído coincide con la foto. Una prueba lo comprueba.
- **Un solo cierre por caja, sin trabas:** cada cierre nombra al anterior (`previous_id`, único). Dos que
  cierran la misma caja a la vez nombran al mismo anterior: el segundo choca con la restricción y recibe
  quién cerró y a qué hora (R4.8, E42). Un cierre hecho sin conexión que llega cuando otro ya cerró esa
  caja choca igual y va a «Hecho sin conexión» (R4.10, E129).
- **Se cuenta a ciegas también en el servidor:** lo esperado se pide recién con lo contado
  (`POST …/preview`), y cada pedido es un recuento anotado (R4.2, R4.5, R17.1). Quien no tiene «Ver los
  cierres de caja» no recibe ningún total de la caja abierta (R1.3, R1.4).

## 3. Entidades

Esquema `business_overview`. La plata en centavos (`bigint`); las horas, `timestamptz` del servidor.

### `business_overview.closings`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | Lo genera el dispositivo (UUID v7): repetir el cierre no lo duplica (ADR-028) |
| `previous_id` | `uuid`, `null` | El cierre anterior; `null` en el primero. `unique nulls not distinct`: un solo cierre por caja (R4.8) |
| `starts_at` | `timestamptz` | El corte del anterior; en el primero, la instalación (R2.1). Copiado para no leer el anterior |
| `cut_at` | `timestamptz` | El corte: cuándo se tocó «Cerrar la caja» (R4.1); sin conexión, la hora estimada (R4.10) |
| `time_unconfirmed` | `boolean` | La hora del dispositivo sin confirmar (constitución, VI) |
| `saved_at` | `timestamptz` | Cuándo lo guardó el servidor: lo confirmado después es «llegó después» |
| `closed_by` | `uuid` | Quién cerró |
| `device_id` | `text` | Desde dónde |
| `offline` | `boolean` | Se hizo sin conexión (R4.10) |
| `float_start_cents` | `bigint` | El fondo que dejó el anterior (R2.4, R5.2) |
| `counts` | `bigint[]` | Lo que dio cada recuento, en orden; vale el último (R4.5) |
| `counted_cents` | `bigint` | El último recuento |
| `expected_cents` | `bigint` | Lo esperado al guardar (R2.4) |
| `left_cents` | `bigint` | Lo que quedó en el cajón (R5.1); `check (left_cents between 0 and counted_cents)` (R5.3) |
| `note` | `text`, `null` | La nota de la diferencia (R4.7), hasta 500 letras |
| `summary` | `jsonb` | La foto: lo esperado en su cuenta, los totales por tipo, por medio (con las cuotas) y por persona, lo vendido en cuenta corriente y con saldo a favor, y los reintegros electrónicos pendientes en ese momento (R6.1, R6.4, R8.3). Su forma es `ClosingSummary` del contrato, validada al escribir |
| `pos_cents`, `transfer_cents` | `bigint`, `null` | La comparación con el posnet y el banco (R6.3); `null`, sin comparar (E51) |
| `compared_by`, `compared_at` | `uuid`, `timestamptz`, `null` | Quién tipeó la comparación y cuándo |
| `has_late` | `boolean` | La marca «con ventas que llegaron después» (R7.4, R8.2) |
| `has_adjustment` | `boolean` | La marca «con ajuste» (R8.2) |

- **Índices:** `(cut_at desc)` para el historial de a 50 y para el último cierre (R8.2); `(closed_by,
  cut_at desc)` para el filtro por persona; el `unique` de `previous_id`. «Con diferencia» filtra
  `counted_cents <> expected_cents` sobre la página, sin índice propio: hay pocos cierres por día.
- **El último cierre vive en la memoria del servidor** (su `id`, su `cut_at` y su `left_cents`), cargado al
  arrancar y puesto al día al confirmar un cierre: lo usan la caja abierta, el ajuste y la anomalía de la
  caja sin cerrar sin consultar. Con varias copias del servidor, pasa a la base como los demás números del
  menú (arquitectura, «Escala»).

### `business_overview.cash_movements`

Lo que se anota en la caja: retiros, gastos, ingresos (R3) y ajustes (R7.2).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | Del dispositivo (UUID v7): repetir no duplica (R3.9, E25) |
| `kind` | `text` | `withdrawal`, `expense`, `deposit` o `adjustment` |
| `cents` | `bigint` | Con signo: el retiro y el gasto restan; el ingreso suma; el ajuste, lo que se eligió (R7.2) |
| `reason` | `text`, `null` | El motivo del retiro (`bank`, `owner`, `other`, R3.1) |
| `text` | `text`, `null` | La nota del retiro y del gasto, el motivo escrito del ingreso y del ajuste; hasta 200 letras |
| `category_id` | `uuid`, `null` | La categoría del gasto (R3.2) |
| `closing_id` | `uuid`, `null` | El cierre que corrige un ajuste (R7.2) |
| `at` | `timestamptz` | Cuándo pasó; sin conexión, la hora estimada (R2.8) |
| `recorded_at` | `timestamptz` | Cuándo lo confirmó el servidor |
| `time_unconfirmed` | `boolean` | |
| `by`, `device_id` | `uuid`, `text` | Quién y desde dónde |
| `voided_at`, `voided_by`, `void_reason` | `timestamptz`, `uuid`, `text`, `null` | La anulación, con su motivo (R3.7) |

- **Índices:** `(at)` para leer una ventana (la caja abierta, un cierre); `(closing_id) where closing_id is
  not null` para los ajustes de un cierre (R8.3); `(category_id, at) where kind = 'expense'` para los gastos
  de la caja por período en «Cómo va el negocio» (R14.4).
- `check`: `kind = 'withdrawal'` lleva `reason`, y con `other`, `text` (R3.1); `kind = 'expense'` lleva
  `category_id` (R3.2); `kind = 'deposit'` lleva `text` (R3.3); `kind = 'adjustment'` lleva `text` y
  `closing_id` (R7.2); el retiro, el gasto y el ingreso, `cents <> 0` con el signo de su clase.
- **«Deshacer» borra la fila** (R3.7, E20): lo que deja de valer se borra (constitución, V); queda en Quién
  hizo qué.

### `business_overview.expense_categories`

La única lista de categorías, para la caja y para Negocio → Gastos (R14.1).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | |
| `name` | `text` | Hasta 40 letras (R14.2) |
| `name_key` | `text`, `unique` | El nombre como `searchKey` de `src/shared/search/` (sin acentos ni mayúsculas), la misma función que en todos lados: no se repite (R14.2) |
| `position` | `smallint` | El orden: las de arranque como las lista 06 · R20.2; las nuevas, antes de «Otros» |
| `active` | `boolean` | Dada de baja: deja de ofrecerse y sus gastos la siguen mostrando (R14.2, E103) |

La migración siembra las diez de arranque (E143). Una categoría con gastos (en la caja o cargados aparte,
`business-overview.md`) se da de baja; una sin gastos se borra; la última activa no se da de baja ni se
borra (R14.2).

## 4. API

Todas piden sesión. Los cuerpos y las respuestas están en `src/shared/contracts/business-overview/cash.ts`.
Cada rechazo por permiso es `403` con el permiso que falta y queda en Quién hizo qué (R1.4, Zócalo 05 ·
R1.2).

| Ruta | Qué | `Need` | Consultas |
|---|---|---|---|
| `GET /api/business-overview/register` | La caja abierta (§ 4.1) | `{ any: [cash-move, closings, close-register] }` | Con «Ver los cierres de caja»: 1 propia + 1 por fuente; sin él, 1 |
| `POST /api/business-overview/register/movements` | Anota un retiro, un gasto, un ingreso (`cash-move`) o un ajuste (`adjust-register`) | Según `kind` | 2 y confirmar |
| `DELETE /api/business-overview/register/movements/:id` | «Deshacer», dentro de los 5 s, quien lo anotó (R3.7) | El de su clase | 2 |
| `POST /api/business-overview/register/movements/:id/void` | `{ reason }`: anula hasta el cierre de su caja (R3.7, R3.8) | El de su clase | 2 |
| `POST /api/business-overview/register/closings/preview` | `{ previousId, cutAt, counted }`: lo esperado y la diferencia; un recuento (R4.2, R4.5). `previousId` tiene que ser el último cierre de la memoria (si no, `409 already-closed`) y `cutAt` pasa el mismo control que al guardar: una sola función para la ruta, el cierre y el comando sin conexión | `close-register` | 1 propia + 1 por fuente |
| `POST /api/business-overview/register/closings` | Guarda el cierre (§ 4.2) | `close-register` | 2 propias + 1 por fuente, en una transacción |
| `GET /api/business-overview/register/closings` | El historial: `?by=&from=&to=&withDifference=&after=`, de a 50 (R8.2) | `closings` | 1 |
| `GET /api/business-overview/register/closings/:id` | Un cierre, con sus renglones, lo que llegó después y sus ajustes (R8.3) | `closings`, o quien lo cerró mientras es el último (R8.1) | 2 propias + 1 por fuente |
| `POST /api/business-overview/register/closings/:id/terminal` | `{ pos?, transfer? }`: la comparación después del cierre, si no se hizo (R6.3) | `closings` | 2 |
| `GET /api/business-overview/expense-categories` | Las activas, en orden; con `?all`, también las dadas de baja (Administración) | Sesión | 0: de la memoria |
| `POST /api/business-overview/expense-categories` | `{ name }` | `settings.change` | 2 |
| `POST /api/business-overview/expense-categories/:id` | `{ active }`: dar de baja o volver (R14.2) | `settings.change` | 2 |
| `DELETE /api/business-overview/expense-categories/:id` | Borra una sin gastos (06 · R20.3) | `settings.change` | 2 |

Los permisos se nombran sin su grupo en la tabla: `cash-move` es `business-overview.cash-move`, y así.
El PDF del resumen no tiene ruta propia: es la clase de documento `business-overview.closing` de `documents` (§ 10).

### 4.1. La caja abierta

```ts
type CashLine = {
  ref: CashRef;                 // { module, kind, id }: lleva a donde se hizo (pantalla 1)
  type: CashLineType;           // 'sale' | 'deposit' | 'collection' | 'refund' | 'supplier-payment'
                                // | 'credit-refund' | 'withdrawal' | 'expense' | 'cash-deposit' | 'adjustment'
  at: string; by: { id: string; name: string };
  cents: number;                // con signo
  label: string;                // «Factura B 0003-…», «Flete · Cadete»
  voided?: { at: string; by: string; reason?: string };
  late?: boolean;               // llegó después del cierre de su caja (solo en un cierre)
  unsent?: never;               // «Sin mandar» lo pone la capa sin conexión, no el servidor (§ 6)
  canVoid: boolean; canUndo: boolean;
};
type OpenRegister = {
  since: { at: string; by: string } | null;   // el último cierre; null, desde la instalación
  notClosedSince?: string;                     // R7.5, el día del negocio del último cierre
  lines: CashLine[];                           // sin «Ver los cierres de caja», solo retiros, gastos e ingresos
  drawer?: ExpectedBreakdown;                  // solo con «Ver los cierres de caja» (R8.4)
  electronic?: ElectronicTotals;               // ídem, en el desplegable (E146)
  hidden?: { seenWith: 'business-overview.closings' };   // el cajón tapado (R1.3, E02)
};
type ExpectedBreakdown = { floatStart: number; rows: { type: CashLineType; cents: number; count: number }[]; expected: number };
```

- **Sin «Ver los cierres de caja»** la regla ni lee las fuentes: arma `lines` solo con los retiros, gastos e
  ingresos propios y no manda `drawer` ni `electronic` (E02, E03).
- **La ventana** es desde el corte del último cierre (de la memoria) hasta ahora, y cada fuente devuelve lo
  que tiene un punto en ella (`cashBetween`, § 11).
- **`notClosedSince`** sale cuando el día del negocio del último corte es anterior a ayer (R7.5, E60): un
  cierre de anoche no lo muestra a la mañana. La regla de un cierre sin conexión que todavía no llegó
  está en «Lo que decidió Carlos», 1.

### 4.2. Cerrar

```ts
type CloseRegister = {
  id: string;                  // UUID v7 del dispositivo
  previousId: string | null;   // el último cierre que vio al tocar «Cerrar la caja»
  cutAt: string;               // el corte, hora estimada del servidor (R4.1); se valida igual en preview y al guardar
                               // si está confirmada, sin conexión, la pasa `offline` a `apply`, no el cuerpo
  counts: number[];            // cada recuento, en orden (1 a 20), cada uno de 0 a 10^13 centavos
  left: number;                // lo que queda en el cajón (R5.1, R5.3)
  note?: string;
  terminal?: { pos?: number; transfer?: number };   // R6.3, opcional (E51)
};
```

En una transacción: valida `cutAt` (posterior al corte del anterior y no posterior a ahora; con conexión,
no más viejo que `closingMaxCountingMs` de `settings.ts`, 2 horas, el tiempo de contar con margen; sin
conexión, la ventana de 15b), calcula lo esperado leyendo las fuentes y lo propio hasta `cutAt`, inserta
el cierre y, si la diferencia o la comparación pasan el tope (06 · R20.1), abre la anomalía. Al confirmar,
pone al día el último cierre de la memoria y cierra la anomalía «La caja no se cerró» (R7.5, E61).

| Respuesta | Cuándo |
|---|---|
| `200 Closing` | Guardado, o el mismo cierre que ya estaba (mismo `id`, misma huella: E25 para el cierre) |
| `409 already-closed { by, at }` | Otro cierre ya nombra a `previousId` (R4.8, E42) |
| `400 left-over-counted` | `left` mayor que lo contado o negativo (R5.3, E38); el contrato rechaza lo demás |
| `400 cut-out-of-range` | `cutAt` fuera de la ventana |

### 4.3. Anotar, deshacer y anular

- **Anotar:** `{ id, kind, cents, reason?, text?, categoryId?, closingId? }`, sin hora: con conexión es la del
  servidor, y sin conexión la estimada la pasa `offline` a `apply` (ADR-104); una ruta que recibe `at` contesta
  `400` (contrato estricto, con su prueba). El
  importe es entero y mayor que 0 en centavos (R3.1 a R3.3, E19), el signo lo pone la regla; un ajuste
  lleva `sign: 'add' | 'subtract'`. La categoría tiene que estar activa. El ajuste nombra un cierre que
  existe (E55). 
- **Deshacer:** solo quien lo anotó y hasta `undoMs` (5 s) más `undoGraceMs` (2 s, la red) desde
  `recorded_at`; después, `409 undo-expired`.
- **Anular:** motivo obligatorio, hasta 200 letras (E22); solo si su caja sigue abierta (su `at` es
  posterior al último corte), si no `409 register-closed` (R3.8, E23); un movimiento que llega de otro
  módulo no tiene esta ruta (E26). Anular necesita conexión (R3.7): no es un comando sin conexión.

## 5. Eventos

**Publica** (en `events.ts`, con su texto para Quién hizo qué; el grupo `src/shared/audit-log/business-overview.ts`
marca cada importe con `shownWith: 'business-overview.closings'`, salvo los del propio movimiento, que van
con `cash-move`):

| Acción | Texto | Qué lleva |
|---|---|---|
| `register.movement-added` | «Anotó un retiro de $ 30.000: Depósito en el banco» | La clase, el importe, el motivo o la categoría; «hecho sin conexión» con sus dos horas (R17.1, E15, E66) |
| `register.movement-undone` / `-voided` | «Deshizo…» / «Anuló… porque…» | El movimiento y el motivo (E21) |
| `register.recounted` | «Contó $ 40.500; esperado $ 41.000» | Cada `preview` (R4.5, R17.1, E66) |
| `register.closed` | «Cerró la caja: contó $ 41.000, esperado $ 41.000, dejó $ 20.000, sacó $ 21.000» | Lo contado, lo esperado, la diferencia, el fondo, lo sacado y los recuentos (R17.1) |
| `register.terminal-compared` | «Comparó con el posnet: coincide» | Los dos importes y el resultado (R6.3, E66) |
| `register.adjusted` | «Anotó un ajuste de caja de +$ 5.000 al cierre del 3/12» | El importe, el motivo y el cierre (E54) |
| `expense-categories.changed` | «Agregó la categoría Publicidad» | Alta, baja, vuelta, borrado (E102) |

**Escucha:**

| Evento | De | Qué hace |
|---|---|---|
| `sales.offline-cash-applied { at }`, `customers.offline-cash-applied { at }` | `sales`, `customers` (pedido, § 11) | Después de confirmar: si `at` cae en una caja ya cerrada, marca ese cierre `has_late` y abre o pone al día su anomalía «Ventas que llegaron después del cierre» (R7.4, R7.7, E58, E115) |

Lo propio sin conexión que llega tarde (un retiro, un gasto, un ingreso) hace lo mismo desde su comando
(E116), sin evento.

## 6. Conexiones y sin conexión

- **Nada en tiempo real:** la caja se pide al abrirla y después de cada cosa que se anota acá. Lo que
  cobran los demás se ve al volver a abrirla o con «Actualizar» del «…» (constitución, III). Ningún tema
  ni campo de la cabecera.
- **Los comandos sin conexión** (registrados en la capa de `offline`, ADR-007; los diseña G7 en
  `offline-b.md`), con el permiso de siempre y los últimos permisos conocidos (15 · R4.1):

  | Comando | Regla al llegar | Lo que va a «Hecho sin conexión» |
  |---|---|---|
  | `business-overview.add-movement` (retiro, gasto, ingreso) | La misma de la ruta; si su caja ya cerró, cuenta en ella y abre «Ventas que llegaron después del cierre» (R7.7, E116) | Un gasto cuya categoría se borró mientras tanto (una dada de baja sigue valiendo: el gasto ya se hizo) |
  | `business-overview.close-register` | La misma de la ruta, sin `preview`: el servidor calcula lo esperado y la diferencia al llegar (R4.10, E43) | El que choca con otro cierre de la misma caja (R4.10, E129). Su `OfflineCommandDef` **no tiene `accept`**: la tarjeta ofrece «Visto» o «Rechazar», y se le avisa a quien cerró |

  Rechazar uno no deshace nada acá: el movimiento o el cierre nunca se aplicaron, y el dinero que se movió
  queda como diferencia en el cierre siguiente (R7.9, E158, E159).
- **Lo que baja al dispositivo** con «Trabajar sin conexión» (lo junta `offline`): las categorías activas,
  el fondo para el cambio, el último cierre (`id` y corte) y los billetes. Sin conexión, la pantalla
  muestra la caja como estaba en el último contacto, con su hora (15 · R4.6), y suma lo propio sin mandar
  con «Sin mandar».
- **Sin «Trabajar sin conexión»,** «Cerrar la caja» se ve gris y dice que necesita conexión (E130); si se
  corta mientras se cuenta, lo contado queda en la pantalla y «Guardar» se ve gris (E157).

## 7. Pantallas

Módulo de la aplicación `business-overview` (lógica) y `views/v15/business-overview/` (dibujo). Maquetas:
`cash-register`, `close-register`, `register-closings` (con el cierre y el ajuste adentro), en
`docs/design/mockups/v15/desktop/` y `phone/`.

| Pantalla | Modelo | Piezas de `ui/` | Espejado (valores con nombre) | Local |
|---|---|---|---|---|
| 1. Caja abierta | `useCashRegister` | `tabs/` (Caja · Cierres), `hero/` (debería haber, con su cuenta), `disclosure/` (medios electrónicos, E146), `amount/` (todos sensibles), `dots/` | `register.filters` (tipo, persona), `register.opened` (el movimiento elegido), `register.sheet` (retiro, gasto, ingreso o ajuste abierto); lo que trae el servidor, `refetch` | — |
| 2. Retiro, gasto e ingreso | `useCashMovementForm` | `sheet/` en el celular, `dialog/` en la computadora; el selector de categoría (botones hasta 8, lista con buscador desde 9, R14.8, E135) | `register.movement` (lo tipeado) | Dónde está el cursor (R2.12 de Zócalo 00: en el celular no arranca en el campo) |
| 3. Cerrar la caja | `useCloseRegister` (máquina de estados, `state.ts`) | Los pasos con «Siguiente» (E160), la ayuda por billete (`disclosure/` «Más billetes y monedas» en el celular, E131), `offline-pill/` | `closing.step`, `closing.counts`, `closing.typed` (lo que se va tipeando, E06), `closing.left`, `closing.terminal` | — |
| 4. Cierres | `useRegisterClosings` | `stat-pill/` (con diferencia), filtros, página con `useSeen` | `closings.filters`; la página, `useMirroredQuery` | — |
| 5. El cierre | `useRegisterClosing` | `group-head/` con el título, `hero/` triple (contado, esperado, diferencia), `disclosure/` por grupo, abiertos los que piden algo (R8.3, E144) | `closings.opened` | — |
| 6. Ajuste de caja | `useCashAdjustment` | `sheet/` | `register.sheet`, `register.adjustment` | — |

- **La máquina de Cerrar la caja** (`state.ts`): `count → difference → float → electronic → saved`, con
  `recount` que vuelve a `count` guardando lo anterior (R4.5), y sin conexión `count → float → saved`
  (pantalla 3, R4.10). El corte se toma al entrar a `count`, con la hora estimada del servidor
  (`platform/clock`). Salir sin guardar descarta todo (R4.1, E41). El paso `difference` llama a `preview`;
  `saved` muestra el cierre (pantalla 5).
- **La ayuda por billete** suma con `src/shared/money/` (`sumDenominations`); los billetes y monedas de
  curso legal están en `src/shared/money/denominations.ts`, del mayor al menor (los cinco primeros, a la
  vista en el celular, E131). Ver «Lo que decidió Carlos», 2.
- **Lo que dice la diferencia** («Da justo», «Sobran $ 500», «Faltan $ 1.200», «coincide», «revisá», «no
  coincide») sale de una sola función de `rules.ts` del módulo de la aplicación, la misma que usa el PDF
  por `src/shared/` (`describeDifference`), así la pantalla y el resumen dicen lo mismo.
- **Mandar el resumen:** crea el enlace (`documents`) y abre WhatsApp con `platform/whatsapp.ts`, con solo
  lo contado, la diferencia y el enlace (R8.5, E65, E132).
- **Los textos** (`texts.ts`): los de la maqueta, con la forma larga en «?» («Se cuenta a ciegas»).
- **Atajos** (`shortcuts/cash-register.ts`, `close-register.ts`, `register-closings.ts`), con «Atajos de
  teclado»: Alt R, Alt G, Alt I y Alt C (los de la maqueta) para Retiro, Gasto, Ingreso y Cerrar la caja;
  ← → entre Caja y Cierres; ↑ ↓ y Enter en las listas; en Cerrar la caja, Enter avanza y guarda, Esc
  vuelve y sale (screens.md, pantallas 1 a 4). Sin el permiso, todo con el mouse (R18.5, E160).
- **El menú** (`src/app/assembly/menu.ts`): la parte `cash`, `pinnedBeside: 'sell'`, con las pestañas
  `cash` (`/cash`, `{ any: [cash-move, closings, close-register] }`) y `closings` (`/cash/closings`,
  `closings`) (R1.3, E01).
- **Los importes** van todos `{ cents, sensitive, private }` ([frame.md](frame.md), § 7.7): el ojo los tapa
  (Zócalo 00 · R1.13) y la captura de un aviso también; quién movió o cerró se marca privado en el modelo.

## 8. Seguridad

- **Qué datos toca:** la plata del cajón, quién cobró y quién cerró. Ningún dato personal de clientes:
  de los cobros llega solo la etiqueta que arma su módulo (el nombre del cliente y el número del recibo),
  la misma que ve en su capítulo quien tiene «Ver los cierres de caja».
- **Quién puede cada cosa:** la tabla de § 4. **Lo esperado y cualquier total** solo con «Ver los cierres
  de caja», o con «Cerrar la caja» después de mandar lo contado (`preview`): el servidor no arma lo que
  no se puede ver (E03). El PDF de un cierre lo lee quien tiene «Ver los cierres de caja» o quien lo cerró
  mientras es el último (`canRead`, R8.1, E45); un cierre ajeno contesta `404`, igual que uno que no
  existe (ADR-029). «Ajustar la caja» no alcanza con «Mover dinero» y «Ver los cierres» juntos (E56).
- **Lo que entra de afuera:** todo por el contrato (zod): importes enteros acotados, textos con largo
  máximo y mostrados como texto, UUID v7 validados por `platform/ids.ts` (ADR-028). `cutAt` acotado
  (§ 4.2): quien cierra no puede elegir un corte que deje afuera lo de otro día.
- **Ver lo esperado sin contar:** quien tiene «Cerrar la caja» puede pedir `preview` con cualquier número,
  pero solo del tramo abierto (desde el último cierre): un `previousId` viejo da `409 already-closed`, con su
  prueba, y no se ve el efectivo de un tramo cerrado;
  cada pedido queda en Quién hizo qué como un recuento, con lo que mandó y lo que vio (R17.1). Es el mismo
  número que ve al contar: no hay otra forma de cerrar a ciegas sin quitarle la diferencia.
- **Repetir y la carrera:** el `id` del dispositivo hace idempotente cada comando; la restricción de
  `previous_id` hace imposible un segundo cierre de la misma caja, aunque lleguen a la vez.
- **Lo que no se cambia:** ninguna ruta cambia un cierre guardado salvo la comparación, una sola vez
  (E53); la tabla no tiene `update` de lo contado en `data.ts`.
- **Secretos:** ninguno.
- **Quién hizo qué:** § 5. Mirar no se anota (Zócalo 05 · R1.3); cada rechazo por permiso, sí.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «La caja»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

Las fija la revisión de performance (3b). Las que propone este diseño, con la caja de un día (unas 200
ventas):

| Pedido | Consultas | Tiempo en el servidor | Baja |
|---|---|---|---|
| La caja abierta, con «Ver los cierres de caja» | 1 + 1 por fuente (hoy 3), todas por índice de hora | < 60 ms | < 25 KB comprimido |
| La caja abierta, sin él | 1 | < 15 ms | < 3 KB |
| `preview` y guardar | Las mismas, más la inserción | < 80 ms | < 4 KB |
| El historial, de a 50 | 1 | < 20 ms | < 6 KB |
| Un cierre | 2 + 1 por fuente | < 60 ms | < 25 KB |

Cada fuente lee una ventana por un índice de su hora (`at`) y de su anulación (§ 11); ninguna consulta por
renglón.

## 10. Lo que ofrezco

- **La fachada** (`index.ts`): `cashExpensesBetween(from, to)` (los gastos de la caja, con su categoría,
  para «Cómo va el negocio», el mismo módulo) y `closedThrough(at): Promise<boolean>`, para llenar el
  puerto con que `sales` y `customers` saben si la caja de una venta o de un pago ya cerró (10 · R14.2, R7.6; pedido, § 11). Nadie más
  la llama.
- **Lo que registra:**
  - **Permisos** (`src/shared/contracts/permissions/business-overview.ts`, grupo «Caja»):
    `business-overview.close-register`, `cash-move`, `closings`, y `adjust-register`, que incluye
    `closings` (R1.2, E121). Los de «Negocio», en [business-overview.md](business-overview.md).
  - **Ajustes** (`src/shared/contracts/settings/business-overview.ts`): la tolerancia de la diferencia
    (`registerTolerance`, pesos enteros de 0 a 1.000.000, 1.000, `full`), el fondo para el cambio
    (`float`, de 0 a 10.000.000, sin valor de arranque, `simple`), los días sin cerrar
    (`registerUnclosedDays`, de 1 a 30, 2, `full`) (06 · R20.1, R23).
  - **Tipos de anomalía** (`src/shared/contracts/anomalies/business-overview.ts`), todos con `see:
    'business-overview.closings'` y `counts: true`: `cash-difference`, `terminal-difference`,
    `late-arrivals` (uno por cierre, que suma lo que va llegando) y `register-not-closed` (R17.2). Este
    último lo abre la regla al cambiar el día del negocio y se cierra solo al guardar un cierre.
  - **Documento** `business-overview.closing` (`documents.register`): `need: { any: [closings, close-register] }`,
    `canRead` como § 8, `render` con la foto del cierre (R8.5), `linkDays` el de la factura (10 · R11.4).
  - **Pantalla de Administración** «Categorías de gastos» (`administration.screens`, `need:
    'settings.change'` para cambiar; la ve cualquiera que entra a Administración, 06 · R23.1).
  - **Comandos sin conexión:** § 6.
  - **Menú:** § 7.
- **Lo que no ofrece:** ningún lugar con nombre ni evento para otros módulos.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Lleno `RegisterClosings.closedThrough(at)`** en el `context.ts` de `sales` y de `customers`
  ([la arquitectura](../architecture.md), «Los puertos»); mientras la caja no está, «No cerró nunca».
- **`CashSources`** con la forma de § 11, que llenan `customers`, `sales` y `purchases`, uno cada uno, con
  los medios del glosario.
- **El documento `business-overview.closing`**, con la forma de [documents.md](documents.md), § 10.
- **Los permisos de Vendedor** de la caja, «Mover dinero de la caja» (`business-overview.cash-move`) y
  «Cerrar la caja» (`business-overview.close-register`), para `users` (02 · R8.2).
- **El aviso de cambio de día** es `clock.onBusinessDay` ([ADR-033](../adr/ADR-033-shared-platform-pieces.md)).

## 11. Lo que pido a otros módulos

- **A `customers`, `sales` y `purchases`: llenar `CashSources`** con esta forma, que define
  `business-overview` en su `context.ts` (está también en [la arquitectura](../architecture.md), «Los puertos»): resuelto en
  [customers.md](customers.md), § 10, [sales.md](sales.md), § 10 y [purchases.md](purchases.md), § 12.

  ```ts
  type CashPoint = {
    ref: CashRef;                   // { module, kind, id }: el pago, la venta, el reintegro
    type: CashLineType;             // de la lista de § 4.1
    label: string;                  // armado por el dueño, sin datos que su pantalla no muestre
    by: string;                     // quien cobró o pagó (R6.1)
    at: string; recordedAt: string; // cuándo pasó y cuándo lo confirmó el servidor
    timeUnconfirmed?: boolean;
    method: 'cash' | 'debit' | 'credit' | 'transfer' | 'creditAccount' | 'storeCredit';   // los del glosario
    installments?: number;          // con Crédito (R6.1)
    cents: number;                  // con signo
    voided?: { at: string; recordedAt: string; by: string; reason?: string };
  };
  type CashSource = {
    // Todo lo que tiene un punto (`at`, o la anulación) en [from, to): una consulta, por índice.
    cashBetween(from: string, to: string): Promise<CashPoint[]>;
    // Los reintegros electrónicos y las partes electrónicas de pagos anulados sin el tilde (R6.4).
    pendingRefunds(): Promise<{ ref: CashRef; method: string; cents: number; label: string; since: string }[]>;
  };
  ```

  - **Una anulación es `voided` del mismo punto, nunca otro punto:** la caja arma la contrapartida (el
    «Anulado» o el «Ajuste de caja», § 2). Una devolución o un cambio parcial sí es un punto aparte, del
    tipo `refund`, con su hora.
  - Lo rechazado sin conexión no se devuelve: nunca se aplicó (R7.9).
  - Un índice sobre la hora y otro sobre la hora de anulación en cada tabla de donde sale un punto.
- **A `sales` y `customers`: `<module>.offline-cash-applied { at }`:** resuelto en [sales.md](sales.md), § 10,
  [customers.md](customers.md), § 10 y [la arquitectura](../architecture.md), «Los eventos».
- **El puerto `RegisterClosings.closedThrough(at)`:** resuelto en [business-overview-cash.md](business-overview-cash.md), § 10 y
  [la arquitectura](../architecture.md), «Los puertos».
- **A `documents`:** la clase y `canRead` con la sesión: resuelto en [documents.md](documents.md), § 10; la clase se llama
  `business-overview.closing`.
- **A `administration`:** la pantalla en `administration.screens` y el ajuste sin valor de arranque:
  resuelto en [administration.md](administration.md), § 13.8.
- **A la plataforma:** `clock.onBusinessDay(fn)`: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md).
- **A `offline`:** los dos comandos y el aviso de «tu cierre llegó»: resuelto en [offline-b.md](offline-b.md), § 12. **Un
  cierre que chocó con otro** tiene solo «Rechazar» o «Visto», y se avisa a quien cerró: resuelto en
  [offline-b.md](offline-b.md), § 12 («Lo que decidió Carlos», 3).
- **A `frame`:** el aviso de «Sin conexión» en cada paso: resuelto en [frame.md](frame.md), § 10.

## 12. Tareas

Cada una con sus pruebas primero, que nombran sus escenarios (`business-overview-E07`).

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| C1 | Contratos (`contracts/business-overview/cash.ts`), ajustes, tipos de anomalía y el grupo de Quién hizo qué con `shownWith` | E1a | E121 (catálogo cerrado) |
| C2 | Migración: `closings`, `cash_movements`, `expense_categories` con las de arranque; `pnpm db:types` | C1 | E143, E14 |
| C3 | `rules/windows.ts`: los puntos, las ventanas, lo esperado, los totales, «llegó después», la contrapartida de lo anulado | C1 | E07 a E13, E44, E46 a E48, E58, E59, E115, E116 (con fuentes de mentira) |
| C4 | Categorías: memoria, rutas, pantalla de Administración | C2 | E102, E103, E143 |
| C5 | Movimientos: anotar, deshacer, anular, ajustes; el permiso de cada clase | C2, C3 | E15 a E23, E25, E27, E54 a E56, E117 |
| C6 | La caja abierta y lo tapado | C3, C5 | E02 a E04, E14, E146, E60 |
| C7 | Cerrar: `preview`, guardar, la carrera, el fondo, el tope y sus anomalías, la caja sin cerrar al cambiar el día | C3, C6 | E05, E28 a E42, E61, E114, E53 |
| C8 | El historial, el cierre, la comparación después y sus anomalías | C7 | E45, E49 a E52, E62 a E64, E141, E144, E147, E120 |
| C9 | El PDF y el enlace del resumen | C8, `documents` | E65, E132, E66 (con C5 y C7) |
| C10 | Lo que llega tarde: el evento y el comando sin conexión de los movimientos; el comando se registra con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11) | C7, `offline` | E24, E58, E115, E116, E158 |
| C11 | El cierre sin conexión: el comando, el choque, el rechazo; se registra con `offline` en 15 b | C7, `offline` | E43, E128, E129, E159 |
| C12 | Los puertos: `CashSources` vacío de arranque y, al llegar cada módulo, su prueba contra él; `closedThrough` para `sales` y `customers` | C3; `sales`, `customers`, `purchases` | E26, E113, E118 (con `purchases`), E09, E10, E12, E13 (con `sales`), E57, E120 (con `customers`) |
| C13 | Aplicación: modelos, máquina del cierre, textos, atajos, menú, contra la API de mentira con la forma del contrato (la aplicación depende del contrato, no del servidor; contra el servidor de verdad se prueba en C15) | C1 | E01, E06, E130, E131, E135, E157, E160 (unitarias del modelo) |
| C14 | Vista 1.5: las seis pantallas, en el celular y en la computadora, claro y oscuro | C13 | Capturas: E142, E146, E147, E148, E144; la captura de un aviso tapa un cierre (frame · E124) |
| C15 | Punta a punta: cerrar con dos dispositivos vinculados; dos que cierran a la vez | C14 | E06, E42 |

**Tarea C16, lo que piden los demás diseños** (entrega: E6; va después de las tareas de arriba que toca): Llenar `RegisterClosings.closedThrough(at)` para `sales` y `customers`, y el documento `business-overview.closing` (§ 10). Pruebas: sin la caja, «No cerró nunca»; con un cierre, una venta de antes ya no se corrige.

## Lo que decidió Carlos

1. **«La caja no se cerró» con un cierre sin conexión que todavía no llegó** (R4.10, E128): no lo dicen el
   dispositivo que cerró ni la computadora vinculada a él (lo sabe por el espejo); en los demás, el aviso suma
   «o se cerró sin conexión y todavía no llegó».
2. **Los billetes y monedas de curso legal** (R4.3): una lista fija en el código, que se pone al día con una
   versión.
3. **Un cierre sin conexión que llega después de otro** choca y va a «Hecho sin conexión» con solo «Rechazar»
   o «Visto» (el dinero queda como diferencia del cierre siguiente, R7.9), y se le avisa a quien cerró. E128
   se reescribe así en el capítulo.
4. **El fondo para el cambio** no tiene valor de arranque: se carga al instalar (06 · R20.1, 14 · R5.1); se
   corrige el resumen de 14. Mientras no se carga, el cierre propone dejar todo lo contado.
