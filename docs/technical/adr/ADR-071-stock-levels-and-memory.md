# ADR-071: El stock, una fila por producto en la base y su espejo en la memoria del servidor

**Estado:** propuesto

## Contexto

El stock de un producto lo mueven las ventas, las compras, los ajustes, los conteos, los fallados y
las uniones (09 · R4.1), a veces dos a la vez sobre el mismo producto (R4.10), nunca queda negativo
(R4.2) y puede no tener número todavía («sin contar», R2). La base guarda solo el presente
(constitución, V): cuánto hay hoy; cómo se llegó ahí está en Quién hizo qué (R10).

Además, mucho se lee de todo el stock a la vez: la lista de Depósito → Stock se agrupa por sector y,
dentro de cada uno, en el orden del catálogo, con cuatro filtros que dicen cuántos tienen, combinados
con lo buscado (R3.6, R3.7); el número de stock bajo va en la cabecera de cada respuesta (R8.3); y el
catálogo muestra el stock en cada resultado de la búsqueda (07 · R9.1). Los nombres de los productos y
su orden están en el índice en memoria del catálogo ([ADR-022](ADR-022-catalog-search.md)), y `stock`
no puede leer las tablas del catálogo (ADR-028).

## Opciones

### Cómo se guarda

| Opción | A favor | En contra |
|---|---|---|
| **Una fila por producto con algo propio (cantidad, lo entrado sin contar, mínimo, sector), sin fila mientras no tiene nada** | El presente y nada más; un producto nuevo no escribe nada en `stock`; cada movimiento es un `update` de una fila | Hay que leer «sin fila» como «sin contar» en todos lados (una sola función) |
| Una fila por movimiento y el stock como suma | La historia en la base | La base deja de tener solo el presente; sumar para cada lectura; la historia ya está en la auditoría |
| Una fila por producto creada con el producto | Siempre hay fila | `catalog` tendría que llamar a `stock`, que va después (ADR-028) |

### Cómo se lee entero

| Opción | A favor | En contra |
|---|---|---|
| **Un espejo en la memoria del servidor**, armado al arrancar y puesto al día al confirmar | La lista, los filtros, sus números, el stock bajo y `StockReader` salen sin consultar la base; con 200.000 productos son unos 20 MB | Con varias copias del servidor, cada una arma el suyo y un cambio confirmado en una tendría que avisar a las demás (como el índice del catálogo) |
| Consultar la base en cada pedido | Nada en memoria | Ordenar por el nombre pide una copia del nombre en `stock` o cruzar esquemas; contar cuatro filtros sobre lo buscado es una consulta con 200.000 identificadores |
| Una copia del nombre y el orden en `stock` | Todo en SQL | Dos dueños del mismo dato; cada lista aplicada escribiría también en `stock` |

## Decisión

- **`stock.levels`, una fila por producto con algo propio:** `quantity` (centésimos, [ADR-070](ADR-070-stock-quantities.md);
  `null` es «sin contar»), `received` y `received_since` (lo que entró sin contar, R2.4), `min_stock`,
  `sector_id` y `adjust_seq` (el número de ajustes a mano, para que dos «Hay N» no se pisen, R5.11).
  Un producto sin fila está «sin contar», sin nada entrado, sin mínimo y sin sector.
- **Cada movimiento es una sentencia sobre la fila,** `insert … on conflict do update`, que nunca deja
  negativo: `quantity = greatest(quantity + delta, 0)`, y devuelve el antes y el después; lo que faltó
  (lo que se vendió de más, R4.2) es `delta + antes` cuando da negativo. **Un pedido con varios
  productos los toca en el orden de su identificador**, así dos ventas a la vez con los mismos
  productos se esperan y no se traban (R4.10). Lo hace una sola función de `data.ts`, `move(lines)`,
  que usan todas las de la fachada.
- **El espejo** (`memory.ts`) guarda, por producto con fila o con algo apartado: la cantidad, lo
  entrado sin contar y desde cuándo, el mínimo, el sector, lo apartado y si está dado de baja. Se arma
  al arrancar con una consulta por tabla y los dados de baja que le dice el catálogo; cada transacción
  que cambia `stock` devuelve un `AfterCommit` que vuelve a leer, en lote, las filas que tocó. De ahí
  salen la lista de Stock (con el orden que le da `catalog`), sus filtros y números, el número de stock
  bajo de la cabecera, `levelsOf` para el catálogo y lo que pide `stock-counts`.
- **La base manda:** toda regla que escribe lee de la base, dentro de su transacción y con la fila
  trabada (`for update`); el espejo es solo para mostrar.

## Consecuencias

- El número de stock bajo y los de los filtros salen de la memoria: cero consultas.
- «Escala», en la arquitectura, suma el espejo del stock a lo que vive en memoria (lo pide el diseño de
  `stock` a la 3d).
- Si poner al día el espejo falla, se vuelve a armar entero desde la base, como el índice del catálogo.
- Una prueba recorre cada función de la fachada y compara el espejo con la base después de confirmar.
