# 02 · Personas: resumen

Quién puede entrar, autorizar y dar de baja, las sesiones y celulares con huella de cada persona, los
roles y los permisos (también los de la ferretería y el rol fijo Vendedor) y los permisos que
reemplazan a las extensiones. Reglas completas en [rules.md](rules.md).

**Estado:** etapa a (personas y sesiones), aprobada. Etapa b (roles y permisos), aprobada.

**Lo que ve cada rol:** lo decide el Administrador al armar los roles; las extensiones son permisos (R9).

## Cada regla en una línea

- **Quién administra:** cada cosa la hace quien tiene su permiso; el primer Administrador se carga al
  instalar con un comando que se niega si ya hay personas; siempre queda alguien activo con
  «Administrar personas» y alguien con «Administrar roles», y nadie se los quita a sí mismo (R1).
- **Dónde:** Más → Usuarios, con las pestañas Usuarios, Roles y Quién hizo qué, cada una para quien tiene
  su permiso; igual en el celular y en la computadora; sin conexión, gris (R2).
- **Las personas:** activas y dadas de baja, con «Vos», una pastilla por rol (y filtro por rol, con
  «Administrar roles») y cuándo entró por última vez; autorizar es nombre, correo de cualquier cuenta
  de Google y al menos un rol elegido a mano, sin mandar correos; el nombre escrito manda sobre el de
  Google; el correo se cambia y la persona se borra solo si nunca entró; lo que da acceso pide Google
  o la huella de los últimos 5 minutos (R3).
- **Baja y alta:** la baja, con confirmación, cierra las sesiones y quita los celulares con huella;
  el alta deja entrar de nuevo, vinculando otra vez la huella (R4).
- **Sesiones y huellas:** en la tarjeta de cada persona, con «Cortar sesiones y huellas»: dispositivo,
  cómo y cuándo entró y último uso; «Cerrar», «Cerrar todas» (con confirmación) y «Quitar», que también
  cierra la sesión de ese celular; «Se perdió un celular» corta las sesiones y la huella de un celular
  de un toque (en el celular, una fila de una línea); «Cerrar todas» y «Se perdió un celular» cortan
  también las IA conectadas de esa persona, desde Usuarios y desde la propia Configuración (R5.4); los
  propios se manejan en Configuración, y la tarjeta propia lleva ahí en vez de repetirlos (R5).
- **La auditoría:** cada cambio, con quién y a quién; los de roles, con lo que había y lo que quedó
  (R6).
- **Roles y permisos:** cuatro permisos de Usuarios (ver, administrar personas, cortar sesiones y
  huellas, administrar roles); roles armables con nombre y descripción (con una versión corta, la que
  se ve en el celular, con la larga plegada debajo; la explicación de cada permiso, con su grupo abierto
  o en su «?»), que se duplican y se borran solo si nadie los tiene; los permisos de todos los
  capítulos, cada uno en su grupo, también los de una parte que todavía no está hecha; cuáles incluyen
  a otros («Ver la ganancia» incluye «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con
  proveedores»; «Ajustar la caja», «Ver los cierres de caja»); «Ver quién hizo qué» no incluye «Ver
  costos» (los tapa, 05 · R3.1) (R7.1). Cada persona activa tiene al menos un rol; el servidor
  controla cada pedido; lo que no se puede usar no aparece, y por la dirección dice qué permiso falta,
  con «Ir a…» y «Copiar el pedido» a la vista y, con «Ver las personas», quién lo tiene y quién lo da
  (con su nombre) en un desplegable cerrado; sin conexión, los últimos permisos conocidos; nadie actúa
  sobre quien tiene más; solo cuenta como quien administra quien ya entró; la baja conserva los roles;
  los roles se buscan por nombre, descripción, permiso o persona, y cada uno se arma en su pantalla
  (datos, permisos y quiénes lo tienen) y se guarda todo junto con «Guardar rol», la acción principal,
  que pregunta antes de descartar lo que no se guardó; «Duplicar» y «Borrar», en «Otras cosas»; «Ya no
  tenés permiso» espera 5 s, y la cuenta se detiene mientras se tiene el mouse o el dedo encima (R7,
  R1.3, R4.3).
- **Los roles fijos:** al instalar, Superadministrador, Administrador y Vendedor; Administrador y
  Superadministrador reciben todo permiso nuevo, salvo los del Superadministrador («Cambiar la clave de
  la IA» y «Cargar el certificado de ARCA»), que tiene solo su rol, los da solo quien los tiene y no se
  suman a otro rol (R7.4, R7.14, R7.16); el rol Superadministrador no se borra, conserva sus permisos y
  siempre lo tiene alguna persona activa que ya entró (R7.15). Al pasar a los roles fijos una
  instalación con personas, lo recibe el primer Administrador si sigue activo; si no, los
  Administradores activos que ya entraron (R7.10).
- **Vendedor:** «Vender», «Ver las ventas del día», «Vender en cuenta corriente», «Registrar
  devoluciones», «Cobrar cuentas corrientes», «Mover dinero de la caja» y «Cerrar la caja»; no anula,
  no ve costos ni la ganancia, no cambia ajustes; al empezar no tiene ninguno de los permisos que
  reemplazan a las extensiones (R8.2, R8.3).
- **Sin los permisos de Usuarios:** sin «Administrar roles», sin la pestaña Roles ni el filtro por rol;
  sin «Cortar sesiones y huellas», la tarjeta sin sesiones ni huellas, y un celular perdido se corta
  con «Se me perdió» o con baja y alta; sin «Ver las personas», «Sin permiso» corto (R8).
- **Las extensiones son permisos:** en esta etapa no hay extensiones ni tienda; todo está instalado y
  cada extensión es un permiso, con la tabla de equivalencias; «la extensión X» se lee «el permiso X»,
  y una que necesitaba otra lo incluye (R9.1 a R9.3).
- **Al empezar:** Administrador y Superadministrador los tienen todos; Vendedor, ninguno. Los «Para
  vos» se tienen prendidos; sacar un permiso no borra nada (R9.4 a R9.6). El nombre del dispositivo
  se ve siempre; ponerlo o cambiarlo pide «Configuración completa» (R9.5).

## Lo que falta decidir

Nada.
