# 05 · Quién hizo qué: reglas

Lo que Ferrebress pone en Quién hizo qué de Zócalo: sus grupos, sus datos privados, el permiso que
se incluye y la historia de un producto. El registro y su pantalla son de Zócalo ([capítulo 05 de
Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/05-audit-log/rules.md)). Los números de las reglas son los mismos que en
Zócalo.

**Estado:** reglas aprobadas.

**La historia de un producto** (todo lo que le pasó a su precio, a su stock y a sus datos) se ve en
su ficha, en «Historia» (07 · R14), que la lee de este registro hasta los 5 años que se guarda
entero (Zócalo 05).

## 2. Qué se guarda de cada acción

- **R2.1** **Los grupos de Ferrebress** (punto «Los grupos de Quién hizo qué»): Catálogo, Vender,
  Depósito, Compras, Clientes, Caja y Negocio. En «Catálogo», por ejemplo, van los cambios de un
  producto, las listas, unir y separar productos, «Son distintos», cada sugerencia de Claude, «Buscar
  duplicados», elegir el proveedor en uso y buscar con una foto (07 · R5.1, R16.3; 08 · R9.1, R16.1).
- **R2.5** **Los datos personales de alguien de afuera** (punto «Lo privado»; Zócalo 05 · R2.5) son
  los de la lista de 13 · R12.3, de clientes y de proveedores: de un cambio se anota qué dato cambió,
  sin sus valores, y no deja pasar ninguno. Así borrar los datos de un cliente a pedido (13 · R10.6)
  sirve.

## 3. Quién lo ve

- **R3.1** **«Ver quién hizo qué» no incluye «Ver costos»** (08 · R1.2): en las acciones de las listas
  y del catálogo, los costos, los márgenes y los precios de compra se ven solo con «Ver costos»; sin él,
  la acción se ve igual, con esos números tapados por «$ •••», porque con ellos se saca el costo
  (07 · R4.1).
- **R3.2** **Los importes de las otras pantallas** (la caja, los cobros y los pagos, la cuenta corriente
  de un cliente, lo que se les debe a los proveedores y las ventas de otros días) se ven en una acción,
  como los costos (R3.1), solo si la persona tiene el permiso que los muestra en la pantalla de donde viene la acción. Sin él,
  la acción se ve igual, con el importe tapado por «$ •••». «Ver quién hizo qué» no incluye esos
  permisos.

## 4. La pestaña

- **R4.4** **En rojo, además de lo de Zócalo,** una venta anulada.

## 7. Con otras extensiones

- **R7.4** **Zócalo 05 · R7.4 se lee así en Ferrebress:** el filtro «Vía IA» lo ve todo el que ve Quién
  hizo qué, sin otro permiso, pero recién cuando existe la parte de conectar una IA (19); sin ella no
  aparece. Es un botón aparte, al lado de «Tipo», que se prende y se apaga y se combina con los demás
  filtros.

## Escenarios

- **E57** **Dado** una venta hecha sin conexión a las 10:15 que llegó al servidor a las 12:40,
  **cuando** se mira su acción, **entonces** lleva la marca «Hecho sin conexión» y las dos horas:
  hecha a las 10:15 y llegada a las 12:40.
- **E60** **Dado** un cliente al que le cambian el teléfono y el domicilio, **cuando** se mira el
  detalle de la acción, **entonces** dice que cambiaron el teléfono y el domicilio, sin el valor de
  antes ni el de después.
- **E68** **Dado** un proveedor al que le cambian el CUIT, la razón social y el teléfono del vendedor,
  **cuando** se mira el cambio, **entonces** dice qué datos cambiaron, quién y cuándo, sin los valores
  de antes ni los nuevos (13 · R12.3).
- **E61** **Dado** dos productos unidos y una venta cobrada, **cuando** se filtra por tipo,
  **entonces** la unión está en el grupo «Catálogo» y la venta, en «Vender».
- **E66** **Dado** una IA conectada por una persona, **cuando** consulta las ventas de la semana, **entonces** queda anotado que esa persona, vía IA, consultó las ventas de la semana, sin los importes de la respuesta.
- **E67** **Dado** una IA conectada que arma un presupuesto que la persona confirma, **cuando** se mira Quién hizo qué, **entonces** está el presupuesto, de esa persona, marcado «vía IA» con el nombre de la IA.
- **E69** **Dado** una persona que ve Quién hizo qué y no tiene «Conectar una IA», **cuando** abre la
  pestaña sin la parte de conectar una IA, **entonces** no hay filtro «Vía IA»; **y cuando** esa parte
  existe, ve el botón «Vía IA» y, al prenderlo junto con «Tipo: Rechazos y sin confirmar», ve solo los
  rechazos y lo no confirmado que hicieron las IA conectadas.
