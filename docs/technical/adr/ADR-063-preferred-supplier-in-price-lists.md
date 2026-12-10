# ADR-063: El costo de cada proveedor y el proveedor en uso se deciden en las listas

**Estado:** propuesto

## Contexto

Con productos unidos (07 · R12), un producto tiene varios proveedores, y su costo es el del **proveedor
en uso**: el más barato, sin contar los costos viejos, con la oferta vigente y lo que viene en dólares
pasado a pesos, salvo que alguien haya elegido otro a mano (07 · R10). Ese proveedor se vuelve a elegir
cada vez que cambia algo que lo decide: una lista, cómo cobra el proveedor, una oferta que empieza o
termina, la cotización, un costo que pasa a ser viejo, unir o separar (R10.5).

Los costos de cada proveedor, las ofertas, la cotización y la fecha de cada lista son de `price-lists`
(arquitectura, «El orden y los dueños de los datos»); el costo con que se vende y el precio son de
`catalog`, que va antes y no conoce a las listas.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **`price-lists` elige el proveedor en uso, guarda la elección a mano y le pasa al catálogo el costo elegido** | Todo lo que decide la elección está en el mismo esquema: se elige en SQL y en la misma transacción que lo cambia; el catálogo sigue sin conocer a las listas | El catálogo no puede mostrar la lista de proveedores por su cuenta: la pone `price-lists` en la ficha, por su lugar |
| El catálogo guarda una copia de los costos de cada proveedor y elige él | La ficha tiene todo en su módulo | Dos copias del costo de cada artículo; cada cambio de oferta o de cotización escribe en dos esquemas |
| El catálogo elige pidiendo los costos por un puerto | Sin copias | Cada lista aplicada llama hacia adelante por cada producto tocado; la elección queda lejos de los datos |

## Decisión

- **La regla está una vez, pura, en `src/shared/pricing/preferred.ts`:** `pickSupplier(candidates,
  manualId, staleBefore)` recibe, de cada proveedor, su costo efectivo en millonésimos de peso, la fecha
  de su lista y si es el elegido a mano, y devuelve el proveedor en uso, si es a mano y el más barato
  que cuenta (para «Volver al más barato»). La usan el servidor (elegir) y la vista previa de unir y
  separar.
- **El costo efectivo de cada artículo** (`price_lists.items.effective_cost`) es su costo con la oferta
  vigente y, si está en dólares, pasado a pesos con la cotización. Lo pone al día, en la misma
  transacción, todo lo que lo cambia; y una sola sentencia por tanda elige el proveedor en uso de cada
  producto tocado (`rules/preferred.ts` arma la consulta con la regla de arriba).
- **La elección a mano es de `price-lists`** (`price_lists.preferred`): la usa en esa consulta. La
  cambia su ruta, con «Cambiar márgenes» (07 · R10.4); se pierde sola cuando ese proveedor deja de traer
  el producto o se da de baja.
- **El catálogo recibe el resultado** por su fachada, como hoy (`setCosts`), con el proveedor en uso, su
  costo y, si está en oferta, la fecha de fin y el costo sin la oferta, y calcula el precio.

## Consecuencias

- La lista de proveedores de la ficha, con «Volver al más barato» y elegir otro, es una tarjeta de
  `price-lists` en `catalog.product-sheet` (arquitectura, «Los lugares con nombre»).
- Unir y separar mueven los artículos por el evento del catálogo, y `price-lists` vuelve a elegir en la
  misma transacción.
- «Para comprar» (11) pregunta el proveedor sugerido a `price-lists.suppliers.of(productId)`, que ya
  sabe cuál está en uso.
