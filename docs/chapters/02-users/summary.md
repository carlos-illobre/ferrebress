# 02 · Personas: resumen

Lo que Ferrebress pone en Usuarios de Zócalo: sus permisos, el permiso del Superadministrador, el
rol fijo Vendedor y los permisos que reemplazan a las extensiones. Las personas, los roles y las
sesiones son de Zócalo (Zócalo 02). Reglas completas en [rules.md](rules.md).

**Estado:** aprobado.

**Lo que ve cada rol:** lo decide el Administrador al armar los roles; las extensiones son permisos (R9).

## Cada regla en una línea

- **Cortar:** «Cerrar todas» y «Se perdió un celular» cortan también las IA conectadas de esa persona,
  desde Usuarios y desde la propia Configuración («Cerrar todas» y «Se me perdió») (R5.4).
- **Los permisos:** los grupos Vender, Catálogo, Depósito, Compras, Clientes, Caja y Negocio, y
  «Cargar el certificado de ARCA» en Administración; «Ver quién hizo qué» no incluye «Ver costos» (los
  tapa, 05 · R3.1); «Ver
  la ganancia» incluye «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores», y
  «Ajustar la caja», «Ver los cierres de caja» (R7.1).
- **El Superadministrador:** además de la clave de la IA, el único con «Cargar el certificado de
  ARCA» (R7.4). Al pasar a los roles fijos una instalación con personas, lo recibe el primer
  Administrador si sigue activo; si no, los Administradores activos que ya entraron (R7.10).
  Sus permisos propios son solo de su rol: ningún otro rol los tiene ni se los suma (R7.16).
  «Sin permiso» nombra a quien lo puede dar (R7.17).
- **Vendedor:** «Vender», «Ver las ventas del día», «Vender en cuenta corriente», «Registrar
  devoluciones», «Cobrar cuentas corrientes», «Mover dinero de la caja» y «Cerrar la caja»; no anula,
  no ve costos ni la ganancia, no cambia ajustes; al empezar no tiene ninguno de los permisos que
  reemplazan a las extensiones (R8).
- **Las extensiones son permisos:** en esta etapa no hay extensiones ni tienda; todo está instalado y
  cada extensión de Zócalo y de Ferrebress es un permiso, con la tabla de equivalencias; «la extensión
  X» se lee «el permiso X», y una que necesitaba otra lo incluye (R9.1 a R9.3).
- **Al empezar:** Administrador y Superadministrador los tienen todos; Vendedor, ninguno. Los «Para
  vos» se tienen prendidos; sacar un permiso no borra nada (R9.4 a R9.6). El nombre del dispositivo
  se ve siempre; ponerlo o cambiarlo pide «Configuración completa» (R9.5).

## Lo que falta decidir

Nada.
