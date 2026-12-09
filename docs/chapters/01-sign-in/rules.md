# 01 · Entrar: reglas

Entrar y salir de la aplicación, y el marco vacío al que se llega. Las personas, los roles y las
sesiones de otros dispositivos están en el capítulo 02. Las reglas generales (el marco, el teclado,
la conexión, los formatos) están en el [capítulo 00](../00-app/rules.md).

**Estado:** aprobado.

## 1. Quién puede entrar

- **R1.1** Solo entran cuentas de Google autorizadas por un Administrador. Sin contraseñas.
- **R1.2** El primer Administrador de cada ambiente se carga al instalar, con el comando del
  capítulo 02 (02 · R1.2); entra como cualquier persona autorizada.
- **R1.3** Una cuenta que no está autorizada, o que fue dada de baja, ve: «Esta cuenta
  (nombre@gmail.com) no está autorizada. Pedile a un Administrador que agregue tu correo.» El
  mismo mensaje en los dos casos.
- **R1.4** Los correos se comparan sin distinguir mayúsculas.

## 2. Cómo se entra

| Dónde | Con Google | Con la huella |
|---|---|---|
| Celular | Sí | Sí, si el celular está vinculado a la cuenta |
| Computadora | Sí | Sí, con la del celular |

- **R2.1 Google** en la computadora y en el celular. Después de salir, Google pide elegir la
  cuenta: no entra solo con la última. La entrada puede quedar abierta todo el tiempo que sea:
  mientras se ve, renueva sola lo que necesita Google antes de que venza, y al volver a la vista un
  dispositivo que estuvo dormido. Si igual llegara vencido, dice «Pasó mucho tiempo desde que se
  abrió la entrada: tocá «Continuar con Google» otra vez.».
  - El botón de Google es el de Google, dibujado en su propio marco: no tiene letra con Alt
    (00 · R2.8) ni lo recorren las flechas; se llega a él con Tab.
  - Sigue el modo de la entrada (00 · R11): en modo claro, con el tema claro de Google; en modo
    oscuro, con el oscuro. Al cambiar de modo, cambia con él.
  - Mientras Google lo dibuja, su lugar, del mismo tamaño, muestra que está cargando, con las
    esperas de 00 · R7: nada antes de 300 ms; después, una línea fina con un tramo que la recorre;
    pasado 1 s, «Conectando con Google…». Cuando llega, la línea se completa y el botón aparece
    desde ella, sin que nada de la entrada se mueva. Si a los 8 s no llegó, dice «Google no
    responde · Reintentar», y «Reintentar» (Alt R) lo pide de nuevo. Sin conexión dice «Sin
    internet, Google no carga», y al volver la conexión lo pide de nuevo solo.
- **R2.2 La huella en el celular.** La primera vez que alguien entra con Google en un celular, la
  aplicación le ofrece, una sola vez, «¿Entrar con la huella la próxima vez?». Si dice que sí, el
  celular queda vinculado a esa cuenta. Si dice que no, puede vincularlo después desde
  Configuración (capítulo 04).
- **R2.3** Un celular se vincula a una sola cuenta. Para vincularlo a otra, primero se quita el
  vínculo anterior.
- **R2.4** La computadora no tiene huella propia: su huella es siempre la del celular.
- **R2.5 Entrar a la computadora con el celular.** La entrada de la computadora muestra siempre un
  código QR. Con el celular se lo lee y se pone la huella en el celular, sin tocar nada más en la
  computadora y sin paso de confirmar:
  - El código se renueva cada 60 segundos y sirve una sola vez.
  - El celular y la computadora tienen que estar en la misma red: salir a internet por la misma
    dirección, como pasa con los dos en el Wi-Fi del local. Así un código copiado en una página falsa
    desde otro lado no sirve. Si no están en la misma red, el celular no pide la huella y dice «Para
    entrar a la computadora, conectá este celular al mismo Wi-Fi»; la computadora sigue mostrando su
    código.
  - Antes de pedir la huella, el celular muestra qué computadora pide entrar: «¿Entrar en Chrome en
    Windows?». Si la computadora tiene nombre (04 · R9), dice los dos: «¿Entrar en Compu del mostrador
    (Chrome en Windows)?», porque el nombre lo elige una persona y el navegador no.
  - Si al aprobar la cuenta no puede entrar (dada de baja) o hay demasiados intentos, el celular
    dice lo mismo que la entrada (R1.3, R2.9), con la cuenta regresiva.
  - Leer el código con «Escanear»: si el celular no puede abrir la cámara, dice «No se pudo abrir
    la cámara. Podés leer el código con la cámara del celular.». Un QR que no es de Ferrebress no
    hace nada: la cámara sigue leyendo. El botón atrás del celular cierra la cámara y vuelve a la
    entrada, sin salir de la aplicación.
  - La computadora se entera en el momento, sin preguntar a ritmo fijo: espera por un canal
    abierto solo mientras el código está en pantalla (capítulo 00, R4.3).
- **R2.6** La computadora entra con el celular solo leyendo el código QR de Ferrebress. No se usa la
  entrada entre dispositivos del navegador o del sistema (passkeys por Bluetooth): la computadora
  no guarda nada de la huella del celular, y el celular habla solo con Ferrebress. Entrar así deja
  vinculados al celular y la computadora (03 · R1.5).
- **R2.7** Si el celular no tiene la sesión abierta y lee el código de la computadora, primero
  entra el celular y con eso entran los dos:
  - Con la huella vinculada, una sola huella hace entrar al celular y a la computadora.
  - Sin huella vinculada, entra con Google y en ese momento se le pide vincular la huella (la misma
    hoja de R2.2, que dice que es para entrar a la computadora); con esa huella entra la
    computadora. Entrar con Google en el celular no alcanza para aprobar una computadora.
  - Lo mismo si el celular ya tenía la sesión abierta pero no tiene huella vinculada.
  - Si el celular no puede vincular la huella (no tiene lector ni bloqueo de pantalla, o dice que
    no), la computadora no entra con él: el celular lo dice y la computadora sigue pudiendo entrar
    con Google.
- **R2.8** Sin conexión no se puede entrar. Los botones se apagan y la entrada dice «Para entrar
  hace falta internet». La excepción es el celular con «Trabajar sin conexión» prendido, que entra
  con la huella (capítulo 15). Cuando vuelve la conexión, los botones se prenden solos: si el navegador dice
  que hay red pero un pedido falló, la entrada a la vista vuelve a probar sola (a los 2, 4, 8, 16 y
  32 segundos, y después cada minuto) hasta que uno llegue.
- **R2.9** Como mucho los intentos por minuto que fija Administración (06 · R11.2), por dispositivo:
  de arranque, 10 con Google y 20 con la huella. Por dirección de internet, un tope fijo más alto (60
  por minuto), contra quien prueba desde afuera: en el local todos salen por la misma dirección, y el
  número de Administración frenaría a todos. Pasado cualquiera de los dos, la entrada dice cuánto
  falta para volver a intentar.
- **R2.10** Además, como mucho los intentos fallidos por hora por cuenta que fija Administración
  (06 · R11.3; de arranque, 20), desde cualquier
  dispositivo, contados aparte para Google y para la huella. Pasado eso, esa cuenta espera hasta que
  se cumpla la hora solo con esa forma de entrar: si se pasó con la huella, igual puede entrar con
  Google. Queda anotado para la auditoría.
- **R2.11 Los menos pasos para poner la huella.** El lector de la huella lo muestra el celular, y
  Ferrebress no suma nada alrededor:
  - La huella de la entrada («Ingresar con huella» en el celular) abre directo el lector, sin una
    hoja propia antes.
  - Que entró no se avisa: se ve solo, porque aparece el marco o entra la computadora que la
    persona tiene adelante. Mientras entra, se ve la espera.
  - Solo hay una hoja antes del lector cuando pregunta algo que el celular no dice: si quiere usar
    la huella (R2.2) o qué computadora pide entrar (R2.5). Su botón abre directo el lector, y es el
    toque que el navegador pide para abrirlo.
  - Vincular la huella tampoco se avisa: la hoja se cierra y el celular sigue donde estaba.

## 3. La sesión (ADR-015)

- **R3.1** Al entrar empieza una sesión, que termina cuando:
  - se toca «Salir»;
  - pasan **60 minutos sin pedidos al servidor**; cada pedido vuelve a contar desde cero;
  - pasan **8 horas desde que se entró**, aunque se esté usando;
  - alguien la cierra a distancia o la persona es dada de baja (capítulo 02).
- **R3.2** Los dos tiempos los fija un Administrador desde Administración (06 · R6); de arranque,
  60 minutos y 8 horas. Los cuenta el reloj del servidor.
- **R3.3** Solo cuentan como uso los pedidos al servidor. Mirar una pantalla sin pedir nada no
  cuenta. Usar el celular y la computadora en espejo cuenta como uso de las dos sesiones (03 · R2.5).
  Lo que una pantalla pide sola, sin que nadie la toque, no cuenta: por ejemplo, Quién hizo qué
  poniéndose al día con «Actualizar solo» (05 · R4.6).
- **R3.4** Cuando la sesión termina, la aplicación muestra la entrada encima de lo que había, sin
  borrarlo, salvo lo que pide «Ver costos» (costos, márgenes y proveedores), que deja de estar en la
  pantalla en ese momento, así nadie lo lee debajo de la entrada; vuelve al entrar. Si vuelve a
  entrar la misma persona, sigue donde estaba. Si entra otra, lo que la
  anterior tenía a medio hacer y sin cobrar se descarta, y lo que tenía sin enviar se manda igual
  (R4).
- **R3.5** Si la sesión la cerró otro dispositivo, la entrada dice «Tu sesión se cerró desde otro
  dispositivo»; si venció (R3.1, R3.2), «Tu sesión venció». En los dos casos, debajo: «Entrá de
  nuevo para seguir donde estabas.».
- **R3.6** Sin conexión, la sesión no vence en el dispositivo: ni por los 60 minutos sin uso ni por
  el tope de 8 horas, porque sin internet no se podría volver a entrar y el mostrador se frenaría.
  Cuando vuelve la conexión, el servidor la revisa: si sigue vigente, todo sigue; si
  venció, aparece la entrada encima de lo que había, sin perder nada, y lo pendiente se manda con
  la prueba de quien lo hizo (R4).

## 4. Lo que quedó sin enviar

Estas reglas valen desde el módulo 15 (Sin conexión), que es el primero que deja hacer algo sin
conexión; sus escenarios (E29 a E33) se prueban ahí. Mientras tanto, lo único que puede quedar sin
enviar es «Salir» (R5.2).

- **R4.1** Lo que se hizo sin conexión y no se envió queda guardado en el dispositivo, también al
  salir y al vencer la sesión.
- **R4.2** Se manda apenas entra cualquier persona en ese dispositivo, siempre a nombre de quien lo
  hizo.
- **R4.3** El servidor lo acepta a nombre de esa persona solo si viene con la prueba de su pase y
  su sesión no fue cerrada a mano. Que el pase haya vencido no importa. Si la persona fue dada de
  baja, va a la revisión de un Administrador.

## 5. Salir

- **R5.1** En la computadora, «Salir» está en la tarjeta de la persona, siempre a la vista en el marco; en el
  celular, en Más.
- **R5.2** Se puede salir con o sin conexión. Sin conexión, el dispositivo deja la sesión al
  instante y el servidor la cierra cuando vuelve la conexión.
- **R5.3** Salir lleva a la entrada.

## 6. A dónde se llega

- **R6.1** Al entrar se llega al marco (capítulo 00): el menú, la luz de conexión y la tarjeta de
  la persona con su nombre, su rol y «Salir»; el área de trabajo, en blanco.
- **R6.2** Al entrar se abre la pantalla de la primera opción del menú. Mientras no exista ningún
  otro módulo, esa pantalla está en blanco y todas las opciones del menú dicen «Pronto».

## 7. La entrada

- **R7.1** **Qué tiene que haber y qué se destaca.** Una sola pantalla que se adapta al ancho. Lo que
  se ofrece depende del dispositivo y no del ancho:
  - **En la computadora** se destacan el código QR, con sus pasos, y «Continuar con Google». Nunca
    muestra la huella ni «Escanear», aunque su ventana sea angosta; ahí el QR va arriba, sus pasos
    debajo, y después Google. Arriba a la derecha dice el nombre de la computadora (04 · R9), o «Esta
    computadora» si no tiene, y si llega al servidor.
  - **En el celular** se destacan sus tres formas de entrar: «Continuar con Google», «Ingresar con
    huella» y «Escanear código QR», para hacer entrar a la computadora con su código. El botón de la
    huella se llama «Ingresar con huella» en toda la entrada (R2.11).
  - **Los textos son cortos** (00 · R3.2): dice «Iniciá sesión», y lo que explica cada forma de
    entrar va en su «?». El subtítulo («Accedé a tu cuenta para gestionar precios, ventas y stock
    desde cualquier lugar.») y lo que hace Ferrebress también van en «?»; «Ver el manual» queda al
    pie (R7.2). Abajo dice «¿No tenés cuenta? Contactá a tu administrador.».
  - «Iniciá sesión», «Continuar con Google», «Ingresar con huella» y «Escanear código QR» son
    palabras solo de esta pantalla: el resto de la aplicación dice «Entrar».
- **R7.2** La entrada de la computadora tiene «Ver el manual» al pie (en el celular, el manual se
  abre desde Más), y abre el manual sin haber entrado (00 · R6.1). Sin
  conexión se pone gris (00 · R4.4).
- **R7.3** En un rincón tiene el botón de sol y luna, y la entrada también tiene su modo claro y su
  modo oscuro, como toda la aplicación (00 · R11). Antes de saber quién es, vale lo del dispositivo:
  lo último que se eligió en él o, si nunca se eligió, lo que diga el sistema.

## Escenarios

### Quién puede entrar

- **E01** **Dado** el primer Administrador cargado con el comando de instalación, **cuando** esa
  cuenta entra con Google por primera vez, **entonces** entra como Administrador.
- **E02** **Dado** una cuenta no autorizada, **cuando** entra con Google, **entonces** ve «Esta cuenta
  (su correo) no está autorizada. Pedile a un Administrador que agregue tu correo.» y no entra.
- **E03** **Dado** una cuenta dada de baja, **cuando** entra con Google o con la huella, o aprueba con
  el celular la entrada de una computadora, **entonces** ve el mismo mensaje que una no autorizada.
- **E04** **Dado** el correo autorizado «Juan.Perez@gmail.com», **cuando** entra
  «juan.perez@gmail.com», **entonces** entra.

### Google y la huella

- **E05** **Dado** una cuenta autorizada, **cuando** entra con Google en la computadora, **entonces**
  llega al marco.
- **E06** **Dado** una cuenta autorizada en un celular sin huella vinculada, **cuando** entra con Google
  por primera vez, **entonces** llega al marco y se le ofrece una sola vez entrar con la huella la
  próxima vez.
- **E07** **Dado** que aceptó, **cuando** pone la huella, **entonces** el celular queda vinculado a esa
  cuenta, y la próxima vez entra con la huella sin pasar por Google.
- **E08** **Dado** que no aceptó, **cuando** vuelve a entrar con Google en ese celular, **entonces** no
  se le vuelve a ofrecer.
- **E09** **Dado** un celular vinculado a una cuenta, **cuando** otra cuenta entra con Google y quiere
  vincularlo, **entonces** no puede hasta que se quite el vínculo anterior.
- **E10** **Dado** la computadora, **cuando** se entra, **entonces** nunca se ofrece registrar una
  huella en ella.
- **E11** **Dado** que se tocó «Salir», **cuando** se vuelve a entrar con Google, **entonces** Google
  pide elegir la cuenta.

### Entrar a la computadora con el celular

- **E12** **Dado** la entrada de la computadora, **cuando** se la mira, **entonces** muestra un código
  QR que cambia cada 60 segundos.
- **E13** **Dado** un celular con sesión en la misma red que la computadora, **cuando** lee el código,
  **entonces** muestra qué computadora pide entrar y pide la huella; puesta la huella, la computadora
  entra sola, sin tocar nada en ella.
- **E13b** **Dado** un celular en otra red que la computadora (por ejemplo, con datos móviles),
  **cuando** lee el código, **entonces** no pide la huella, le dice que se conecte al mismo Wi-Fi y la
  computadora sigue con su código.
- **E14** **Dado** un código ya usado, **cuando** otro celular lo lee, **entonces** no sirve.
- **E15** **Dado** un código de hace más de 60 segundos, **cuando** se lo lee, **entonces** no sirve.
- **E16** **Dado** un celular sin sesión y con la huella vinculada, **cuando** lee el código y pone la
  huella, **entonces** entran el celular y la computadora.
- **E16b** **Dado** un celular sin huella vinculada, **cuando** lee el código, **entonces** entra con
  Google si no tenía sesión, se le pide vincular la huella y, al ponerla, entra la computadora.
- **E16c** **Dado** un celular sin huella vinculada, **cuando** lee el código y no vincula la huella,
  **entonces** la computadora no entra y el celular dice que puede entrar con Google en ella.
- **E17** **Dado** una computadora cuyo navegador puede usar un celular cercano por Bluetooth,
  **cuando** se abre la entrada, **entonces** muestra igual el código QR de Ferrebress y no ofrece la
  entrada del navegador.
- **E18** **Dado** el código QR en pantalla, **cuando** no pasa nada, **entonces** la computadora no
  hace pedidos al servidor a ritmo fijo.

### Sin conexión e intentos

- **E19** **Dado** que no hay conexión, **cuando** se abre la entrada, **entonces** los botones están
  apagados y dice «Para entrar hace falta internet».
- **E45** **Dado** la entrada apagada porque un pedido falló justo al volver la red, **cuando** la red
  ya anda, **entonces** los botones se prenden solos, sin tocar nada.
- **E20** **Dado** 10 intentos con Google en un minuto desde un dispositivo, **cuando** se intenta otra
  vez, **entonces** no se intenta y la entrada dice cuánto falta para volver a probar.

- **E20b** **Dado** 20 intentos fallidos en una hora con una misma cuenta, desde dispositivos
  distintos, **cuando** se intenta de nuevo con esa cuenta y la misma forma de entrar, **entonces** no
  se intenta, la entrada dice cuánto falta y queda anotado para la auditoría.
- **E20c** **Dado** 20 firmas de huella fallidas en una hora para una cuenta, **cuando** esa persona entra
  con Google, **entonces** entra.

### La sesión

- **E21** **Dado** una sesión, **cuando** pasan 59 minutos sin pedidos y se hace uno, **entonces** sigue
  abierta y vuelve a contar desde cero.
- **E22** **Dado** una sesión, **cuando** pasan 60 minutos sin pedidos, **entonces** el próximo pedido
  muestra la entrada encima de lo que había.
- **E23** **Dado** una sesión que se usa sin parar, **cuando** pasan 8 horas desde que se entró,
  **entonces** el próximo pedido muestra la entrada, aunque haya habido pedidos hace un minuto.
- **E24** **Dado** pedidos automáticos cada pocos minutos, **cuando** pasan 8 horas desde que se entró,
  **entonces** la sesión vence igual.
- **E25** **Dado** la sesión vencida con una venta a medio armar, **cuando** vuelve a entrar la misma
  persona, **entonces** sigue donde estaba, con la venta.
- **E26** **Dado** la sesión vencida con una venta a medio armar, **cuando** entra otra persona,
  **entonces** la venta a medio armar se descarta.
- **E27** **Dado** una sesión cerrada desde otro dispositivo, **cuando** el dispositivo hace su próximo
  pedido, **entonces** muestra la entrada con «Tu sesión se cerró desde otro dispositivo».
- **E28** **Dado** un dispositivo sin conexión, **cuando** pasan más de 60 minutos sin uso o más de 8
  horas desde que se entró, **entonces** la sesión sigue abierta en el dispositivo y se puede seguir
  vendiendo.
- **E28b** **Dado** una sesión que venció en el servidor durante un corte, **cuando** vuelve la
  conexión, **entonces** aparece la entrada encima de lo que había, y al volver a entrar lo pendiente
  se manda a nombre de quien lo hizo.

### Lo que quedó sin enviar

- **E29** **Dado** cosas sin enviar de una persona, **cuando** sale, **entonces** quedan guardadas en el
  dispositivo.
- **E30** **Dado** cosas sin enviar de una persona, **cuando** entra otra persona en ese dispositivo con
  conexión, **entonces** se mandan, a nombre de quien las hizo.
- **E31** **Dado** cosas sin enviar cuyo pase ya venció, **cuando** se mandan, **entonces** el servidor
  las acepta a nombre de quien las hizo.
- **E32** **Dado** cosas sin enviar que dicen ser de una persona pero no traen la prueba de su pase,
  **cuando** se mandan, **entonces** el servidor no las acepta.
- **E33** **Dado** cosas sin enviar de una persona dada de baja, **cuando** se mandan, **entonces** van
  a la revisión de un Administrador.

### Salir y a dónde se llega

- **E34** **Dado** la computadora, **cuando** se toca la tarjeta de la persona, **entonces** está
  «Salir»; en el celular, está en Más.
- **E35** **Dado** una sesión, **cuando** se toca «Salir», **entonces** se vuelve a la entrada y la
  sesión deja de valer en el servidor.
- **E36** **Dado** que no hay conexión, **cuando** se toca «Salir», **entonces** se vuelve a la entrada
  al instante, y el servidor cierra la sesión cuando vuelve la conexión.
- **E37** **Dado** que se entró en el ambiente de pruebas, **cuando** se llega al marco, **entonces**
  se ven el menú con todo en «Pronto», la luz de conexión, la tarjeta con el nombre, el rol y
  «Salir», y el área de trabajo en blanco.

### La entrada

- **E38** **Dado** la entrada, **cuando** se abre en la computadora, **entonces** se destacan el código
  QR y «Continuar con Google», con «Ver el manual» al pie, y el subtítulo y lo que hace Ferrebress
  están en «?», no a la vista; **y cuando** se abre en el celular, **entonces** se destacan
  «Continuar con Google», «Ingresar con huella» y «Escanear código QR», y lo que explica cada una
  está en su «?».
- **E46** **Dado** la entrada en modo claro, **cuando** se la mira, **entonces** el botón de Google está
  con el tema claro de Google; **cuando** se pasa a modo oscuro, **entonces** cambia al oscuro.
### Seguridad

- **E40** **Dado** el pase de una sesión, **cuando** se lo busca en la base, **entonces** solo está su
  huella (hash), nunca el pase.
- **E41** **Dado** la página de la aplicación, **cuando** su código intenta leer el pase, **entonces**
  no puede: está en una cookie protegida.
- **E42** **Dado** un pedido que llega desde otro sitio con la cookie, **cuando** el servidor lo
  recibe, **entonces** lo rechaza.
- **E43** **Dado** un pedido de huella, **cuando** pasan 5 minutos sin usarlo o se usó una vez,
  **entonces** ya no sirve.
- **E44** **Dado** cualquier entrada, salida o intento rechazado, **cuando** pasa, **entonces** queda
  anotado con quién, cuándo y desde qué dispositivo, para la auditoría (capítulo 05).
