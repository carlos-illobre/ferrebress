# Versión 1.5 · 09 Stock, 11 Compras, 16 Conteos

Las pantallas del depósito de la 1.5, en la computadora (`desktop/<id>/`) y en el celular
(`phone/<id>/`), cada una con su `screenshot.png`. Ids: `stock`, `faulty`, `to-buy`,
`purchase-orders`, `purchase-order`, `receive`, `receive-goods`, `purchase`, `suppliers-debt`,
`supplier-account`, `counts`, `sectors`, `count`, `count-review`, `count-history`. Las pantallas
que viven dentro de otra (la ficha de stock, «Hay N», «Sacar N», la historia del stock, cerrar un
fallado, anotar un pago, la nota de crédito, anular) están hechas dentro de la suya.

Lo común del bloque está en `desktop/stock/depot.js` y `depot.css` (computadora) y en
`phone/stock/depot-data.js`, `depot-phone.js` y `depot-phone.css` (celular): los datos, la ficha
de stock, la historia, el ajuste, el selector de sector y los estados de la maqueta.

## Las tareas y lo que se achicó o se guardó

| Id | La tarea | Lo que se achicó o se guardó |
|---|---|---|
| `stock` | **Buscar un producto y ver cuánto hay.** El buscador grande arriba y, en la ficha, el número grande con «Hay N» en turquesa | El escáner del encabezado pasó al lado del buscador. Las columnas Sector y Mínimo salieron de la grilla: los productos van agrupados por sector y el mínimo está en la ficha, en el desplegable «Sector y mínimo». Los textos de los avisos de la ficha (sin contar, no inventariado, sin conexión) quedaron en una línea con su «?». Marca, código y proveedor, en gris chico. Abre con la ficha del martillo |
| `faulty` | **Ver qué hay para reclamar a cada proveedor.** | El resumen es «N un. para reclamar» con «?». El motivo y quién lo anotó, en gris chico. Vacías sin explicación |
| `to-buy` | **Tildar lo que se pide y armar el borrador.** | El resumen es un número grande; proveedores y cuándo se calculó, en gris; la explicación de qué entra, en «?». «Actualizar» es un ícono. En la computadora, Mínimo y Ya pedido pasaron debajo de «Hay» |
| `purchase-orders` | **Encontrar un pedido y ver cuáles esperan.** | Las tres tarjetas de números son dos filtros chicos («Esperan mercadería», «Atrasados»), que filtran, como pide la pantalla, con «?» para el plazo de 7 días; «En borrador», que la pantalla no pide, salió (está en el filtro de estado). «Del más nuevo al más viejo» salió |
| `purchase-order` | **Mandarlo (borrador) o recibirlo (enviado).** Ese botón es el único turquesa | Quién lo armó y lo mandó, en el desplegable «Quién y cuándo». El atrasado es una línea con «?» (salió la pastilla repetida). «Se guarda solo» y el aviso de permisos, cortos con «?» |
| `receive` | **«Recibir mercadería».** | Las explicaciones de «A medio cargar» y «Pedidos que esperan», en «?» |
| `receive-goods` | **Cargar lo que llegó, paso por paso.** | La foto dice «Opcional» con «?». Los totales, en un desplegable con el total a la vista; «el total no da» queda afuera, corto, con el detalle en «?». Sin conexión, descuento, escanear y «se guarda solo», en una línea con «?» |
| `purchase` | **Ver la compra y, si falta, unirle la factura.** | Comprobante, fecha y pedido a la vista; plazo, vencimiento, quién la recibió y cuántos productos, en «Más datos» (el vencimiento y «vencida» se ven en su resumen). Corregir y anular, botones lisos |
| `suppliers-debt` | **Cuánto se debe y a quién primero.** | «Se debe» grande; «Vencido» es un filtro chico y «A favor» una línea gris. Sin «Ver la deuda con proveedores», la lista con los importes tapados |
| `supplier-account` | **Cuánto se le debe y «Anotar un pago».** | «Se le debe» grande arriba; el contacto, una tarjeta chica debajo. Las explicaciones (sin factura, saldo a favor), en «?» |
| `counts` | **Retomar un conteo o empezar el que toca.** | «Desde cualquier celular» y la regla A, B y C, en «?». El conteo atrasado dice «Más de 7 días · en anomalías» |
| `sectors` | **Ver y ordenar los sectores.** | «En el orden en que se recorre el local» pasó a «?» |
| `count` | **Contar: buscar o escanear y anotar.** | Sin «falta contar» en cada renglón (ya están bajo «Falta contar»). «Encontrado sin producto» se ofrece solo al leer un código que no es de nadie |
| `count-review` | **Revisar las diferencias y cerrar.** | La diferencia total, grande; las explicaciones de cada sección, en su «?» |
| `count-history` | **Encontrar un conteo cerrado.** | «N cerrados», sin el orden escrito |

## Lo que se corrigió respecto de la 1 (para cumplir la documentación)

- **Stock agrupado por sector** (09 · R3.6), en el orden del local y «Sin sector» al final. La 1
  lo ordenaba alfabéticamente.
- **Proveedores sin «Ver la deuda con proveedores»** (11 · R1.3): se ven los proveedores con los
  importes tapados, «Vencido», «A favor» y los vencimientos. La 1 mostraba solo los contactos.
- **«Encontrado sin producto»** (16 · R4.6): se ofrece solo después de leer un código que no es de
  ningún producto. La 1 lo tenía siempre a mano (en la computadora un botón y Alt N; en el
  celular, en el «…»). El estado de la maqueta `?offer=1` lo muestra en la computadora.
- En `sectors`, el párrafo de ayuda usaba el atributo `data-help`, el mismo que abre la ayuda del
  kit: tocarlo abría una ayuda vacía. Se renombró.

## Para pasar al kit

- **La píldora de las pestañas queda corrida** en la computadora: se mide antes de que cargue
  Kanit. Lo arreglé en `desktop/stock/depot.js` con un `ResizeObserver` que la vuelve a poner;
  conviene llevarlo a `placeInk` de `common/frame.js`.
- `.dp-top` (el buscador grande con «Escanear» al lado), `.dp-chipsel` (un selector con forma de
  filtro), `.dp-hero-n` / `.dp-hero` (el número grande de un resumen) y el encabezado de grupo
  chico en mayúsculas: se repiten en el bloque y servirían en otros.
- Un `sum-val` dentro del `summary` del desplegable (el valor a la vista con el desplegable
  cerrado) se usa en varias pantallas; en el kit no tiene estilo propio.
- Al copiar las pantallas de la 1, un reemplazo de `common/v1.css` por `common/v15.css` y del
  título «versión 1» por «versión 1.5» alcanzó también a los `index.html` de otras carpetas de
  `v15/` que ya lo tenían bien: no cambió nada en ellas, pero conviene saberlo.

## Lo que en la documentación frena el minimalismo

1. **09 · la ficha de stock muestra sector y mínimo** a la vista. Los guardé en un desplegable
   «Sector y mínimo» con el valor en su resumen. Propuesta: que `screens.md` diga «a mano», no «a
   la vista».
2. **11 · R8.10, el saldo a favor «dice de dónde sale»**: obliga a un texto al lado del importe.
   Quedó corto («sobró del pago del 05/12») y el resto en «?».
3. **Los vacíos** («Vacía: dice que…») piden una explicación en cada lista vacía. En la 1.5 quedó
   solo el título y el botón; la explicación, donde había, en «?». Propuesta: que «dice» pueda ser
   el título más la ayuda.
4. **16 · R6.1**: en el celular «Revisar y cerrar» va en el «…» mientras falte contar. Queda
   escondido justo cuando el conteo está a medio hacer; se respetó. Alternativa: un botón liso
   abajo, siempre a la vista, con el turquesa recién al terminar.
5. **Los textos, «largos en la computadora, resumidos en el celular»** (el encabezado de cada
   `screens.md`). En la 1.5 los dos son cortos y la explicación va en el «?»: si se acepta, la regla de
   textos debería decir «cortos en los dos; lo que explica, en la ayuda».
