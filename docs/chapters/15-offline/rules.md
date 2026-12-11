# 15 · Sin conexión: reglas

Trabajar sin internet. Tiene dos partes, que se construyen en dos etapas: **a. Entrar sin
conexión**, con la huella del celular (secciones 1 a 3), y **b. Trabajar sin conexión**: qué se hace
sin conexión en la ferretería, qué va en la copia, mandar lo hecho al volver la conexión, lo que
revisa el servidor de cada cosa y la anomalía «Hecho sin conexión» (secciones 4 a 14). Entrar con
conexión está en el [capítulo 01](../01-sign-in/rules.md).

**Estado:** etapa a (entrar sin conexión): Carlos la probó y anda, falta el manual. Etapa b: reglas
y pantallas aprobadas (etapa 1).

**La idea:** el sistema no frena, revisa. Sin conexión, el celular deja entrar a quien ya conoce;
cuando vuelve la conexión, el servidor confirma la entrada, y si no la puede confirmar, la sesión
se cierra y lo hecho queda sin aplicar hasta que lo decide quien revisa las anomalías (R8.2, R11).
En la ferretería, el servidor no frena lo que ya pasó en el mostrador: una venta hecha sin conexión
ya se cobró y la mercadería ya salió.

## 1. La opción «Trabajar sin conexión»

- **R1.1** Cada persona la prende o la apaga en cada dispositivo, en Más → Configuración (04 · R5). Está en el celular y en la computadora. En el celular deja entrar sin conexión con la
  huella (R2) y trabajar sin conexión (R4). En la computadora, que no tiene huella propia (01 · R2.4), no deja entrar sin conexión: deja seguir trabajando con la sesión que ya estaba
  abierta (R5.2).
- **R1.2** Solo la ve quien tiene el permiso «Trabajar sin conexión», que se da con un rol (02 · R7; 02 · R9.2). Al empezar lo tienen el Administrador y el Superadministrador, como todo
  permiso (02 · R9.4).
- **R1.3** Para prenderla hace falta conexión. En el celular hace falta además la huella de esa
  persona vinculada en ese celular (01 · R2.2): sin la huella vinculada, la opción aparece
  apagada y dice por qué (04 · R5.3), y sin conexión la huella de la entrada sigue apagada.
  La computadora no pide huella (R5.2).
- **R1.4** Prenderla deja, en el celular, entrar con la huella sin conexión (R2); y, en el celular
  y en la computadora, guardar lo que se hace sin conexión y mandarlo al volver (R4 a R7).
- **R1.5** El celular deja de poder entrar sin conexión cuando:
  - la persona apaga la opción;
  - se quita el vínculo de su huella;
  - en un contacto con el servidor, este dice que la cuenta fue dada de baja o que ya no tiene el
    permiso. Ahí la opción se apaga sola.

## 2. Entrar sin conexión

- **R2.1** Sin conexión, en un celular con la opción prendida y que cumple R2.2, la entrada deja
  prendida la huella; Google y «Escanear código QR» siguen apagados. Dice «Sin conexión: podés
  entrar con la huella hasta el martes 09:40» (el día y la hora en que se cumplen las horas de
  R2.2).
- **R2.2** Entra solo la cuenta vinculada a ese celular (01 · R2.3), y solo si:
  - en el último contacto con el servidor, la cuenta estaba activa y con el permiso;
  - pasaron menos de las **horas que fija Administración** desde ese contacto (06 · R11.1;
    de arranque, 24). El celular las recibe con cada contacto; uno que guardó su último contacto
    sin ellas usa 4, las más cortas, hasta su próximo pedido al servidor. Cuenta como contacto
    cualquier pedido con la sesión abierta que el servidor aceptó: después de «Salir», cuenta desde
    el último uso de la sesión;
  - la última sesión de ese celular no la cerró otro dispositivo (01 · R3.5): alguien la
    cerró a propósito, así que pide conexión. Después de «Salir» o de una sesión vencida, sí entra.
- **R2.3** Las horas se cuentan con el tiempo medido en el celular desde el último contacto, con
  el mismo cronómetro de R7.6, y no con su reloj: cambiarle la hora al celular no da más tiempo ni
  lo quita, tampoco a una sesión ya abierta sin conexión. Si la medición se perdió (por ejemplo, el
  celular se apagó después del último contacto), se cuenta con el reloj; y si el reloj marca una
  hora anterior a la más alta que vio la aplicación (con 5 minutos de margen por los ajustes de
  hora del celular), se toma como vencido.
- **R2.4** Si no cumple R2.2 o R2.3, la entrada queda como sin la opción: todo apagado y «Para
  entrar hace falta internet» (01 · R2.8).
- **R2.5** Sin conexión, la huella la verifica el lector del celular, y la aplicación comprueba que
  sea la vinculada a esa persona. La firma queda guardada como prueba de que fue esa persona: la
  que vale es la verificación del servidor, al volver la conexión (R3). Los intentos fallidos los
  cuenta el lector del celular.
- **R2.6** Al entrar se llega directo al marco, sin la espera «Entrando» (la huella se verifica en
  el celular, al instante), igual que con conexión (01 · R6), con la luz en «Sin conexión».
  La aplicación abre aunque no haya internet desde que se prendió el celular.
- **R2.7** La sesión que se abrió sin conexión dura hasta que vuelve la conexión (R3) o hasta que se
  cumplen las horas de R2.2. Ahí aparece la entrada encima de lo que había, sin borrarlo
  (01 · R3.4), con «Para entrar hace falta internet».

## 3. Al volver la conexión

- **R3.1** Con el primer pedido que llega, el celular manda la prueba de la huella. El servidor
  revisa que la firma sea de la huella vinculada a esa persona en ese celular, que la cuenta siga
  activa y con el permiso, que la prueba no se haya usado antes y que llegue antes de que se
  cumplan las horas que fija Administración (06 · R11.1) desde el último contacto con sesión
  de ese celular, que el servidor sabe. Valen las horas de ese momento: si bajaron mientras el
  celular estaba sin internet, una entrada que se pasó de las nuevas no se confirma (R3.2). Si todo
  pasa, abre la sesión y la persona sigue sin volver a entrar. Los tiempos de la sesión (01 · R3.1) cuentan desde ahí.
- **R3.2** Si algo no pasa, aparece la entrada encima de lo que había, sin borrarlo, con «No se
  pudo confirmar tu entrada sin conexión» y debajo «Entrá de nuevo para seguir donde estabas.».
  Si la cuenta fue dada de baja, dice lo mismo que una no autorizada (01 · R1.3).
- **R3.3** Queda en Quién hizo qué (05) que la persona entró sin conexión, a qué hora (la hora se
  saca como la de todo lo hecho sin conexión, R7.6), cuándo se confirmó según el servidor, o por qué
  no se confirmó.

## Escenarios de la etapa a

### La opción

- **E01** **Dado** un Administrador con la huella vinculada en su celular y con conexión, **cuando**
  prende «Trabajar sin conexión» en Configuración, **entonces** queda prendida.
- **E02** **Dado** una persona sin el permiso, **cuando** abre Configuración en el celular,
  **entonces** no ve la opción.
- **E03** **Dado** un celular sin la huella de la persona vinculada, **cuando** abre Configuración,
  **entonces** la opción está apagada y no se puede prender (04 · E30); sin conexión, la
  huella de la entrada está apagada.
- **E04** **Dado** una persona con el permiso en la computadora, **cuando** abre Configuración,
  **entonces** está la opción y prenderla no pide huella (R5.2); sin conexión, la entrada de la
  computadora sigue con todo apagado.
- **E05** **Dado** la opción prendida, **cuando** el servidor dice que la persona ya no tiene el
  permiso, **entonces** la opción se apaga y el celular ya no entra sin conexión.

### Entrar sin conexión

- **E06** **Dado** la opción prendida y el último contacto hace 3 horas, **cuando** se abre la
  aplicación sin conexión, **entonces** la huella está prendida, Google y escanear apagados, y dice
  hasta cuándo se puede entrar.
- **E07** **Dado** E06, **cuando** pone la huella, **entonces** entra al marco con la luz en «Sin
  conexión».
- **E08** **Dado** la opción prendida y el último contacto hace 25 horas, **cuando** se abre la
  entrada sin conexión, **entonces** todo está apagado y dice «Para entrar hace falta internet».
- **E09** **Dado** la opción prendida, un celular que se apagó después del último contacto y su
  reloj atrasado a antes de ese contacto, **cuando** se abre la entrada sin conexión, **entonces**
  todo está apagado.
- **E10** **Dado** la última sesión cerrada desde otro dispositivo, **cuando** se abre la entrada sin
  conexión, **entonces** todo está apagado.
- **E11** **Dado** la persona salió con «Salir», **cuando** vuelve a entrar sin conexión antes de las
  24 horas, **entonces** entra.
- **E12** **Dado** la opción apagada, **cuando** se abre la entrada sin conexión, **entonces** todo
  está apagado, como hoy.
- **E13** **Dado** la huella cancelada o rechazada por el lector, **cuando** se intenta entrar,
  **entonces** no entra y la entrada sigue igual.
- **E14** **Dado** una sesión abierta sin conexión, **cuando** se cumplen las 24 horas sin conexión,
  **entonces** aparece la entrada encima, sin borrar nada, con todo apagado.

### Al volver la conexión

- **E15** **Dado** una sesión abierta sin conexión, **cuando** vuelve la conexión y la cuenta sigue
  activa y con el permiso, **entonces** la persona sigue donde estaba sin volver a entrar.
- **E16** **Dado** una sesión abierta sin conexión de una cuenta dada de baja mientras tanto,
  **cuando** vuelve la conexión, **entonces** aparece la entrada encima con el mensaje de no
  autorizada y la opción se apaga.
- **E17** **Dado** una sesión abierta sin conexión, **cuando** vuelve la conexión y la huella ya no
  está vinculada en el servidor, **entonces** aparece «No se pudo confirmar tu entrada sin
  conexión».

### Seguridad

- **E18** **Dado** una prueba de huella ya usada, **cuando** se manda otra vez, **entonces** el
  servidor la rechaza.
- **E19** **Dado** una prueba firmada por otra huella, o con lo firmado cambiado, **cuando** llega al
  servidor, **entonces** la rechaza y la sesión no se abre.
- **E20** **Dado** que lo guardado en el celular dice que la cuenta es otra, **cuando** se entra sin
  conexión, **entonces** al volver la conexión el servidor rechaza la prueba, porque la huella no es
  de esa cuenta.
- **E21** **Dado** cualquier entrada sin conexión, confirmada o no, **cuando** vuelve la conexión,
  **entonces** queda en Quién hizo qué.

## Etapa b: trabajar sin conexión

Lo que sigue se suma a la etapa a: guardar en el dispositivo lo que se hace sin conexión, mandarlo
al volver y lo que el servidor hace con eso. Las reglas de cada cosa que se hace están en su
capítulo; acá está lo común a todas.

**Lo que no está acá, y por qué:**

- **No se administra sin conexión:** solo se hace el trabajo de todos los días del mostrador (R4.1;
  constitución, IV). Lo demás cambia cosas que valen para todos y tiene que verlas el servidor en el
  momento.
- **El servidor no frena lo que ya pasó:** lo hecho sin conexión ya pasó en el mostrador. Por eso
  revisa y, si algo no cierra, lo manda a las anomalías; no lo borra.
- **No se guardan costos, domicilios, correos, notas ni compras de los clientes en el dispositivo:**
  un celular perdido lleva lo mínimo para atender (R6.2, R6.3).
- **No se guardan las fotos de los productos:** ocupan mucho y no hacen falta para vender (R6.4).
- **No hay talonario en papel:** la factura de una venta hecha sin conexión se emite al volver (10).
- **La copia no se baja sola con datos móviles:** los datos se pagan (constitución, III). Lo hecho
  sí sale con datos, porque es poco y no puede esperar (R7.1).
- **Lo no enviado no tiene respaldo:** si el dispositivo se rompe o se borra antes de mandar, eso
  se pierde. Es un riesgo aceptado; la luz en rojo (R10.3) está para que pase poco.
- **Sin conexión no se entra a la computadora:** la opción ahí sirve solo para seguir con la sesión
  ya abierta (R5.2).

## 4. Qué se puede hacer sin conexión

- **R4.1** **Sin conexión, en un dispositivo con la opción prendida, se puede:**

  | Qué | Capítulo |
  |---|---|
  | Vender, anular, corregir, cambiar, vender en cuenta corriente y anotar «No llevó» | 10 |
  | Cobrar pagos de clientes y dar de alta un cliente con el alta rápida | 13 |
  | Anotar retiros, gastos e ingresos de la caja, y cerrar la caja | 14 |
  | Recibir mercadería a mano | 11 |
  | Contar | 16 |
  | Mandar un aviso de error o de mejora | 12 |

  Cada cosa, con sus reglas en su capítulo, pide el mismo permiso que con conexión, con los últimos
  permisos que el dispositivo conoció (02 · R7).
- **R4.2** **Todo lo demás necesita conexión:** ajustar el stock (09); los pedidos a proveedores,
  los pagos a proveedores y la foto de un comprobante (11); cambiar los datos de un cliente y
  habilitarle la cuenta (13); los presupuestos y los pedidos de clientes (10); crear sectores y
  empezar o cerrar un conteo (16); lo demás que cada capítulo dice que necesita conexión (10 · R8.6;
  11 · R11.4; 13 · R11.5; 14 · R3.7; 16 · R8.2); y todo lo de los capítulos que no están en R4.1.
  Sin conexión se ve gris, con lo último que se vio (00 · R4.4).
- **R4.3** **Hasta el tope de horas:** se puede trabajar sin conexión mientras pasen menos de las
  horas que fija Administración desde el último contacto con el servidor (R2.2; 06 · R11.1;
  de arranque, 24). Son las mismas horas, contadas igual, con el tiempo medido en el dispositivo y
  no con su reloj (R2.3), para entrar y para trabajar, en el celular y en la computadora. **El tope
  también lo controla el servidor:** lo que llega hecho después de cumplidas esas horas desde el
  último contacto de esa sesión con el servidor no se aplica solo: va a «Hecho sin conexión» con el
  motivo «Pasado el tope de horas» (R8.2), aunque el dispositivo lo haya dejado hacer.
- **R4.4** **Pasado el tope, solo se ve:** lo de R4.1 se pone gris, con «Pasaron 24 horas sin
  conexión: para seguir hace falta internet», y lo que estaba a medio hacer queda en la pantalla,
  sin perderse: una venta sin cobrar sigue ahí. Lo que ya estaba hecho y sin mandar sigue guardado.
- **R4.5** **Un dispositivo sin la opción prendida no guarda nada:** sin conexión, todo se pone
  gris y solo deja salir (00 · R4.4). La única excepción es el aviso de error o de mejora,
  que se guarda en cualquier dispositivo, cifrado (12 · R4.1, R4.5).
- **R4.6** **Sin conexión se ve lo último que el dispositivo conoció,** con su hora: lo que trae la
  copia (R6.2), el stock (09), el saldo de un cliente (13), y lo de los demás como estaba en el
  último contacto, como las ventas del día y la caja de los demás (R10.2).

## 5. La opción, en el celular y en la computadora

- **R5.1** **En el celular,** la opción es la de la etapa a (R1): prenderla deja entrar sin conexión
  y trabajar sin conexión, las dos cosas juntas.
- **R5.2** **La computadora también tiene «Trabajar sin conexión»,** en Más → Configuración, con el
  mismo permiso (R1.2). No deja entrar sin conexión, que sigue siendo solo con la huella del
  celular: deja seguir trabajando con la sesión que ya estaba abierta cuando se cortó, con las
  mismas reglas y el mismo tope (R4.3). Para prenderla hace falta conexión; no pide huella.
- **R5.3** **La opción es de cada persona en cada dispositivo** (04 · R1): en una
  computadora que usan varios, la tiene prendida quien la prendió, y lo guardado sin mandar de una
  persona no lo ve ni lo manda otra.
- **R5.4** **Si la computadora se queda sin sesión estando sin conexión** (se tocó «Salir», venció
  o se cerró el navegador y la sesión no sigue), no se puede volver a entrar hasta que haya
  internet. Lo que quedó sin mandar sigue guardado (R7.8).
- **R5.5** **Al prenderla, se baja la copia** (R6): se ve el avance y cuánto pesa. Si el dispositivo
  está con datos móviles, antes dice cuánto va a bajar y pregunta. Hasta que la copia termina de
  bajar, la opción dice «Bajando la copia» y todavía no se puede trabajar sin conexión.
- **R5.6** **La opción se apaga sola,** como en la etapa a (R1.5), cuando el servidor dice que la
  cuenta fue dada de baja o que ya no tiene el permiso; y además cuando el dispositivo fue
  denunciado como perdido (04 · R8).

## 6. Lo que se guarda en el dispositivo

- **R6.1** **Solo con la opción prendida,** el dispositivo guarda: la copia del catálogo, la copia
  de los clientes, lo que hace falta para seguir lo que se puede hacer sin conexión (los medios de
  pago, los ajustes de Administración que usan las pantallas de R4.1, los conteos abiertos, los
  proveedores activos, solo con su nombre, para recibir (11 · R11.1), y lo que cada capítulo diga)
  y lo hecho sin mandar.
- **R6.2** **La copia trae lo mínimo para hacer lo de R4.1.** **La copia del catálogo** trae de cada
  producto que se puede vender: la descripción, la marca, los códigos, la unidad, el precio de
  venta, el de oferta con su fecha de fin si tiene una (08 · R13.12), el IVA, el sector y el stock de
  ese momento. **No trae costos, márgenes ni de qué proveedor es cada producto,** tenga o no «Ver
  costos» la persona. La copia dice siempre de cuándo es, en cada pantalla que la usa sin conexión
  (10, 09).
- **R6.3** **Lo que esconde un permiso de ver no va en la copia,** tenga o no ese permiso la
  persona, ni los datos privados de clientes y proveedores que no hacen falta para atender (00 ·
  R9.4). Un dato privado va solo si es una excepción escrita, con su porqué: sin una excepción, el
  dato no va. **La copia de los clientes** trae, de los clientes activos: el nombre, el teléfono, el
  CUIT y la condición frente al IVA, el saldo, el límite, el descuento y la marca «atrasado». De los
  datos personales (la lista de 13 · R12.3) **deja pasar solo** el nombre y el teléfono, para buscar
  y elegir al cliente al vender y al cobrar, y el CUIT. **El CUIT es la excepción:** sin él no se
  puede hacer una factura A sin conexión, que se tipea y se verifica al volver (10 · R10.5). **No
  trae** el DNI, la razón social, el domicilio, el correo, las notas ni las compras; de los
  proveedores, solo el nombre (R6.1).
- **R6.4** **Las fotos de los productos no se guardan:** sin conexión se ven solo las que ese
  dispositivo ya había mostrado; las demás, sin foto.
- **R6.5** **La copia se pone al día sola solo por Wi-Fi,** cuando algo cambió, con los pedidos que
  la aplicación ya hace y trayendo solo lo que cambió. Con datos móviles no se baja sola.
- **R6.6** **Una copia vieja avisa:** pasados los días que fija Administración (R13.1; de arranque,
  3) sin ponerse al día, la pantalla dice de cuándo es y ofrece «Ponerla al día con datos», que
  dice cuánto va a bajar antes de empezar. Se puede seguir trabajando con la que hay.
- **R6.7** **Todo va cifrado.** En el celular, con una clave que solo da la huella de esa persona
  en ese celular: con el celular en otra mano, lo guardado no se puede leer. En la computadora, que
  no tiene huella, la clave se la da el servidor a esa persona cuando entra: sin entrar como esa
  persona, lo guardado en la computadora no se puede leer. **Cuándo se abre lo guardado:**
  - **En el celular, la huella se pide una vez por apertura de la aplicación, y solo cuando hace
    falta:** la primera vez que una pantalla necesita lo guardado, o en la misma huella de la entrada
    sin conexión. Mandar lo hecho no la pide.
  - **Un celular que no puede cifrar con la huella no prende la opción,** y dice por qué: «Este
    celular no puede guardar tus datos de forma segura». Como en el celular la opción es entrar y
    trabajar sin conexión juntas (R5.1), ese celular tampoco entra sin conexión.
  - **En la computadora, la clave que da el servidor dura lo que dura la pestaña:** recargarla sin
    conexión sigue andando; cerrarla deja lo guardado sin poder leerse hasta volver a entrar con
    conexión.
- **R6.8** **Si la copia no entra en el dispositivo,** no se baja y avisa cuánto lugar falta; se
  sigue con la que había. Si no había ninguna, la opción no se prende.
- **R6.9** **Las copias se borran del dispositivo** apenas este se entera de que: la persona apagó
  la opción; la cuenta fue dada de baja o perdió el permiso; o el celular fue denunciado como
  perdido. **Lo que estaba sin mandar no se borra:** se manda (R7) y el servidor lo revisa (R9).
- **R6.10** **Si el dispositivo se rompe, se pierde o se le borran los datos del navegador antes de
  mandar,** lo no enviado se pierde. No hay otra copia.

## 7. Mandar lo hecho

- **R7.1** **Sale solo, apenas vuelve la conexión,** sin que nadie toque nada, también con datos
  móviles y también si la aplicación estaba en otra pantalla. La luz dice «Enviando…» (00 · R4.1).
- **R7.2** **En el orden en que se hizo,** de a una cosa: una corrección no llega antes que lo
  que corrige.
- **R7.3** **Repetir el envío no duplica nada** (constitución, IV): si la conexión se corta a mitad
  y lo mismo se manda otra vez, el servidor lo aplica una sola vez.
- **R7.4** **Lo enviado se borra del dispositivo recién cuando el servidor contesta que lo
  recibió,** haya pasado la revisión o no. Si el servidor no contesta, se reintenta cuando vuelva a
  haber conexión; nunca con un temporizador que consulte la red (00 · R4.3).
- **R7.5** **Cada cosa lleva** quién la hizo, en qué dispositivo, la hora en que se hizo (R7.6) y
  la prueba de que salió de esa sesión (R2.5, R3.1). El servidor no aplica nada que no pueda atar a
  una persona y a una sesión suya. **Lo que llega más de 30 días después de cerrada la sesión con
  que se hizo** no se puede atar a esa sesión: no se aplica, queda en Quién hizo qué como intento
  rechazado y quien lo mandó recibe el aviso de R10.4.
- **R7.6** **La hora es la del servidor, no la del reloj del dispositivo** (constitución, VI): cada
  cosa lleva la hora del servidor en el último contacto de ese dispositivo más el tiempo que pasó
  desde ahí, medido en el dispositivo con un cronómetro que no depende del reloj que la persona
  puede cambiar. Es la hora que queda en lo hecho y en todo lo que sale de eso: en la venta, en su
  factura y en la caja.
  - **Si el cronómetro no alcanza para saberla** (por ejemplo, el dispositivo se apagó después del
    último contacto), la cosa lleva la hora del reloj del dispositivo, con la marca «hora no
    confirmada» (05 · R2.2).
  - **Si además esa hora es imposible** (anterior al último contacto de ese dispositivo con el
    servidor, o posterior a la hora en que llegó), se toma la hora de llegada, con la misma marca,
    y suma la anomalía «Hora imposible» (R8.1; 06 · R9.8), con el dispositivo, la persona,
    la hora del reloj y la de llegada. Se marca «Revisada».
- **R7.7** **La factura de una venta hecha sin conexión se emite al volver,** sola, con la fecha de
  la venta (10 · R10.8). Si ARCA ya no acepta esa fecha, se emite sola con la fecha del día y la
  venta conserva la suya (10 · R10.8).
- **R7.8** **«Salir» con cosas sin mandar** avisa cuántas hay («Tenés 3 cosas sin mandar. Quedan
  guardadas en este dispositivo y se mandan cuando vuelvas a entrar acá con internet.») y deja
  salir. Quedan guardadas y cifradas, y se mandan cuando esa persona vuelve a entrar en ese
  dispositivo con conexión. Lo mismo si la sesión vence. Otra persona que entre ahí no las ve ni
  las manda.
- **R7.9** **Con el celular y la computadora vinculados y sin internet,** el espejo sigue mientras
  dure la conexión directa (03 · R3). Lo que se hace queda guardado, una sola vez, en el
  dispositivo donde se confirmó, y sale por ese. Si solo uno de los dos tiene la opción prendida,
  se trabaja igual desde cualquiera de los dos, y lo hecho queda guardado en el que la tiene y
  sale por ese. Si no la tiene ninguno, no se guarda nada (R4.5).

## 8. Lo que revisa el servidor

- **R8.1** **El servidor no frena, revisa:** de cada cosa que llega mira quién la hizo, con qué
  sesión, a qué hora, y lo que diga el capítulo de esa cosa. Hay tres resultados:
  - **Pasa:** se aplica tal cual, con los valores con que se hizo, y no avisa nada. En la
    ferretería, se aplica con los precios que puso quien vendió.
  - **Pasa con una anomalía:** se aplica tal cual y además suma la anomalía que dice su capítulo:
    una hora imposible, que suma «Hora imposible» (R7.6); un precio que difiere del del servidor
    más del porcentaje de Administración (de arranque, 10) o que quedó debajo del costo, y una venta
    sobre el límite de la cuenta (10 · R8, 13); un cliente del alta rápida cuyo teléfono ya existía
    (13); una venta, un cobro de cuenta corriente o un retiro, gasto o ingreso de la caja que llega
    después del cierre de su caja: cuenta en esa caja y el cierre queda marcado «con ventas que
    llegaron después», que es el nombre de la marca también para cobros y movimientos (14).
  - **No pasa:** no se aplica, y queda en la anomalía «Hecho sin conexión» (R11) hasta que alguien
    la acepta o la rechaza.
- **R8.2** **No pasa,** y va a «Hecho sin conexión» con su motivo a la vista:
  - lo hecho por una persona dada de baja o desde un celular denunciado (R9);
  - lo hecho en una entrada sin conexión que el servidor no pudo confirmar (R3.2);
  - lo que al llegar ya no tiene sentido, porque otro dispositivo tocó lo mismo antes (R8.3);
  - lo hecho con un permiso que la persona perdió mientras el dispositivo estaba sin conexión
    (R8.4);
  - lo hecho con una sesión que se cortó con «Cortar sesiones y huellas» (02 · R5.3, R5.4 y
    R5.7), con el motivo «Sesión cortada»: el servidor no puede saber si lo hizo la persona o quien
    se quedó con el dispositivo. Una sesión cerrada con «Salir» o que venció no cuenta;
  - lo hecho después del tope de horas (R4.3), con el motivo «Pasado el tope de horas»;
  - lo que el capítulo de esa cosa diga que el servidor rechaza; por ejemplo, 11 · R11.3.
- **R8.3** **Si dos dispositivos tocan lo mismo,** el servidor aplica cada cosa en el orden de la
  hora en que se hizo, salvo dos correcciones de lo mismo. Lo que ya no tiene sentido cuando le toca
  (corregir algo que otro anuló, anular algo ya anulado) no se aplica: va a «Hecho sin conexión»,
  con los dos lados a la vista, para que quien revisa elija. Dos cosas que no se pisan pasan las
  dos, con la regla de siempre de su capítulo: **dos ventas del mismo producto** pasan las dos; si
  el stock no alcanza, queda en 0 y va a «no inventariado» (09). **Dos correcciones de lo mismo:**
  se aplica la que llega primero al servidor, aunque se haya hecho después, y la otra va a «Hecho
  sin conexión», con los dos lados a la vista, para que quien revisa elija.
- **R8.4** **Los permisos se revisan al llegar:** el servidor controla cada cosa como cualquier
  pedido (02 · R7.6). Lo hecho sin un permiso que la persona nunca tuvo se rechaza sin
  aplicarse y queda como intento rechazado en Quién hizo qué (05 · R1.2). Lo hecho con un
  permiso que la persona tenía y perdió mientras el dispositivo estaba sin conexión queda sin
  aplicar, en «Hecho sin conexión» (R11), hasta que alguien lo acepta o lo rechaza: como con una
  baja (R9.1), no importa si lo perdió antes o después de hacerlo.
- **R8.5** **Nada de lo que llega se da por bueno por venir del dispositivo:** los importes, las
  cantidades y las cosas que nombra se validan como los de cualquier pedido; un valor que el
  dispositivo dice que era el de la copia se compara con el del servidor.
- **R8.6** **Lo que llega y su capítulo dice que se aplica de otra forma, o que se pierde,** sigue lo
  que dice su capítulo, y lo que se pierde avisa a quien lo hizo (R10.4). **Lo que nombra un producto
  que mientras tanto se unió a otro** se aplica al producto unido (07 · R12.14), y pasa.
- **R8.7** **Lo contado en un conteo que al llegar ya estaba cerrado o descartado se pierde** (16):
  no se aplica ni queda para revisar, y quien contó recibe el aviso de R10.4, con qué productos
  eran.

## 9. Lo hecho por alguien dado de baja o desde un celular denunciado

- **R9.1** **Queda sin aplicar,** todo el envío, hasta que alguien con el permiso (R11.4) lo acepta
  o lo rechaza: de a una cosa o todo el envío junto. No importa si la baja o la denuncia fueron
  antes o después de hacerlo: el servidor no lo puede saber con certeza.
- **R9.2** **Lo aceptado se aplica en ese momento,** como si hubiera pasado la revisión, con la
  fecha y la hora en que se hizo; lo que su capítulo hace al aplicarse se hace ahí, con la fecha en
  que se hizo: **una venta aceptada se factura ahí,** con la fecha de la venta.
- **R9.3** **Lo rechazado no se aplica** (R11.5).
- **R9.4** **El dispositivo, apenas se entera,** borra sus copias y apaga la opción (R5.6, R6.9), y
  muestra la entrada encima de lo que había (R3.2).

## 10. Lo que ve la persona

- **R10.1** **La luz de conexión** dice cuánto hay por enviar («Sin conexión · 3 por enviar») y, al
  tocarla, qué es cada cosa, de cuándo y quién la hizo (00 · R4.1, R4.2).
- **R10.2** **La marca «Sin mandar»:** en cada lista donde aparece algo propio que todavía no salió:
  en «Ventas del día», en la caja y en cada lista. Lo de los demás se ve como estaba en el último
  contacto, con su hora.
- **R10.3** **La luz se pone en rojo** si algo lleva sin mandarse más de las horas que fija
  Administración (R13.1; de arranque, 4), y dice «Hace 4 horas que hay cosas sin mandar: buscá
  internet». Se sigue pudiendo trabajar.
- **R10.4** **Cuando se rechaza algo, y también cuando va a revisión,** quien lo hizo ve, la
  próxima vez que abre la aplicación con conexión, un aviso que no se va solo: qué fue (de una
  venta, con su hora y su total; de lo demás, lo que muestre su capítulo), por qué no pasó y qué
  hizo el sistema; si va a revisión, que quedó en «Hecho sin conexión» para que lo revise quien
  tiene «Revisar las anomalías» y que mientras tanto lo ve «En revisión» (R10.5). Se va con
  «Entendido». Lo aceptado y lo que pasó no avisan. El mismo aviso recibe quien hizo algo que al
  llegar se perdió (R8.6), como quien contó en un conteo que ya estaba cerrado (R8.7).
- **R10.5** **Mientras algo espera que lo acepten o lo rechacen,** quien lo hizo lo ve en su lista
  con «En revisión», sin poder cambiarlo.
- **R10.6** **En Configuración,** la opción muestra de cuándo es la copia, cuánto ocupa lo guardado
  en el dispositivo, cuántas cosas hay sin mandar y hasta cuándo se puede trabajar sin conexión.

## 11. La anomalía «Hecho sin conexión»

- **R11.1** **Es un tipo propio de anomalía** (06 · R9), para lo que no pasó (R8.2). Se
  agrupa por envío: el dispositivo, la persona, la hora en que se hizo (R7.6) y la hora de llegada.
- **R11.2** **Cada cosa del envío dice** qué es (una venta con sus renglones y su total, un pago o
  un ingreso de mercadería), a qué hora se hizo y **por qué no pasó.** Si chocó con lo que hizo
  otro dispositivo, se ven los dos lados.
- **R11.3** **Cada cosa tiene «Aceptar» y «Rechazar»,** y el envío entero también («Aceptar las
  5», «Rechazar las 5»). Rechazar pide confirmación, con lo que va a pasar. **Un cierre de caja que
  chocó con otro** (14 · R4.10) no tiene «Aceptar», que dejaría dos cierres de la misma caja: tiene
  «Rechazar» (R11.5) y «Visto», con el porqué a la vista. «Visto» lo deja como recuento del cierre
  que valió, a la vista en él, y la diferencia aparece en el cierre siguiente (14 · R4.10). En los
  dos casos se avisa a quien lo cerró (R10.4).
- **R11.4** **Acepta y rechaza quien tiene «Revisar las anomalías»** (06 · R9.3): no pide
  otro permiso. Nadie acepta ni rechaza lo que hizo él mismo.
- **R11.5** **Rechazar** deja la cosa sin efecto en los números, pero no esconde lo que pasó en el
  mostrador: de una venta rechazada, la mercadería igual salió y el dinero igual entró, así que el
  stock se ajusta por lo que salió y el dinero queda como diferencia de caja (14 · R7.9). Lo demás,
  igual que la venta, cada cosa en su capítulo:

  | Qué se rechaza | Qué pasa |
  |---|---|
  | Un cobro de cuenta corriente | No baja la deuda, y el dinero queda como diferencia de caja (13 · R11.6) |
  | Una recepción de mercadería | No suma stock, que se corrige con un «Hay N» o con un conteo (11 · R11.5) |
  | Un retiro, un gasto o un ingreso | Queda como diferencia de caja (14 · R7.9) |
  | Un cierre de caja | No cuenta como cierre, y lo que se sacó del cajón queda como diferencia de caja (14 · R7.9) |

  Quien la hizo recibe el aviso de R10.4.
- **R11.6** **Aceptar** la aplica (R9.2). Si al aceptarla ya no se puede aplicar (lo que
  corregía se anuló mientras tanto), se dice por qué y sigue abierta.
- **R11.7** **La anomalía se cierra sola** cuando todas las cosas del envío quedaron aceptadas o
  rechazadas. No se marca «Revisada» con cosas sin decidir.
- **R11.8** **Una decisión no se deshace:** lo aceptado se corrige después como cualquier venta
  (10), o cada cosa en su capítulo; lo rechazado se vuelve a cargar a mano.

## 12. Quién hizo qué

- **R12.1** **Cada acción hecha sin conexión** va a Quién hizo qué (05 · R1.1) cuando el
  servidor la aplica, con la marca «Hecho sin conexión», la hora en que se hizo (R7.6) y la hora de
  llegada.
- **R12.2** **Lo que no pasó también se anota,** con por qué; y aceptar o rechazar, con quién lo
  hizo, cuándo y qué cosa. Cuando dos dispositivos chocaron, quedan las dos versiones.
- **R12.3** **Se anota** prender y apagar la opción en un dispositivo, y que se apagó sola y por
  qué.

## 13. Los números y los permisos

- **R13.1** **Los números de la etapa b** se suman a Administración (06), con las reglas de
  cualquier ajuste para todos (06 · R2):
  - las horas para trabajar sin conexión: las de entrar (06 · R11.1; de arranque, 24);
  - a los cuántos días una copia avisa que está vieja: de arranque, 3;
  - a las cuántas horas de algo sin mandar la luz se pone en rojo: de arranque, 4.

  El rango de cada uno está en Administración (06 · R21).

  Cada dispositivo los recibe con su próximo pedido al servidor; uno sin conexión sigue con los
  que tenía (06 · R11.4).
- **R13.2** **No hay permisos nuevos:** prender la opción pide «Trabajar sin conexión» (R1.2), y
  aceptar o rechazar, «Revisar las anomalías» (06 · R9.3).

## 14. Lo que ve cada rol

- **R14.1** **El capítulo entero es del permiso «Trabajar sin conexión»** (R1.2; 02 · R9.2), las dos
  etapas: entrar sin conexión y trabajar sin conexión. Sin él, ningún dispositivo de esa persona
  guarda nada de la ferretería ni entra sin conexión, y no ve la opción «Trabajar sin conexión» de
  Configuración. La anomalía «Hecho sin conexión» la revisa quien tiene «Revisar las anomalías»
  (R11.4).
- **R14.4** **Quien no tiene «Atajos de teclado»** (21; 02 · R9.2): todo lo de este capítulo
  se hace con el mouse o con el dedo, y el teclado hace solo lo del navegador (00 · R2.16).
  Las teclas que nombra son sus atajos de arranque, que valen con ese permiso y que cada persona
  puede cambiar (21 · R5).

## Escenarios de la etapa b

### Qué se puede hacer

- **E22** **Dado** un celular con la opción prendida, la copia bajada y el último contacto hace 2
  horas, **cuando** se queda sin conexión, **entonces** Vender sigue andando con la copia, que dice
  de cuándo es, y la luz dice «Sin conexión».
- **E23** **Dado** E22, **cuando** se cobra una venta, **entonces** queda en «Ventas del día» con
  «Sin mandar» y la luz dice «Sin conexión · 1 por enviar».
- **E24** **Dado** E22, **cuando** se abre ajustar el stock, un pedido a un proveedor, los datos de
  un cliente o un presupuesto, **entonces** se ve gris, con «Sin conexión».
- **E25** **Dado** E22 y una persona sin «Mover dinero de la caja», **cuando** quiere anotar un
  retiro sin conexión, **entonces** no puede, igual que con conexión.
- **E26** **Dado** la opción prendida y el último contacto hace 25 horas, con una venta a medio
  hacer, **cuando** se mira Vender, **entonces** está gris, dice que hace falta internet, y la
  venta a medio hacer y lo que estaba sin mandar siguen ahí.
- **E27** **Dado** E22, un dispositivo que perdió la medición del tiempo y su reloj atrasado a
  antes del último contacto, **cuando** se quiere hacer algo, **entonces** no se puede: cuenta como
  pasado el tope.
- **E28** **Dado** un dispositivo sin la opción, **cuando** se queda sin conexión, **entonces**
  todo se pone gris, no se guarda nada, y solo se puede salir o mandar un aviso de error o mejora.
- **E104** **Dado** el tope de 24 horas y un celular cuyo último contacto con el servidor fue hace 30
  horas, **cuando** llega una venta hecha sin conexión 26 horas después de ese contacto, **entonces**
  no se aplica sola: queda en «Hecho sin conexión» con el motivo «Pasado el tope de horas» (R4.3,
  R8.2).

### La opción

- **E29** **Dado** una persona con el permiso en la computadora, con conexión, **cuando** abre
  Configuración, **entonces** está «Trabajar sin conexión» y la puede prender sin huella.
- **E30** **Dado** la computadora con la opción prendida y la sesión abierta, **cuando** se corta
  internet, **entonces** se sigue trabajando; **cuando** se toca «Salir», **entonces** la entrada
  dice «Para entrar hace falta internet».
- **E31** **Dado** una computadora donde una persona tiene la opción prendida y otra no, **cuando**
  entra la segunda y se corta internet, **entonces** todo se pone gris.
- **E32** **Dado** un celular con datos móviles, **cuando** se prende la opción, **entonces** antes
  de bajar la copia dice cuánto pesa y pregunta.
- **E33** **Dado** un celular que no puede cifrar con la huella, **cuando** se quiere prender la
  opción, **entonces** no se prende y dice por qué.
- **E34** **Dado** la copia a medio bajar, **cuando** se corta internet, **entonces** la opción
  dice «Bajando la copia» y no se puede trabajar sin conexión.
- **E98** **Dado** un celular que no puede cifrar con la huella, **cuando** se quiere prender
  «Trabajar sin conexión», **entonces** no se prende, dice por qué, y ese celular no entra sin
  conexión (R6.7).

### Lo que se guarda

- **E35** **Dado** una persona con «Ver costos» y la opción prendida, **cuando** se mira lo que
  guardó el dispositivo, **entonces** no hay costos ni márgenes, ni de qué proveedor es cada
  producto; de los proveedores está solo el nombre.
- **E36** **Dado** la copia de los clientes, **cuando** se mira lo guardado, **entonces** están el
  nombre, el teléfono, el CUIT, la condición frente al IVA, el saldo, el límite, el descuento y
  «atrasado», y no el domicilio, el correo, las notas ni las compras; no hay clientes dados de
  baja.
- **E96** **Dado** la copia de los clientes, **cuando** se mira lo guardado, **entonces** está el CUIT
  de cada cliente activo, y no están su DNI, su razón social, su domicilio, su correo ni su nota.
- **E37** **Dado** un dispositivo con Wi-Fi y un dato de la copia que cambió en el servidor,
  **cuando** hace su próximo pedido, **entonces** la copia queda con el dato nuevo, trayendo solo lo
  que cambió.
- **E38** **Dado** un celular con datos móviles y un dato de la copia que cambió, **cuando** hace su
  próximo pedido, **entonces** la copia no se baja sola.
- **E39** **Dado** los días en 3 y una copia de hace 4 días, **cuando** se abre una pantalla que la
  usa, **entonces** dice de cuándo es y ofrece «Ponerla al día con datos», con cuánto va a bajar; se
  puede seguir trabajando igual.
- **E40** **Dado** un dispositivo sin lugar para la copia nueva, **cuando** intenta bajarla,
  **entonces** no la baja, avisa cuánto lugar falta y sigue con la anterior.
- **E41** **Dado** lo guardado en un celular, **cuando** alguien lo lee sin la huella de esa
  persona, **entonces** no puede leer nada: ni las copias ni lo que está sin mandar.
- **E42** **Dado** la opción prendida con 2 cosas sin mandar, **cuando** la persona la apaga,
  **entonces** las copias se borran y las 2 cosas siguen guardadas hasta mandarse.
- **E43** **Dado** un producto cuya foto el dispositivo nunca mostró, **cuando** se lo busca sin
  conexión, **entonces** aparece sin foto.
- **E97** **Dado** un celular con la opción prendida, **cuando** se abre la aplicación con conexión
  y se vende, y después se queda sin conexión y abre Vender, **entonces** la huella se pide una sola
  vez, al abrir Vender sin conexión, y no otra vez en esa apertura (R6.7).
- **E99** **Dado** una computadora con la opción prendida y sin conexión, **cuando** se recarga la
  pestaña, **entonces** sigue andando con lo guardado; **y cuando** se cierra la pestaña y se vuelve
  a abrir sin conexión, lo guardado no se puede leer hasta entrar con conexión (R6.7).

### Mandar lo hecho

- **E44** **Dado** tres cosas sin mandar, **cuando** vuelve la conexión por datos móviles,
  **entonces** salen solas, en el orden en que se hicieron, la luz pasa por «Enviando…» y queda «En
  línea · todo enviado», y pierden «Sin mandar».
- **E45** **Dado** una cosa y su corrección sin mandar, **cuando** salen, **entonces** el servidor
  recibe primero la cosa.
- **E46** **Dado** una cosa que se estaba mandando cuando se cortó la conexión, **cuando** vuelve y
  se manda otra vez, **entonces** en el servidor está una sola vez.
- **E47** **Dado** una cosa enviada cuya respuesta no llegó, **cuando** se mira el dispositivo,
  **entonces** sigue guardada y «Sin mandar» hasta que el servidor contesta.
- **E48** **Dado** un dispositivo cuyo último contacto fue a las 9:00 del servidor y una venta
  hecha sin conexión 1 hora y 15 minutos después según su cronómetro, con el reloj del dispositivo
  marcando las 16:30, **cuando** llega a las 13:40 y se aplica, **entonces** la venta y su factura
  llevan las 10:15 de ese día, y en Quién hizo qué figuran las 10:15 y las 13:40.
- **E49** **Dado** una cosa de la que el cronómetro no puede decir la hora, con el reloj del
  dispositivo en una hora anterior al último contacto o posterior a la llegada, **cuando** llega,
  **entonces** se aplica con la hora de llegada, marcada «hora no confirmada», y hay una
  anomalía.
- **E50** **Dado** una venta hecha sin conexión, **cuando** llega y pasa, **entonces** su factura
  se emite sola con la fecha de la venta.
- **E51** **Dado** 3 cosas sin mandar, **cuando** se toca «Salir», **entonces** avisa que hay 3 y
  deja salir; **cuando** esa persona vuelve a entrar ahí con conexión, salen solas.
- **E52** **Dado** E51, **cuando** entra otra persona en ese dispositivo, **entonces** no ve esas 3
  cosas y no se mandan.
- **E53** **Dado** el celular y la computadora vinculados y sin internet, con la conexión directa,
  **cuando** se hace una cosa en la computadora, **entonces** queda guardada una sola vez, en la
  computadora, y el celular la ve.
- **E54** **Dado** la aplicación abierta, sin conexión y sin usarse, **cuando** pasa el tiempo,
  **entonces** no intenta consultar la red por su cuenta.
- **E85** **Dado** E22 y una venta armada que el cliente no lleva, **cuando** se toca «No llevó»,
  **entonces** queda anotado con «Sin mandar» y sale solo al volver la conexión.
- **E100** **Dado** una venta hecha sin conexión en una sesión cerrada hace 31 días, **cuando**
  llega, **entonces** no se aplica, queda en Quién hizo qué como intento rechazado y quien la mandó
  ve el aviso (R7.5).

### Lo que revisa el servidor

- **E55** **Dado** una venta hecha sin conexión con el precio de la copia, que en el servidor
  cambió menos que el porcentaje de Administración, **cuando** llega, **entonces** se aplica con el
  precio cobrado y no hay anomalía.
- **E56** **Dado** una venta en cuenta corriente hecha sin conexión que pasa el límite del cliente,
  **cuando** llega, **entonces** se aplica y hay una anomalía (13).
- **E57** **Dado** una venta que un celular corrigió sin conexión y que otro dispositivo anuló
  antes, **cuando** llega la corrección, **entonces** no se aplica y va a «Hecho sin conexión», con
  la anulación y la corrección a la vista.
- **E58** **Dado** dos dispositivos que corrigieron la misma venta sin conexión, y la corrección
  hecha después llega primero, **cuando** llega la otra, **entonces** queda aplicada la que llegó
  primero, la otra va a «Hecho sin conexión» con los dos lados, y las dos quedan en Quién hizo qué
  (R8.3).
- **E59** **Dado** dos dispositivos que vendieron sin conexión la última unidad de un producto,
  **cuando** llegan las dos ventas, **entonces** pasan las dos, el stock queda en 0 y la diferencia
  va a «no inventariado» (09).
- **E60** **Dado** un envío armado por fuera de la aplicación, con una cosa a nombre de una persona
  sin la prueba de su sesión, **cuando** llega, **entonces** el servidor no la aplica.
- **E61** **Dado** un envío con una venta con cantidad negativa o un producto que no existe,
  **cuando** llega, **entonces** el servidor la rechaza como la de cualquier pedido.
- **E62** **Dado** una entrada sin conexión que el servidor no pudo confirmar, con dos cosas hechas,
  **cuando** llegan, **entonces** las dos van a «Hecho sin conexión», sin aplicarse.
- **E82** **Dado** una venta hecha sin conexión de un producto que mientras tanto se unió a otro,
  **cuando** llega, **entonces** pasa, y la venta y el stock quedan en el producto unido.
- **E83** **Dado** tres productos contados sin conexión en un conteo que otra persona cerró
  mientras tanto, **cuando** llegan, **entonces** no se aplican ni van a «Hecho sin conexión», y
  quien contó ve un aviso con los tres productos, que se va con «Entendido».
- **E84** **Dado** un cobro de cuenta corriente en efectivo hecho sin conexión el lunes y la caja
  del lunes ya cerrada, **cuando** llega el martes, **entonces** cuenta en la caja del lunes, ese
  cierre queda marcado «con ventas que llegaron después» y hay una anomalía (14).
- **E103** **Dado** un Vendedor con «Trabajar sin conexión» prendido en el celular, **cuando** un
  Administrador le corta las sesiones con «Cerrar todas» mientras el celular sigue sin conexión, se
  cobra una venta en ese celular y después vuelve la conexión, **entonces** la venta no se aplica:
  queda en «Hecho sin conexión» con el motivo «Sesión cortada», y el Vendedor ve el aviso de que
  quedó para revisar (R8.2, R10.4).

### Dado de baja o celular denunciado

- **E63** **Dado** una persona que hizo 5 ventas sin conexión y fue dada de baja mientras tanto,
  **cuando** su celular vuelve a tener conexión, **entonces** las 5 llegan y quedan sin aplicar en
  «Hecho sin conexión», el celular borra sus copias, apaga la opción y muestra la entrada con el
  mensaje de no autorizada.
- **E64** **Dado** E63, **cuando** quien revisa toca «Aceptar las 5», **entonces** las 5 se
  aplican con la hora en que se hicieron, se facturan en ese momento con la fecha de cada venta y
  la anomalía se cierra.
- **E65** **Dado** E63, **cuando** quien revisa rechaza una venta y confirma, **entonces** la venta
  no cuenta, el stock se ajusta por lo que salió, el dinero queda como diferencia de caja, y la
  anomalía sigue abierta con las otras 4.
- **E66** **Dado** un celular denunciado como perdido con 2 cosas sin mandar, **cuando** vuelve a
  tener conexión, **entonces** las 2 llegan y quedan sin aplicar, y el celular borra sus copias.

### Lo que ve la persona

- **E67** **Dado** las horas en 4 y una cosa sin mandar hace 5 horas, **cuando** se mira la luz,
  **entonces** está en rojo y pide buscar internet; se puede seguir trabajando.
- **E68** **Dado** una cosa propia rechazada, **cuando** esa persona abre la aplicación con
  conexión, **entonces** ve un aviso con qué fue, por qué no pasó y qué hizo el sistema, que no se
  va hasta tocar «Entendido».
- **E69** **Dado** una cosa propia aceptada, **cuando** esa persona abre la aplicación,
  **entonces** no hay aviso y la cosa está en su lista, sin marca.
- **E70** **Dado** «Ventas del día» sin conexión, **cuando** se la mira, **entonces** las ventas
  propias sin mandar llevan «Sin mandar» y las de los demás son las del último contacto, con su
  hora.
- **E71** **Dado** la opción prendida, **cuando** se abre Configuración, **entonces** dice de
  cuándo es la copia, cuánto ocupa, cuántas cosas hay sin mandar y hasta cuándo se puede trabajar
  sin conexión.
- **E101** **Dado** una venta hecha sin conexión que al llegar va a «Hecho sin conexión»,
  **cuando** quien la hizo abre la aplicación con conexión, **entonces** ve un aviso que dice qué fue
  y que quedó para revisar, y la venta figura «En revisión» (R10.4).

### La anomalía y los permisos

- **E72** **Dado** un envío con 3 cosas que no pasaron, **cuando** se abre Anomalías, **entonces**
  hay una sola «Hecho sin conexión», con el dispositivo, la persona, las dos horas, y cada cosa con
  por qué no pasó, «Aceptar» y «Rechazar».
- **E73** **Dado** una persona sin «Revisar las anomalías», **cuando** intenta aceptar o rechazar
  por fuera de la pantalla, **entonces** el servidor lo rechaza, no cambia nada y queda el intento
  en Quién hizo qué.
- **E74** **Dado** quien revisa y una cosa que hizo él mismo, **cuando** la quiere aceptar,
  **entonces** no puede: la tiene que decidir otra persona.
- **E75** **Dado** una corrección sin aplicar cuya venta se anuló después, **cuando** se la acepta,
  **entonces** no se aplica, se dice por qué y sigue abierta.
- **E76** **Dado** una «Hecho sin conexión» con una cosa sin decidir, **cuando** se la quiere
  marcar «Revisada», **entonces** no se puede.
- **E77** **Dado** cualquier cosa aceptada o rechazada, **cuando** se mira Quién hizo qué,
  **entonces** figura quién la decidió y cuándo, y la cosa con la marca «Hecho sin conexión» y sus
  dos horas.
- **E78** **Dado** quien tiene «Cambiar los ajustes», **cuando** pone en 6 las horas para la luz en
  rojo, **entonces** cada dispositivo las usa desde su próximo pedido; con 0 o 25, no se guarda y
  se dice que va de 1 a 24.
- **E102** **Dado** un cierre de caja hecho sin conexión que llega después de que otra persona cerró
  esa caja, **cuando** quien tiene «Revisar las anomalías» lo abre en «Hecho sin conexión»,
  **entonces** tiene «Rechazar» y «Visto», no «Aceptar»; con «Visto», queda como recuento del cierre
  que valió y la diferencia aparece en el cierre siguiente; y quien lo cerró recibe el aviso
  (R11.3).

### La hora, el cifrado en la computadora y lo que cruza capítulos

- **E79** **Dado** una cosa de la que el cronómetro no puede decir la hora, con el reloj del
  dispositivo en una hora posterior al último contacto y anterior a la llegada, **cuando** llega,
  **entonces** se aplica con la hora del reloj del dispositivo, marcada «hora no confirmada», y no
  hay anomalía por la hora.
- **E80** **Dado** una computadora con cosas sin mandar de una persona, **cuando** alguien lee lo
  guardado sin entrar como esa persona, **entonces** no puede leer nada; **cuando** esa persona
  entra ahí con conexión, lo guardado se lee y sale solo.
- **E81** **Dado** una persona con «Mover dinero de la caja» que anotó un retiro sin conexión y a
  la que le quitaron el permiso mientras tanto, **cuando** el retiro llega, **entonces** no se
  aplica y queda en «Hecho sin conexión», para aceptar o rechazar.
- **E86** **Dado** la opción prendida, el último contacto hace 3 horas según el tiempo medido y el
  reloj del celular cambiado a dos días antes o dos días después, **cuando** se abre la entrada
  sin conexión, **entonces** la huella está prendida y dice hasta cuándo se puede entrar, igual
  que en E06; **cuando** el tiempo medido llega a las 24 horas, **entonces** todo se apaga, marque
  lo que marque el reloj.
- **E87** **Dado** una entrada sin conexión hecha 2 horas después del último contacto según el
  tiempo medido, **cuando** vuelve la conexión y se confirma, **entonces** en Quién hizo qué figura
  la hora del servidor de ese contacto más 2 horas, no la del reloj del celular.
- **E88** **Dado** el celular con la opción prendida y la computadora sin ella, vinculados y sin
  internet, con la conexión directa, **cuando** se cobra una venta en la computadora, **entonces**
  queda guardada una sola vez, en el celular, y sale por el celular al volver la conexión.
- **E89** **Dado** el celular y la computadora vinculados y sin internet, ninguno con la opción,
  **cuando** se quiere hacer algo, **entonces** no se puede: todo está gris y no se guarda nada.
