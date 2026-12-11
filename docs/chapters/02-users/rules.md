# 02 · Personas: reglas

Lo que Ferrebress pone en Usuarios de Zócalo: sus permisos y sus grupos, los que se incluyen entre
sí, el permiso que solo tiene el Superadministrador, el rol fijo Vendedor y los permisos que reemplazan
a las extensiones (sección 9). Las personas, los roles,
los permisos y las sesiones son de Zócalo ([capítulo 02 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/02-users/rules.md)).
Los números de las reglas son los mismos que en Zócalo; la sección 9 es solo de Ferrebress.

**Estado:** aprobado.

## 5. Las sesiones y los celulares

- **R5.4** **Cortar también corta las IA conectadas** (Zócalo 02 · R5.4 y R5.7 se leen así en
  Ferrebress): «Cerrar todas» y «Se perdió un celular» cortan, además de las sesiones, todas las IA
  conectadas de esa persona (19), como cuando se la da de baja; muestran cuántas cortó. Para volver a
  usar una, la persona la autoriza de nuevo. Vale igual cuando la persona lo hace con lo suyo, desde
  Configuración: «Cerrar todas» y «Se me perdió» (Zócalo 04 · R7.2 y R8.1 se leen así en Ferrebress)
  también cortan todas sus IA conectadas, así a quien le roban el celular no le queda una IA andando
  a su nombre.

## 7. Los permisos de la ferretería (punto «Los permisos»)

- **R7.1** **Los grupos y los permisos de Ferrebress,** en el lugar que Zócalo 02 · R7.1 deja a la
  aplicación, después de Usuarios. Qué deja hacer cada permiso y cuáles incluyen a otros lo dice el
  capítulo que lo define:

  | Grupo | Permisos | Dónde se definen |
  |---|---|---|
  | Vender | Vender · Poner precio a mano · Hacer descuentos sobre el tope · Vender en cuenta corriente · Vender sobre el límite · Ver las ventas del día · Ver ventas de otros días · Anular ventas del día · Anular ventas de cualquier día · Registrar devoluciones · Aceptar cambios sin la venta · Ver lo que no se vendió | 10 · R1.2, R1.3 |
  | Catálogo | Ver costos · Administrar proveedores · Cargar listas · Cambiar márgenes · Cambiar los datos de un producto · Unir productos · Chatear con la IA · Duplicados e historia · Lectores generados por IA · Otros formatos y ofertas · Productos propios y combos · Productos en dólares | 08 · R1.2, R10.14; 07 · R4.3, R16.1; los cinco últimos, R9.2 |
  | Depósito | Ajustar stock · Contar stock · Conteos | 09 · R1.3; 16 · R1.2; «Conteos», R9.2 |
  | Compras | Encargar compras · Recibir mercadería · Anular compras · Registrar pagos a proveedores · Ver la deuda con proveedores | 11 · R1.2 |
  | Clientes | Ver clientes · Administrar clientes · Cobrar cuentas corrientes · Devolver saldo a favor | 13 · R1.2 |
  | Caja | Cerrar la caja · Mover dinero de la caja · Ver los cierres de caja · Ajustar la caja | 14 · R1.2, R7.2 |
  | Negocio | Ver cómo va el negocio · Ver la ganancia · Cargar gastos · Cómo va el negocio completo | 14 · R9.2; «Cómo va el negocio completo», R9.2 |
  | Administración | Cargar el certificado de ARCA, que se suma a los de Zócalo | 10 · R10.13 |

  **Al armar un rol se ven todos los permisos de esta tabla,** también los de una parte de la
  aplicación que todavía no está hecha, como «Vender» o «Cerrar la caja»: así los roles quedan
  listos para cuando llegue cada parte, y tildar uno de esos no deja hacer nada hasta entonces. El
  Administrador los tiene todos, salvo los del Superadministrador (Zócalo 02 · R7.4).

  «Ver quién hizo qué» (Zócalo 05 · R3.1) no incluye ningún permiso de ver de Ferrebress: en sus
  acciones, los costos y los importes se tapan a quien no tiene el permiso que los muestra (05 · R3.1
  y R3.2).

  «Vender sobre el límite» deja cobrar en cuenta corriente pasándose del límite del cliente
  (10 · R5.7), y «Ajustar la caja», anotar un «Ajuste de caja» (14 · R7.2): cada uno es un permiso
  aparte, que ningún otro incluye.

  **Los permisos que incluyen a otros de otro grupo** (Zócalo 02 · R7.1):

  | Permiso | Incluye | Para qué |
  |---|---|---|
  | Ver la ganancia | «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores» | Toda ganancia, también la del día en Vender, pide «Ver la ganancia»: con «Ver costos» solo no se ve. Y la deuda con proveedores se ve en todos lados con un solo permiso, «Ver la deuda con proveedores» (14 · R9.2; 10 · R12.3; 11 · R1.2) |
  | Ajustar la caja | «Ver los cierres de caja» | Para corregir un cierre hay que verlo (14 · R1.2) |
  | Vender sobre el límite | «Vender en cuenta corriente» | 10 · R1.3 |
  | Registrar pagos a proveedores | «Ver la deuda con proveedores» | 11 · R1.2 |
  | Unir productos | «Duplicados e historia» | Se une en la pestaña Duplicados (07 · R16.1) |
  | Chatear con la IA | «Lectores generados por IA» | El chat es parte del lector que escribe la IA (08 · R10.14) |
  | Contar stock | «Conteos» | Se cuenta en la pestaña Conteos (16 · R1.2) |
  | Ver lo que no se vendió | «Cómo va el negocio completo» | La pantalla es de la versión completa (10 · R19.4; 14 · R18.3) |
- **R7.4** **El permiso del Superadministrador de la ferretería** (punto «Los permisos del
  Superadministrador»; Zócalo 02 · R7.4): «Cargar el certificado de ARCA» (10 · R10.13). Con él, el
  Superadministrador es el único que cambia la clave de la IA y el CUIT y el certificado de ARCA, y
  los conserva siempre (Zócalo 02 · R7.15). Al único Superadministrador activo, los botones que no
  aparecen dicen «Es el único que puede cargar la clave de la IA y el certificado de ARCA»
  (Zócalo 02 · R7.11).
- **R7.16** **Los permisos propios del Superadministrador son solo del rol Superadministrador** (R7.4):
  ningún otro rol los tiene. La pantalla de un rol no los ofrece en otro rol, y el servidor rechaza
  sumárselos, al crear, duplicar o cambiar un rol, también a quien los tiene: «Los permisos propios del
  Superadministrador son solo de su rol: no se suman a otro.» Duplicar el rol Superadministrador da un rol
  sin ellos. Al arrancar, se le sacan a todo rol que no sea el Superadministrador.
- **R7.17** **«Sin permiso» dice quién lo puede dar:** con «Ver las personas», nombra a las personas
  que se lo pueden dar; si no hay ninguna, dice «Te lo da quien tiene «Administrar roles»». Uno de los
  permisos propios del Superadministrador lo da solo quien lo tiene, así que nombra ese permiso: «Te lo
  da quien tiene «Cargar el certificado de ARCA»».
- **R7.10** **Al pasar a los roles fijos una instalación que ya tiene personas** (Zócalo 02 · R7.10),
  el rol Superadministrador lo recibe quien quedó como primer Administrador (Zócalo 02 · R1.2), si
  sigue activo; si no, todas las personas activas con el rol Administrador que ya entraron alguna vez.
  Las demás quedan con el rol Administrador.

## 8. El rol fijo Vendedor (punto «Los roles fijos»)

- **R8.2** **Vendedor** es el rol fijo de Ferrebress, junto a Superadministrador y Administrador
  (Zócalo 02 · R8.2). Tiene «Vender», «Ver las ventas del día», «Vender en cuenta corriente»,
  «Registrar devoluciones», «Cobrar cuentas corrientes», «Mover dinero de la caja» y «Cerrar la
  caja»: atiende, cobra y cierra la caja, sin anular ventas, sin ver costos ni la ganancia y sin
  cambiar ajustes.
- **R8.3** **Vendedor no tiene, al empezar, ninguno de los permisos que reemplazan a las
  extensiones** (R9.4; Zócalo 02 · R8.3): ve cada pantalla como la describe su capítulo para quien no
  los tiene. Un Administrador se los suma al rol si quiere (Zócalo 02 · R7.3).
- **R8.9** **Fuera de esta etapa, con la tienda (18):** al desinstalar «Usuarios completo», Vendedor
  vuelve a sus permisos de R8.2 (Zócalo 02 · R8.9). En esta etapa no se desinstala nada (R9.1).

## 9. Las extensiones son permisos

- **R9.1** **En esta etapa no hay extensiones ni tienda de extensiones:** en el servidor está todo
  instalado, y el Administrador, al armar los roles, decide qué puede ver y usar cada uno. La tienda
  (18), el catálogo firmado y el precio de las extensiones quedan fuera de esta etapa.
- **R9.2** **Cada extensión es un permiso, o un grupo de permisos,** con el mismo nombre cuando no
  había un permiso que ya hiciera lo mismo. Esta tabla es la única equivalencia; los demás capítulos
  la citan:

  | Extensión (Zócalo 07 · R7.2; 18 · R7.2) | Permiso en Ferrebress | Grupo |
  |---|---|---|
  | Usuarios completo | «Administrar roles», que además de dar y quitar roles los arma, los cambia, los duplica y los borra, también los fijos, y suma el filtro por rol; y «Cortar sesiones y huellas», con las sesiones y los celulares con huella en la tarjeta de cada persona (Zócalo 02 · R7.1, R8.7). El «Sin permiso» completo, con quién tiene el permiso y quién lo da (Zócalo 02 · R7.7), lo ve quien tiene «Ver las personas»; la excepción son los nombres de los roles que pueden cambiar los ajustes, que Administración le dice a cualquiera (06 · R1.2) | Usuarios |
  | Configuración completa | «Configuración completa» (Zócalo 04 · R12.3) | Configuración |
  | Administración completa | «Administración completa» (Zócalo 06 · R23.4; en Ferrebress, también Archivos de listas, 06 · R23.4) | Administración |
  | Espejo | «Espejo» (Zócalo 03 · R11.2) | Configuración |
  | IA | «IA»: la pantalla IA de Administración y todo lo que la persona usa con IA (Zócalo 10 · R4.1) | Administración |
  | Sin conexión | «Trabajar sin conexión», el que ya existe (Zócalo 08 · R1.2): entrar y trabajar sin conexión | Sin conexión |
  | Mejoras y errores | «Atender mejoras y errores», el que ya existe (Zócalo 09 · R1.3). Avisar un error o pedir una mejora y ver los avisos propios lo hace cualquiera con sesión, sin permiso (Zócalo 09 · R1.2) | Mejoras y errores |
  | Procesos | «Ver procesos» y «Dibujar procesos», los que ya existen (Zócalo 12 · R1.2) | Procesos |
  | Conectar una IA | «Conectar una IA», el que ya existe (Zócalo 11 · R2.1), con el filtro «vía IA» de Quién hizo qué (Zócalo 05 · R7.4) | Conectar una IA |
  | Atajos de teclado | «Atajos de teclado» (Zócalo 13 · R1.1) | Configuración |
  | Cómo va el negocio completo | «Cómo va el negocio completo» (14 · R18.3) | Negocio |
  | Duplicados e historia | «Duplicados e historia» (07 · R17.2) | Catálogo |
  | Lectores generados por IA | «Lectores generados por IA» (08 · R17.2), que incluye «IA» | Catálogo |
  | Otros formatos y ofertas | «Otros formatos y ofertas» (08 · R17.2) | Catálogo |
  | Productos propios y combos | «Productos propios y combos» (08 · R17.2; 10 · R20.2) | Catálogo |
  | Productos en dólares | «Productos en dólares» (08 · R17.2; 06 · R23.6) | Catálogo |
  | Conteos | «Conteos» (16 · R10.1) | Depósito |

  El grupo Configuración va donde Zócalo pone el grupo Extensiones (Zócalo 02 · R7.1), que con su
  permiso «Instalar extensiones» queda fuera de esta etapa.
- **R9.3** **Cómo se leen las reglas que hablan de extensiones,** en Zócalo y en Ferrebress:
  - **«La extensión X» es «el permiso X»** de la tabla. «Con X instalada» vale para quien tiene ese
    permiso; «sin X», para quien no lo tiene: ve la pantalla como la describe esa regla.
  - **«Del núcleo»** es lo que tiene cualquiera que use esa pantalla, con los permisos que la
    pantalla ya pide.
  - **Una extensión que necesitaba otra** es un permiso que incluye al otro: al tildarlo en un rol,
    el otro se tilda solo (R7.1). **Una parte que pedía además otra extensión** (Zócalo 07 · R7.3)
    la ve quien tiene los dos permisos.
  - **Lo que es del negocio entero no depende de quién mira:** los datos que quedan (productos
    unidos, combos, sectores, ofertas, la cotización), lo que hace el servidor solo (el proveedor en
    uso, revisar lo hecho sin conexión) y los números de Administración valen siempre, para todos.
    El permiso decide quién ve y usa las pantallas y las acciones.
- **R9.4** **Al empezar,** el Administrador y el Superadministrador tienen todos los permisos de la
  tabla, como todo permiso (Zócalo 02 · R7.4), y Vendedor ninguno (R8.3).
- **R9.5** **Los que Zócalo llama «Para vos»** (Configuración completa, Espejo y Atajos de teclado;
  Zócalo 07 · R11): quien tiene el permiso lo tiene prendido en todos sus dispositivos. Lo que
  eligió (los colores, sus atajos) queda guardado si se le saca el permiso y vuelve si se lo dan de
  nuevo.
  **El nombre del dispositivo se ve siempre** (Zócalo 04 · R9, R12.2 y E79 se leen así en
  Ferrebress): el que se le puso, en Quién hizo qué y donde se nombre el dispositivo, también para
  quien no tiene «Configuración completa»; si nadie le puso uno, el que arma el sistema («Chrome en
  Windows»). Ponerlo o cambiarlo pide «Configuración completa».
- **R9.6** **Sacarle un permiso a un rol no borra nada:** lo hecho con él queda y se vuelve a ver al
  darlo de nuevo, como dice Zócalo 07 · R4.4 y R4.5 para lo desinstalado. **Lo que se refiere a
  instalar, desinstalar, pedir una extensión, lo que está «en curso» al desinstalar, borrar los datos
  de una extensión y su precio** queda fuera de esta etapa, con la tienda (18).
- **R9.7** **Una IA conectada** puede lo que puede la persona que la conectó, también con estos
  permisos (Zócalo 11 · R2.2).

## Escenarios

- **E66** **Dado** la pantalla de un rol, **cuando** se miran los permisos, **entonces** están en
  sus grupos (Usuarios, Vender, Catálogo, Depósito, Compras, Clientes, Caja, Negocio, Mejoras y
  errores, Procesos, Sin conexión, Administración, Configuración y Conectar una IA), y «Vender sobre el límite» y «Ajustar la caja»
  no se tildan solos al tildar ningún otro; al tildar «Ajustar la caja», «Ver los cierres de caja»
  se tilda solo.

- **E70** **Dado** un rol sin permisos de Negocio ni de Compras, **cuando** se le tilda «Ver la
  ganancia», **entonces** «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores»
  se tildan solos y no se pueden destildar mientras siga «Ver la ganancia».

- **E71** **Dado** una persona con «Ver costos» y sin «Ver la ganancia», **cuando** mira Vender,
  **entonces** puede pedir ver costos y márgenes, que arrancan ocultos (10 · R2.3), y no ve la
  ganancia del día (10 · R12.3).

- **E82** **Dado** ningún rol armado, **cuando** un Superadministrador autoriza a alguien, **entonces** elige entre Superadministrador, Administrador y Vendedor, uno o más.

- **E83** **Dado** ningún rol armado, **cuando** un Administrador sin los permisos del Superadministrador autoriza a alguien, **entonces** elige entre Administrador y Vendedor (Zócalo 02 · R7.14).

- **E84** **Dado** una persona con solo el rol Vendedor, **cuando** entra, **entonces** puede vender, también en cuenta corriente, ver las ventas del día, registrar devoluciones, cobrar cuentas corrientes, anotar retiros, gastos e ingresos y cerrar la caja; no puede anular ventas, no ve costos ni la ganancia y no puede cambiar ajustes.

- **E86** **Dado** una persona con solo Vendedor, que no tiene «Ver las personas», **cuando** abre por la dirección Negocio → Resumen, **entonces** ve que le falta «Ver cómo va el negocio», con «Ir a Vender» y «Copiar el pedido», sin el desplegable.

- **E87** **Dado** una persona con «Administrar roles», **cuando** abre Más → Usuarios, **entonces** está la pestaña Roles y se le pueden cambiar los permisos a Vendedor.

- **E88** **Dado** una instalación nueva, **cuando** se miran los roles, **entonces** «Contar stock» y «Conteos» los tienen Administrador y Superadministrador, y Vendedor no.

- **E101** **Dado** una persona con solo Vendedor, **cuando** quiere anular una venta del día, **entonces** no puede.

### El Superadministrador

- **E95** **Dado** un único Superadministrador activo, **cuando** alguien abre su tarjeta,
  **entonces** no están dar de baja, cerrar sesiones ni quitar el celular con huella, y un aviso
  dice «Es el único que puede cargar la clave de la IA y el certificado de ARCA» (R7.4; Zócalo 02 ·
  R7.11).

- **E96** **Dado** el rol Superadministrador, **cuando** se lo mira en la pestaña Roles, **entonces**
  «Cargar el certificado de ARCA» está tildado y no se puede destildar (R7.4; Zócalo 02 · R7.15).

- **E97** **Dado** una instalación con personas y sin roles fijos, cuyo primer Administrador sigue
  activo, **cuando** pasa a los roles fijos, **entonces** solo esa persona recibe el rol
  Superadministrador y las demás quedan con Administrador (R7.10).

- **E98** **Dado** E97, pero con el primer Administrador dado de baja y dos personas activas con
  Administrador, una que ya entró y otra que nunca entró, **cuando** pasa a los roles fijos,
  **entonces** el rol Superadministrador lo recibe solo la que ya entró (R7.10).

- **E104** **Dado** una persona con el rol Superadministrador, **cuando** crea un rol, duplica uno o cambia
  uno que no es el Superadministrador sumándole «Cargar el certificado de ARCA», **entonces** no se
  guarda nada y dice «Los permisos propios del Superadministrador son solo de su rol: no se suman a otro.»
  (R7.16).

### El nombre del dispositivo

- **E99** **Dado** una computadora a la que alguien le puso «Mostrador», **cuando** una persona sin
  «Configuración completa» mira Quién hizo qué, **entonces** esa computadora se nombra «Mostrador»; un
  dispositivo sin nombre puesto se nombra con su navegador y su sistema («Chrome en Windows») (R9.5;
  reemplaza a Zócalo 04 · E79).

- **E100** **Dado** una persona sin «Configuración completa», **cuando** abre Configuración,
  **entonces** ve el nombre del dispositivo y no lo puede cambiar (R9.5).

### Las extensiones son permisos

- **E94** **Dado** un rol sin permisos de Catálogo, **cuando** se le tilda «Chatear con la IA»,
  **entonces** «Lectores generados por IA» e «IA» se tildan solos y no se pueden destildar mientras
  siga «Chatear con la IA».

- **E102** **Dado** una persona con dos IA conectadas, **cuando** quien tiene «Cortar sesiones y
  huellas» toca «Cerrar todas» en su tarjeta, **entonces** se cierran sus sesiones y se cortan sus dos
  conexiones; la próxima vez que una de esas IA pide algo, se rechaza y la lleva a autorizar de nuevo
  (R5.4).

- **E103** **Dado** una persona con una IA conectada y un celular que perdió, **cuando** toca «Se me
  perdió» sobre ese celular en su Configuración, **entonces** se corta el celular y también la
  conexión de la IA; **y cuando** toca «Cerrar todas» en su Configuración, pasa lo mismo con sus
  sesiones (R5.4).

### Fuera de esta etapa (con la tienda, 18)

- **E91** **Dado** Vendedor sin «Registrar devoluciones», cambiado con «Usuarios completo», y ninguna persona activa con un rol armado, **cuando** se desinstala la extensión, **entonces** Vendedor vuelve a tener «Registrar devoluciones».

