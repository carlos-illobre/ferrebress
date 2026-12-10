# ADR-083: Las ventas en espera viven en el servidor, por dispositivo, y «Pasar a la caja» es un tema temporal

**Estado:** propuesto (etapa 3, grupo G5)

## Contexto

Una venta a medio armar se deja en espera y se retoma en el mismo dispositivo, también al otro día (10 · R2.11,
R2.12). «Pasar a la caja» manda una venta armada en un celular a una computadora con Vender abierto, que la ve
al momento entre sus ventas en espera; si hay más de una computadora, se elige por su nombre (R6.5); si dos la
cobran o una la vacía mientras otra la cobra, vale lo primero que llega (R6.6). En un dispositivo sin
«Trabajar sin conexión» no se guardan datos del negocio en el navegador (arquitectura, «Los datos»).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **En el servidor, una fila por venta en espera con su dispositivo**; la computadora con Vender abierto escucha un tema `temporary` | Sobrevive a cerrar la pestaña; «Pasar a la caja» es cambiar el dispositivo de la fila; quiénes escuchan el tema es la lista de computadoras; lo primero que llega se decide en una fila | Una tabla y un pedido al dejar en espera |
| En el navegador de cada dispositivo | Sin servidor | Prohibido sin «Trabajar sin conexión»; «Pasar a la caja» necesitaría otro canal; se pierde al borrar el navegador |
| Por el vínculo entre dispositivos (`peer`) | Directo | Solo entre el celular y la computadora vinculados; la computadora del mostrador puede ser de otra persona |

## Decisión

- **`sales.held_sales`**: su `id` es el de la venta en curso (el mismo con que se cobra), el dispositivo donde
  está, el borrador validado por el contrato y lo necesario para la lista. Dejar en espera es un `PUT`
  idempotente (y un comando sin conexión); vaciarla o cobrarla la termina (`ended`) con quién y cuándo, y la
  primera que llega gana: cobrar una vaciada contesta `emptied`, y cobrar dos veces, `already-charged`. Las
  terminadas se borran pasado un día.
- **El tope** (R2.11) cuenta las del dispositivo que no llegaron pasadas.
- **«Pasar a la caja»:** Vender abierto en una computadora escucha el tema `temporary` `sales.counter`
  (abierto solo mientras se ve, ADR-003). La lista de destinos es la de quienes lo escuchan, con el nombre de
  su dispositivo; pasar cambia `device_id` de la fila, anota de dónde y quién, y avisa a esa computadora por el
  tema.
- **Retomar** no borra la fila: la venta en curso conserva su `id`, y si se la vuelve a dejar en espera se
  pone al día la misma.

## Consecuencias

- Hace falta que el hub de `realtime` diga quiénes escuchan un tema y le mande a uno solo (pedido en el diseño
  de [sales](../modules/sales.md), § 11).
- La venta en espera de un dispositivo con «Trabajar sin conexión» también está en su copia, para retomarla sin
  conexión.
- «Pasar a la caja» necesita conexión, como dice la regla (R8.6).
