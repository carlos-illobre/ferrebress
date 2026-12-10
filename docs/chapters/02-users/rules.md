# 02 · Personas: reglas

Lo que Ferrebress pone en Usuarios de Zócalo: sus permisos y sus grupos, los que se incluyen entre
sí, el permiso que solo tiene el Superadministrador y el rol fijo Vendedor. Las personas, los roles,
los permisos y las sesiones son de Zócalo ([capítulo 02 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/02-users/rules.md)).
Los números de las reglas son los mismos que en Zócalo.

**Estado:** aprobado.

## 7. Los permisos de la ferretería (punto «Los permisos»)

- **R7.1** **Los grupos y los permisos de Ferrebress,** en el lugar que Zócalo 02 · R7.1 deja a la
  aplicación, después de Usuarios. Qué deja hacer cada permiso y cuáles incluyen a otros lo dice el
  capítulo que lo define:

  | Grupo | Permisos | Llega con | Dónde se definen |
  |---|---|---|---|
  | Vender | Vender · Poner precio a mano · Hacer descuentos sobre el tope · Vender en cuenta corriente · Vender sobre el límite · Ver las ventas del día · Ver ventas de otros días · Anular ventas del día · Anular ventas de cualquier día · Registrar devoluciones · Aceptar cambios sin la venta · Ver lo que no se vendió | «Ver lo que no se vendió»: Cómo va el negocio completo; los demás, el núcleo | 10 · R1.2, R1.3 |
  | Catálogo | Ver costos · Administrar proveedores · Cargar listas · Cambiar márgenes · Cambiar los datos de un producto · Unir productos · Chatear con la IA | «Unir productos»: Duplicados e historia; «Chatear con la IA»: Lectores generados por IA; los demás, el núcleo | 08 · R1.2, R10.14; 07 · R4.3, R16.1 |
  | Depósito | Ajustar stock · Contar stock | «Contar stock»: Conteos; «Ajustar stock», el núcleo | 09 · R1.3; 16 · R1.2 |
  | Compras | Encargar compras · Recibir mercadería · Anular compras · Registrar pagos a proveedores · Ver la deuda con proveedores | El núcleo | 11 · R1.2 |
  | Clientes | Ver clientes · Administrar clientes · Cobrar cuentas corrientes · Devolver saldo a favor | El núcleo | 13 · R1.2 |
  | Caja | Cerrar la caja · Mover dinero de la caja · Ver los cierres de caja · Ajustar la caja | El núcleo | 14 · R1.2, R7.2 |
  | Negocio | Ver cómo va el negocio · Ver la ganancia · Cargar gastos | El núcleo | 14 · R9.2 |
  | Administración | Cargar el certificado de ARCA, que se suma a los de Zócalo | El núcleo | 10 · R10.13 |

  «Ver quién hizo qué» (Zócalo 05 · R3.1) incluye además «Ver costos»: las acciones de las listas y
  del catálogo muestran costos, márgenes y precios (05 · R3.1).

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
- **R7.4** **El permiso del Superadministrador de la ferretería** (punto «Los permisos del
  Superadministrador»; Zócalo 02 · R7.4): «Cargar el certificado de ARCA» (10 · R10.13). Con él, el
  Superadministrador es el único que cambia la clave de la IA y el CUIT y el certificado de ARCA, y
  los conserva siempre (Zócalo 02 · R7.15). Al único Superadministrador activo, los botones que no
  aparecen dicen «Es el único que puede cargar la clave de la IA y el certificado de ARCA»
  (Zócalo 02 · R7.11).

## 8. El rol fijo Vendedor (punto «Los roles fijos»)

- **R8.2** **Vendedor** es el rol fijo de Ferrebress, junto a Superadministrador y Administrador
  (Zócalo 02 · R8.2). Tiene «Vender», «Ver las ventas del día», «Vender en cuenta corriente»,
  «Registrar devoluciones», «Cobrar cuentas corrientes», «Mover dinero de la caja» y «Cerrar la
  caja»: atiende, cobra y cierra la caja, sin anular ventas, sin ver costos ni la ganancia y sin
  cambiar ajustes.
- **R8.3** **Vendedor no recibe permisos de ninguna extensión** (Zócalo 02 · R8.3; 18 · R3.3).
- **R8.9** **Al desinstalar «Usuarios completo»,** Vendedor vuelve a sus permisos de R8.2
  (Zócalo 02 · R8.9).

## Escenarios

- **E66** **Dado** la pantalla de un rol, **cuando** se miran los permisos, **entonces** están en
  sus grupos (Usuarios, Vender, Catálogo, Depósito, Compras, Clientes, Caja, Negocio, Mejoras y
  errores, Procesos, Sin conexión, Administración, Extensiones y Conectar una IA), y «Vender sobre el límite» y «Ajustar la caja»
  no se tildan solos al tildar ningún otro; al tildar «Ajustar la caja», «Ver los cierres de caja»
  se tilda solo.

- **E70** **Dado** un rol sin permisos de Negocio ni de Compras, **cuando** se le tilda «Ver la
  ganancia», **entonces** «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores»
  se tildan solos y no se pueden destildar mientras siga «Ver la ganancia».

- **E71** **Dado** una persona con «Ver costos» y sin «Ver la ganancia», **cuando** mira Vender,
  **entonces** puede pedir ver costos y márgenes, que arrancan ocultos (10 · R2.3), y no ve la
  ganancia del día (10 · R12.3).

- **E82** **Dado** «Usuarios completo» sin instalar, **cuando** un Superadministrador autoriza a alguien, **entonces** elige entre Superadministrador, Administrador y Vendedor, uno o más.

- **E83** **Dado** «Usuarios completo» sin instalar, **cuando** un Administrador sin los permisos del Superadministrador autoriza a alguien, **entonces** elige entre Administrador y Vendedor (Zócalo 02 · R7.14).

- **E84** **Dado** una persona con solo el rol Vendedor, **cuando** entra, **entonces** puede vender, también en cuenta corriente, ver las ventas del día, registrar devoluciones, cobrar cuentas corrientes, anotar retiros, gastos e ingresos y cerrar la caja; no puede anular ventas, no ve costos ni la ganancia y no puede cambiar ajustes.

- **E86** **Dado** «Usuarios completo» sin instalar y una persona con solo Vendedor, **cuando** abre por la dirección Negocio → Resumen, **entonces** ve que le falta «Ver cómo va el negocio», con «Ir a Vender» y «Copiar el pedido», sin el desplegable.

- **E87** **Dado** «Usuarios completo» instalada, **cuando** se abre Más → Usuarios, **entonces** está la pestaña Roles y se le pueden cambiar los permisos a Vendedor.

- **E88** **Dado** «Usuarios completo» sin instalar, **cuando** se instala «Conteos», **entonces** «Contar stock» lo tienen Administrador y Superadministrador, y Vendedor no.

- **E91** **Dado** Vendedor sin «Registrar devoluciones», cambiado con «Usuarios completo», y ninguna persona activa con un rol armado, **cuando** se desinstala la extensión, **entonces** Vendedor vuelve a tener «Registrar devoluciones».

- **E92** **Dado** una persona con solo Vendedor, **cuando** quiere anular una venta del día, **entonces** no puede.
