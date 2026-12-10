# 02 · Personas: resumen

Lo que Ferrebress pone en Usuarios de Zócalo: sus permisos, el permiso del Superadministrador, el
rol fijo Vendedor y los permisos que reemplazan a las extensiones. Las personas, los roles y las
sesiones son de Zócalo (Zócalo 02). Reglas completas en [rules.md](rules.md).

**Estado:** aprobado.

**Lo que ve cada rol:** lo decide el Administrador al armar los roles; las extensiones son permisos (R9).

## Cada regla en una línea

- **Los permisos:** los grupos Vender, Catálogo, Depósito, Compras, Clientes, Caja y Negocio, y
  «Cargar el certificado de ARCA» en Administración; «Ver quién hizo qué» incluye «Ver costos»; «Ver
  la ganancia» incluye «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores», y
  «Ajustar la caja», «Ver los cierres de caja» (R7.1).
- **El Superadministrador:** además de la clave de la IA, el único con «Cargar el certificado de
  ARCA» (R7.4).
- **Vendedor:** «Vender», «Ver las ventas del día», «Vender en cuenta corriente», «Registrar
  devoluciones», «Cobrar cuentas corrientes», «Mover dinero de la caja» y «Cerrar la caja»; no anula,
  no ve costos ni la ganancia, no cambia ajustes; al empezar no tiene ninguno de los permisos que
  reemplazan a las extensiones (R8).
- **Las extensiones son permisos:** en esta etapa no hay extensiones ni tienda; todo está instalado y
  cada extensión de Zócalo y de Ferrebress es un permiso, con la tabla de equivalencias; «la extensión
  X» se lee «el permiso X», y una que necesitaba otra lo incluye (R9.1 a R9.3).
- **Al empezar:** Administrador y Superadministrador los tienen todos; Vendedor, ninguno. Los «Para
  vos» se tienen prendidos; sacar un permiso no borra nada (R9.4 a R9.6).

## Lo que falta decidir

Las reglas de R9 toman la opción más simple en cada punto; Carlos confirma o elige la otra:

- **Vendedor, al empezar:** sin ninguno de los permisos de R9.2, o con los tres «Para vos»
  (Configuración completa, Espejo y Atajos de teclado), que antes instalaba cada persona para sí.
- **Vendedor y los servicios y combos:** sin «Productos propios y combos» no los encuentra al vender
  hasta que se lo sumen al rol, o lo trae al empezar.
- **Los «Para vos»:** tener el permiso es tenerlo prendido, o el permiso deja prenderlo y cada persona
  elige en Configuración.
- **«Usuarios completo»:** «Administrar roles» también arma roles, o un permiso aparte para armarlos.
- **Avisar un error o pedir una mejora:** lo hace cualquiera, sin permiso, o pide uno.
- **Una extensión que necesitaba otra:** el permiso incluye al otro, o son independientes y la parte
  con IA aparece solo con los dos.
- **Los nombres:** los permisos nuevos se llaman como la extensión («Conteos», «IA»), o con un verbo
  como los demás («Ver conteos», «Usar la IA»).
