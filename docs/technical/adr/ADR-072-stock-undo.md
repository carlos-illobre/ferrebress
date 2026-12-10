# ADR-072: «Deshacer» en el depósito: lo hecho guarda sus efectos unos segundos

**Estado:** propuesto

## Contexto

Un ajuste de stock se deshace durante 5 segundos (09 · R1.7, R5.10), y al deshacerlo vuelve lo que el
ajuste cambió **sin perder lo que se vendió o entró en el medio** (E43: «Hay 9» sobre 12, una venta de
1, «Deshacer» deja 11), y vuelve también todo lo que causó: el fallado que creó, la anomalía de ajuste
grande que abrió, la «no inventariado» que cerró y lo apartado que le quitó a un pedido. Lo mismo vale
para cerrar un fallado (R6.5), poner un sector a varios productos (16 · E15), borrar un sector
(16 · E11) y deshacer una unión o un cambio de unidad que hizo el catálogo (07 · R12.11; 09 · E86).

El catálogo deshace mandando otro cambio con el valor de antes (`before`), y eso alcanza para un dato
que se pisa (el margen, el mínimo). No alcanza para el stock: el valor de antes ya no vale si se vendió
en el medio, y los efectos (un fallado, una anomalía) no están en el pedido.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una fila con los efectos de lo hecho, que vive unos segundos** (`stock.undo`) | Deshacer es aplicar la inversa de cada efecto, con las mismas funciones de la fachada; sobrevive a un reinicio | Una tabla más, que se vacía sola |
| Que la aplicación mande la inversa | Nada en el servidor | El dispositivo decidiría cuánto vuelve y qué se reabre: un cliente podría «deshacer» lo que no hizo |
| Guardar los efectos en la memoria del servidor | Sin tabla | Un reinicio en esos segundos pierde el «Deshacer»; con varias copias, el pedido puede caer en otra |
| Volver al valor de antes | Simple | Pierde lo vendido en el medio (contradice E43) |

## Decisión

- **`stock.undo`** guarda, por cada cosa que se puede deshacer: su identificador (el de la acción, que
  manda el dispositivo como UUID v7), quién la hizo, qué permiso pide deshacerla (`need`), hasta cuándo
  vale y **sus efectos**, una lista de pasos con nombre: `move { productId, delta }`,
  `restore-level { productId, level }` (para lo que estaba «sin contar»), `faulty-added { id }`,
  `faulty-closed { closeId }`, `anomaly-opened { kind, subject }`, `anomaly-closed { kind, subject,
  summary }`, `reservation-reduced { holder, productId, quantity }`, `sectors { productId, before }[]`,
  `sector-removed { sector, productIds }`, `merge`/`unit` con el estado de antes de cada producto.
- **Deshacer** (`POST /api/stock/undo/:id`) lo hace solo quien lo hizo, con el permiso guardado y antes
  de que venza: aplica la inversa de cada paso en una transacción, en orden inverso, con las funciones
  de siempre (un `move` inverso respeta lo vendido en el medio y nunca deja negativo), lo anota en Quién
  hizo qué y borra la fila. Vencido: `410 undo-expired`.
- **Cuánto vale:** 5 segundos en la pantalla (la regla) y 10 en el servidor, para el viaje del pedido;
  los dos en `settings.ts`, con su porqué. Las filas vencidas se borran en la misma transacción de la
  próxima escritura de `stock` (`delete … where until < now()`), sin temporizador.
- **Lo que deshace el catálogo** (una unión, un cambio de unidad) llega como evento: `stock` guarda el
  estado de antes en `stock.undo` con la clave que trae el evento y lo repone cuando llega el de
  deshacer (pedido a `catalog` en el diseño de [stock](../modules/stock.md)).

## Consecuencias

- Un solo camino para todo lo que se deshace en `stock`, también lo que pide `stock-counts` (los
  sectores) por la fachada.
- La regla del «Deshacer» queda en `rules/undo.ts`, sin tecnología, con una prueba por clase de
  efecto (09 · E42, E43, E55, E61; 16 · E11).
- Un solo «Deshacer» a la vez en la aplicación (07 · R1.4) es de la vista: la tostada nueva reemplaza
  a la anterior; la fila de la anterior vence sola.
