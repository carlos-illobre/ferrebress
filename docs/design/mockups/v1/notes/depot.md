# Notas del bloque «depósito» (v1, computadora)

Pantallas hechas:

- **09 · Stock:** `stock`, con `stock-adjust` (diálogo) y `stock-history` (hoja) adentro, y `faulty`.
- **11 · Compras:** `to-buy`, `purchase-orders`, `purchase-order`, `receive`, `receive-goods`, `purchase`,
  `suppliers-debt` y `supplier-account`.
- **16 · Conteos:** `counts`, `sectors`, con `sector` (hoja) adentro, `count`, `count-review` y
  `count-history`.

Cada una tiene su `screenshot.png` en su carpeta. Las que viven adentro de otra también tienen la suya:

- `stock/screenshot-adjust.png` y `stock/screenshot-history.png`.
- `sectors/screenshot-sector.png`.

Todas abren solas, con rutas relativas y sin internet, y se abrieron sin errores en la consola.

**Para que se pueda navegar**, `desktop/ready.js` tiene que sumar los quince ids con carpeta. No lo
toqué. Mientras no estén, los enlaces entre ellas dicen «todavía no está en esta maqueta».

Hoy es martes 8 de diciembre de 2026, 11:32, y entró Lucía Ferreyra (Administrador). Ana Gómez y
Marcos Paz son del depósito; Tomás Rivas es vendedor.

Cada pantalla suma al panel «Estados» lo suyo, como el escenario, la respuesta del servidor y los
permisos de quien entró. Los permisos se quitan también con `?sin=permiso1,permiso2` en la dirección.

## Qué mirar en cada pantalla

### 09 · Stock

- **`stock`:**
  - Arriba hay cuatro filtros rápidos (1 a 4): stock bajo, sin contar, apartados y dados de baja.
  - Se busca con Alt B y se filtra por sector con Alt R, que incluye «Sin sector».
  - Espacio elige varios productos y abre la barra para ponerles un sector.
  - Enter abre la parte de stock de la ficha en una hoja. `product-detail` es de 07 y no está hecha,
    así que la hoja tiene «Ver la ficha completa».
  - Escenarios: `?stock=loading|empty`, y `?open=paint` abre la hoja de un producto.
- **`stock-adjust`:**
  - «Hay N» (Alt Y) y «Sacar N» (Alt S) son un solo diálogo con las dos pestañas.
  - La cuenta se ve mientras se escribe: «Había 5 un., hay 3 un.: se restan 2 un.».
  - Los motivos se eligen con su número.
  - Un ajuste grande pide confirmar.
  - `?adjust=race` muestra que otra persona lo cambió mientras tanto, y `?adjust=fail` que no se
    pudo guardar.
- **`stock-history`:** la historia de un producto, del cambio más nuevo al más viejo, con el ícono de
  cada tipo. Carga más al bajar.
- **`faulty`:**
  - Los abiertos están agrupados por proveedor, con su teléfono y «Ver su cuenta».
  - Con un renglón marcado, la barra de abajo cierra con una tecla: C «Lo cambió», G «Lo pagó»,
    D «Se descartó» y R para pasarlo a otro proveedor. Se puede cerrar una parte.
  - «Lo pagó» lleva a la cuenta del proveedor con la nota de crédito ya abierta y ese fallado
    tildado.

### 11 · Compras

- **`to-buy`:**
  - Muestra 17 renglones de 5 proveedores y uno sin proveedor.
  - Cada renglón dice por qué está («Stock bajo», «Pedido de un cliente», «No llevó»), qué hay ya
    pedido y cuánto pedir, redondeado a la caja.
  - «Armar pedido» (Alt P) suma al borrador del proveedor si tiene uno.
  - Para revisar: el costo estimado por proveedor (con «Ver costos») y el menú ⋯ de cada renglón.
- **`purchase-orders`:**
  - Arriba, «Esperan mercadería» y «Atrasados»: tocarlos filtra.
  - Se filtra por estado y por proveedor.
  - Lo atrasado va en rojo, con los días.
- **`purchase-order`:** un solo archivo para todos los estados, `?po=0142|0141|0139|0137|0135|0133|new`.
  - **En borrador** se suma por búsqueda o escaneo, se cambian las cantidades (redondeadas a la caja)
    y se quita con «Deshacer». Todo se guarda solo.
  - **Mandar por WhatsApp (W) o en PDF (F)** muestra antes cómo sale, sin costos ni nombres de
    clientes. Al mandar, el pedido queda «Enviado», con «Deshacer».
  - **Recibido en parte y atrasado** ofrece «Cerrar como incompleto». Si algo era para un cliente,
    avisa que vuelve a «Para comprar».
  - **Nuevo de cero** primero pide el proveedor.
- **`receive`:**
  - Las recepciones a medio cargar se retoman o se descartan.
  - Los pedidos que esperan mercadería están en tarjetas.
  - Las compras recibidas llevan sus marcas: «Anulada», «Corregida», «Falta la factura» y
    «Sin mandar».
  - Sin conexión (panel «Conexión») se ven solo «Recibir mercadería» y las recepciones propias sin
    mandar.
- **`receive-goods`:** es la pantalla más cargada.
  - Arriba, en dos columnas: de quién es, la foto y el comprobante.
  - Abajo van los renglones, a todo el ancho. El resumen y «Confirmar» quedan en una barra fija
    abajo, y el botón dice lo que va a pasar: «Recibir y sumar $ 61.468 a la deuda».
  - Escenarios:
    - `?rg=order|blank|photo|correct`.
    - `?photo=ok|fail|limit|nokey`.
    - `?confirm=fail`.
  - En «photo» se ven las marcas:
    - «precio distinto», con los dos números;
    - «revisalo»;
    - «elegí el producto», con «Elegir el producto» y «Dejarlo sin producto»;
    - «Sin sector · elegir», que pone el sector con un toque.
  - El total que no da muestra la diferencia.
  - Al confirmar se puede avisar por WhatsApp al cliente al que le llegó lo suyo.
  - Para revisar: si la barra fija de abajo alcanza para el resumen o si Carlos prefiere el resumen a
    la derecha, como en el pedido. A la derecha no entraban las columnas de los renglones en 1366.
- **`purchase`:** `?pu=0467|0466|0463|0459|0460`.
  - **Remito sin factura:** «Unirle la factura» (Alt U) tilda otros remitos del mismo proveedor y
    muestra las diferencias.
  - **Renglón sin producto:** «Unir a su producto».
  - **Anular:** el botón dice cuánto resta del stock y de la deuda.
  - **Corregida:** «Ver lo que había».
- **`suppliers-debt`:**
  - Los totales: se debe $ 681.496, de lo que $ 113.900 está vencido, y hay $ 18.000 a favor.
  - Tiene las vistas «Proveedores» y «Facturas» (Alt F) y la planilla para el contador, por período.
  - Sin «Ver la deuda con proveedores» quedan solo los contactos.
- **`supplier-account`:** `?sup=bul|pin|…`, `?tab=payments` y `?credit=f1`.
  - Anotar un pago (Alt G) muestra cómo queda cada factura antes de confirmar: «→ queda pagada».
    También avisa de la caja si es en efectivo y del saldo a favor si sobra.
  - La nota de crédito se puede cargar por fallados.
  - Anular pide un motivo obligatorio y muestra lo que vuelve a deber. Si su saldo a favor ya se
    usó, no deja anular y dice en qué factura.
  - El plazo se cambia con «Deshacer».

### 16 · Conteos

- **`counts`:**
  - Los conteos abiertos van arriba. El de Pinturería, con 11 días, está marcado en rojo.
  - Los sectores van ordenados por cuántos vencidos tienen, con A, B y C.
  - Aparte, los vencidos «Sin sector».
  - Escenarios: `?counts=uptodate|nosectors`.
- **`sectors` y `sector`:**
  - Para crear un sector alcanza con el nombre. El repetido o el vacío se rechazan en el lugar.
  - El orden se cambia con Alt ↑ ↓ o con los botones de la fila, con «Deshacer».
  - Borrar dice cuántos productos quedan sin sector. Con un conteo abierto, no deja.
  - La hoja del sector muestra:
    - los productos sin cantidades, con su letra y «vencido»;
    - la elección de varios para sacarlos del sector o pasarlos a otro;
    - el PDF para contar en papel;
    - sus conteos cerrados.
- **`count`:**
  - Se cuenta a ciegas. El cursor arranca en el buscador, Enter elige y Enter confirma.
  - «Ana Gómez ya contó 64 un.» ofrece «Sumar» (Alt S) y «Reemplazar» (Alt M).
  - Escribir «cola» muestra un producto de otro sector, ya contado en el conteo abierto de
    Pinturería.
  - «Contar escaneando» (Alt K) tiene un botón que simula las lecturas.
  - Escenarios: `?new=1`, `?count=empty` y `?lost=1`. Sin conexión cada renglón queda «pendiente».
- **`count-review`:**
  - Muestra las diferencias, una de ellas marcada «Recontar», y «cierra no inventariado».
  - Los que coinciden van plegados.
  - Aparte, los productos con su primer número.
  - Lo no contado se elige con ← →.
  - El botón dice lo que va a pasar: «Cerrar: 5 diferencias» y, si se elige «No hay ninguno», «…, 2 pasan a 0». Escenarios: `?close=fail` y `?race=1`.
- **`count-history`:** la lista se filtra por sector, y la hoja tiene cada renglón con quién lo contó.
  `?k=k8` lo abre.

## Reglas que me parecieron malas para el diseño

- **09 · R1.2 y R6.3, quién ve Fallados.** El kit pide «Ajustar stock» para la pestaña, pero la regla
  dice que la ve cualquiera con sesión. Lo dejé como el kit, que no se toca. Carlos tiene que decidir
  cuál vale.
- **11 · R5.13 en la computadora, «todo a la vista».** La recepción tiene proveedor, foto,
  comprobante con siete importes, renglones de siete columnas y el resumen. En 1366 × 768 no entra
  todo a la vista: hay que bajar. Propongo que la regla diga «en una sola pantalla, con el resumen
  siempre a la vista».
- **11 · R2.3, el precio distinto al de la lista en el renglón.** Con los dos números y además el
  precio con el descuento repartido (R2.7), un renglón puede llevar tres marcas de precio. Propongo
  mostrar el precio con descuento solo en el detalle del total.
- **16 · R4.2, a ciegas también en la búsqueda.** Bien para contar, pero el renglón del producto de
  otro sector ya contado (R4.12) dice cuánto se contó ahí: es un número que se ve mientras se cuenta.
  Lo dejé porque lo pide R4.12. Hay que confirmar que no choca con R4.2.
- **16 · R6.4, «No se contó» de arranque.** Con 8 renglones sin contar, el botón «A todos» queda
  lejos del botón de cerrar. Es fácil cerrar sin mirar lo no contado. Propongo que «Cerrar» avise si
  quedan sin elegir.
- **11 · Para comprar, el redondeo a la caja sin aviso.** Si se escribe 12 y viene de a 10, queda 20.
  Lo muestro con un aviso, pero la regla no dice que se avise.

## Lo que es de otras pantallas

- **De 08 (`supplier`):**
  - El plazo de pago y el CUIT de la ficha del proveedor (11 · «Lo que se agrega»). En
    `supplier-account` el plazo se ve y se cambia, con «Administrar proveedores», porque la pantalla
    8 lo pide, y el enlace «Ver su ficha, sus listas y cómo cobra» lleva a `supplier`.
  - El CUIT leído de la foto no lo puse: va en la ficha.
- **De 07 (`product-detail`):** «viene de a N» y el sector de la ficha. La hoja de stock los muestra
  en su parte.
- **De 06 (`administration`):** los topes (días para «Atrasado», diferencia del total, topes de la
  foto y los siete números de Conteos).
- **De 14:** la deuda en «Cómo va el negocio» y «Pago a proveedor» en la caja.
- **Del celular:** el recorrido de a un renglón de la recepción y el conteo con una mano. Esta vuelta
  es solo computadora.

## Piezas que sumé (el kit no se tocó)

- **`stock/depot.js` (`window.DEPOT`):** los datos y las piezas que comparten las quince pantallas.
  - Las personas, los proveedores, los sectores en el orden en que se recorre el local, y los 33
    productos más 6 de compras.
  - Los pedidos, las compras y los productos del conteo de Sanitarios.
  - La hoja de stock (`openStock`), el diálogo «Hay N» / «Sacar N» (`openAdjust`), la historia
    (`openHistory`) y el elegidor de sector (`pickSector`).
  - Los estados que reescriben la dirección (`urlState`, `permState`).
- **`stock/depot.css`:** lo común del bloque.
  - La barra de búsqueda y filtros (`.dp-bar`), la barra pine de lo elegido o marcado (`.dp-selbar`)
    y los grupos (`.dp-group`).
  - La hoja de stock (`.st-*`), los motivos con número (`.motive`) y la historia (`.hist`).
  - Las vistas previas de WhatsApp y PDF (`.msg-out`, `.pdf-out`), las letras A, B y C (`.abc`) y
    las líneas de importes (`.acc`).
  - Los resultados de búsqueda que se abren debajo (`.results`): el de `sale` vive en `sale.css` y
    no lo cargo.
- **La barra fija de abajo con el resumen y el botón que dice lo que va a pasar** (`.rg-foot`) se usa
  en `receive-goods` y `count-review`.
- **Una hoja más ancha** (`.drawer.kh-wide`, 780 px) para el conteo cerrado: la del kit (460 px) no
  alcanza para seis columnas.
- No hizo falta ningún ícono nuevo: cambié los que no estaban por otros del kit, como `hourglass`
  para «a medio cargar».

## Lo que encontré en el kit

- **Alt + ↑ ↓ no llega a `FB.onKey`:** el marco corta antes. Para mover sectores lo escucho en
  `window`, en la captura.
- **`FB.drawer` tiene un solo ancho.**
- **Los sectores de mis datos no son los textos de sector que usa `sale.js`.** Si se unifican, hay
  que elegir una lista.
