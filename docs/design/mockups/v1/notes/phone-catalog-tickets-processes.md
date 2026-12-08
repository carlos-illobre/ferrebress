# Celular · catálogo, listas, avisos y procesos (capítulos 07, 08, 12 y 17)

Doce pantallas del celular, a 390 × 844, con el kit del celular (`common/phone.css`,
`common/phone-frame.js`) y los mismos datos de ejemplo que la computadora. Cada una tiene su
`screenshot.png`; los estados se cambian con «Estados», al costado.

| Id | Capítulo · pantalla | Archivos propios |
|---|---|---|
| `duplicates` | 07 · 3 Duplicados y 4 Unir | `duplicates.js`, `merge.js`, `duplicates.css` |
| `price-lists` | 08 · 1 Listas, 2 Subir una lista | `price-lists.js`, `upload.js`, `lists.css`, `catalog-data.js` |
| `price-list-review` | 08 · 3 Ver qué cambia, 6 el chat con la IA | `review.js`, `reader-chat.js` |
| `supplier` | 08 · 4 El proveedor, 7 Ofertas | `supplier.js` |
| `own-list` | 08 · 8 Lista propia | usa `../supplier/supplier.js` |
| `tickets` | 12 · 1 Mis avisos | `tickets.js`, `tickets-data.js`, `tickets.css` |
| `ticket` | 12 · 3 El aviso | `ticket.js` |
| `all-tickets` | 12 · 4 Todos | `all-tickets.js` |
| `unreported-errors` | 12 · 5 Errores sin aviso | `unreported-errors.js` |
| `processes` | 17 · 1 Procesos | `processes.js`, `flow.js`, `flow.css` |
| `process` | 17 · 2 El proceso | `process.js` |
| `process-editor` | 17 · 3 Dibujar | `process-editor.js` |

## Para el coordinador

- **`phone/ready.js` no tiene estos doce ids** y el marco rechaza ir a una pantalla que no está ahí
  («… todavía no está en el celular de esta maqueta»). Hay que agregarlos para que la navegación
  entre ellas ande (Listas → El proveedor → Ver qué cambia, Mis avisos → El aviso, etc.).
- **Piezas que convendría llevar al kit:** la tostada con dos botones («Deshacer» y «Ver la ficha»)
  se acomoda en dos renglones solo en `duplicates.css`; la barra de abajo con dos botones
  (`.bar-row`) y el botón «a dónde va» (`.to-btn`) están en `price-lists/lists.css` y
  `processes/flow.css`. Ningún ícono faltó: se usan los de `common/icons.js`.
- **Los datos:** `price-lists/catalog-data.js` es una copia de `desktop/products/catalog-data.js`
  (proveedores, listas, productos con varios proveedores, los pares de duplicados). El piloto de
  Productos del celular usa `common/phone-data.js`, que no tiene los duplicados (`disc2`,
  `tapeel2`…): «Ver su ficha» y «Ver la ficha» abren Productos con un `?p=` que ese piloto no
  conoce. Convendría que Productos lea el mismo catálogo. `tickets/tickets-data.js` y
  `processes/flow.js` también son copias de los de la computadora; `flow.js` con cajas más
  angostas (184 px).

## Lo que conviene que Carlos mire, por pantalla

### Duplicados (`duplicates`)

- La cola es una lista: cada sugerencia muestra los dos nombres numerados (1 y 2), el motivo y los
  proveedores. Tocarla abre la comparación en una página: dos columnas, una por producto, con lo
  distinto en amarillo y la palabra «distinto» en el rótulo (no solo el color).
- «Es el mismo», «Son distintos» y «Después» quedan abajo, a mano del pulgar. **Al unir, la
  persona se queda en la cola:** Unir se cierra, la comparación pasa sola a la próxima («1 de 5») y
  aparece la tostada «Se unieron: queda «…», con 150 un.» con «Deshacer» y «Ver la ficha». Si no
  queda ninguna, vuelve a la lista vacía.
- Unir: las dos tarjetas lado a lado; se toca la que queda como principal. «Lo que va a pasar»
  abajo y, sobre «Unir en este», qué queda y con cuánto stock. Los bloqueos (mismo proveedor,
  distinta unidad, lista aplicándose) reemplazan el botón y dicen por qué.
- «Buscar duplicados» va en el «…» de la pantalla; el avance y «Cancelar» se ven arriba de la cola.

### Listas (`price-lists`)

- Arriba, los números que filtran (en espera, no se pudo leer, con una pregunta) para quien ve
  costos. Cada proveedor dice su última lista y, si tiene algo pendiente, la acción que sigue
  («Ver qué cambia», «Contestarle a la IA», «Probar de nuevo con la IA»).
- «Subir» abre una hoja alta con el archivo; mientras sube, una franja sobre la barra de abajo
  muestra lo que se está leyendo y se puede seguir trabajando. Tocarla abre «Lo que sube».

### Ver qué cambia (`price-list-review`)

- El resumen son seis números que filtran el detalle; el detalle va agrupado («Para revisar»
  primero) y se baja de a 50. Tocar un costo abre su cuenta.
- **El botón de abajo dice qué hace:** «Aplicar: 4 nuevos, 31 costos, 2 bajas». En el caso de más
  del 20 % de bajas pide confirmar con «Aplicar y dar de baja». Mientras aplica, se ve el avance con
  «Cancelar»; al terminar, «Ponerles precio a los nuevos».
- «Descartar», «Bajar el archivo original» y «Decile a la IA qué leyó mal» van en el «…».

### El proveedor y Lista propia (`supplier`, `own-list`)

- Las partes (Datos, Cómo cobra, Listas, Productos, Ofertas) son una tira de fichas que queda fija
  arriba; Listas y Ofertas muestran cuántas tienen pendientes o vigentes.
- Cada dato se guarda al salir del campo, con «Guardado» al lado del rótulo y «Deshacer» en la
  tostada. «Para comunicarse» llama, abre WhatsApp o el correo con un toque.
- Cómo cobra: un descuento se toca y se cambia en una hoja (nombre, porcentaje, marcas, «Quitar»).
  Con «Se recalculan ya», antes de cambiar se confirma «Cambiar 1.231 costos», con un ejemplo.
- «Dar de baja el proveedor» y «Reactivar» van en el «…», no en la parte Datos, para que no se
  toquen sin querer.
- La lista propia no tiene «Cómo cobra» ni «Ofertas»; abajo, «Planilla modelo» y «Subir la lista».

### Mis avisos, El aviso, Todos y Errores sin aviso (`tickets`, `ticket`, `all-tickets`, `unreported-errors`)

- Mis avisos funciona sin conexión: los mandados se ven grises y no se abren; el «Sin mandar» y
  «Nuevo aviso» siguen andando.
- El aviso: el lugar para escribir queda abajo, siempre a mano; «Cambiar el estado» y «Reabrir» se
  ven en la tarjeta; «Igual al…», «Separar» y «Bajar» en el «…». Reabrir pide el mensaje a quien lo
  mandó.
- Todos: los tres números filtran y se sacan tocándolos de nuevo; los filtros son fichas que abren
  una hoja. Para bajar varios, «Elegir para bajar» pasa a modo de elección y el botón cuenta los
  elegidos.
- Errores sin aviso: **«Pasar a aviso» abre el aviso armado** (el 128), como dice 12 · pantalla 5.
  La computadora, en cambio, solo muestra una tostada con «Abrir el 128» que lleva al 127: es un
  error de esa maqueta.

### Procesos, El proceso y Dibujar (`processes`, `process`, `process-editor`)

- 17 dice que el editor va en el celular (R4.5): se toca una caja y se elige qué hacer
  (cambiar, agregar un paso o una decisión después, mover antes o después, borrar). Nada pide
  arrastrar. «Cambiar» abre una hoja con el texto (con su cuenta de 80), quién lo hace (los roles
  ya usados como fichas, con su sigla y color) y «Sigue», que se elige de una lista.
- El dibujo se recorre con el dedo para los cuatro lados y se achica o agranda con − y +; al
  abrir queda centrado en el comienzo. Los controles de tamaño van arriba del dibujo para no tapar
  cajas.
- Lo que falta para publicar es una franja roja que abre la lista; cada cosa lleva a su caja y
  abre su hoja. «Publicar» se ve apagado mientras falte algo y, al tocarlo, muestra qué falta.
- «Ver la vigente», bajar el borrador, «Ver el que trae la aplicación» y descartar van en el «…».

## Reglas que me parecieron malas para el celular

1. **12 · R6.2, los filtros de «Todos» (tipo, estado, persona y «Me frena el trabajo»), además de
   los tres números.** En el celular son cuatro fichas más tres números para una lista que casi
   siempre tiene pocos avisos. Propongo dejar en el celular solo los tres números y el estado, y
   los demás filtros en la computadora.
2. **17 · R4.5, el editor entero en el celular.** Se puede, pero dibujar un proceso de varias
   ramas en 390 px es lento: hay que ir y venir entre el dibujo y las hojas. Propongo que en el
   celular se pueda corregir (texto, quién, borrar, mover) y que agregar decisiones y cambiar a
   dónde van las flechas sea de la computadora.
3. **08 · R6, aplicar una lista desde el celular.** Aplicar cambia cientos de costos y precios
   de una vez, y en el celular el detalle se ve de a poco. Propongo que el celular muestre el
   resumen y deje aplicar solo las listas sin «Para revisar» ni bajas masivas; las otras, con un
   aviso de mirarlas en la computadora.
4. **07 · Duplicados con Claude: «puede ser».** En el celular, comparar dos productos de
   marcas distintas sin foto es difícil y es fácil equivocarse. Propongo que «Claude: puede ser»
   se muestre al final de la cola y con «Después» como botón principal, o solo en la computadora.
5. **08 · R2.4, dar de baja un proveedor no se deshace.** En el celular un toque de más pesa más.
   Quedó en el «…» con confirmación; propongo además pedir escribir el nombre del proveedor, o
   dejarlo solo para la computadora.
