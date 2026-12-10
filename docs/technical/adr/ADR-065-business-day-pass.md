# ADR-065: Lo que cambia con el día, en una pasada de las listas por día del negocio

**Estado:** propuesto

## Contexto

Tres cosas de las listas cambian sin que nadie haga nada, solo porque pasa el día:

- **Una oferta termina** al final de su fecha de fin, en la zona del negocio (08 · R13.3): el costo y el
  precio vuelven solos (R13.4, E133).
- **Un costo se vuelve viejo** a los días que fija Administración (07 · R10.3; 06 · R14.4): deja de
  contar para elegir el proveedor en uso, y el precio cambia solo (07 · R10.5, E84).
- **La cotización sin cambiar** desde los días del ajuste abre la anomalía «Cotización sin actualizar»
  (08 · R15.9, E156).

La constitución pide no consultar la red con temporizadores (XII), no que el servidor no haga nada solo:
la limpieza de archivos ya corre cada hora (diseño de 08, § 8).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una pasada por día del negocio, que el servidor mira cada hora y hace una sola vez** | Idempotente: guarda el último día hecho; si el servidor estuvo apagado, la hace al arrancar; los precios cambian todos juntos, una vez por día | Hasta una hora de atraso después de la medianoche (el local está cerrado) |
| Calcular la oferta y el costo viejo al leer cada precio | Exacto al segundo | El precio deja de estar en la tabla: buscar, ordenar y «Sin precio» lo necesitan guardado (diseño de 07 a1, § 1) |
| Un temporizador por oferta | Exacto | Miles de temporizadores; se pierden al reiniciar |

## Decisión

- **`price-lists/daily.ts`:** cada hora (`platform.every`), si el día del negocio de ahora es mayor que
  `price_lists.daily.done_on`, corre la pasada y guarda el día, en una transacción por tanda de 1.000
  productos:
  1. termina las ofertas con fecha de fin anterior a hoy (`ended_reason = 'expired'`) y cierra su
     anomalía «Oferta grande»;
  2. pone al día el costo efectivo de los artículos de esas ofertas;
  3. vuelve a elegir el proveedor en uso de los productos con alguna oferta terminada o con un costo que
     cruzó los días de viejo desde la pasada anterior (la fecha de su lista entre las dos), y le pasa al
     catálogo lo que cambió, con la causa (`offer` o `stale`, [ADR-061](ADR-061-price-history-from-audit.md));
  4. abre la anomalía de la cotización si corresponde.
- **Al arrancar** se corre una vez, antes de atender: un servidor apagado varios días se pone al día.
- **El día del negocio** sale de la hora del servidor y la zona horaria de Administración (06), con la
  función de la plataforma que ya lo calcula.

## Consecuencias

- Una oferta que vence el 31/8 sigue valiendo hasta la primera pasada del 1/9 (a más tardar, la 1 de la
  mañana). La copia sin conexión no espera: muestra el precio normal pasada la fecha, con lo que trae
  (08 · R13.12).
- Si otros módulos necesitan la misma señal (las facturas vencidas de 11, los clientes atrasados de 13),
  conviene un `platform.dayChanged(handler)` de la plataforma; mientras, esta pasada usa `every`.
