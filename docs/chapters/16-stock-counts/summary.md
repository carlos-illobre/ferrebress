# 16 · Conteos: resumen

Los sectores del local y contar lo que hay en cada uno. Reglas completas en [rules.md](rules.md).

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** contar, quien tiene el permiso «Conteos» (R10; 02 · R9.2). Los sectores
existen siempre y los ve cualquiera; quien recibe mercadería se los asigna (R3.3). Quien no tiene «Atajos de teclado» (Zócalo 13) hace todo con el mouse.

## Lo decidido hasta ahora

### El sector

- **Un sector es un lugar del local con un nombre libre** («Pasillo 2 · Estante 4»), en una sola lista
  que se ordena como se recorre el local: en la computadora, arrastrando; en el celular, con «Más
  adelante» y «Más atrás».
- **Un producto tiene un solo sector,** el que se ve en la ficha y al vender (09). Lo que está en otro
  lugar se suma en el mismo renglón al contarlo.
- **El sector se pone** desde la ficha, desde la lista de stock eligiendo varios a la vez, o al contar
  el producto en un sector: si estaba en otro, avisa y pasa a este.
- **Al recibir mercadería** (11), un producto sin sector muestra «Sin sector» y se le elige uno con un
  toque; no se pide. Alcanza con «Recibir mercadería».
- **Borrar un sector con productos** los deja «Sin sector», y avisa cuántos son. Un sector con un
  conteo abierto no se borra.

### Contar

- **Se cuenta a ciegas:** quien cuenta no ve cuánto debería haber. Las diferencias aparecen en
  «Revisar», antes de cerrar.
- **El producto se elige** escaneando, buscando por texto o recorriendo la lista del sector, que
  muestra lo que falta contar. «Contar escaneando» suma 1 con cada lectura, con la cámara abierta,
  como en la venta, y el contador muestra un «clic» visible (en el celular, además vibra, después del
  primer toque); en el celular es una forma de «Escanear», y «Revisar y cerrar» es un botón siempre
  a la vista, que pasa a ser la acción principal con todo contado.
- **Contar dos veces el mismo producto** muestra lo que ya había y ofrece «Sumar» o «Reemplazar».
- **Del sector se baja un PDF para imprimir,** con código y descripción y sin cantidades esperadas; lo
  contado en papel se tipea después.
- **Lo encontrado que no está en el catálogo** se anota como «Encontrado sin producto», con
  descripción y cantidad: no suma stock y va a las anomalías.
- **Dos personas pueden contar el mismo sector a la vez:** cada una ve lo que contó la otra; si las dos
  cuentan lo mismo, avisa y ofrece sumar o reemplazar.
- **El mismo producto en dos conteos abiertos:** avisa y queda en el último.

### Conteo abierto

- **Hay un solo conteo abierto por sector,** que se retoma desde cualquier dispositivo. Pasados los
  días que fija Administración (06), de arranque 7, va a las anomalías.
- **Cada producto se compara con el stock del momento en que se contó;** lo vendido o recibido después
  se aplica encima. Un «Hay N» hecho después de contarlo gana: ese renglón ya no cambia el stock. Si
  lo vendido después deja la cuenta debajo de 0, queda en 0 y lo que faltó va a «no inventariado».
- **Un conteo abierto se descarta** sin mover nada.

### Cerrar

- **Lo del sector que no se contó** se lista al cerrar, y de cada uno, o de todos juntos, se elige «No
  hay ninguno», que deja 0, o «No se contó», que lo deja como estaba. De arranque, «No se contó».
- **En «Revisar» se ven todas las diferencias;** las que pasan el tope de ajuste grande (09) quedan
  marcadas «Recontar», que es opcional. Quien tiene «Ver costos» (08) las ve además en pesos.
- **Al cerrar se aplican todas,** como ajustes «Conteo de <sector>»; las grandes además van a las
  anomalías. No se espera aprobación.
- **Un producto «sin contar» que se cuenta** toma lo contado como stock; lo que había entrado antes
  (09) se olvida.
- **Un conteo cerrado no se anula:** se corrige con otro conteo o con «Hay N» (09).
- **Puede cerrar el mismo que contó;** queda quién contó y quién cerró.

### Qué contar primero

- **Los productos se ordenan por lo que mueven:** el costo por las unidades vendidas en los últimos 90
  días. Los que suman el 80 % son A, el 15 % siguiente B y el resto C. Los A se cuentan cada mes, los
  B cada 3 y los C cada 6; lo nunca contado va primero en su letra. Los números los fija
  Administración (06). Un «Hay N» (09) no cuenta como conteo. La letra se calcula sola y se ve en
  Conteos y en la ficha del producto (07); no cambia nada más.
- **«Para contar» muestra sectores,** ordenados por cuántos productos con el conteo vencido tienen;
  se cuenta el sector entero. Los productos sin sector se muestran aparte.

### Permisos (02)

- **«Contar stock»** deja crear, renombrar y ordenar sectores, asignar productos, contar y descartar
  un conteo abierto, e incluye «Conteos» (02 · R7.1). **Cerrar un conteo** pide «Ajustar stock» (09).
  Al instalar, los dos van al Administrador (Zócalo 02 · R7.4). Conteos lo ve quien tiene «Conteos» y
  cualquiera de los dos.

### Sin conexión (15)

- **Se cuenta sin conexión,** buscando en la copia del catálogo o escaneando, y lo contado se manda al
  volver. Crear sectores, empezar un conteo y cerrarlo necesitan conexión.
- **Lo contado sin conexión que llega con el conteo ya cerrado o descartado** se pierde, con un aviso
  a quien contó.

### Quién hizo qué (05) y anomalías (06)

- **El cierre es una sola acción,** con cada renglón adentro (contado, esperado, diferencia, quién lo
  contó y cuándo). Se anotan también abrir, descartar, los cambios de sectores y las asignaciones.
- **Van a las anomalías:** la diferencia grande, el conteo abierto hace mucho y lo encontrado sin
  producto.

### Las pantallas

- **Depósito → Conteos:** «Para contar»; los sectores, con cuántos productos tienen, su último conteo
  y si hay uno abierto; el conteo; «Revisar y cerrar»; y el historial. En el celular, pensado para
  una mano.

## Lo que falta decidir

Nada.
