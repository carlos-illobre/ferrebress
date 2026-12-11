# 03 · Celular y computadora: reglas

El celular y la computadora de una misma persona trabajan juntos. Se construye en dos etapas
(roadmap): **a. Vínculo y espejo** y **b. Lector de códigos y fotos** (la cámara del celular lee
códigos y saca fotos para la computadora): primero el lector de códigos (sección 9) y después las
fotos (sección 10, que la computadora se la pida al celular).

**Estado:** etapa a, aprobada; el lector de códigos, aprobado; las fotos, aprobadas.

**La idea:** vinculados, el celular y la computadora son una sola aplicación en dos pantallas, como
un control remoto: lo que se toca en uno se ve en el otro. Se hablan directo por el Wi-Fi del local,
y el servidor solo los presenta y hace de respaldo. Ningún otro capítulo depende de este: si se
quita, el resto sigue andando igual.

## 1. Vincular

- **R1.1** Se vinculan un celular y una computadora con **la misma persona adentro**. El vínculo es
  uno con uno **para cada persona**: el celular de una persona está vinculado a una sola computadora y
  esa computadora, para ella, a un solo celular. Una computadora que usan dos personas puede estar
  vinculada al celular de cada una; cada una ve solo el suyo, con su sesión.
- **R1.2** **Vincular no pide ningún permiso** (02 · R7.2): solo junta dos dispositivos de la misma
  persona.
- **R1.3** **Con el botón:** en la computadora, en el detalle del indicador (R4), «Vincular el
  celular» muestra un código QR. El celular lo lee desde el detalle de su indicador («Leer el
  código») o con la cámara del teléfono, que abre la aplicación.
  - El código se renueva cada 60 segundos y sirve una sola vez.
  - La computadora se entera en el momento, sin preguntar a ritmo fijo: espera por un canal abierto
    solo mientras el código está en pantalla (00 · R4.3).
  - No hace falta que estén en la misma red: si no lo están, quedan vinculados y se hablan por el
    servidor (R3.2).
- **R1.4** **Si alguno de los dos ya está vinculado** a otro dispositivo, el celular lo avisa antes:
  «Este celular está vinculado a Chrome en Windows. ¿Reemplazar?» (o «Esta computadora está
  vinculada a otro celular»). Al aceptar, el vínculo anterior se termina; al cancelar, no cambia
  nada.
- **R1.5** **Al entrar a la computadora con el celular** (01 · R2.5), quedan vinculados. Si alguno
  ya tenía otro vínculo, se reemplaza sin preguntar: leer el código de esa computadora ya dice que
  se la quiere usar. Si reemplazó uno, el celular avisa una vez «Ahora este celular está vinculado a
  Chrome en Windows», con «Desvincular», para que se note si no era la computadora que se quería.
- **R1.6** **Con otra persona en el celular**, el código no vincula: el celular dice «Este código es
  de otra cuenta. Entrá con la misma cuenta en los dos». No ofrece cambiar de cuenta.
- **R1.7** Vincular necesita internet en los dos: el servidor los presenta. Un celular que entró
  sin conexión con la huella (15) no puede vincularse hasta que el servidor confirme su
  entrada: dice «Para vincular hace falta internet. Probá cuando vuelva la conexión».

## 2. Cuánto dura y qué lo termina

- **R2.1** **El vínculo es de ese celular, esa computadora y esa persona**, no de la sesión. Al
  salir de uno o de los dos, o si la sesión vence (01 · R3), queda dormido, y se despierta solo
  cuando la misma persona vuelve a entrar en ese dispositivo. Si entra otra persona, el vínculo no
  se le aplica y para ella ese dispositivo no está vinculado.
- **R2.2** **Dura 30 días desde la última vez que los dos estuvieron conectados en espejo**: un
  vínculo que se usa no vence. Los días los fija un Administrador en Administración (06 · R7); de
  arranque, 30.
- **R2.3** **Se termina** cuando:
  - se desvincula desde cualquiera de los dos (R5.3);
  - se reemplaza por otro (R1.4, R1.5);
  - vence (R2.2);
  - se cierra desde otro dispositivo la sesión de uno de los dos (02 · R5.3, R5.4);
  - se le quita la huella al celular o se lo corta como perdido (02 · R5.6, R5.7), salvo que se la
    quite la misma persona en ese celular (04 · R6.2): no es un celular perdido;
  - la persona se da de baja (02 · R4.1).
- **R2.4** Al terminar, cada uno sigue por su lado en la pantalla en la que estaba, y su indicador
  dice «Sin vincular». Para volver a trabajar juntos se vincula de nuevo.
- **R2.5** **Usar el espejo cuenta como uso de las dos sesiones** (01 · R3.3): mientras se use uno de
  los dos, ninguna sesión vence por falta de uso, aunque el otro solo muestre (el tope de 01 · R3.1
  sigue). Sin que nadie toque ninguno, vencen como siempre. Por eso una computadora con la sesión
  abierta y sin nadie adelante sigue viva mientras se use el celular en espejo, y al revés.
- **R2.6** **Un vínculo terminado deja de espejar enseguida:** cada uno, mientras se usa, comprueba
  con el servidor como mucho cada 4 minutos que el vínculo y la sesión del otro siguen; si no, deja de
  mandarle y de recibirle. Así un celular cortado o una sesión cerrada desde Usuarios ven, como mucho,
  lo que se mostró en esos minutos.

## 3. La conexión entre los dos

- **R3.1** **Directa por el Wi-Fi:** vinculados y con la aplicación abierta en los dos, se hablan
  directo, sin pasar por internet. El servidor solo los presenta: abre un canal para eso y lo
  cierra apenas se encuentran.
- **R3.2** **Por el servidor, de respaldo:** si la red o el navegador no permiten la conexión
  directa (un Wi-Fi que aísla los dispositivos, un navegador viejo, o uno de los dos fuera del
  local), se hablan por el servidor, solo mientras los dos tienen la aplicación abierta.
- **R3.3** **El respaldo no reintenta la conexión directa por su cuenta:** si no se pudo, es la red
  o el navegador, y reintentar gasta datos sin cambiar nada. Se vuelve a probar solo cuando alguien
  toca «Probar conexión directa» en el detalle del indicador, o al volver a encontrarse (R3.5).
- **R3.4** **Sin internet:** si se corta internet y el Wi-Fi del local sigue, la conexión directa
  sigue andando, con la última comprobación del servidor (R2.6) hasta que vuelva internet o hasta 30
  minutos sin poder comprobar: después deja de espejar y el indicador dice «Sin internet». Dónde
  queda guardado lo que se hace mientras tanto lo dice Sin conexión (15 · R7.9). Así nadie
  estira el espejo cortándole internet a propósito a uno de los dos. Si la
  conexión directa también se corta mientras no hay internet, no se pueden volver a encontrar hasta
  que vuelva: con la pantalla a la vista, la aplicación vuelve a probar a los 2, 4, 8, 16 y 32 segundos
  y después cada minuto, y apenas llega al servidor se encuentran solos.
- **R3.5** **Cuando uno de los dos se cierra** (la pestaña, la pantalla del celular apagada, otra
  aplicación encima), el otro sigue solo y su indicador dice «Esperando al celular» o «Esperando a
  la computadora». Al volver, se encuentran solos:
  - **la computadora a la vista escucha** mientras espera al celular, así se entera en el momento de
    que el celular volvió;
  - **el celular no escucha:** se entera de que la computadora volvió con su próximo pedido al servidor;
  - **con la pantalla del celular apagada unos minutos,** la conexión directa se conserva sin espejar:
    si vuelve antes, se encuentran al instante y sin pasar por internet.
- **R3.6** **Nada corre de fondo:** sin vínculo no hay ningún canal abierto ni temporizador que
  consulte la red por el vínculo (00 · R4.3). Con el otro cerrado, el único canal es el de la computadora
  a la vista que espera (R3.5); oculta, nada.

## 4. El indicador del vínculo

- **R4.1** Es siempre el mismo dibujo, un teléfono de latas, con su color y un texto corto. En el
  celular está **siempre a la vista**, en la cabecera de cada pantalla, en el lugar de la luz de
  conexión, que aparece a su lado solo sin conexión o con algo por enviar. En la computadora va en
  la tarjeta de la conexión, junto al estado de la luz: en el menú se ve solo la luz, y la tarjeta
  aparece al tocarla o sola mientras hay algo pendiente (00 · R4.1). Dice uno de estos estados:
  - «Sin vincular»;
  - «Directo»: vinculados y hablando por el Wi-Fi;
  - «Por el servidor»: vinculados y hablando por el respaldo (R3.2);
  - «Desconectado»: vinculados, pero cada uno por su lado (R5.1);
  - «Esperando al celular» o «Esperando a la computadora»: el otro no tiene la aplicación abierta;
  - «Sin internet»: vinculados, sin conexión directa y sin internet para encontrarse (R3.4).

  El estado se ve en el hilo del teléfono de latas, además de en el color y el texto: tenso es
  «Directo»; con un nudo, «Por el servidor»; flojo, «Desconectado»; cortado o sin hilo, «Sin
  vincular». «Esperando al celular», «Esperando a la computadora» y «Sin internet» llevan el hilo
  flojo, como «Desconectado», y se distinguen por su color y su texto.
- **R4.2** **Al tocarlo, muestra el detalle:** el estado explicado en una frase, con qué dispositivo
  (por su nombre, 04 · R9, o por el navegador si no tiene)
  está vinculado («Chrome en Android»), desde cuándo y hasta cuándo dura si no se usa (R2.2), y
  los botones que tocan en ese estado:
  - «Vincular el celular», en la computadora: siempre, también si ya hay vínculo (R1.4);
  - «Leer el código», en el celular: siempre;
  - «Desconectar» o «Reconectar», con vínculo (R5);
  - «Probar conexión directa», solo «Por el servidor» (R3.3);
  - «Desvincular», con vínculo (R5.3).
- **R4.3** Sin vínculo, el detalle del celular explica cómo vincularlo: «En la computadora, tocá el
  indicador y leé el código».
- **R4.4** **La tira del día:** con vínculo, el detalle muestra una tira desde la primera conexión
  del día hasta ahora, con un tramo por estado: «Directo» y «Por el servidor», cada uno con su
  color, y, en gris, el resto (desconectado, esperando al otro, sin internet). Debajo, cuánto
  fue cada uno: «Directo 2 h 6 min · Por el servidor 11 min · Separados 25 min». Arriba dice cuánto
  estuvieron juntos hoy y qué parte fue directo: «Hoy juntos 2 h 17 min · 92 % directo». Sirve para
  ver si la red falla seguido. Se guarda solo en ese dispositivo, no viaja al servidor ni va a la
  auditoría (R8.2), y al día siguiente empieza de cero. Cada dispositivo anota lo que vio, así que
  el celular y la computadora pueden mostrar números algo distintos.
- **R4.5** **Lo que gasta la aplicación ahora**, en la tarjeta de la conexión de la computadora, que
  se abre desde la luz (00 · R4.1), y en el celular en el indicador del vínculo, en un renglón debajo
  del estado: lo que el servidor manda por su cuenta, en este momento, por los canales abiertos de
  la aplicación (el de cualquier pantalla, como Quién hizo qué, y el del vínculo con el otro
  dispositivo cuando va por el servidor, R7), en KB por minuto, medido sobre el último minuto. No
  cuenta ningún pedido de la aplicación, ni lo que va directo entre los dos por el Wi-Fi. No es un
  acumulado: es un medidor. Sin ningún canal abierto, dice 0. No depende de ningún selector de una
  pantalla. Es aproximado: la aplicación suma lo que recibe más lo que agregan la conexión y el
  cifrado; lo que diga la compañía de teléfono puede no coincidir exactamente.
- **R4.6** **Si el vínculo se cae, la computadora lo muestra sola.** Cuando el vínculo, que en esta
  sesión ya estuvo en uso («Directo» o «Por el servidor»), pasa a «Desconectado» o a «Esperando al
  celular», la tarjeta de la conexión aparece sola en el menú, con el indicador en ese estado
  (00 · R4.1): así quien atiende se entera sin buscarlo. Se cierra sola cuando el vínculo vuelve a
  «Directo» o «Por el servidor», salvo que la conexión tenga algo pendiente. Un vínculo que no se usó
  en la sesión (sin vincular, o vinculado sin haberse encontrado desde que se entró) no la abre.
  Tampoco la abre «Desconectar» tocado a propósito en la computadora (R5.1): quien lo tocó ya lo
  sabe. «Sin internet» no necesita esta regla: la abre la luz, por estar sin conexión (00 · R4.1).
  Si alguien la cierra a mano con el vínculo todavía caído, queda cerrada hasta que cambie el estado
  (00 · R4.1).

## 5. Desconectar, reconectar y desvincular

- **R5.1** **«Desconectar»**, desde cualquiera de los dos, sin confirmación: cada uno sigue por su
  lado sin soltar el vínculo. Dura hasta que alguien toca «Reconectar»; salir y volver a entrar no
  lo reconecta.
- **R5.2** **«Reconectar»**, desde cualquiera de los dos: vuelve el espejo, y manda la computadora
  (R6.3).
- **R5.3** **«Desvincular»**, desde cualquiera de los dos, con confirmación: termina el vínculo
  (R2.4).

## 6. El espejo

- **R6.1** **Vinculados y conectados, muestran lo mismo:** la misma pantalla, con lo mismo cargado,
  y lo que se toca en uno pasa en el otro, en las dos direcciones. Cada uno lo muestra con su forma
  (celular o computadora).
- **R6.2** **Se espeja todo lo que se ve:** la pantalla, lo abierto encima (una hoja, un detalle, una
  confirmación) y lo escrito en un buscador o en un campo.
  - **Por la conexión directa,** el otro no repite lo que se pide al servidor: recibe lo que trajo el
    que lo pidió, así espejar no gasta datos de internet. **Salvo las fotos de los productos, que pide
    cada uno** (07 · R8.9).
  - **Por el servidor,** cada uno pide lo suyo y viaja solo lo que se ve (lo escrito, lo abierto, lo
    elegido): reenviar por internet una respuesta costaría más que pedirla de nuevo.
  - **Se espeja lo que eligió la persona; lo que cada pantalla elige sola por su forma, no** (cuántos
    renglones entran, la primera persona que la computadora abre sola en Usuarios), porque cada uno lo
    muestra con su forma (R6.1).
  - **Los valores de Configuración no se espejan:** se espeja ir a la pantalla, pero cada uno muestra
    y cambia lo suyo (04 · R1.6).
- **R6.3** **Al conectarse, manda la computadora:** el celular va a la pantalla de la computadora y
  toma lo que ella tiene abierto. Vale al vincular, al reconectar y cuando el celular vuelve después
  de cerrarse (R3.5).
- **R6.4** **Si la computadora tiene la aplicación en varias pestañas,** espeja la que se usó último.
- **R6.5** **Lo que tarda:** por la conexión directa, lo que se toca en uno se ve en el otro en menos
  de 50 ms. Por el servidor tarda lo que tarde internet.
- **R6.6** **Los permisos son los mismos en los dos,** porque la persona es la misma (02 · R7). Si le
  cambian los permisos, los dos se actualizan con su próximo pedido (02 · R7.8).
- **R6.7** **Con versiones distintas de la aplicación, no espejan:** el que tiene la vieja se actualiza
  solo si no tiene nada a medio hacer, o muestra «Hay una versión nueva» (00 · R5.2, R5.3); mientras
  tanto, los dos dicen «Esperando al celular» o «Esperando a la computadora». Con la misma versión, se
  encuentran solos.

## 7. El mecanismo de conexión

- **R7.1** **Lo que llega del servidor sin pedirlo usa un solo mecanismo**, el de este capítulo, para
  cualquier funcionalidad: el vínculo, la espera del código de entrada (01 · R2.5) y las que
  vengan (como la auditoría que se actualiza sola, capítulo 05). Sumar una es decir qué espera y
  cuánto importa que llegue en el momento; no se arma otro mecanismo.
- **R7.2** **Gasta lo menos posible:** un canal con el servidor está abierto solo mientras una
  pantalla a la vista lo necesita, nunca de fondo; cada pestaña a la vista tiene a lo sumo uno, que
  comparten todas sus esperas; y lo que no es urgente viaja en las respuestas que la aplicación ya
  recibe (00 · R4.3). Un corte del canal se nota en menos de un minuto.

## 8. Lo que queda anotado

- **R8.1** Queda en la auditoría (capítulo 05): vincular (con el botón o al entrar con el celular, y
  qué dispositivos), reemplazar un vínculo, desvincular (desde cuál) y cada vínculo que termina
  solo, con el motivo (venció, se cerró la sesión, se quitó la huella o se cortó el celular, se dio
  de baja a la persona).
- **R8.2** No se anotan el espejo, desconectar, reconectar ni los cambios entre directo y por el
  servidor: no dicen nada de lo que hizo la persona en el negocio.

## 9. El lector de códigos

- **R9.1** **El lector es la cámara del celular:** no hay otro lector en el local. Lee los códigos de
  barras de los artículos: EAN-13, EAN-8, UPC-A, UPC-E, Code 128 y Code 39. Un QR u otro código no se
  toma. Lee sin internet: la cámara no le pide nada al servidor (qué se hace con lo leído es de cada
  pantalla).
- **R9.2** **Lee uno y se cierra solo:** vuelve a la pantalla con lo leído, en el lugar que lo pidió
  (una búsqueda o una caja). Para leer otro, se lo abre de nuevo. No hay botón «Enviar». La cámara se
  prende siempre con un toque de la persona, y se apaga sola a los 2 minutos sin leer nada.
  **En Vender y al contar escaneando, la cámara queda abierta:** lee un código tras otro hasta que se
  la cierra, y qué hace con cada lectura lo dice su capítulo (10 · R6.3, 16 · R4.4). Vale también
  cuando lee para la computadora (R9.5).
- **R9.3** **Siempre se puede tipear:** el lector tiene una caja para escribir el código, que se manda
  con Enter, por si la cámara no lo lee.
- **R9.4** **Sin cámara, o sin permiso del navegador para usarla,** el lector dice «No se puede usar la
  cámara» y cómo darle permiso en ese navegador; la caja para tipear sigue.
- **R9.5** **La computadora lee con el celular vinculado, por el espejo (R6):** «Escanear» en la
  computadora abre el lector en los dos. El celular dice «La computadora quiere escanear», con «Abrir
  la cámara» (el navegador pide un toque para abrirla); la computadora dice «Leyendo con el
  celular…», con la caja para tipear. Lo que lee el celular queda, en los dos, en el lugar que lo
  pidió la computadora. No hay un modo lector aparte ni un código que leer para empezar.
- **R9.6** **Si el celular no puede leer para la computadora:**
  - **sin celular vinculado,** «Escanear» dice que el lector es la cámara del celular y ofrece
    «Vincular el celular» (R1); mientras tanto, el código se tipea;
  - **vinculado pero sin conectar** (la aplicación cerrada o la pantalla apagada), dice «Abrí
    Ferrebress en el celular» y el pedido queda: al conectarse, el celular toma la pantalla de la
    computadora con el lector abierto (R6.3). Un pedido que espera se cierra solo a los 10 minutos;
  - **desconectados con «Desconectar»** (R5.1), dice «Están desconectados: reconectá para usar el celular», con «Reconectar» (R5.2); al
    reconectar, el celular recibe el pedido.
  Cerrar el lector en cualquiera de los dos, o cambiar de pantalla, lo cierra en los dos.
- **R9.7** **En la computadora,** «Escanear» y cerrar el lector se tocan; con el permiso «Atajos de
  teclado», su atajo de arranque es Alt + E, y Esc lo cierra (21 · R3.5).
- **R9.8** **Lo leído no va a la auditoría;** lo que se hace con eso, sí, si su capítulo lo dice, como
  cargarle el código a un producto (07 · R5.1).
- **R9.9** **Un lector de códigos de mostrador** (el que se conecta a la computadora y escribe como un
  teclado) anda en cualquier búsqueda, con o sin el permiso «Atajos de teclado»: escribe el código y
  aprieta Enter, que manda la búsqueda porque la búsqueda es un formulario y eso lo hace el navegador
  (00 · R2.16). No hace falta tenerlo, porque el lector es la cámara del celular (R9.1); qué hace la búsqueda
  con un código entero lo dice cada pantalla.

## 10. Las fotos para la computadora

- **R10.1** **La computadora le pide una foto al celular vinculado, por el espejo (R6),** para la
  pantalla que la pide: la ficha de un producto (07 · R8.12), «Buscar con una foto» en Productos y en
  Vender (07 · R15.1), el comprobante de compra (11 · R7.3) y la captura de Mejoras y errores
  (12). El celular dice «La computadora quiere una foto» y para qué (lo dice la pantalla: «de
  Martillo carpintero»), con «Sacar la foto», «Elegir de la galería» y «Cancelar»; la computadora
  dice «Esperando la foto del celular…», con «Cancelar». No hay un modo aparte ni un código que leer
  para empezar.
- **R10.2** **La cámara es la propia del teléfono,** con su enfoque, su flash y su «repetir», la misma
  con la que se le saca la foto a un producto desde el celular (07 · R8.3). No se cierra sola: el
  pedido espera mientras está abierta. Si el teléfono recarga la página al volver de la cámara (pasa
  en un Android con poca memoria), el pedido sigue ahí y se vuelve a mostrar.
- **R10.3** **Una foto por pedido.** Al aceptarla en la cámara o elegirla de la galería, el celular la
  achica en JPEG al tamaño que pide la pantalla y la manda: para un producto, 1.200 píxeles de lado
  más largo; para el comprobante de compra, 2.000, para que la IA lea la letra chica de un remito
  (11 · R7.3), a confirmar en el diseño técnico con remitos reales. Mientras va, los dos dicen
  «Mandando la foto… 40 %». Al llegar, el pedido se cierra en los dos y la foto queda en la pantalla
  que la pidió, como si se hubiera elegido un archivo ahí. Así una foto de 5 MB viaja en unos 200 KB:
  por el Wi-Fi no gasta internet, y por el servidor gasta poco.
- **R10.4** **Qué foto se acepta:** las de 07 · R8.4: JPEG, PNG o WebP. Una HEIC elegida de la galería
  (la de un iPhone) dice «Ese formato no se puede usar: sacala con la cámara» y no se manda; otra cosa
  dice «Una foto JPEG, PNG o WebP». Una de más de 50 megapíxeles dice «La foto es demasiado grande»; una
  que el celular no puede abrir, «No se pudo leer la foto»; y una que ni con la calidad más baja queda
  chica para viajar, «No se pudo achicar la foto». En todos los casos no se manda y el pedido sigue
  abierto para elegir otra.
- **R10.5** **Viaja directo por el Wi-Fi o, si no se puede, por el servidor, que la pasa sin
  guardarla** (R3). Llega entera o no llega: si se corta en el camino, los dos dicen «No llegó la foto.
  Probá de nuevo.» y el pedido sigue abierto en el celular para sacarla o elegirla otra vez.
- **R10.6** **Si el celular no puede sacarla para la computadora,** como con el lector (R9.6): sin
  celular vinculado, la computadora dice que la foto se saca con el celular y ofrece «Vincular el
  celular», que cierra el pedido y abre el vínculo, y mientras tanto se puede elegir un archivo; vinculado pero sin conectar, dice «Abrí
  Ferrebress en el celular» y el pedido espera, a lo sumo 10 minutos; desconectados con «Desconectar» (R5.1), dice
  «Están desconectados: reconectá para usar el celular», con «Reconectar». Mientras el celular tiene abierta la cámara o la galería no se
  ve la aplicación y el vínculo se corta un momento: la computadora sigue diciendo «Esperando la foto del
  celular…», y la foto sale cuando los dos vuelven a conectarse.
- **R10.7** **Cancelar en cualquiera de los dos lo cierra en los dos,** y también cambiar de pantalla
  en la computadora. En el celular, el botón atrás es «Cancelar». Lo que el celular saque después de
  cerrado no llega. Una foto que ya está viajando sigue y llega a la pantalla que la pidió, que decide
  qué hacer con ella (07 · R8.12).
- **R10.8** **Un pedido a la vez:** mientras uno espera, la computadora no puede hacer otro.
- **R10.9** **El pedido y la foto que viaja no van a la auditoría;** lo que se hace con la foto, sí, si
  su capítulo lo dice, como ponérsela a un producto (07 · R5.1), como si se hubiera elegido en la
  computadora: es la misma persona.

## 11. El espejo es un permiso

- **R11.1** **Sin ningún permiso:** vincular, cuánto dura, la conexión entre los dos, el indicador,
  desconectar y desvincular, el mecanismo de conexión, lo que queda anotado, el lector de códigos
  (R9) y las fotos para la computadora (R10) (R1 a R5, R7 a R10). Lo puede usar cualquiera con
  sesión.
- **R11.2** **El espejo (R6) pide el permiso «Espejo»** (02 · R9.2), que quien lo tiene lo tiene
  prendido en todos sus dispositivos (02 · R9.5). Sin él, vinculados, cada dispositivo muestra su
  propia pantalla: el vínculo sirve para que la cámara del celular lea códigos y saque fotos para la
  computadora, y el indicador no ofrece el espejo. Con el permiso, vale R6.
- **R11.3** **Al sacarle el permiso «Espejo»:** los vínculos siguen y los dos dispositivos dejan de
  mostrar la misma pantalla en su próximo pedido: cada uno se queda en la que tenía.
- **R11.4** **Sin el permiso «Atajos de teclado» (21):** todo lo de este capítulo se hace con el
  mouse o con el dedo, y el teclado hace solo lo del navegador (00 · R2.16). Las teclas que
  nombra son sus atajos de arranque, que valen con el permiso y que cada persona puede cambiar
  (21 · R5).

## Escenarios

### Vincular

- **E01** **Dado** una persona con sesión en la computadora y en el celular, sin vínculo, **cuando**
  toca el indicador en la computadora y «Vincular el celular», y lee el código con el celular,
  **entonces** quedan vinculados, el celular va a la pantalla de la computadora y los dos
  indicadores dicen «Directo».
- **E02** **Dado** el código de E01, **cuando** el celular lo lee con la cámara del teléfono en vez de
  con la aplicación, **entonces** se abre la aplicación y quedan vinculados igual.
- **E03** **Dado** una computadora mostrando el código de vincular, **cuando** pasan 60 segundos,
  **entonces** muestra uno nuevo y el anterior ya no vincula.
- **E04** **Dado** un código de vincular ya usado, **cuando** otro celular de la misma persona lo lee,
  **entonces** no se vincula y el celular dice que el código venció.
- **E05** **Dado** un celular vinculado a otra computadora, **cuando** lee el código de vincular,
  **entonces** pregunta «Este celular está vinculado a Chrome en Windows. ¿Reemplazar?»; al aceptar,
  queda vinculado a la nueva y la otra pasa a «Sin vincular»; al cancelar, no cambia nada.
- **E06** **Dado** una computadora vinculada a otro celular, **cuando** un celular de la misma persona
  lee su código, **entonces** pregunta «Esta computadora está vinculada a otro celular.
  ¿Reemplazar?», y al aceptar el otro celular pasa a «Sin vincular».
- **E44** **Dado** una computadora vinculada al celular de Ana, **cuando** entra Beto en esa computadora y
  la vincula con su celular, **entonces** queda vinculada a los dos: Ana ve su vínculo y Beto el suyo,
  cada uno con su sesión.
- **E07** **Dado** una computadora en la entrada, **cuando** un celular la hace entrar leyendo su
  código (01 · R2.5), **entonces** entran y quedan vinculados, sin otra pregunta.
- **E08** **Dado** un celular vinculado a otra computadora, **cuando** hace entrar a una computadora
  nueva con el código de entrada, **entonces** queda vinculado a la nueva sin preguntar, la otra
  pasa a «Sin vincular» y el celular avisa una vez «Ahora este celular está vinculado a Chrome en
  Windows», con «Desvincular».
- **E09** **Dado** el celular en el Wi-Fi del local y la computadora en otra red, **cuando** se
  vinculan, **entonces** quedan vinculados y los indicadores dicen «Por el servidor».

### Cuánto dura y qué lo termina

- **E10** **Dado** dos dispositivos vinculados, **cuando** la persona sale de la computadora,
  **entonces** el celular dice «Esperando a la computadora»; **y cuando** vuelve a entrar en la
  computadora, se conectan solos, sin vincular de nuevo.
- **E11** **Dado** una computadora vinculada al celular de Ana, **cuando** Ana sale y entra Beto en esa
  computadora, **entonces** para Beto la computadora dice «Sin vincular» y el celular de Ana no
  muestra nada de Beto.
- **E12** **Dado** dos dispositivos vinculados, **cuando** pasan 30 días sin que estén conectados en
  espejo, **entonces** el vínculo se termina y los dos dicen «Sin vincular».
- **E13** **Dado** dos dispositivos vinculados que se usan juntos todos los días, **cuando** pasan 40
  días desde que se vincularon, **entonces** siguen vinculados.
- **E14** **Dado** dos dispositivos vinculados, **cuando** un Administrador cierra la sesión de uno de
  los dos desde Usuarios, **entonces** el vínculo se termina y el otro sigue solo, con «Sin
  vincular».
- **E15** **Dado** un celular vinculado, **cuando** un Administrador le quita la huella o lo corta como
  perdido, **entonces** el vínculo se termina.
- **E16** **Dado** una persona con dos dispositivos vinculados, **cuando** se la da de baja, **entonces**
  el vínculo se termina.
- **E17** **Dado** dos dispositivos vinculados, **cuando** la sesión de la computadora vence por no
  usarla, **entonces** el vínculo queda dormido, no terminado, y al volver a entrar se conectan.
- **E17b** **Dado** dos dispositivos «Directo», **cuando** se usa la computadora una hora y media y el
  celular solo la muestra, **entonces** ninguna de las dos sesiones vence; **y cuando** pasa una hora sin
  que nadie toque ninguno, vencen las dos.

### La conexión

- **E18** **Dado** dos dispositivos vinculados en un Wi-Fi que aísla los equipos, **cuando** se
  conectan, **entonces** hablan por el servidor, los indicadores dicen «Por el servidor» y no se
  reintenta la conexión directa sola.
- **E19** **Dado** dos dispositivos «Por el servidor», **cuando** se toca «Probar conexión directa» y
  la red ya lo permite, **entonces** pasan a «Directo»; si no lo permite, siguen «Por el servidor» y el
  detalle dice que no se pudo.
- **E20** **Dado** dos dispositivos «Directo», **cuando** se corta internet y el Wi-Fi sigue, **entonces**
  el espejo sigue andando y el indicador sigue diciendo «Directo»; **y si** pasan 30 minutos sin
  poder comprobar con el servidor, deja de espejar y el indicador dice «Sin internet».
- **E21** **Dado** dos dispositivos vinculados sin internet, **cuando** se corta la conexión directa,
  **entonces** los indicadores dicen «Sin internet»; **y cuando** vuelve internet, se encuentran solos en
  menos de un minuto, sin que nadie toque nada.
- **E22** **Dado** dos dispositivos vinculados, **cuando** el celular apaga la pantalla, **entonces** la
  computadora dice «Esperando al celular»; **y cuando** el celular vuelve, va a la pantalla de la
  computadora y los dos dicen «Directo».
- **E22b** **Dado** dos dispositivos «Directo», **cuando** el celular apaga la pantalla un minuto y vuelve,
  **entonces** se encuentran sin pasar por internet.
- **E23** **Dado** una computadora sin vínculo, o un celular con la computadora cerrada, **cuando** pasa
  una hora sin que nadie toque nada, **entonces** la aplicación no hizo ningún pedido ni tuvo un canal
  abierto por el vínculo.
- **E23b** **Dado** un celular «Esperando a la computadora», **cuando** la computadora vuelve y el celular
  hace su próximo pedido al servidor, **entonces** se encuentran solos.
- **E24** **Dado** dos dispositivos «Directo», **cuando** pasa una hora sin tocar nada, **entonces**
  ninguno tiene un canal abierto con el servidor por el vínculo.

### El indicador

- **E45** **Dado** la computadora con Quién hizo qué abierto y «Actualizar solo» prendido, **cuando** se
  abre la tarjeta de la conexión tocando la luz, **entonces** dice cuántos KB por minuto gasta la aplicación ahora; **y
  cuando** se apaga el selector y no queda ningún canal abierto, al minuto dice 0.
- **E46** **Dado** el celular vinculado, **cuando** se mira el indicador en la cabecera, **entonces**
  dice el estado y, en un renglón debajo, los KB por minuto que gasta la aplicación ahora.
- **E69** **Dado** el indicador del vínculo, **cuando** el estado pasa de «Directo» a «Por el
  servidor», después a «Desconectado» y al final a «Sin vincular», **entonces** el dibujo es siempre
  el teléfono de latas, y su hilo pasa de tenso a tener un nudo, después a flojo y al final a
  cortado, cada vez con el color y el texto de su estado.
- **E25** **Dado** una persona sin vínculo, **cuando** toca el indicador en el celular, **entonces** ve
  «En la computadora, tocá el indicador y leé el código» y «Leer el código».
- **E26** **Dado** dos dispositivos vinculados, **cuando** se toca el indicador, **entonces** el detalle
  dice con qué dispositivo está vinculado, desde cuándo y hasta cuándo dura si no se usa.
- **E26b** **Dado** dos dispositivos que hoy estuvieron 2 horas directo y 10 minutos por el servidor,
  **cuando** se toca el indicador, **entonces** la tira muestra esos tramos con sus colores y dice «Hoy
  juntos 2 h 10 min · 92 % directo»; **y** el servidor no recibió nada de eso.
- **E70** **Dado** la computadora y el celular en «Directo», con la tarjeta de la conexión cerrada,
  **cuando** el celular cierra la aplicación y la computadora pasa a «Esperando al celular»,
  **entonces** la tarjeta aparece sola en el menú con el indicador en ese estado; **y cuando** el
  celular vuelve y el vínculo pasa a «Directo», se cierra sola y queda solo la luz. **Dado** en
  cambio una computadora vinculada que desde que se entró nunca se encontró con el celular,
  **cuando** dice «Esperando al celular», **entonces** la tarjeta no se abre sola.
- **E71** **Dado** la computadora y el celular en «Directo», con la tarjeta de la conexión cerrada,
  **cuando** se toca «Desconectar» en la computadora, **entonces** la tarjeta no se abre sola; **y
  dado** lo mismo, **cuando** se toca «Desconectar» en el celular, **entonces** en la computadora la
  tarjeta aparece sola con «Desconectado».

### Desconectar, reconectar y desvincular

- **E27** **Dado** dos dispositivos en espejo, **cuando** se toca «Desconectar» en uno, **entonces** los
  dos dicen «Desconectado» y lo que se toca en uno ya no pasa en el otro.
- **E28** **Dado** dos dispositivos desconectados, **cuando** la persona sale y vuelve a entrar en los
  dos, **entonces** siguen «Desconectado».
- **E29** **Dado** dos dispositivos desconectados en pantallas distintas, **cuando** se toca
  «Reconectar» en el celular, **entonces** el celular va a la pantalla de la computadora.
- **E30** **Dado** dos dispositivos vinculados, **cuando** se toca «Desvincular» en uno, **entonces** pide
  confirmación; al confirmar, los dos dicen «Sin vincular» y cada uno sigue en su pantalla; al
  cancelar, no cambia nada.

### El espejo

- **E31** **Dado** dos dispositivos en espejo, **cuando** en el celular se abre Quién hizo qué, **entonces** la
  computadora abre Quién hizo qué, con su forma de computadora.
- **E32** **Dado** dos dispositivos en espejo, **cuando** en la computadora se abre el detalle de una
  persona en Usuarios, **entonces** el celular muestra el mismo detalle abierto.
- **E33** **Dado** dos dispositivos «Directo», **cuando** se escribe en un buscador de la computadora,
  **entonces** el texto y los resultados aparecen en el celular, y el celular no le pide nada al
  servidor por esa búsqueda.
- **E33b** **Dado** dos dispositivos «Por el servidor», **cuando** se escribe en un buscador del celular,
  **entonces** el texto aparece en la computadora y cada uno muestra los resultados que pidió.
- **E33c** **Dado** dos dispositivos en espejo, **cuando** en la computadora se abre Usuarios, **entonces**
  el celular abre Usuarios con la lista, sin la tarjeta que la computadora abre sola; **y cuando** se
  elige a una persona en la computadora, el celular abre su tarjeta.
- **E34** **Dado** dos dispositivos «Directo», **cuando** se toca algo en uno, **entonces** se ve en el
  otro en menos de 50 ms.
- **E35** **Dado** una computadora con la aplicación en dos pestañas y el celular vinculado, **cuando** se
  usa la segunda pestaña, **entonces** el celular espeja la segunda.
- **E43** **Dado** dos dispositivos vinculados con versiones distintas de la aplicación, **cuando** se
  encuentran, **entonces** no espejan, dicen «Esperando…» y el de la versión vieja se actualiza o
  avisa que hay una versión nueva; **y cuando** los dos tienen la misma, se conectan solos.

### El lector de códigos

- **E47** **Dado** el lector abierto en el celular, **cuando** lee un EAN-13, **entonces** se cierra
  solo y el código queda en el lugar que lo pidió.
- **E48** **Dado** el lector abierto, **cuando** apunta a un QR, **entonces** no lo toma y sigue
  esperando un código de artículo.
- **E49** **Dado** el lector abierto, **cuando** se tipea «7790001000017» y se aprieta Enter,
  **entonces** se cierra y el código queda en el lugar que lo pidió, como si lo hubiera leído.
- **E50** **Dado** un celular al que no se le dio permiso de usar la cámara, **cuando** se abre el
  lector, **entonces** dice «No se puede usar la cámara» y cómo darle permiso, y deja tipear.
- **E51** **Dado** el celular sin internet, **cuando** se abre el lector y lee un código, **entonces**
  lo lee igual.
- **E52** **Dado** la computadora con el celular vinculado y conectado, **cuando** se toca «Escanear» (o,
  con «Atajos de teclado», se aprieta Alt + E),
  **entonces** el celular dice «La computadora quiere escanear»; **y cuando** se toca «Abrir la
  cámara» y lee un código, **entonces** el código queda en los dos y el lector se cierra en los dos.
- **E53** **Dado** la computadora sin celular vinculado, **cuando** se pide escanear, **entonces** dice
  que el lector es la cámara del celular y ofrece «Vincular el celular».
- **E54** **Dado** el celular vinculado con la aplicación cerrada, **cuando** la computadora pide
  escanear, **entonces** dice «Abrí Ferrebress en el celular»; **y cuando** se la abre, el celular
  muestra «La computadora quiere escanear».
- **E55** **Dado** E52 con el lector abierto, **cuando** se cierra en la computadora, **entonces** se
  cierra también en el celular, y lo que el celular lea después no llega.
- **E56** **Dado** el celular y la computadora vinculados y desconectados con «Desconectar», **cuando** se toca
  «Escanear» en la computadora, **entonces** dice «Están desconectados: reconectá para usar el celular» con «Reconectar»; **y
  cuando** se toca «Reconectar», el celular dice «La computadora quiere escanear».
- **E57** **Dado** el lector abierto con la cámara, **cuando** pasan 2 minutos sin leer nada,
  **entonces** la cámara se apaga y el lector se cierra.
- **E58** **Dado** un pedido de la computadora esperando al celular, **cuando** pasan 10 minutos,
  **entonces** el pedido se cierra y el celular, al abrirse, no lo muestra.
- **E68** **Dado** el lector abierto en Vender o en «Contar escaneando», **cuando** lee un código,
  **entonces** la cámara sigue abierta y lee el siguiente sin volver a tocar «Escanear»; se cierra
  cuando la persona la cierra, o sola a los 2 minutos sin leer nada.
- **E76** **Dado** una persona sin «Atajos de teclado» y un lector de códigos de mostrador en la
  computadora, **cuando** lee un código con el cursor en una búsqueda, **entonces** el código queda
  escrito y la búsqueda se manda con su Enter.

### Las fotos para la computadora

- **E59** **Dado** la computadora con el celular vinculado y conectado, **cuando** pide una foto,
  **entonces** el celular dice «La computadora quiere una foto» con para qué, «Sacar la foto», «Elegir
  de la galería» y «Cancelar», y la computadora dice «Esperando la foto del celular…».
- **E60** **Dado** E59, **cuando** en el celular se saca la foto y se la acepta, **entonces** los dos
  muestran el avance, la foto llega achicada a la pantalla que la pidió y el pedido se cierra en los
  dos.
- **E61** **Dado** E59 por el servidor (sin conexión directa), **cuando** se manda una foto de 5 MB,
  **entonces** llega entera, achicada a 1.200 píxeles de lado más largo, y el servidor no la guarda.
- **E62** **Dado** E59, **cuando** en el celular se elige de la galería una foto HEIC, **entonces** dice
  «Ese formato no se puede usar: sacala con la cámara», no manda nada y el pedido sigue abierto.
- **E63** **Dado** una foto viajando, **cuando** se corta la conexión entre los dos, **entonces** los
  dos dicen «No llegó la foto. Probá de nuevo.», nada llega a medias y el pedido sigue abierto en el
  celular.
- **E64** **Dado** E59, **cuando** se toca «Cancelar» en cualquiera de los dos, **entonces** el pedido
  se cierra en los dos, y una foto que el celular saque después no llega.
- **E65** **Dado** el celular vinculado con la aplicación cerrada, **cuando** la computadora pide una foto,
  **entonces** dice «Abrí Ferrebress en el celular»; **y cuando** se la abre, el celular muestra el
  pedido. Pasados 10 minutos sin abrirla, el pedido se cierra.
- **E66** **Dado** la computadora sin celular vinculado, **cuando** pide una foto, **entonces** dice
  que la foto se saca con el celular, ofrece «Vincular el celular» y deja elegir un archivo.
- **E67** **Dado** E59 con la cámara del teléfono abierta, **cuando** el teléfono recarga la página al
  volver de la cámara, **entonces** el pedido se vuelve a mostrar en el celular.
- **E75** **Dado** la computadora recibiendo un comprobante de compra, **cuando** le pide la foto al
  celular vinculado, **entonces** la foto llega con 2.000 píxeles de lado más largo; la de un producto,
  con 1.200.

### Sin conexión

- **E36** **Dado** un celular que entró sin conexión con la huella (15), **cuando** lee el
  código de vincular, **entonces** dice «Para vincular hace falta internet. Probá cuando vuelva la conexión» y no se vincula
  hasta que el servidor confirme su entrada.

### Seguridad

- **E37** **Dado** un celular con otra persona adentro, **cuando** lee el código de vincular de una
  computadora, **entonces** no se vincula y dice «Este código es de otra cuenta. Entrá con la misma
  cuenta en los dos».
- **E38** **Dado** un dispositivo que no está vinculado, **cuando** intenta mandarle algo a otro por el
  servidor o pedirle que lo presente, **entonces** el servidor lo rechaza.
- **E39** **Dado** un vínculo que ya se terminó, **cuando** uno de los dos dispositivos intenta
  conectarse con el otro, **entonces** no se conectan y los dos dicen «Sin vincular».
- **E39b** **Dado** dos dispositivos «Directo», **cuando** un Administrador corta el celular como perdido y
  se sigue usando la computadora, **entonces** a los 4 minutos de uso, como mucho, el celular deja de
  recibir lo que muestra la computadora y no puede manejarla.
- **E40** **Dado** un celular sin sesión, **cuando** lee el código de vincular, **entonces** no se vincula
  y el celular lleva a la entrada.

### Lo que queda anotado

- **E41** **Dado** dos dispositivos que se vinculan, se desvinculan o cuyo vínculo vence, **cuando** un
  Administrador mira la auditoría, **entonces** ve cada cosa con quién, qué dispositivos y, si terminó
  solo, por qué.
- **E42** **Dado** dos dispositivos que se desconectan, se reconectan o pasan de directo a por el
  servidor, **cuando** se mira la auditoría, **entonces** no aparece nada de eso.

### El espejo es un permiso

- **E72** **Dado** una persona sin «Espejo», con su celular y su computadora vinculados, **cuando** en la computadora se abre Catálogo, **entonces** el celular sigue en su pantalla.
- **E73** **Dado** una persona sin «Espejo», con su celular y su computadora vinculados, **cuando** en Vender de la computadora se pide leer un código, **entonces** el celular abre la cámara, lo lee y el código llega a la venta de la computadora.
- **E74** **Dado** una persona sin «Espejo», con su celular y su computadora vinculados, **cuando** la computadora le pide la foto de un producto al celular, **entonces** el celular la saca y la manda, como dice R10.
- **E77** **Dado** dos dispositivos en espejo, **cuando** se le saca el permiso «Espejo» a la persona,
  **entonces** el vínculo sigue y cada uno se queda en la pantalla que tenía.
