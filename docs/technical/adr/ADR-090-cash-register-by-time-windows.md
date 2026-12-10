# ADR-090: La caja se arma leyendo a los demás por ventanas de tiempo, y el cierre guarda su foto

**Estado:** propuesto (etapa 3, grupo G6)

## Contexto

La caja (14) suma lo cobrado y lo pagado en efectivo por tres módulos que van antes que ella en el orden
(`customers`, `sales`, `purchases`) y lo propio (retiros, gastos, ingresos y ajustes). La arquitectura
fija que la caja no copia lo de los demás: lo lee por el puerto `CashSources` (ADR-028), así se entrega
antes que Compras. Falta decidir **cómo se sabe a qué caja pertenece cada cosa** con reglas que se
cruzan:

- una caja es lo que pasa entre un cierre y el siguiente, y el corte es cuando se toca «Cerrar la caja»,
  no cuando se guarda (14 · R4.1);
- lo hecho sin conexión cuenta en la caja de su hora aunque llegue después del cierre, que queda marcado
  y no cambia sus números (R7.4, R7.7);
- una anulación antes del cierre hace que la cosa «cuente por lo que quedó» (R2.7); después del cierre,
  deja un «Ajuste de caja» o un reintegro en la caja abierta, sin cambiar aquel cierre (R7.3, R7.8; 10 ·
  R13.5);
- un cierre guardado no cambia (R7.1) y dos personas no cierran la misma caja (R4.8), tampoco una con
  conexión y otra sin ella (R4.10).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Cada cosa con dos horas (cuándo pasó y cuándo la confirmó el servidor); la caja la ubica por ventanas, al leer** | Nadie escribe en la caja; un módulo que llega después suma lo suyo solo; la anulación y lo tardío salen de la misma regla | Cada fuente guarda y devuelve las dos horas, también de la anulación |
| Cada módulo le avisa a la caja con un evento y la caja guarda una copia de cada movimiento | La caja lee solo su tabla | Copia datos de otros (prohibido por la arquitectura); un módulo que llega después no trae lo de antes; una anulación tiene que encontrar su copia |
| Un número de caja en cada cobro, puesto al cobrar | Directo | `sales` tendría que conocer la caja, que va después (un ciclo); lo hecho sin conexión no sabe qué número tiene la caja |

Para el cierre doble:

| Opción | A favor | En contra |
|---|---|---|
| **Cada cierre nombra al anterior, con una restricción `unique`** | La base lo garantiza, también entre uno con conexión y otro que llega sin ella; sin trabas | Hay que guardar el anterior |
| Trabar una fila «la caja» durante el cierre | Conocido | El cierre dura minutos (se cuenta): una traba así frena a los demás; no sirve para lo que llega sin conexión |

## Decisión

- **Cada cosa que mueve dinero es un punto** con `at` (cuándo pasó: la hora del servidor o, sin conexión,
  la estimada, ADR-007) y `recordedAt` (cuándo la confirmó el servidor). **Su anulación es otro punto,**
  con el importe al revés, en su propia hora; las fuentes la devuelven como `voided` del mismo punto y la
  caja arma la contrapartida.
- **La caja ubica cada punto en la ventana que contiene su `at`.** Si esa caja está abierta, cuenta; si ya
  cerró y el punto se confirmó antes de guardarse el cierre, es de ese cierre; si se confirmó después,
  «llegó después» de ese cierre y no entra en la caja abierta. Un punto y su anulación en la misma ventana
  se ven como un renglón «Anulado» que no suma.
- **Lo esperado** es el fondo que dejó el cierre anterior más los puntos en efectivo de la ventana. Lo
  calcula el servidor al guardar el cierre (también el que llega sin conexión), leyendo cada fuente una
  vez.
- **El cierre guarda su foto** (`summary`): lo esperado en su cuenta y los totales por tipo, por medio y
  por persona. Abrir un cierre no recalcula; sus renglones se releen de las fuentes con la misma ventana y
  «confirmado antes de guardar», y una prueba comprueba que coinciden con la foto.
- **Un cierre por caja:** cada cierre nombra al anterior (`previous_id`, `unique nulls not distinct`). El
  segundo que nombra al mismo choca y recibe quién cerró; si llegó sin conexión, va a «Hecho sin
  conexión».
- **Las fuentes** (`CashSources`) devuelven, para una ventana, todo lo que tiene un punto en ella, con
  una consulta por índice de la hora y de la hora de anulación. Su forma está en el diseño de la caja.

## Consecuencias

- `customers`, `sales` y `purchases` guardan, de cada cobro, pago, reintegro y de su anulación, las dos
  horas. Ninguno conoce la caja: `sales` pregunta si la caja de una venta cerró por un puerto que llena la
  caja.
- Un módulo nunca cambia un punto de una caja cerrada: corregir una venta se puede solo hasta el cierre
  (10 · R14.2); lo que viene después es otro punto. Si un módulo lo rompiera, la prueba de la foto lo ve.
- Lo que llega tarde se entera por un evento de su módulo (`<module>.offline-cash-applied`) para marcar el
  cierre y abrir la anomalía; el número sale igual de la regla, aunque el evento faltara.
- Con varias copias del servidor, el último cierre que vive en memoria pasa a la base, como los números
  del menú (arquitectura, «Escala»).
