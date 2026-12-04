# Diseño técnico · 07 · Catálogo (`catalog`), parte a2: las pantallas

Lo que piden las [pantallas](../../chapters/07-catalog/screens.md) y los escenarios E21, E22 y E29 a
E36 de las [reglas](../../chapters/07-catalog/rules.md), sobre el servidor de a1
([diseño de a1](catalog.md)). Sigue la separación de ADR-019: la lógica en
`src/app/modules/catalog/`, lo que se ve en `src/app/views/basic/catalog/`, y las vistas no deciden
nada.

## 1. La idea técnica

- **Catálogo tiene dos partes, Productos y Listas,** en pestañas, cada una con su dirección:
  `/catalog` es Productos (lo que abre Catálogo) y `/catalog/suppliers` es Listas (08 · pantalla 1).
  Las de un proveedor y de ver qué cambia siguen donde están (`/catalog/suppliers/:id`,
  `/catalog/lists/:id`).
- **El producto elegido va en la dirección:** `/catalog/products/:id`. Así «atrás» en el celular
  vuelve a la lista, y el espejo lleva el producto al otro dispositivo sin nada más (R6.1, E21). En la
  computadora, esa dirección muestra la lista con la ficha al lado; en el celular, solo la ficha.
- **Lo buscado y los filtros son valores con nombre espejados** (`useMirrored`): `catalog.q`,
  `catalog.brand` y `catalog.show`. La lista se pide con `useMirroredQuery`, que sin conexión da lo
  último que se vio, en gris (R6.2, E22).
- **Buscar mientras se escribe** (E29): lo escrito se espeja enseguida, pero el pedido sale 200 ms
  después de la última letra; un pedido viejo que llega tarde no pisa a uno nuevo.
- **La página siguiente** (E30) la pide el modelo cuando la vista avisa que se llegó cerca del final
  (`more()`), con el `after` que dio el servidor; una sola a la vez.
- **Lo cambiado se queda en su lugar** (E31): el modelo guarda cada producto cambiado desde la ficha y
  lo pone, ya cambiado, en la lista que tiene, hasta la próxima búsqueda o filtro; no vuelve a pedir la
  lista.
- **Las cuentas de la pantalla salen del código común:** el precio con `priceText`, la cuenta del costo
  con `stepsOf` (08) y la del precio con `salePrice`, los márgenes rápidos con su precio también con
  `salePrice` y el paso de ahora (E32).

## 2. Lo que cambia en el servidor

| Qué | Para qué | Consultas |
|---|---|---|
| `Product.discontinuedSince` | La fecha de la lista que lo dejó de traer, para «Dado de baja desde la lista del…» (E33); lo ve cualquiera. Sale de `price-lists` (`discontinuedSince(productId)`, por `items.discontinued_list_id`), conectada como `costSourceOf` | 1 más, solo si está dado de baja |
| `Product.quickMargins` | Los cinco márgenes rápidos de ahora, con «Ver costos»: los botones del margen (E32). Salen de la memoria de Administración | 0 |
| `GET /api/catalog/brands?q=` | Las marcas que empiezan con lo escrito, como `searchKey`, como mucho 20, en orden: las sugerencias del filtro (pantalla 1). Sin `q`, las 20 primeras. Pesa poco en el celular aunque haya cientos de marcas | 0 |

El contrato (`src/shared/contracts/catalog.ts`) suma los dos campos y `brandsQuery`
(`q`, hasta 80 letras).

## 3. La aplicación, `src/app/modules/catalog/`

| Archivo | Qué hace |
|---|---|
| `index.ts` | Lo que va en el arranque: las pestañas de Catálogo |
| `api.ts`, `schemas.ts` | Las llamadas y la forma de lo que se espeja |
| `pages.ts` | Qué parte de Catálogo está abierta y qué producto, desde la dirección; abrir cada una |
| `products/use-products.ts` | La lista: lo buscado, los filtros, el pedido con su espera, las páginas, lo cambiado que se queda en su lugar, el elegido y moverse con ↑ ↓ |
| `products/lines.ts` | Lo que dice cada renglón y arriba («30 productos · 4 sin precio»), sin tecnología |
| `products/brands.ts` | Las sugerencias de marcas mientras se escribe, con la misma espera |
| `product/use-product.ts` | La ficha: el producto, los tres cambios con lo que se vio (`before`), «Deshacer» durante 5 s, y lo que se dice si no se guardó |
| `product/lines.ts` | Lo que muestra la ficha: el precio o por qué no tiene, los márgenes rápidos con su precio, «Así se calcula» paso a paso, la unidad y el IVA con sus opciones, «Dado de baja desde…» |
| `shortcuts/` | Los atajos de Productos: «/», Esc, Mayús + 1 a 5, Alt + M, Alt + U, Alt + I y F1 |
| `texts.ts` | Los textos, largos en la computadora y cortos en el celular |
| `model.ts` | Lo que usan las vistas (ADR-019) |

- **Lo que ve cada uno:** el modelo arma lo que se muestra con lo que trae el servidor, que ya no manda
  lo que no se ve (R4.1); sin «Cambiar márgenes» o «Cambiar los datos de un producto», el modelo dice
  que ese dato no se toca (`editable`), y sin conexión, nada se toca.
- **Un cambio** manda el valor que se vio y el nuevo. Con lo que contesta:
  - `200`: el producto nuevo en la ficha y en la lista, y el aviso con «Deshacer» durante 5 s, que manda
    otro cambio con `before` igual al nuevo; el del IVA, con `manual` como estaba (R1.4);
  - `409 product-changed`: el producto de ahora y «Lo cambió otra persona recién: ahora dice <valor>»
    (R1.5, E04);
  - `409 list-applying`: «Se está aplicando una lista de este proveedor: probá en un momento»;
  - `403`: qué permiso falta (R4.2); otro error: «No se pudo guardar. Probá de nuevo.».
- **«Así se calcula» plegado o abierto** es del dispositivo: arranca abierto en la computadora y
  plegado en el celular, y no se espeja.
- **Lo que cambia en `price-lists`:** su pantalla de proveedores pasa a `/catalog/suppliers`
  (`pages.ts`), y la ficha enlaza al proveedor y a la lista de la que sale el costo con sus
  direcciones de siempre.

## 4. Las vistas, `src/app/views/basic/catalog/`

| Archivo | Qué muestra |
|---|---|
| `Slot.tsx` | Las pestañas Productos · Listas y la parte abierta; cada una se baja recién al abrirla |
| `Products.tsx` | La búsqueda, los filtros, los números de arriba y la lista; en la computadora, la ficha al lado |
| `Product.tsx` | La ficha, en partes: los datos, el precio, el margen, el proveedor y la lista, «Así se calcula» |

- Las piezas de siempre: el aviso de sin conexión, los botones y las opciones (`views/basic/ui/`).
- Lo único que decide la vista es cuándo avisa que se llegó cerca del final de la lista (al ver el
  último renglón), y le pasa el aviso al modelo.

## 5. Conexiones

- **Solo `request`.** La lista se pide al buscar o al filtrar; la ficha, al elegir un producto; las
  marcas, al escribir en su caja. Nada llega sin pedirlo y no hay pedidos automáticos nuevos
  (constitución, III). Sin conexión, nada se pide.
- **Datos del celular:** una página de 50 pesa unos 15 KB; las marcas, menos de 1 KB.

## 6. Seguridad

- Lo que no se ve no viene del servidor (a1, `views.ts`); la aplicación no lo esconde, porque no lo
  tiene.
- Lo que se escribe en la búsqueda o en la marca viaja en la dirección del pedido, codificado; el
  servidor lo valida (a1, § 3).
- Los enlaces a un proveedor o a una lista se arman con identificadores que vienen del servidor, ya
  validados como UUID.

## 7. Escenarios y pruebas

| Escenario | Dónde se prueba |
|---|---|
| E21 | El espejo: lo buscado, los filtros y el producto elegido en el otro dispositivo |
| E22 | Sin conexión: en gris, con «Reintentar», sin poder cambiar el margen |
| E29 | Escribir letra por letra: un solo pedido después de la espera |
| E30 | Llegar al final: la página siguiente, una vez |
| E31 | «Sin precio», margen al primero, se queda y ↓ va al siguiente |
| E32 | Los márgenes rápidos con su precio |
| E33 | «Dado de baja desde la lista del 14/8», y se le cambia el margen |
| E34, E35 | «/», Esc, «Elegí un producto» y ↓ |
| E36 | «Dados de baja» saca «Sin precio» y deja la marca |
| E02, E04, E09, E17, E23 | Lo que se ve de cada uno en la ficha |

- **Las pruebas** son del modelo y de la pantalla con el servidor de mentira, en `src/app/modules/catalog/`,
  y las capturas en `tests/screens/` (la lista con la ficha en la computadora y la ficha en el celular).
- **Sin pruebas de punta a punta nuevas:** cada escenario se prueba con el servidor de mentira, y el
  servidor ya tiene las suyas (a1). Si hiciera falta alguna, se le dice a Carlos antes.

## 8. Tareas

1. El servidor (§ 2): `discontinuedSince`, `quickMargins` y las marcas con `q`, con sus pruebas.
2. Las pestañas de Catálogo y las direcciones (`pages.ts` de los dos módulos).
3. La lista: `use-products.ts`, `lines.ts` y `brands.ts`, con sus pruebas (E29, E30, E31, E36).
4. La ficha: `use-product.ts` y `lines.ts`, con sus pruebas (E02, E04, E09, E17, E23, E32, E33).
5. El teclado (E34, E35) y el espejo y sin conexión (E21, E22).
6. Las vistas y las capturas.
7. Los documentos: el resumen de 07, la arquitectura si cambia algo y el plan.
