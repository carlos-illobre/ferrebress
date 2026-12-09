# 02 · Personas: resumen

Quién puede entrar, autorizar y dar de baja, y las sesiones y celulares con huella de cada persona.
Reglas completas en [rules.md](rules.md).

**Estado:** etapa a (personas y sesiones), aprobada. Etapa b (roles y permisos), aprobada; la pantalla de roles se rehace (R7.12 y R7.13, aprobadas).

**Entrega:** Núcleo, en su versión simplificada; «Usuarios completo» es una extensión (R8).

## Cada regla en una línea

- **Quién administra:** cada cosa la hace quien tiene su permiso; el primer Administrador se carga al
  instalar con un comando que se niega si ya hay personas; siempre queda alguien activo con
  «Administrar personas» y alguien con «Administrar roles», y nadie se los quita a sí mismo (R1).
- **Dónde:** Más → Usuarios, con las pestañas Usuarios, Roles y Quién hizo qué, cada una para quien tiene
  su permiso; igual en el celular y en la computadora; sin conexión, gris (R2).
- **Las personas:** activas y dadas de baja, con «Vos», una pastilla por rol (y filtro por rol) y
  cuándo entró por última vez; autorizar es nombre, correo de cualquier cuenta de Google y al menos
  un rol elegido a mano, sin mandar correos; el nombre escrito manda sobre el de Google; el correo se
  cambia y la persona se borra solo si nunca entró; lo que da acceso pide Google o la huella de los
  últimos 5 minutos (R3).
- **Baja y alta:** la baja, con confirmación, cierra las sesiones y quita los celulares con huella;
  el alta deja entrar de nuevo, vinculando otra vez la huella (R4).
- **Sesiones y huellas:** en la tarjeta de cada persona, con dispositivo, cómo y cuándo entró y
  último uso; «Cerrar», «Cerrar todas» (con confirmación) y «Quitar», que también cierra la sesión
  de ese celular; «Se perdió un celular» corta las
  sesiones y la huella de un celular de un toque (en el celular, una fila de una línea); los propios se manejan en Configuración, y la
  tarjeta propia lleva ahí en vez de repetirlos (R5).
- **La auditoría:** cada cambio, con quién y a quién; los de roles, con lo que había y lo que quedó
  (R6).
- **Roles y permisos:** cuatro permisos fijos (ver, administrar personas, cortar sesiones y huellas,
  administrar roles); roles armables con nombre y descripción (con una versión corta, la que se ve
  en el celular, con la larga plegada debajo; la explicación de cada permiso, con su grupo abierto o
  en su «?»), que se duplican y se borran solo si nadie los
  tiene; los permisos de los demás capítulos, cada uno en su grupo (Vender, Catálogo, Depósito,
  Compras, Clientes, Caja, Negocio, Mejoras y errores, Procesos, Sin conexión y Administración); al
  instalar, Administrador y Superadministrador, que reciben todo permiso nuevo, salvo «Cambiar la
  clave de la IA» y «Cargar el certificado de ARCA», que son solo del Superadministrador, el rol del
  primer Administrador, y los da solo quien los tiene; el rol Superadministrador no se borra,
  conserva sus dos permisos y siempre lo tiene alguna persona activa que ya entró; «Ver la ganancia»
  incluye «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores», y «Ajustar la
  caja», «Ver los cierres de caja»; cada persona activa tiene
  al menos un rol; el servidor controla cada pedido; lo que no se puede usar no aparece, y por la
  dirección dice qué permiso falta, con «Ir a…» y «Copiar el pedido» a la vista y quién lo tiene y
  quién lo da en un desplegable cerrado; sin conexión, los últimos permisos conocidos; nadie actúa sobre
  quien tiene más permisos; solo cuenta como quien administra quien ya entró; la baja conserva los
  roles; los roles se buscan por nombre, descripción, permiso o persona, y cada uno se arma en su
  pantalla (datos, permisos y quiénes lo tienen) y se guarda todo junto con «Guardar rol», la acción
  principal, que pregunta antes de descartar lo que no se guardó; «Duplicar» y «Borrar», en «Otras
  cosas»; «Ya no tenés permiso» espera 5 s, y la cuenta se detiene mientras se tiene el mouse o el
  dedo encima (R7, R1.3, R4.3).

## El núcleo y la extensión

- **El núcleo y «Usuarios completo»:** en el núcleo, la pestaña Usuarios (y Quién hizo qué): la lista, autorizar con
  roles fijos, cambiar nombre y correo, borrar a quien nunca entró, baja y alta; la tarjeta, sin sesiones ni
  huellas; «Sin permiso» corto. Roles fijos: Superadministrador, Administrador y Vendedor («Vender», «Cobrar
  cuentas corrientes», «Mover dinero de la caja» y «Cerrar la caja»); los permisos de una extensión van al
  Administrador y al Superadministrador. La extensión suma Roles, el filtro por rol, las sesiones y huellas de
  cada persona con «Se perdió un celular» y «Sin permiso» completo. Sin ella, un celular perdido se corta con
  «Se me perdió» o con baja y alta (R8).

## Lo que falta decidir

- Si Vendedor tiene además «Ver las ventas del día», «Vender en cuenta corriente» y «Registrar devoluciones», y si recibe permisos de alguna extensión.
- Qué pasa al desinstalar «Usuarios completo» con roles armados que tienen personas, y con Vendedor cambiado.
