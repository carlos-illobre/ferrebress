# 15 · Sin conexión: resumen

Atender sin internet, en dos etapas. Reglas completas en [rules.md](rules.md).

**Estado:** etapa a (entrar sin conexión), aprobada. Etapa b (trabajar sin conexión): reglas y
pantallas aprobadas (etapa 1).

**Entrega:** Extensión «Sin conexión», entera, las dos etapas; el núcleo está hecho para sumarla sin rehacer nada; desinstalarla avisa, y lo que llegue sin mandar después va a «Hecho sin conexión» (R14; constitución, IV).

## Cada regla en una línea

- **La idea:** el sistema no frena, revisa: sin conexión deja entrar a quien conoce y, al volver la
  conexión, el servidor lo confirma.
- **La opción:** «Trabajar sin conexión», en Configuración del celular y de la computadora (04 · R5);
  solo con el permiso (al instalar, el rol Administrador). En el celular, solo si la huella está
  vinculada (sin ella, apagada y dice por qué); la computadora no pide huella y no deja entrar sin
  conexión. Se apaga sola si la cuenta se da de baja o pierde el permiso (R1).
- **Entrar sin conexión:** con la huella (las horas se cuentan con el tiempo medido en el celular,
  no con su reloj), solo la cuenta vinculada a ese celular, si estaba activa
  en el último contacto, hasta 24 horas después de ese contacto y no si la sesión se cerró desde
  otro dispositivo (R2).
- **Al volver la conexión:** el servidor revisa la prueba de la huella; si pasa, se sigue sin volver
  a entrar; si no, aparece la entrada encima, sin perder nada (R3).

## Lo decidido de la etapa b: trabajar sin conexión

### Qué se puede hacer

- **Sin conexión se puede** vender, anular, corregir, cambiar, vender en cuenta corriente y anotar
  «No llevó» (10);
  cobrar pagos de clientes y el alta rápida (13); anotar retiros, gastos e ingresos de la caja y cerrarla (14);
  recibir mercadería a mano (11); contar (16); y mandar un aviso de error o mejora (12).
- **Necesita conexión** todo lo demás: ajustar stock (09), pedidos, pagos a
  proveedores y la foto de un comprobante (11), cambiar datos de clientes (13), presupuestos y
  pedidos de clientes (10), y empezar o cerrar un conteo (16).
- **Hasta el tope de horas** que fija Administración (06) desde el último contacto con el servidor, de
  arranque 24; pasado eso, solo se ve (10).
- **La computadora también puede tener «Trabajar sin conexión»,** con el mismo permiso: no para entrar
  sin conexión, que sigue siendo solo con la huella del celular, sino para seguir con la sesión ya
  abierta, con las mismas reglas y el mismo tope.

### Lo que se guarda en el dispositivo

- **La copia del catálogo,** sin costos, con el stock de ese momento y el precio de oferta, si lo
  hay (08); muestra de cuándo es (10, 09). De los proveedores, solo el nombre, para recibir (11).
  Se baja sola solo por Wi-Fi. Pasados los días que fija Administración (06), de arranque 3, avisa de
  cuándo es y ofrece «Ponerla al día con datos», que dice cuánto va a bajar.
- **De los clientes activos:** nombre, teléfono, CUIT y condición frente al IVA, saldo, límite,
  descuento y la marca «atrasado». Sin domicilio, correo, notas ni compras.
- **Las fotos de los productos no se guardan:** se ven solo las que el dispositivo ya había mostrado.
- **Va cifrado.** En el celular, con una clave que solo da la huella; un celular que no puede cifrar
  así no puede prender «Trabajar sin conexión», y dice por qué. En la computadora, la clave la da el
  servidor al entrar.
- **Si la copia no entra en el dispositivo,** no se baja y avisa; se sigue con la que había.
- **Al apagar la opción, dar de baja la cuenta o denunciar el celular perdido,** las copias del
  catálogo y de los clientes se borran del dispositivo apenas este se entera. Lo que estaba sin
  mandar no se borra: se manda, y va a las anomalías si corresponde.
- **Perder lo no enviado** (el celular roto o borrado) es un riesgo aceptado.

### Mandar lo hecho

- **Sale solo, apenas vuelve la conexión,** también con datos móviles, en el orden en que se hizo.
- **El servidor no frena, revisa:** lo que pasa se aplica tal cual, con los precios que puso quien
  vendió; lo que no pasa va a las anomalías. La factura de una venta se emite al volver, con la fecha
  de la venta (10).
- **La hora es la del servidor:** la del último contacto más el tiempo que midió el cronómetro del
  dispositivo, que no depende de su reloj. Si el cronómetro no alcanza, va la hora del reloj con
  «hora no confirmada»; si esa hora es imposible (anterior al último contacto o posterior a la
  llegada), se toma la hora de llegada y suma la anomalía «Hora imposible».
- **Si dos dispositivos tocan lo mismo,** se aplica en el orden de la hora en que se hizo; lo que ya
  no tiene sentido al llegar no se aplica y va a las anomalías, con los dos lados a la vista. Si dos
  corrigen la misma venta, se aplica la primera.
- **Un precio distinto, debajo del costo o una venta sobre el límite** se aplican y suman una
  anomalía. Igual lo que llega después del cierre de su caja (ventas, cobros y movimientos): cuenta
  en esa caja y el cierre queda marcado (14).
- **Lo hecho con un permiso que la persona perdió mientras tanto** queda sin aplicar, a revisar. Lo
  hecho sin un permiso que nunca tuvo se rechaza.
- **Lo contado en un conteo que ya se cerró** se pierde, con aviso a quien contó (16).
- **Lo hecho por alguien dado de baja,** o desde un celular denunciado, queda sin aplicar hasta que
  quien tiene «Revisar las anomalías» lo acepta o lo rechaza (nadie decide lo propio), de a uno o todo el envío junto. Lo aceptado se aplica y se
  factura en ese momento, con la fecha de la venta.
- **En espejo y sin internet,** si solo uno de los dos dispositivos tiene la opción, lo hecho se
  guarda en ese y sale por ese.
- **«Salir» con cosas sin mandar** avisa cuántas hay y deja salir: quedan guardadas y cifradas, y se
  mandan cuando esa persona vuelve a entrar en ese dispositivo con conexión. Lo mismo si la sesión
  vence.

### Lo que ve la persona

- **La luz de conexión** dice cuánto hay por enviar (00). En «Ventas del día» y en la caja, las ventas
  propias sin mandar llevan la marca «Sin mandar»; lo de los demás se ve como estaba en el último
  contacto, con su hora.
- **Si algo lleva sin mandarse** más de las horas que fija Administración (06), de arranque 4, la luz
  se pone en rojo y pide buscar internet.
- **Cuando se rechaza algo,** quien lo hizo ve, la próxima vez que abre, un aviso que no
  se va solo: qué fue, por qué no pasó y qué hizo el sistema. Lo aceptado no avisa.

### Anomalías (06) y Quién hizo qué (05)

- **«Hecho sin conexión»** es un tipo propio de anomalía, agrupado por envío (dispositivo, persona,
  hora en que se hizo y hora de llegada). Cada cosa dice por qué no pasó y tiene «Aceptar» y «Rechazar»,
  sueltos o para todo el envío. Rechazar ajusta el stock o deja la diferencia de caja.
- **Cada acción hecha sin conexión** lleva esa marca, con la hora en que se hizo y la de llegada;
  aceptar o rechazar se anota con quién lo hizo.

## Lo que falta decidir

Nada.
