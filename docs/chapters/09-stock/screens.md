# 09 · Stock: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista se puede cambiar sin tocar la lógica (constitución, «Cómo se trabaja»). Las reglas están
en [rules.md](rules.md); acá se nombran por su número.

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (Zócalo 00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (Zócalo 13; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado.
- **Los estados de siempre:** cargando (Zócalo 00 · R7), sin conexión (gris con lo último que se vio, su
  hora y «Reintentar», R1.5), sin permiso (Zócalo 02 · R7.7) y vacía (su título y la acción; la explicación en «?», Zócalo 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.6).
- **Lo que no se puede usar no se ve:** cada acción aparece solo para quien tiene su permiso
  (R1.3). Mirar no pide permiso (R1.2).
- **Las cantidades van siempre con su unidad** (R3.1) y nunca se muestra un costo.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md).

## 1. Depósito → Stock

La lista de los productos con cuánto hay de cada uno (R3.6).

**Muestra:**

- Arriba, los filtros, cada uno con cuántos productos tiene: «Stock bajo», «Sin contar», «Con
  apartados» y «Dados de baja con stock» (R3.7). Se combinan; tocar uno de nuevo lo saca. Aparte,
  el filtro por sector, con «Sin sector» (16 · R3.4).
- Un buscador, que filtra mientras se escribe con las reglas de la búsqueda del catálogo, y
  «Escanear» (Zócalo 03 · R9).
- Los productos, agrupados por sector, en el orden en que se recorre el depósito, y dentro de cada
  sector en orden alfabético; los «Sin sector», al final (R3.6). Cada uno con su descripción, su marca, su código, su foto en
  miniatura si tiene, su cantidad con la unidad o «sin contar» (con cuánto entró y desde cuándo,
  R2.4), las marcas «N apartados» y «stock bajo» (que mira el stock libre, R8.2), y su sector. Se
  baja de a partes.

**Se puede:**

- Abrir un producto: su ficha, en la parte de stock (pantalla 2). En la computadora, su tarjeta de stock
  se ve al costado de la lista, con la pantalla dividida como en Productos (07 · pantalla 1); la lista sigue a la vista, y la tarjeta tiene un enlace a la ficha completa; en el celular, ocupa la pantalla (R3.6).
- Elegir varios productos a la vez para ponerles un sector, con «Contar stock» (16).

**Vacía:** sin productos, dice que los productos salen de las listas de precios (08). Con un filtro
o una búsqueda sin resultados, dice cuál y ofrece sacarlo.

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para el buscador y para escanear (Alt + E); ↑ ↓ recorren los
productos sin sacar el cursor del buscador; Enter abre el elegido. En «Otras cosas» de la pantalla, los
filtros («Stock bajo», «Sin contar», «Con apartados», «Dados de baja con stock» y el del sector) y,
con «Contar stock», elegir varios para ponerles un sector.

## 2. El stock en la ficha del producto

La parte de stock de la ficha (07). Se llega desde Stock, desde el Catálogo, desde una venta o desde
una anomalía.

**Muestra:**

- La cantidad con su unidad, o «sin contar» con cuánto entró y desde cuándo (R2).
- Las marcas: «N apartados», con un acceso a los pedidos que los apartan (10), y «stock bajo»
  (R3.2).
- «Sector y mínimo», plegado, con los dos valores en su resumen («Estante 4 · mín. 5», o «Sin
  sector · Sin mínimo»); al abrirlo, el sector (16) y el mínimo (R8.1), para cambiarlos.
- Si el producto está dado de baja, que lo está y que se sigue vendiendo mientras tenga stock, o
  mientras esté «sin contar» con compras recibidas (R9.2).
- Si tiene una anomalía «no inventariado» abierta, cuántas unidades se vendieron sin stock (R7).
- La historia del stock (pantalla 4).

**Se puede:**

- «Hay N» y «Sacar N», con «Ajustar stock» (pantalla 3). «Hay N» es la acción principal de la parte
  de stock; «Sacar N», una más.
- Cambiar el mínimo, con «Cambiar los datos de un producto»: se guarda al cambiarlo, con «Deshacer»
  (R8.1).
- Cambiar el sector, con «Contar stock» (16).

**Sin conexión:** «Hay N», «Sacar N», el mínimo y el sector están apagados, y se dice que necesitan
conexión (R1.5).

**Atajos de arranque (computadora, con «Atajos de teclado»):** las letras fijas de la ficha son las de 07; «Hay N», «Sacar N», el
mínimo, el sector y la historia están en «Otras cosas» de la ficha (07 · pantalla 8).

## 3. «Hay N» y «Sacar N»

Corregir el stock a mano (R5). Se abre encima de la ficha, sin salir de ella. Desde una anomalía «no
inventariado» se abre «Hay N» de ese producto con un toque (R7.4).

**El recorrido:**

1. Se escribe la cantidad, con el cursor ya en la caja (en la computadora) y el teclado de números
   (en el celular). Una que no vale se dice en el lugar (R5.3); en «Sacar N», más de lo que hay,
   también, con cuántas hay y el acceso a «Hay N» (R5.2).
2. Se ve la cuenta mientras se escribe: «Había 12, hay 9: se restan 3», o «Hay 12, quedan 10». En
   un producto «sin contar», «Estaba sin contar: pasa a tener 9» (R5.1).
3. El motivo: en «Hay N» ya viene «Conté y hay otra cantidad», y se puede cambiar; en «Sacar N» se
   elige, y están además «Fallado» y «Devolución al proveedor» (R5.4). La nota, opcional, salvo con
   «Otro» (R5.5).
4. Los avisos, antes de confirmar y sin frenar: si es un cambio grande (R5.8); si deja menos que lo
   apartado, cuántos hay y que el pedido vuelve a «Pendiente» o a «Llegó en parte» (R5.9); si con «Fallado» lo sacado va
   a «Fallados» (R6.1).
5. Se confirma. Aparece el aviso con «Deshacer» durante 5 segundos (R5.10).

**Si no se pudo guardar:** si otra persona lo ajustó recién, se dice cuánto hay ahora y se decide
de nuevo (R5.11); si falló, se dice por qué, con «Reintentar», y lo escrito no se pierde.

**Atajos de arranque (computadora, con «Atajos de teclado»):** Enter confirma, Esc cierra sin guardar, ↑ ↓ recorren los motivos y cada
motivo tiene su tecla.

## 4. La historia del stock

Todo lo que le pasó al stock de un producto (R10.2). Es el filtro «Stock» de la historia de la
ficha (07).

**Muestra:** cada cambio, del más nuevo al más viejo, con qué fue (venta, compra, ajuste,
devolución, anulación, conteo, fallado), cuánto había y cuánto quedó, quién lo hizo, cuándo, el
motivo y la nota si es un ajuste, y un enlace a la venta, la compra o el conteo, para quien puede
verlos. Se baja de a partes.

**Se puede:** solo mirar. La ve cualquiera con sesión.

**Vacía:** «Todavía no se movió», y si el producto está «sin contar», que su primer número sale de
contarlo o de un «Hay N».

## 5. Depósito → Fallados

Lo fallado que espera al proveedor (R6).

**Muestra:**

- Los fallados abiertos, agrupados por proveedor, del más viejo al más nuevo, con cuántos hay de
  cada proveedor y el teléfono del proveedor (08 · R1.3), para reclamarle.
- De cada uno: el producto, la cantidad que sigue abierta (y cuánto ya se cerró, si se cerró una
  parte, R6.7), de dónde salió (una venta, un ajuste o una compra, con su enlace), quién lo anotó,
  cuándo y la nota (R6.2).
- Con un filtro, los cerrados, con cómo se cerró cada uno, cuántas unidades, quién y cuándo. El que
  se reabrió porque se anuló su nota de crédito vuelve a los abiertos, y lo dice (R6.9).
- Un buscador por producto o proveedor.

**Se puede,** con «Ajustar stock»:

- Cerrar un fallado como «Lo cambió el proveedor» (dice cuánto entra al stock), «Lo pagó el
  proveedor» (lleva a cargar la nota de crédito en Compras, 11) o «Se descartó», con una nota
  opcional y «Deshacer» (R6.4, R6.5). La cantidad viene con todas las que quedan abiertas y se
  puede bajar, para cerrar una parte (R6.7).
- Cambiarle el proveedor, entre los del producto (R6.2).

**Vacía:** «No hay nada fallado», y cómo llega algo acá: al devolverlo un cliente, al recibirlo roto
o con «Sacar N» y el motivo «Fallado».

**Atajos de arranque (computadora, con «Atajos de teclado»):** una letra fija para el buscador; ↑ ↓ recorren los fallados. En «Otras cosas» de
cada fallado, las tres formas de cerrarlo («Lo cambió el proveedor», «Lo pagó el proveedor», «Se
descartó») y cambiarle el proveedor; en «Otras cosas» de la pantalla, el filtro de los cerrados.

## 6. El stock al vender y en el Catálogo

Lo que este capítulo suma a pantallas de otros (R3.3). Las pantallas son de Vender (10) y del
[Catálogo](../07-catalog/screens.md).

- **En cada resultado de la búsqueda,** al vender y en el Catálogo: la cantidad con su unidad, o
  «sin contar», y las marcas «N apartados» y «stock bajo».
- **En el renglón de la venta:** la cantidad que hay y el sector del producto (R3.5). Si lo pedido
  pasa lo libre, el aviso de que no alcanza, con cuántos hay libres y cuántos apartados; no frena
  (R3.4). En un producto «sin contar» no hay aviso (R2.3).
- **Un producto dado de baja con stock** aparece al buscar, con su aviso; uno dado de baja y «sin
  contar», solo si recibió compras (R9.2).
- **Al cambiar la unidad de un producto con stock,** en la ficha: el aviso de que queda «sin
  contar» (R9.1).
- **Al unir o separar duplicados** (07): el stock de cada uno, y al separar, cuánto se lleva el que
  sale (R9.3).
- **En el menú,** en Depósito: cuántos productos están con stock bajo (R8.3).

## Lo que se agrega a Administración

Las pantallas de Administración están en el [capítulo 06](../06-administration/screens.md): los dos
ajustes del ajuste grande, el porcentaje y la cantidad (R5.8, R10.5), y las anomalías «No
inventariado» y «Ajuste grande» (R10.4), cada una con el enlace al producto y, la primera, con «Hay
N» a un toque.
