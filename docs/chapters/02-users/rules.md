# 02 · Personas: reglas

Quién puede entrar, cómo se autoriza y se da de baja a alguien, y sus sesiones y celulares con
huella vistos por otro. Entrar, salir y la sesión propia están en el
[capítulo 01](../01-sign-in/rules.md); las reglas generales, en el [capítulo 00](../00-app/rules.md).

El capítulo va en dos etapas. **Etapa a:** personas y sesiones. **Etapa b:** roles y permisos
(sección 7), que también cambia quién puede hacer cada cosa de las secciones 1 a 6.

**Estado:** etapa a, aprobada; etapa b, aprobada.

## 1. Quién administra

- **R1.1** Cada cosa de este capítulo la hace quien tiene el permiso que le corresponde (R7.1):
  ver a las personas, administrarlas, cortar sus sesiones y huellas, y armar y asignar roles.
- **R1.2** El primer Administrador de cada ambiente se carga una sola vez, al instalar, con un
  comando en el servidor que recibe su correo y su nombre. El comando se niega si ya hay alguna
  persona cargada: después de instalar no crea a nadie. No usa la configuración del ambiente. Ese
  primer Administrador recibe el rol Superadministrador (R7.4) y es una persona más: se la puede dar de
  baja como a cualquiera (R4).
- **R1.3** Nunca queda nadie que administre: siempre hay al menos una persona activa que ya entró
  alguna vez con «Administrar personas» y al menos una con «Administrar roles» (pueden ser la misma o
  no); quien nunca entró no cuenta, porque todavía no administra. Nadie se
  da de baja a sí mismo ni se quita a sí mismo ninguno de esos dos permisos, por ningún camino:
  sacándose un rol, cambiando los permisos de un rol que tiene o borrándolo. Vale para todo cambio
  que lo pueda romper, también borrar a alguien. El servidor lo controla siempre, también si dos
  personas hacen esos cambios al mismo tiempo.

## 2. Dónde está

- **R2.1** En Más → Usuarios (00 · R1.2): administrar personas no es parte del negocio. Tiene tres
  pestañas: Usuarios, Roles (R7) y Quién hizo qué, que es del capítulo 05. Cada una aparece solo para
  quien tiene su permiso (R7.7). En la computadora y en el celular, con las mismas reglas
  (00 · R1.5).
- **R2.2** Todo lo de este capítulo necesita conexión: sin conexión, Usuarios se ve gris con «Sin
  conexión» y vuelve sola al volver la conexión (00 · R4.4).

## 3. Las personas

- **R3.1** La lista muestra a todas las personas, activas y dadas de baja: su nombre, su correo, una
  pastilla por cada uno de sus roles y la última vez que entró. Primero va la propia, marcada «Vos»;
  después las activas y al final las dadas de baja, cada grupo por nombre. Una dada de baja se
  distingue sin leer la letra chica. Además de buscar y de los filtros que ya tiene, se puede
  filtrar por rol.
- **R3.2** **La última vez que entró** es la última vez que entró con Google, con la huella, con el
  código QR o sin conexión (cuando el servidor la confirmó), aunque después haya seguido usándolo:
  «Entró hace 3 días». Quien nunca entró dice «Todavía no entró».
- **R3.3** **Autorizar a alguien:** su nombre (puede quedar vacío), su correo de Google, de
  cualquier dominio (también uno de Google Workspace), y uno o más roles, sin ninguno marcado de
  antemano: así nadie entra con más de lo que necesita por descuido. No se le manda ningún correo:
  se le avisa por fuera. Como da permisos, autorizar pide «Administrar personas» y «Administrar
  roles».
  - Un correo que no tiene forma de correo, o uno que ya está cargado (sin distinguir
    mayúsculas, 01 · R1.4), se avisa junto al campo del correo, sin perder lo escrito.
- **R3.4** **El nombre que se muestra** es el que escribió quien la autorizó. Si quedó vacío, el que
  trae Google la primera vez que entra; hasta entonces, su correo. Google nunca pisa un nombre
  escrito.
- **R3.5** **Cambiar el nombre** se puede siempre, salvo el de quien tiene más permisos (R7.11). Borrarlo vuelve al de Google (o al correo, si
  nunca entró).
- **R3.6** **Cambiar el correo** se puede solo mientras la persona nunca entró. Después, su cuenta de
  Google queda atada a ella: para que entre con otra cuenta, se autoriza el correo nuevo y se da de
  baja el viejo. Así ninguna cuenta puede quedar entrando con un correo que ya no figura.
- **R3.7** **Borrar** se puede solo a quien nunca entró (un alta equivocada): desaparece del todo,
  sin confirmación, con «Deshacer» durante 5 segundos por si se tocó sin querer. A quien entró alguna vez solo se lo da de baja.
- **R3.8** **Lo que da acceso** pide haber entrado con Google o con la huella hace menos de 5
  minutos en ese dispositivo: autorizar a alguien, cambiar el correo, dar de alta, darle un rol a
  una persona, y crear, duplicar o agregarle permisos a un rol (R7). Quitar no lo pide. Si no, la
  aplicación pide tocar «Continuar con Google» o poner la huella, y sigue sola con lo que se estaba
  haciendo. Así una sesión que quedó abierta en la
  computadora del mostrador no le sirve a cualquiera para darse acceso (cambiar el correo de alguien
  que nunca entró es, en la práctica, autorizar a otra cuenta).

## 4. Dar de baja y de alta

- **R4.1** **Dar de baja** pide confirmación, porque saca a la persona de todo. Al darla de baja:
  - se le cierran todas sus sesiones; cada dispositivo suyo vuelve a la entrada con su próximo
    pedido, con «Tu sesión se cerró desde otro dispositivo» (01 · R3.5);
  - se le quitan todos sus celulares con huella, y con eso se le apaga «Trabajar sin conexión»
    en ellos (15 · R1.5);
  - ya no entra: ve el mismo mensaje que una cuenta no autorizada (01 · R1.3);
  - sigue en la lista, como dada de baja.
- **R4.2** **Dar de alta de nuevo** a alguien dado de baja lo deja entrar otra vez, con la misma
  cuenta de Google. Sus celulares con huella no vuelven: los vincula de nuevo.
- **R4.3** **La baja conserva los roles:** mientras está de baja no cuenta como que los tiene (no
  figura en «Lo tienen» de R7.7); al darla de alta vuelve con los mismos. Un rol que tiene una
  persona dada de baja no se puede borrar, como cualquier otro que alguien tenga (R7.3).

## 5. Sesiones y celulares con huella de cada persona

- **R5.1** En la tarjeta de cada persona están sus sesiones abiertas y sus celulares con huella. La
  tarjeta cerrada dice cuántas tiene de cada cosa; sin ninguna, no lo dice. Verlas pide «Ver las
  personas»; cerrarlas, quitar un celular y «Se perdió un celular» piden «Cortar sesiones y
  huellas». **Las propias se manejan en Configuración,** sin ningún permiso (04 · R6 a R8): la
  tarjeta propia no las repite, y en su lugar lleva a Configuración.
- **R5.2** **Cada sesión** muestra el dispositivo («Chrome en Android»), cómo entró (Google, huella,
  código QR o sin conexión), cuándo entró y su último uso, de la usada más recientemente a la más
  vieja. Las vencidas y las cerradas no figuran. Una entrada sin conexión que el servidor todavía no
  confirmó no figura, porque el servidor todavía no la conoce.
- **R5.3** **«Cerrar»** una sesión, sin confirmación: deja de servir en el momento, y ese dispositivo
  vuelve a la entrada con su próximo pedido, con «Tu sesión se cerró desde otro dispositivo». Se
  pueden cerrar las de cualquiera, también las propias de otros dispositivos.
- **R5.4** **«Cerrar todas»**, con confirmación, cierra de una vez todas las sesiones de esa persona
  (salvo la del dispositivo que se está usando, si es la propia). Es para un celular robado del que
  no se sabe cuál es la sesión.
- **R5.5** **Cada celular con huella** muestra su nombre («Chrome en Android»), cuándo se vinculó y su
  último uso. Los propios, en Configuración (R5.1; 04 · R6).
- **R5.6** **«Quitar»** un celular con huella, sin confirmación (se arregla vinculándolo de nuevo):
  - ese celular deja de entrar con la huella y de aprobar la entrada de una computadora;
  - se cierra la sesión abierta en ese celular, si hay: es el caso del celular perdido;
  - se cierran también las computadoras que ese celular hizo entrar con el código QR, porque quien
    lo tiene pudo hacer entrar a la suya;
  - se le apaga «Trabajar sin conexión» (15 · R1.5), y una entrada sin conexión hecha después no
    se confirma (15 · R3.2).
- **R5.7** **«Se perdió un celular»**, a mano arriba de la lista, junta R5.3 y R5.6 para el caso
  urgente: se elige de quién es y cuál de sus celulares (si tiene uno solo, ya está elegido), y
  «Cortar» cierra las sesiones de ese celular y las de las computadoras que él hizo entrar con el
  código QR, y le quita la huella, de un toque y sin confirmación,
  como «Cerrar» y «Quitar». Muestra qué cortó. Solo aparecen las personas que tienen algún celular
  para cortar, y de cada una, los celulares con una sesión abierta o con su huella; también los
  propios, salvo el que se está usando. En el celular es una fila de una línea arriba de la lista,
  que se distingue de las personas y se ve que se toca.
- **R5.8** En la computadora, «Cerrar» y «Quitar» de la tarjeta no llevan atajo con Alt (son uno por
  sesión o celular): se recorren con las flechas y se tocan con Enter, como cualquier lista
  (00 · R2.4, R2.6).

## 6. Lo que queda anotado

- **R6.1** Cada cambio queda en la auditoría, con quién lo hizo y a quién: autorizar, cambiar el
  nombre o el correo, borrar, dar de baja, dar de alta, cerrar una sesión, cerrar todas, quitar un
  celular con huella, cortar un celular perdido, darle o quitarle un rol a una persona, y crear,
  duplicar, renombrar, cambiar la descripción o los permisos, o borrar un rol (con lo que había antes y lo que quedó).

## 7. Roles y permisos

- **R7.1** **Los permisos** son fijos: los define cada capítulo para lo suyo, con un nombre y una
  explicación de qué deja hacer, agrupados por parte de la aplicación. Al armar un rol, la
  explicación de cada permiso se ve solo con su grupo abierto, o en su «?» (00 · R3.2). Los de este
  capítulo:

  | Permiso | Qué deja hacer |
  |---|---|
  | Ver las personas | Abrir Usuarios: la lista y la tarjeta de cada persona, con sus sesiones y sus celulares con huella |
  | Administrar personas | Cambiar el nombre y el correo, borrar, dar de baja y de alta; autorizar, junto con «Administrar roles» (R3.3) |
  | Cortar sesiones y huellas | Cerrar una sesión o todas, quitar un celular con huella y «Se perdió un celular» de cualquier persona |
  | Administrar roles | Abrir la pestaña Roles, armar los roles y darles o quitarles roles a las personas |

  «Administrar personas», «Cortar sesiones y huellas» y «Administrar roles» incluyen «Ver las
  personas»: al tildar cualquiera de los tres en un rol, se tilda solo y no se puede destildar
  mientras estén.

  Los demás capítulos suman los suyos, cada uno en su grupo. Qué deja hacer cada permiso y cuáles
  incluyen a otros lo dice el capítulo que lo define:

  | Grupo | Permisos | Dónde se definen |
  |---|---|---|
  | Usuarios | Los cuatro de arriba y «Ver quién hizo qué», que incluye «Ver las personas» y «Ver costos» | 05 · R3.1 |
  | Vender | Vender · Poner precio a mano · Hacer descuentos sobre el tope · Vender en cuenta corriente · Vender sobre el límite · Ver las ventas del día · Ver ventas de otros días · Anular ventas del día · Anular ventas de cualquier día · Registrar devoluciones · Aceptar cambios sin la venta · Ver lo que no se vendió | 10 · R1.2, R1.3 |
  | Catálogo | Ver costos · Administrar proveedores · Cargar listas · Cambiar márgenes · Cambiar los datos de un producto · Unir productos · Chatear con la IA | 08 · R1.2, R10.14; 07 · R4.3, R16.1 |
  | Depósito | Ajustar stock · Contar stock | 09 · R1.3; 16 · R1.2 |
  | Compras | Encargar compras · Recibir mercadería · Anular compras · Registrar pagos a proveedores · Ver la deuda con proveedores | 11 · R1.2 |
  | Clientes | Ver clientes · Administrar clientes · Cobrar cuentas corrientes · Devolver saldo a favor | 13 · R1.2 |
  | Caja | Cerrar la caja · Mover dinero de la caja · Ver los cierres de caja · Ajustar la caja | 14 · R1.2, R7.2 |
  | Negocio | Ver cómo va el negocio · Ver la ganancia · Cargar gastos | 14 · R9.2 |
  | Mejoras y errores | Atender mejoras y errores | 12 · R1.3 |
  | Procesos | Ver procesos · Dibujar procesos | 17 · R1.2 |
  | Sin conexión | Trabajar sin conexión | 15 · R1.2 |
  | Administración | Cambiar los ajustes · Revisar las anomalías · Cambiar la clave de la IA · Cargar el certificado de ARCA | 06 · R1.4, R9.3; 08 · R11.4; 10 · R10.13 |
  | Extensiones | Instalar extensiones | 18 · R1.2 |
  | Conectar una IA | Conectar una IA | 19 · R2.1 |

  «Vender sobre el límite» deja cobrar en cuenta corriente pasándose del límite del cliente
  (10 · R5.7), y «Ajustar la caja», anotar un «Ajuste de caja» (14 · R7.2): cada uno es un permiso
  aparte, que ningún otro incluye.

  **Los permisos que incluyen a otros de otro grupo:** al tildarlos en un rol, los incluidos se
  tildan solos y no se pueden destildar mientras estén, como los de este capítulo.

  | Permiso | Incluye | Para qué |
  |---|---|---|
  | Ver la ganancia | «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores» | Toda ganancia, también la del día en Vender, pide «Ver la ganancia»: con «Ver costos» solo no se ve. Y la deuda con proveedores se ve en todos lados con un solo permiso, «Ver la deuda con proveedores» (14 · R9.2; 10 · R12.3; 11 · R1.2) |
  | Ajustar la caja | «Ver los cierres de caja» | Para corregir un cierre hay que verlo (14 · R1.2) |
  | Vender sobre el límite | «Vender en cuenta corriente» | 10 · R1.3 |
  | Registrar pagos a proveedores | «Ver la deuda con proveedores» | 11 · R1.2 |
- **R7.2** **Lo que no pide ningún permiso:** entrar, salir y el manual; la configuración del propio
  dispositivo (salvo «Trabajar sin conexión», que pide su permiso, 15 · R1.2), y ver y cerrar las sesiones propias y cortar el propio celular perdido, en
  Configuración (04 · R6 a R8);
  avisar un error o pedir una mejora (capítulo 12); vincular y desvincular el propio celular y la
  propia computadora (capítulo 03).
- **R7.3** **Un rol** es un grupo de permisos con un nombre y una descripción de
  hasta 200 letras que explica para quién es («Atiende el mostrador y cobra; no ve costos»). La
  descripción tiene además una versión corta, obligatoria y de hasta 40 letras («Mostrador y
  cobro»). En la computadora se ve la larga; en el celular, la corta, con la larga plegada debajo,
  que se abre al tocarla (00 · R3.1, R3.2). La descripción se ve en la lista de roles
  y al elegir los roles de una persona. Se crea con un nombre
  y sus permisos, se renombra, se le cambian la descripción y los permisos, y se duplica (uno nuevo
  a partir de otro, para cambiarle lo que haga falta). Tiene un nombre que no se repite (sin
  distinguir mayúsculas), una descripción y al menos un permiso: si no, no se guarda y se dice por qué. Se borra solo
  si nadie lo tiene: primero hay que sacárselo a las personas. Un cambio de permisos vale enseguida
  para todos los que lo tienen.
- **R7.12** **Buscar un rol:** la lista de roles muestra de cada uno su nombre, su descripción,
  cuántos permisos da, cuántas personas lo tienen y quiénes son. Se filtra mientras se escribe, sin
  distinguir mayúsculas ni acentos, por el nombre o la descripción del rol, el nombre de alguno de
  sus permisos o el nombre o el correo de alguien que lo tiene. Si nada coincide, lo dice y ofrece
  crear un rol con lo escrito como nombre.
- **R7.13** **Armar un rol de una vez:** el rol, nuevo o que ya existe, se arma en su propia
  pantalla: el nombre y la descripción, los permisos y quiénes lo tienen (darle el rol a una persona
  activa o sacárselo). Nada se guarda hasta «Guardar rol» (en uno nuevo, «Crear el rol»), que guarda
  todo junto: si algo no se puede guardar (R7.3, R7.5, E56, R1.3), no se guarda nada y se dice qué
  y por qué. No hay «Cancelar»: salir es descartar. Si se sale con cambios sin guardar (volver a la
  lista, otra opción del menú o atrás), se pregunta «¿Descartar los cambios del rol?», con «Seguir editando» y
  «Descartar». Si lo que se guarda da acceso (darle el rol a alguien o sumar un permiso), pide
  Google o la huella (R3.8) una sola vez. «Guardar rol» es la acción principal de la pantalla del
  rol (00 · R1.12); «Duplicar» y «Borrar» van en su «Otras cosas» (00 · R2.14), también en el
  celular.
- **R7.4** **Al instalar** el sistema hay dos roles: **Administrador**, con todos los permisos que
  existen menos los dos del Superadministrador, y **Superadministrador**, con todos. El primer
  Administrador (R1.2) recibe el rol Superadministrador. Cada permiso nuevo que trae un capítulo se
  les suma solo a los dos, así siempre hay alguien que lo puede usar y repartir; a los demás roles,
  recién cuando alguien se lo agrega. **La excepción** son «Cambiar la clave de la IA» (08 · R11.4)
  y «Cargar el certificado de ARCA» (10 · R10.13): no se le suman al rol Administrador, solo al
  Superadministrador, que es el único que cambia la clave de la IA y el CUIT y el certificado de
  ARCA. Los roles que propone cada capítulo (Vendedor, Comprador…) se escriben en ese capítulo. El
  rol Administrador se puede renombrar y cambiar, pero no borrar. El Superadministrador tampoco se
  borra (R7.15).
- **R7.14** **Los dos permisos del Superadministrador los da solo quien los tiene:** sumarle
  cualquiera de los dos a un rol, o darle a una persona un rol que los tiene, pide tener ese
  permiso, además de «Administrar roles». Así un Administrador no se los da a sí mismo. Sin
  tenerlos, esas casillas y ese rol se ven sin poder tocarse, y el servidor lo rechaza (R7.6).
- **R7.15** **El rol Superadministrador no se borra y siempre lo tiene alguien:** siempre queda al
  menos una persona activa que ya entró alguna vez con ese rol; quien nunca entró no cuenta, como
  en R1.3. Por eso no se guarda dar de baja a la última, sacarle el rol ni borrarla, y nadie se lo
  saca a sí mismo: lo tiene que hacer otra persona que lo tenga (R7.14). El rol se puede renombrar,
  y conserva siempre sus dos permisos propios: «Cambiar la clave de la IA» y «Cargar el certificado
  de ARCA» no se le destildan. El servidor lo controla siempre, también si dos personas hacen esos
  cambios al mismo tiempo.
- **R7.5** **Cada persona activa tiene al menos un rol**, y puede todo lo que permite cualquiera de
  ellos. Darle o quitarle un rol pide «Administrar roles». Para que alguien no pueda hacer nada se lo
  da de baja (R4).
- **R7.6** **El servidor controla cada pedido:** sin el permiso, lo rechaza sin cambiar nada,
  diciendo qué permiso hace falta, y no cierra la sesión. Un cambio de roles o de permisos vale desde
  el próximo pedido de esa persona, sin volver a entrar.
- **R7.7** **Lo que no se puede usar no aparece:** ni en el menú, ni en Más, ni como pestaña, ni como
  botón. Si se abre por la dirección algo que no se puede usar, se ve «Sin permiso»: a la vista,
  qué falta («No tenés permiso para <pantalla>: hace falta «<permiso>»»), un botón para ir a la
  primera opción que sí se puede usar («Ir a Vender», con el nombre de esa opción) y «Copiar el
  pedido», que copia un texto listo para mandárselo a quien lo puede dar. En un desplegable, cerrado
  al abrir: para qué sirve ese permiso, los roles que lo tienen y quiénes son, quién se lo puede dar
  (quien tiene «Administrar roles») y los roles propios. La aplicación no manda el pedido.
- **R7.8** **Si le cambian los permisos mientras usa la aplicación,** con su próximo pedido el menú y
  la pantalla se actualizan. Si está en una pantalla que ya no puede usar, ve «Ya no tenés permiso
  para <pantalla>», con quién le sacó qué rol, los roles que tenía y los que tiene, y que lo que
  estaba haciendo en otra parte sigue como lo dejó; a los 5 segundos va solo a su primera opción, o
  antes si toca «Ir a <opción>». La cuenta de los 5 segundos se detiene mientras la persona tiene el
  mouse o el dedo sobre el aviso, para que lo pueda leer, y sigue al sacarlo.
- **R7.9** **Sin conexión** se usan los permisos que la persona tenía la última vez que habló con el
  servidor; al volver la conexión se actualizan, y el servidor revisa lo hecho con los permisos que
  conoce al llegar (15 · R8.4).
- **R7.10** **Las personas que ya estaban** cuando llega esta etapa quedan con el rol Administrador,
  que es lo que podían hacer hasta ahora.
- **R7.11** **Nadie actúa sobre quien tiene más:** sobre una persona que tiene algún permiso que
  uno no tiene no se puede cambiarle el correo, darla de baja o de alta, borrar su alta, ni cerrarle
  sesiones o quitarle celulares con huella (tampoco con «Se perdió un celular»): esos botones no
  aparecen y el servidor lo rechaza. Tampoco se le cambia el nombre: pide lo mismo que cambiarle los
  roles. Así nadie se da acceso cambiando el correo de alguien con más permisos ni saca a quien
  tiene más. **Al único Superadministrador activo** (R7.15) nadie le cierra las sesiones, le quita
  el celular con huella ni lo da de baja, tampoco él mismo: los botones no aparecen, dicen por qué
  («Es el único que puede cargar la clave de la IA y el certificado de ARCA»), y el servidor lo
  rechaza. Para hacerlo, primero se le da el rol a otra persona.

## 8. El núcleo y las extensiones

- **R8.1** **Del núcleo, la versión simplificada:** Más → Usuarios con las pestañas Usuarios y Quién hizo qué (05); la lista de las personas, activas y dadas de baja (R3.1), sin el filtro por rol; autorizar (R3.3), eligiendo uno o más de los roles fijos (R8.2); cambiar el nombre y el correo y borrar a quien nunca entró (R3); dar de baja y de alta (R4); que nunca quede nadie que administre (R1); y lo que queda anotado (R6).
- **R8.2** **Los roles fijos del núcleo:** Superadministrador, Administrador y Vendedor. Superadministrador y Administrador son los de R7.4. **Vendedor** tiene «Vender», «Ver las ventas del día», «Vender en cuenta corriente», «Registrar devoluciones», «Cobrar cuentas corrientes», «Mover dinero de la caja» y «Cerrar la caja»: atiende, cobra y cierra la caja, sin anular ventas, sin ver costos ni la ganancia y sin cambiar ajustes. Sin la extensión «Usuarios completo», los roles no se arman, no se cambian, no se duplican ni se borran: solo se dan y se quitan a las personas.
- **R8.3** **Los permisos que trae una extensión:** se les suman al Administrador y al Superadministrador al instalarla, como dice R7.4. Vendedor no recibe permisos de ninguna extensión (18 · R3.3). Las extensiones «Para vos» no traen permisos: las instala cualquiera, solo para sí (18 · R11).
- **R8.4** **La tarjeta de una persona, en el núcleo:** su nombre, su correo, sus roles y cuándo entró por última vez, con cambiarle los roles (R7.5), darla de baja o de alta. Sin sus sesiones ni sus celulares con huella.
- **R8.5** **«Sin permiso», en el núcleo:** dice qué permiso falta, con «Ir a <primera opción>» y «Copiar el pedido»; sin el desplegable de quién lo tiene y quién lo da (R7.7).
- **R8.6** **Los permisos de este capítulo en el núcleo:** «Ver las personas», «Administrar personas» y «Administrar roles», que en el núcleo da y quita los roles fijos. «Cortar sesiones y huellas» llega con la extensión.
- **R8.7** **La extensión «Usuarios completo»:** la pestaña Roles (armar, cambiar, duplicar, buscar y borrar roles, también Vendedor: R7.3, R7.12, R7.13), el filtro por rol, y en la tarjeta de cada persona sus sesiones y sus celulares con huella, con «Cerrar», «Cerrar todas», «Quitar» y «Se perdió un celular» (R5), con el permiso «Cortar sesiones y huellas»; y «Sin permiso» completo, con quién lo tiene y quién lo da (R7.7).
- **R8.8** **Sin «Usuarios completo», un celular perdido:** se corta con «Se me perdió», desde Configuración de la persona en otro dispositivo (04 · R8), o dándola de baja, que corta todo, y de alta otra vez (R4).
- **R8.9** **Desinstalar «Usuarios completo»** no deja mientras alguna persona activa tenga un rol que no sea fijo: dice quiénes, para darles roles fijos antes (18 · R4.3). Al desinstalarla, Vendedor vuelve a sus permisos de R8.2; los roles armados se guardan y vuelven al instalarla de nuevo (18 · R4.5).

## Escenarios

### Quién administra

- **E01** **Dado** un ambiente recién instalado, sin personas, **cuando** se corre el comando del
  primer Administrador con un correo y un nombre, **entonces** esa persona queda cargada con el rol
  Superadministrador y entra con Google.
- **E02** **Dado** un ambiente con alguna persona cargada, **cuando** se corre el comando del primer
  Administrador, **entonces** se niega y no carga a nadie.
- **E03** **Dado** dos personas activas, **cuando** una se quiere dar de baja a sí misma, **entonces**
  no puede, y la aplicación le dice que lo tiene que hacer otra persona.
- **E04** **Dado** una sola persona activa con «Administrar personas», **cuando** alguien la quiere
  dar de baja, sacarle el rol que se lo da, quitarle ese permiso al rol o borrar el rol, **entonces**
  no se guarda. Lo mismo con «Administrar roles».
- **E05** **Dado** dos personas activas con «Administrar personas», **cuando** cada una da de baja a
  la otra al mismo tiempo, **entonces** solo una de las dos bajas se guarda.

### Las personas

- **E06** **Dado** Usuarios abierto, **cuando** se mira la lista, **entonces** va primero la propia
  con «Vos», después las activas y al final las dadas de baja, cada una con su nombre, su correo, una
  pastilla por cada rol y la última vez que entró.
- **E07** **Dado** una persona que entró con Google hace tres días y siguió usando Ferrebress hasta
  hoy, **cuando** se mira la lista, **entonces** dice «Entró hace 3 días».
- **E08** **Dado** un nombre y un correo de Google nuevos, **cuando** se autoriza, **entonces** la
  persona aparece en la lista con «Todavía no entró» y puede entrar con esa cuenta.
- **E09** **Dado** el correo «Juan.Perez@gmail.com» ya cargado, **cuando** se autoriza
  «juan.perez@gmail.com», **entonces** no se guarda y el aviso está junto al correo, con lo escrito.
- **E10** **Dado** un correo sin forma de correo, **cuando** se autoriza, **entonces** no se guarda y el
  aviso está junto al correo.
- **E11** **Dado** una persona autorizada con el nombre «Juan del mostrador», **cuando** entra con una
  cuenta de Google que se llama «Juan Pérez», **entonces** sigue mostrándose «Juan del mostrador».
- **E12** **Dado** una persona autorizada sin nombre, **cuando** todavía no entró, **entonces** se
  muestra su correo; **cuando** entra con Google, se muestra el nombre que trae Google.
- **E13** **Dado** una persona que nunca entró, **cuando** se le cambia el correo, **entonces** entra
  con la cuenta nueva y no con la vieja.
- **E14** **Dado** una persona que ya entró, **cuando** se mira su tarjeta, **entonces** el correo no se
  puede cambiar.
- **E15** **Dado** una persona que nunca entró, **cuando** se la borra, **entonces** desaparece de la
  lista sin confirmación, con «Deshacer» durante 5 segundos, y su correo ya no entra.
- **E16** **Dado** una persona que ya entró, **cuando** se mira su tarjeta, **entonces** no se la puede
  borrar, solo dar de baja.

### Dar de baja y de alta

- **E17** **Dado** una persona con sesiones abiertas en un celular y una computadora, y un celular con
  huella, **cuando** se la da de baja y se confirma, **entonces** sus dos dispositivos vuelven a la
  entrada con su próximo pedido, con «Tu sesión se cerró desde otro dispositivo», su celular deja de
  entrar con la huella y sin conexión, y queda en la lista como dada de baja.
- **E18** **Dado** una persona dada de baja, **cuando** entra con Google, **entonces** ve el mensaje de
  una cuenta no autorizada.
- **E19** **Dado** una persona dada de baja, **cuando** se la da de alta de nuevo, **entonces** entra
  con Google, y para entrar con la huella vincula de nuevo su celular.
- **E20** **Dado** «Dar de baja», **cuando** no se confirma, **entonces** no cambia nada.

### Sesiones y celulares con huella

- **E21** **Dado** una persona con dos sesiones abiertas y un celular con huella, **cuando** se mira su
  tarjeta cerrada, **entonces** dice cuántas tiene de cada cosa; **cuando** se la abre, cada sesión
  muestra el dispositivo, cómo entró, cuándo entró y su último uso, la usada más recientemente
  primero.
- **E22** **Dado** la tarjeta propia, **cuando** se la abre, **entonces** no muestra sesiones ni
  celulares con huella: lleva a Configuración, donde están (04 · E46).
- **E23** **Dado** una sesión de otro dispositivo, **cuando** se la cierra, **entonces** desaparece de
  la lista sin confirmación, quien la cerró sigue donde estaba, y ese dispositivo vuelve a la entrada
  con su próximo pedido, con «Tu sesión se cerró desde otro dispositivo».
- **E24** **Dado** un dispositivo sin conexión cuya sesión se cerró a distancia, **cuando** vuelve la
  conexión, **entonces** vuelve a la entrada con su primer pedido, y lo pendiente se manda con la
  prueba de quien lo hizo (01 · R4).
- **E25** **Dado** una persona con tres sesiones, **cuando** se toca «Cerrar todas» y se confirma,
  **entonces** se cierran las tres; si es la propia, todas menos la del dispositivo que se está usando.
- **E26** **Dado** el celular con huella de otra persona, con su sesión abierta, **cuando** se lo
  quita, **entonces** ese celular vuelve a la entrada con su próximo pedido, ya no entra con la
  huella, no aprueba la entrada de una computadora y no entra sin conexión.
- **E27** **Dado** un celular con huella quitado, **cuando** manda una entrada sin conexión hecha
  después de quitarlo, **entonces** el servidor no la confirma (15 · R3.2).

- **E31** **Dado** una persona con un celular con huella y su sesión abierta en él, **cuando** se toca
  «Se perdió un celular», se la elige y se toca «Cortar», **entonces** ese celular vuelve a la
  entrada con su próximo pedido, ya no entra con la huella ni sin conexión, y se ve qué se cortó.
- **E32** **Dado** una persona con dos celulares, **cuando** se la elige en «Se perdió un celular»,
  **entonces** hay que elegir cuál antes de cortar; el otro sigue como estaba.

- **E33** **Dado** una sesión abierta hace más de 5 minutos, **cuando** se autoriza a alguien o se da de
  alta a una persona, **entonces** la aplicación pide Google o la huella; al pasar, se guarda sin volver
  a escribir nada.

### Lo que queda anotado y la conexión

- **E28** **Dado** cualquiera de los cambios de R6.1, **cuando** se guarda, **entonces** queda en la
  auditoría con quién lo hizo y a quién.
- **E29** **Dado** un dispositivo sin conexión, **cuando** se mira Más → Usuarios, **entonces** se
  ve gris con «Sin conexión», y vuelve sola al volver la conexión.
- **E30** **Dado** dos personas con Usuarios abierto, **cuando** una da de baja a alguien, **entonces**
  la otra, al hacer un cambio sobre esa persona, ve que ya no está activa y el cambio no se guarda
  sobre un dato viejo.

### Roles y permisos

- **E34** **Dado** el sistema recién instalado, **cuando** se mira la pestaña Roles, **entonces** hay
  dos roles: Superadministrador, con todos los permisos, que tiene el primer Administrador, y
  Administrador, con todos menos «Cambiar la clave de la IA» y «Cargar el certificado de ARCA», que
  no tiene nadie.
- **E35** **Dado** alguien con «Administrar roles», **cuando** crea el rol «Encargado» con «Cortar
  sesiones y huellas» y confirma que es él (R3.8), **entonces** el rol queda para asignar, con «Ver
  las personas» tildado solo.
- **E36** **Dado** el rol «Encargado» con «Cortar sesiones y huellas», **cuando** se quiere destildar
  «Ver las personas», **entonces** no se puede mientras siga el otro, y se explica al lado.
- **E37** **Dado** un rol que se llama «Encargado», **cuando** se guarda otro como «encargado», o un
  rol sin nombre o sin ningún permiso, **entonces** no se guarda y se dice por qué.
- **E38** **Dado** el rol «Encargado», **cuando** se lo duplica, **entonces** aparece un rol nuevo con
  sus mismos permisos y un nombre para cambiar, sin guardarse hasta que se acepta.
- **E39** **Dado** un rol que alguien tiene, **cuando** se lo quiere borrar, **entonces** no se borra
  y se dice que primero hay que sacárselo a esas personas; **dado** uno que nadie tiene, se borra.
- **E40** **Dado** el rol Administrador, **cuando** se lo quiere borrar, **entonces** no se puede;
  renombrarlo y cambiarle los permisos sí, mientras no deje sin quien administre (R1.3).
- **E41** **Dado** alguien con «Administrar personas» pero sin «Administrar roles», **cuando** mira
  Usuarios, **entonces** no ve «Autorizar a alguien» ni la pestaña Roles, y puede cambiar nombres y
  correos y dar de baja y de alta.
- **E42** **Dado** alguien con los dos permisos, **cuando** autoriza a una persona, **entonces** el
  diálogo no trae ningún rol marcado y no se guarda hasta elegir al menos uno.
- **E43** **Dado** una persona con un solo rol, **cuando** se le quiere quitar, **entonces** no se
  guarda: tiene que quedar con uno; para que no pueda nada se la da de baja.
- **E44** **Dado** una persona con los roles «Encargado» y «Cajero», **cuando** usa la aplicación,
  **entonces** puede todo lo que permite uno u otro.
- **E45** **Dado** alguien sin «Ver las personas», **cuando** mira Más, **entonces** no ve Usuarios;
  **cuando** abre /users por la dirección, ve «No tenés permiso para Usuarios: hace falta «Ver las
  personas»», «Ir a Vender» (su primera opción) y «Copiar el pedido»; quién lo tiene
  (Administrador) y quién lo da están en un desplegable cerrado, que muestra al abrirlo.
- **E46** **Dado** alguien sin «Cortar sesiones y huellas», **cuando** abre una tarjeta, **entonces**
  ve las sesiones y los celulares, sin «Cerrar», «Cerrar todas», «Quitar» ni «Se perdió un celular».
- **E47** **Dado** alguien sin un permiso, **cuando** le pide esa operación directo al servidor,
  **entonces** el servidor la rechaza diciendo qué permiso falta, no cambia nada y la sesión sigue.
- **E48** **Dado** una persona con Usuarios abierto, **cuando** otra le saca el rol que le daba «Ver
  las personas», **entonces** con su próximo pedido ve «Ya no tenés permiso para Usuarios», va a su
  primera opción y Usuarios desaparece de Más, sin volver a entrar.
- **E77** **Dado** «Ya no tenés permiso para Usuarios» a la vista, **cuando** la persona deja el mouse
  (o el dedo, en el celular) sobre el aviso a los 3 segundos, **entonces** no se va a su primera
  opción mientras lo tiene ahí; al sacarlo, la cuenta sigue y pasados los 2 segundos que faltaban
  va sola.
- **E49** **Dado** un rol que tienen tres personas, **cuando** se le agrega un permiso, **entonces**
  las tres lo pueden usar desde su próximo pedido.
- **E50** **Dado** una sesión abierta hace más de 5 minutos, **cuando** se le da un rol a alguien o se
  le agrega un permiso a un rol, **entonces** la aplicación pide Google o la huella; **cuando** se
  quita un rol o un permiso, no lo pide.
- **E51** **Dado** un capítulo nuevo que trae el permiso «Vender», **cuando** se instala, **entonces**
  los roles Administrador y Superadministrador lo tienen y los demás roles no, hasta que alguien se
  lo agregue.
- **E52** **Dado** un celular que entró sin conexión, **cuando** trabaja sin conexión, **entonces** usa
  los permisos que tenía la última vez que habló con el servidor, y se actualizan al volver la
  conexión.
- **E53** **Dado** las personas que ya existían antes de esta etapa, **cuando** se instala, **entonces**
  quedan con el rol Administrador y pueden lo mismo que antes.
- **E54** **Dado** la lista de Usuarios, **cuando** se filtra por el rol «Encargado», **entonces** se
  ven solo las personas que lo tienen.
- **E55** **Dado** cualquier cambio de roles o de su asignación, **cuando** se guarda, **entonces**
  queda en la auditoría con quién lo hizo, a quién o a qué rol, y lo que había antes y lo que quedó.
- **E56** **Dado** alguien con «Administrar roles», **cuando** se saca a sí mismo el rol que se lo da
  o le quita ese permiso a un rol que tiene, **entonces** no se guarda y se le dice que lo tiene que
  hacer otra persona.
- **E57** **Dado** un rol con la descripción «Atiende el mostrador y cobra», **cuando** se elige el
  rol de una persona o se mira la lista de roles, **entonces** la descripción se ve debajo del
  nombre; **dado** un rol nuevo sin descripción, no se guarda y se dice que falta.
- **E76** **Dado** un rol con la descripción «Atiende el mostrador y cobra; no ve costos» y su
  versión corta «Mostrador y cobro», **cuando** se mira la lista de roles en el celular,
  **entonces** se ve «Mostrador y cobro», con la larga plegada debajo, que se abre al tocarla; en la
  computadora, la descripción larga.
- **E79** **Dado** un rol abierto con el grupo Vender cerrado, **cuando** se lo mira, **entonces** no se
  ven las explicaciones de sus permisos; **cuando** se abre el grupo, **entonces** se ven, y cada una
  está también en la «?» de su permiso.
- **E80** **Dado** Usuarios en el celular, **cuando** se lo mira, **entonces** «Se perdió un celular»
  es una fila de una línea arriba de la lista.
- **E78** **Dado** un rol abierto en el celular, **cuando** se lo mira, **entonces** «Guardar rol» es la
  única acción destacada, y «Duplicar» y «Borrar» están en «Otras cosas» de la pantalla del rol.
- **E58** **Dado** alguien con «Administrar personas» y «Cortar sesiones y huellas» pero sin
  «Administrar roles», **cuando** abre la tarjeta de un Administrador que todavía no entró,
  **entonces** no puede cambiarle el correo, ni darlo de baja, ni cortarle sesiones o huellas; el
  servidor también lo rechaza si se lo pide directo.
- **E59** **Dado** dos personas activas con «Administrar personas», una que ya entró y otra que nunca
  entró, **cuando** alguien quiere dar de baja a la que ya entró, **entonces** no se guarda: la que
  nunca entró no cuenta. Borrar a alguien también pasa por ese control.
- **E60** **Dado** una persona con el rol «Encargado» dada de baja, **cuando** se mira el rol,
  **entonces** no figura en «Lo tienen» y el rol no se puede borrar; **cuando** se la da de alta,
  vuelve con «Encargado».
- **E61** **Dado** los roles «Encargado» («Abre y cierra el local») y «Cajero», **cuando** se busca
  «encar», «local», «cortar sesiones» o el nombre de alguien que tiene «Encargado», **entonces** se
  ve solo «Encargado»; **cuando** se busca algo que ningún rol tiene, se dice que no hay y se ofrece
  crear un rol con ese nombre.
- **E62** **Dado** el rol «Encargado» abierto, **cuando** se le cambia la descripción, se le suma un
  permiso y se le da a una persona, **entonces** nada cambia para nadie hasta «Guardar rol», que lo
  guarda todo junto y pide Google o la huella una sola vez si la sesión tiene más de 5 minutos.
- **E63** **Dado** un rol nuevo con nombre, permisos y una persona elegida, **cuando** se toca «Crear
  el rol», **entonces** queda creado y esa persona ya lo tiene.
- **E64** **Dado** un rol con cambios sin guardar, **cuando** se quiere salir (volver a la lista,
  otra opción del menú o atrás), **entonces** se pregunta «¿Descartar los cambios del rol?»: con
  «Seguir editando» queda todo como estaba y con «Descartar» sale y el rol queda como estaba;
  **dado** un rol sin cambios, sale sin preguntar.
- **E65** **Dado** un rol con cambios, uno de los cuales no se puede guardar (el nombre repetido, o
  sacarle el rol a una persona que se quedaría sin ninguno), **cuando** se toca «Guardar rol»,
  **entonces** no se guarda nada y se dice cuál y por qué.
- **E66** **Dado** la pantalla de un rol, **cuando** se miran los permisos, **entonces** están en
  sus grupos (Usuarios, Vender, Catálogo, Depósito, Compras, Clientes, Caja, Negocio, Mejoras y
  errores, Procesos, Sin conexión y Administración), y «Vender sobre el límite» y «Ajustar la caja»
  no se tildan solos al tildar ningún otro; al tildar «Ajustar la caja», «Ver los cierres de caja»
  se tilda solo.
- **E67** **Dado** una persona con el rol Administrador y sin el Superadministrador, **cuando** le
  manda al servidor una clave de la IA o un certificado de ARCA, **entonces** el servidor lo rechaza
  diciendo qué permiso falta, y nada cambia.
- **E68** **Dado** una persona con «Administrar roles» y sin «Cambiar la clave de la IA», **cuando**
  quiere sumarle ese permiso a un rol o darle a alguien, también a sí misma, el rol
  Superadministrador, **entonces** no puede: se ven sin poder tocarse, y el servidor lo rechaza si
  se lo pide directo.
- **E69** **Dado** el Superadministrador, **cuando** le da el rol Superadministrador a otra persona
  y confirma que es él (R3.8), **entonces** esa persona puede cambiar la clave de la IA y el
  certificado de ARCA desde su próximo pedido.
- **E70** **Dado** un rol sin permisos de Negocio ni de Compras, **cuando** se le tilda «Ver la
  ganancia», **entonces** «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores»
  se tildan solos y no se pueden destildar mientras siga «Ver la ganancia».
- **E71** **Dado** una persona con «Ver costos» y sin «Ver la ganancia», **cuando** mira Vender,
  **entonces** puede pedir ver costos y márgenes, que arrancan ocultos (10 · R2.3), y no ve la
  ganancia del día (10 · R12.3).
- **E72** **Dado** el rol Superadministrador, **cuando** se lo quiere borrar o destildarle «Cambiar
  la clave de la IA» o «Cargar el certificado de ARCA», **entonces** no se puede; renombrarlo sí.
- **E73** **Dado** una sola persona activa con el rol Superadministrador, **cuando** otra persona
  la quiere dar de baja o sacarle ese rol, **entonces** no se guarda y se dice que siempre tiene
  que quedar alguien con él.
- **E74** **Dado** dos personas activas con el rol Superadministrador que ya entraron, **cuando**
  una se lo quiere sacar a sí misma, **entonces** no se guarda: se lo tiene que sacar la otra;
  **cuando** una se lo saca a la otra, se guarda.
- **E75** **Dado** dos personas con el rol Superadministrador, una que ya entró y otra que nunca
  entró, **cuando** se quiere dar de baja a la que ya entró, **entonces** no se guarda: la que
  nunca entró no cuenta.

### El núcleo y las extensiones

- **E81** **Dado** «Usuarios completo» sin instalar, **cuando** un Administrador abre Más → Usuarios, **entonces** ve las pestañas Usuarios y Quién hizo qué, sin Roles.
- **E82** **Dado** «Usuarios completo» sin instalar, **cuando** un Superadministrador autoriza a alguien, **entonces** elige entre Superadministrador, Administrador y Vendedor, uno o más.
- **E83** **Dado** «Usuarios completo» sin instalar, **cuando** un Administrador sin los permisos del Superadministrador autoriza a alguien, **entonces** elige entre Administrador y Vendedor (R7.14).
- **E84** **Dado** una persona con solo el rol Vendedor, **cuando** entra, **entonces** puede vender, también en cuenta corriente, ver las ventas del día, registrar devoluciones, cobrar cuentas corrientes, anotar retiros, gastos e ingresos y cerrar la caja; no puede anular ventas, no ve costos ni la ganancia y no puede cambiar ajustes.
- **E85** **Dado** «Usuarios completo» sin instalar, **cuando** se abre la tarjeta de una persona, **entonces** se ven su nombre, su correo, sus roles y su última entrada, sin sesiones ni celulares con huella.
- **E86** **Dado** «Usuarios completo» sin instalar y una persona con solo Vendedor, **cuando** abre por la dirección Negocio → Resumen, **entonces** ve que le falta «Ver cómo va el negocio», con «Ir a Vender» y «Copiar el pedido», sin el desplegable.
- **E87** **Dado** «Usuarios completo» instalada, **cuando** se abre Más → Usuarios, **entonces** está la pestaña Roles y se le pueden cambiar los permisos a Vendedor.
- **E88** **Dado** «Usuarios completo» sin instalar, **cuando** se instala «Conteos», **entonces** «Contar stock» lo tienen Administrador y Superadministrador, y Vendedor no.
- **E89** **Dado** «Usuarios completo» sin instalar y una persona que perdió el celular, **cuando** un Administrador la da de baja y de alta, **entonces** se cerraron sus sesiones y se quitó la huella de ese celular, y vuelve a entrar con Google.
- **E90** **Dado** una persona activa con el rol armado «Depósito», **cuando** se quiere desinstalar «Usuarios completo», **entonces** no deja y dice que esa persona tiene un rol que no es fijo.
- **E91** **Dado** Vendedor sin «Registrar devoluciones», cambiado con «Usuarios completo», y ninguna persona activa con un rol armado, **cuando** se desinstala la extensión, **entonces** Vendedor vuelve a tener «Registrar devoluciones».
- **E92** **Dado** una persona con solo Vendedor, **cuando** quiere anular una venta del día, **entonces** no puede.
