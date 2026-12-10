# ADR-074: Las letras A, B y C se calculan una vez por día, en memoria, sin guardarse

**Estado:** propuesto

## Contexto

Cada producto tiene una letra según lo que mueve al costo en los últimos 90 días (16 · R7.1): los que
suman el 80 % son A, el 15 % siguiente B y el resto C, con los números de Administración (R7.8). La
letra dice cada cuánto se cuenta y ordena «Para contar» (R7.2 a R7.5); se ve también en la ficha del
producto (R7.7). Nadie la pone a mano y un cambio de los ajustes vale desde la próxima vez que se abre
«Para contar» (R7.8). Las ventas son de `sales` y los costos de `catalog`: `stock-counts` va después
de los dos y los lee por su fachada (ADR-028).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Calcularlas en memoria la primera vez que se piden en el día del negocio, y de nuevo si cambian los ajustes** | Nada en la base que pueda quedar viejo; una consulta de ventas por día; la regla, una función pura | Con varias copias del servidor, cada una calcula las suyas (dan lo mismo) |
| Una tabla con la letra de cada producto, rehecha cada noche | La letra en la base | Un dato que se deduce de otros (constitución, V); una tarea programada más; si no corrió, la letra miente |
| Calcularlas en cada pedido | Siempre al día | Leer 90 días de ventas de todos los productos en cada «Para contar» |

## Decisión

- **`stock-counts` guarda en memoria las letras** de todos los productos con la clave «día del negocio
  y versión de los ajustes de los conteos». La primera lectura del día (o después de un cambio de
  ajustes) las calcula: `sales.unitsSold(desde)` sin ids (solo los vendidos, unos miles, en una consulta agrupada) y
  `catalog.costOf` solo de esos (los ids como un `uuid[]`),
  y `rules/classes.ts` (puro) ordena por costo × unidades, corta en los porcentajes y marca C a los que
  no tienen ventas o costo (R7.1, E61, E62). Mientras se calcula, las lecturas esperan la misma
  promesa: no se calcula dos veces.
- **La fecha del último conteo sí se guarda** (`stock_counts.counted_products`), porque no se deduce
  de otro dato: es el presente de cada producto.
- **«Para contar»** junta en memoria la letra, el último conteo y el sector de cada producto contable
  (lo da `stock`), y agrupa por sector (R7.5, R7.6).

## Consecuencias

- La meta de «Para contar» la fija la primera lectura del día (ver el diseño de
  [stock-counts](../modules/stock-counts.md), «Metas de performance»); las siguientes no consultan
  ventas.
- «Escala», en la arquitectura, suma las letras a lo que vive en memoria (lo pide el diseño de
  `stock-counts` a la 3d).
