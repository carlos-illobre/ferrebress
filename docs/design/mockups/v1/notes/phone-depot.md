# Notas del celular · Depósito (capítulos 09, 11 y 16)

Las pantallas del bloque «depot» en `phone/`, a 390 × 844, con el kit del celular y los mismos datos y
comportamientos que la computadora (`desktop/<id>/`). Hoy es martes 8/12/2026, 11:32. `count` es del piloto:
no se rehízo; las pantallas de conteo siguen su estilo (lista en tarjeta, barra de abajo a mano del pulgar,
hoja para la cantidad).

| Id | Pantalla | Capítulo · sección de `screens.md` |
|---|---|---|
| `stock` | Stock | 09 · 1 (y la ficha de stock, 09 · 2, como página) |
| `faulty` | Fallados | 09 · 5 |
| `to-buy` | Para comprar | 11 · 3 |
| `purchase-orders` | Pedidos a proveedores | 11 · 2 |
| `purchase-order` | El pedido | 11 · 4 |
| `receive` | Recibir | 11 · 4 (la entrada) |
| `receive-goods` | Recibir mercadería | 11 · 5 |
| `purchase` | La compra | 11 · 6 |
| `suppliers-debt` | Negocio → Proveedores | 11 · 7 |
| `supplier-account` | El proveedor: deuda, facturas y pagos | 11 · 8 |
| `counts` | Conteos: «Para contar» | 16 · 1 |
| `sectors` | Los sectores y El sector (página encima) | 16 · 2 y 3 |
| `count-review` | Revisar y cerrar | 16 · 5 |
| `count-history` | El historial y un conteo cerrado (página encima) | 16 · 6 |

## Cómo está armado

- **Una capa común del bloque, en `phone/stock/`:**
  - `depot-data.js`: copia exacta de `desktop/stock/depot.js`, para que el celular no se rompa si cambia
    la computadora.
  - `depot-phone.js` (`window.PD`): el armado de la pantalla, el buscador de abajo, el renglón de
    producto, la ficha de stock, «Elegí de la lista», «Elegí el sector», la hoja de una cantidad y los
    estados de la maqueta.
  - `depot-phone.css`: grupos en tarjeta, opciones con radio, renglones tildables, cuentas de importes,
    el resultado de algo grande y las letras A, B y C.

  Cada pantalla la carga y suma su `<id>.js` y, si hace falta, su `<id>.css`.
- **Lo que se hace va abajo, a mano del pulgar:** el buscador y la acción principal en la barra de
  abajo. Lo de cada tanto va en el «…» de arriba (cancelar, cerrar, anular, la planilla, el plazo). Lo
  que se abre es una hoja; lo que es otra pantalla adentro (la ficha de stock, El sector, un conteo
  cerrado) es una página que entra de costado.
- **Estados:** todos se ven en el panel «Estados» o en la dirección (`?po=0142`, `?rg=photo`,
  `?sin=costs`…). Los permisos se simulan con «Permisos de quien entró» (`?sin=<permiso>`).

## Para el kit (lo tiene que pasar quien arma el kit)

- **Registrar los 14 ids en `phone/ready.js`.** `phone/stock/depot-phone.js` los agrega a
  `window.FB_READY` antes de que cargue el marco. Es un bloque de dos líneas marcado con un
  comentario, y se borra cuando estén registrados.
- **Piezas que conviene pasar al kit:**
  - `PD.pickFrom`, la hoja «elegí de la lista» con buscador y «El de ahora»;
  - `PD.askQty`, la hoja de una cantidad grande con su cuenta y su error;
  - las opciones con radio (`.opt` / `.opts`) y los renglones tildables (`.ck`);
  - el resultado de algo grande (`.done`) y las cuentas (`.acc`);
  - la barra de pasos de `receive-goods` (`.rg-track`), y su entrada de costado según para dónde se
    va (`rg-in-next` / `rg-in-prev`).
- **Ícono `circle`** (Lucide): el kit no lo trae; `depot-phone.js` lo agrega.
- **Foco:** dentro de `.input-group` y del buscador, el contorno de `:focus-visible` del campo se dibuja
  encima del borde del grupo. En `depot-phone.css` lo saco del campo, porque el grupo ya marca el foco
  con `:focus-within`. Va al kit.
- **El piloto de `count`** usa la animación `flash-ok`, que no existe en el kit. Acá uso `enter-row`
  más un `::after` con `flash`.
- **Datos:** los proveedores de `depot-data.js` (los de la computadora) no son los de `phone-data.js`.
  Conviene que el kit tenga un solo juego.

## Por pantalla: qué conviene que mire Carlos

- **`stock`:**
  - Los filtros son chips que se deslizan.
  - «Elegir varios» (para ponerles sector) está en el «…» y cambia la barra de abajo.
  - Tocar un producto abre su ficha de stock como página, con «Hay N» y «Sacar N».
  - Escanear abre la ficha del producto leído.
- **`faulty`:**
  - Los abiertos van agrupados por proveedor, con «Llamar» y «Su cuenta» al pie.
  - Cerrar uno es una hoja con la cantidad y la cuenta («Hay 3: pasan a 1»).
  - «Lo pagó» lleva a la nota de crédito del proveedor (`supplier-account?credit=…`).
- **`to-buy`:**
  - Una tarjeta por proveedor, con renglones tildables, − y + y el costo estimado (se toca y explica
    la cuenta).
  - Al pie, «Armar pedido», o «Sumar al N.º 0142» si ya hay borrador.
  - El redondeo a la caja (11 · R4.3) se avisa en el renglón.
- **`purchase-orders`:** tres números arriba («Esperan mercadería» y «Atrasados» filtran al tocarlos),
  los chips de estado y de proveedor, y «Armar un pedido» abajo.
- **`purchase-order`:**
  - La barra de abajo cambia con el estado:
    - en borrador: sumar (buscar o escanear), «PDF» y «Mandar por WhatsApp»;
    - esperando mercadería: «Volver a mandar» y «Recibir».
  - Cancelar, cerrar incompleto y borrar están en el «…».
  - Al buscar, los resultados reemplazan los renglones hasta que se elige.
- **`receive`:**
  - Lo que quedó a medio cargar, con su barra de avance y «Retomar».
  - Los pedidos que esperan y las compras recibidas.
  - «Recibir mercadería» pregunta si viene de un pedido.
  - Sin conexión, deja solo lo que se puede (11 · R11.1).
- **`receive-goods`, la más importante del bloque:**
  - Es para una mano y va por pasos, con «Atrás» y «Siguiente» abajo:
    1. De quién es.
    2. La foto.
    3. El comprobante.
    4. Lo que llegó: un renglón por vez, con «Llegó» grande, «Roto», el precio y el sector.
    5. Escanear: de corrido; cada lectura suma a su renglón o lo agrega; un código desconocido ofrece
       «Cargarlo sin producto».
    6. Confirmar: un resumen tocable que lleva a lo que falta, y el botón dice lo que va a pasar.
  - Tocar la barra de pasos deja saltar a cualquiera.
  - Corregir una compra se hace con la misma pantalla, sin el paso de la foto.
  - Hay que probar los estados de la foto (lee bien, no se pudo leer, tope del mes, sin clave) y de
    confirmar (falla).
- **`purchase`:**
  - Los avisos van arriba.
  - «Unirle la factura» es lo principal cuando vino con remito y abre una hoja con foto, los datos y
    los remitos que cubre.
  - Anular está en el «…» y el botón dice cuánto resta.
- **`suppliers-debt`:**
  - «Se debe» grande; «Vencido» filtra.
  - «Proveedores» o «Facturas».
  - Sin el permiso, solo los contactos, con «Llamar».
- **`supplier-account`:**
  - «Anotar un pago» es una hoja completa: cada factura dice cómo queda («→ queda pagada») y avisa del
    efectivo y del saldo a favor.
  - La nota de crédito puede ser por fallados.
  - Anular un pago pide el motivo y explica qué se deshace.
- **`counts`:** los abiertos arriba, con su barra; el que pasó los 7 días, marcado en rojo. Después,
  los sectores por cantidad de vencidos, con A, B y C.
- **`sectors`:**
  - El orden se cambia con «Cambiar el orden» y flechas grandes, sin arrastrar.
  - El sector se abre como página, con «Elegir varios» para pasarlos a otro sector o sacarlos, y
    «Contar» abajo.
- **`count-review`:**
  - Las diferencias primero.
  - «Coinciden», plegado.
  - Lo no contado, con dos botones por producto y «A todos».
  - «Cerrar» avisa si quedan sin contar que no se miraron y muestra el avance mientras aplica.
- **`count-history`:** la lista con el chip de sector y el conteo cerrado como página, solo para mirar.

## Reglas que me parecieron malas para el celular, con lo que propongo

1. **11 · R5.13 contra 11 · `screens.md` sección 5 (el orden de «Recibir» en el celular).**
   - **El problema:** R5.13 dice «sacar la foto, revisar renglón por renglón y escanear». `screens.md`
     pone antes «De quién es», que se elige de una lista. Las dos se respetan: el paso 1 es el
     proveedor, pero arriba ofrece «Sacá la foto primero», que lleva a la cámara y completa el
     proveedor.
   - **Propuesta:** que en el celular el primer paso sea la foto («o cargalo a mano»), y que el
     proveedor salga de la foto o se elija solo si no hay.
2. **11 · R5.11 («el botón dice lo que va a pasar»).**
   - **El problema:** con la deuda, «Recibir y sumar $ 257.662 a la deuda» no entra en el ancho del
     celular.
   - **Lo que hice:** dejé «Recibir y sumar $ 257.662» y, en el resumen de arriba, «Suma a la deuda».
   - **Propuesta:** que la regla admita el texto resumido del celular (00 · R3.2).
3. **00 · R8.2 (costos con centavos).** Los costos unitarios van con centavos y los totales de deuda
   y de pagos, en pesos enteros, como en la computadora. En renglones angostos, «$ 4.800,00 c/u»
   ocupa mucho.
   - **Propuesta:** centavos solo cuando no son cero.
4. **11 · R4.3 (redondear a la caja).**
   - **El problema:** con − y +, el paso es una caja entera. Para pedir una cantidad que no es
     múltiplo, hay que tipearla, y el sistema igual la redondea para arriba.
   - **Propuesta:** decir «cajas» en el campo cuando el producto viene de a N (2 cajas = 20 un.).
5. **Recibir sin cantidades.**
   - **El problema:** se puede confirmar una recepción con 0 recibidos («Recibiste 0 productos»), como
     en la computadora: ninguna regla lo impide.
   - **Propuesta:** que «Confirmar» pida al menos una cantidad mayor que 0 o un renglón sin producto.
6. **Depósito tiene muchas pestañas en el celular** (Stock, Fallados, Para comprar, Pedidos a proveedores,
   Recibir y Conteos).
   - **El problema:** la tira se desliza y las del final no se ven.
   - **Propuesta:** en el celular, juntar las tres de compras en una («Compras», con Para comprar,
     Pedidos y Recibir adentro).
