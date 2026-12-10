# ADR-060: Unir dos productos se confirma pasado el «Deshacer»

**Estado:** propuesto

## Contexto

Unir dos duplicados (07 · R12) toca a casi todos los módulos de la ferretería: `catalog` borra el
producto que se va y le pasa sus códigos y sus sugerencias al que queda; `price-lists` le pasa sus
artículos; `stock` suma el stock y lo apartado; `sales`, `purchases` y `stock-counts` pasan sus renglones
(evento `catalog.products-merged`, arquitectura). Y la regla pide **«Deshacer» durante 5 segundos**, que
deja los dos productos «como estaban, con su stock, su foto y sus datos» (R12.11, E108).

Deshacer una unión ya hecha obliga a cada módulo a guardar lo que tenía cada producto antes (el stock de
cada uno, qué venta era de cuál, la foto descartada) y a saber volver atrás: un evento al revés que
todos escuchen, con una foto de cada esquema. Es la parte más difícil de probar y la que más se puede
romper, por una ventana de 5 segundos.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **La unión queda pendiente durante el «Deshacer» y se hace al vencer** | «Deshacer» es borrar una fila; ningún módulo guarda nada para volver atrás; los que escuchan el evento lo reciben una sola vez, ya firme | Durante 5 segundos los otros ven los dos productos; si el servidor se reinicia en ese rato, la unión se hace al arrancar |
| Unir en el momento y deshacer con un evento al revés | Lo ven todos enseguida | Cada módulo guarda lo de antes y sabe volver; la venta que llegó en esos 5 segundos ya es del unido; un evento más que probar en seis módulos |
| La aplicación espera los 5 segundos antes de mandar la unión | Nada en el servidor | Cerrar la pestaña o cortarse la conexión pierde la unión que la persona vio hecha |

## Decisión

- **«Unir en este» crea una unión pendiente** (`catalog.pending_merges`): el par, el principal, quién
  y cuándo vence (`apply_at`, a los 5 segundos de `settings.ts`, el tiempo técnico del «Deshacer»,
  Zócalo 06 · R2.1). El servidor mira todas las reglas al crearla (R12.3, R12.13) y la contesta con lo que
  va a quedar, así la aplicación muestra el aviso con «Ver la ficha» y «Deshacer».
- **«Deshacer» la borra** si todavía no venció (`delete … where id = … and apply_at > now()`); si ya se
  hizo, contesta `409 merge-done` y la aplicación dice que ya se unieron.
- **Al vencer, la hace un temporizador del módulo**, en una sola transacción: vuelve a mirar las reglas,
  traba los dos productos, une y publica `catalog.products-merged`. Si una regla ya no se cumple (una
  lista empezó a aplicarse, otro ya los unió), la unión se descarta, queda en Quién hizo qué con el
  motivo y quien la pidió lo ve al volver a la ficha.
- **Al arrancar,** las pendientes vencidas se hacen; nadie las deshizo.
- **Mientras está pendiente,** el par no se puede volver a unir (una pendiente por producto: índice
  único) y los dos productos se venden como siempre: lo vendido en esos segundos pasa al unido con el
  evento, como cualquier venta anterior (R12.8).

## Consecuencias

- Ningún módulo escribe código para deshacer una unión. Separar (R13) sigue siendo lo que vuelve atrás
  una unión firme.
- E107 y E122 se prueban con el temporizador adelantado (`settings.ts`), sin esperar 5 segundos.
- Con varias copias del servidor (arquitectura, «Escala»), el temporizador lo corre la copia que la creó,
  y al arrancar cualquier copia hace las vencidas: la transacción con el par trabado evita hacerla dos
  veces.
