# Notas del bloque «catálogo y listas» (v1, computadora)

Pantallas hechas, del inventario de los capítulos 07 y 08: `products` (con `product-detail` al lado),
`duplicates` (con `merge-products` adentro), `price-lists` (con `upload-price-list` adentro),
`price-list-review` (con `reader-chat` adentro), `supplier` (con `supplier-offers` adentro) y
`own-list`. Adentro de la ficha también están `unmerge-product`, `product-history`,
`photo-request` (03 · 3) y `stock-adjust` (09 · 3). Cada carpeta tiene su `screenshot.png` y abre
sola, con rutas relativas y sin internet.

**Para que se pueda navegar**, `desktop/ready.js` tiene que sumar estos seis ids: `products`,
`duplicates`, `price-lists`, `price-list-review`, `supplier` y `own-list`. No lo toqué. Mientras no
estén, las pestañas de Catálogo y las migas dicen «todavía no está en esta maqueta». Los enlaces
entre mis pantallas (abrir un proveedor, «Ver qué cambia», «Ver su ficha») son directos y andan igual.

Lo que quedó afuera:

- `readers` (08 · 5): lo hizo el bloque de administración.
- `photo-search` (07 · 7): es solo del celular.
- `free-items` («Ítems libres»): lo hace quien hace Vender.

Hoy es martes 8 de diciembre de 2026. Entró Lucía Ferreyra (Administrador). Con «Estados» → «Quién
entró» → Vendedor se ve cada pantalla sin permisos: sin costos, sin Duplicados, sin subir listas.
Cada pantalla suma sus casos al panel «Estados». También se pueden abrir por la dirección.

## Qué mirar en cada pantalla

### Productos y la ficha (`products/`)

- **La lista con la ficha al lado.** La ficha no tapa la búsqueda: ↑ ↓ cambian de producto sin
  sacar el cursor del buscador.
  - La búsqueda tolera un error de tipeo y pone primero lo que coincide por código.
  - Un producto que se cambió se queda en su lugar aunque deje de cumplir el filtro.
- **Los casos de la ficha** se eligen en «Estados» → «La ficha» o con `?p=`:
  - unido con 3 proveedores (`plugs`);
  - en oferta y con apartados (`paint`);
  - en dólares (`drill`; con `&rate=none`, sin cotización);
  - dado de baja con stock (`holesaw`);
  - sin contar (`tape`);
  - sin precio (`teflon`);
  - un combo (`kit`) y un servicio (`key`);
  - nuevo, sin historia (`wrench2`).
- **El precio y el margen.**
  - Los cinco márgenes rápidos son Alt 1 a 5, cada uno con su precio al lado.
  - «Otro» es Alt M.
  - «Así se calcula» viene abierto y muestra la cuenta entera: lista, IVA incluido, descuentos,
    oferta, cotización, margen, IVA y redondeo.
- **Los proveedores.** Cada uno muestra su costo, la fecha de su lista y si está en uso, si se eligió
  a mano o si es una lista vieja (+90 días). Elegido a mano, aparece «Pasar a X» o «Volver al más
  barato».
- **Guardar un cambio.** Pasa al tocarlo, con «Deshacer» (Alt H). Con «Estados» → «Al guardar un
  cambio» se ven los casos:
  - otra persona lo cambió;
  - se está aplicando una lista;
  - no se pudo guardar;
  - te quitaron el permiso.
- **La foto.**
  - «Archivo»: se elige, se arrastra sobre la ficha o se pega con Ctrl + V.
  - «Con el celular» abre la franja de 03 · 3, con sus fases. Con «Estados» → «La foto del celular»
    se ve cuando se corta.
- **Stock.** «Hay N» (Alt Y) y «Sacar N» (Alt S) abren el diálogo de 09 · 3, con el motivo. Ahí
  mismo están el sector, el mínimo y «Viene de a N».
- **Unir con…** (Alt N), **Separar** (Alt 8, en un unido), **Historia** (Alt T, con el gráfico del
  precio) y **Armar un combo** (Alt B).
- **Escanear** (Alt E) busca por código. Si el código es de un dado de baja sin stock, lo dice con
  «Ver su ficha». Probar con `7790001000147`.

### Duplicados (`duplicates/`) y Unir

- **La pantalla.** A la izquierda, la lista de sugerencias, las más seguras primero, con el filtro
  por motivo (Alt F los recorre). A la derecha, los dos productos lado a lado: lo distinto en ámbar y
  lo igual en gris.
- **Las respuestas.**
  - M «Es el mismo» abre Unir.
  - D «Son distintos» se puede deshacer.
  - P «Después» manda la sugerencia al final.
- **«Buscar duplicados»** (Alt B) muestra el avance y «Cancelar».
- **Los casos de «Estados»:**
  - la IA en cada uno de sus motivos (tope, sin clave, sin crédito, Claude no contesta, apagada);
  - sin sugerencias;
  - «Ya la resolvió otra persona»;
  - otra persona buscando;
  - no se puede unir porque se aplica una lista.
- **Unir** (diálogo grande).
  - ← → eligen el principal. «Lo que va a pasar» cambia al instante: lo que queda y lo que se
    descarta, el stock, el sector, el IVA, los proveedores, cuál queda en uso y el precio que resulta.
  - El botón dice lo que hace. Si no se puede unir, en su lugar dice por qué. Por ejemplo, los
    clavos por kilo y por paquete (`nails` y `nails2`) tienen distinta unidad, con un acceso a cada
    ficha.

### Listas (`price-lists/`) y Subir una lista

- **Arriba, los números que filtran:** en espera, no se pudo leer y con una pregunta (Alt 1 a 3).
  Aparte, «Dados de baja» (Alt J), con «Reactivar».
- **Cada proveedor** muestra su contacto, su última lista y lo pendiente, con su acción:
  - «Ver qué cambia»;
  - «Probar de nuevo con la IA»;
  - «Contestarle a la IA».
- **Subir una lista** (Alt S, o soltando el archivo sobre la pantalla) abre un diálogo corto. Lo que
  sube sigue en una bandeja abajo a la derecha, y se sigue trabajando.
  - El diálogo trae **archivos de ejemplo** para probar cada caso de R4, porque una maqueta no
    lee planillas: la reconoce el lector, «¿Es de…?», sin proveedor, formato nuevo con la IA,
    otra lista aplicándose, planilla enorme, PDF escaneado, foto y más de 30 MB.
  - En la bandeja se ven la planilla leyéndose fila por fila (la escena de «El estante»), el
    proveedor con «Cambiar», «Lista completa» o «Solo cambios» y que reemplaza a la que esperaba.
  - **«Proveedor nuevo»** (Alt N) rechaza un nombre repetido en el lugar. Con «Ferretera Sur», que
    está dado de baja, ofrece «Reactivar».

### Ver qué cambia (`price-list-review/`) y el chat

- **El encabezado** dice de quién es la lista, de qué fecha y si es completa o de solo cambios, y
  quién la subió.
- **Los números** filtran el detalle (Alt 1 a 6), y «Para revisar» va arriba de todo. Enter, o un
  clic sobre el costo nuevo, abre la cuenta.
- **El detalle** se baja de a 50 (Alt M).
- **El botón dice lo que pasa:** «Aplicar: 4 nuevos, 31 costos, 2 bajas». Mientras aplica se ve el
  avance, con «Cancelar» (Alt C). Al terminar muestra el resultado y ofrece «Ponerles precio a los
  nuevos».
- **Los casos de «Estados»:**
  - Ribera: solo cambios, lector nuevo y ofertas, con «Decile a la IA qué leyó mal» (Alt L), que
    abre el chat;
  - Delta en dólares (con `&rate=none`, «Falta cargar la cotización del dólar» en lugar del botón);
  - Sanitarios: la primera lista, todo nuevo;
  - da de baja más del 20 %;
  - es más vieja que la aplicada;
  - falla al aplicar;
  - otra persona ya la aplica.
- **El chat** es una hoja al costado.
  - Enter manda y Mayús + Enter baja de renglón. El contador va hasta 2.000 letras.
  - Con «Estados» → «El chat con la IA» se ve deshabilitado por cada motivo, o sin el permiso de
    contestar.

### El proveedor (`supplier/`, `?s=bul`) y Ofertas

- **Las cinco partes** van con Alt 1 a 5: Datos, Cómo cobra, Listas, Productos y Ofertas. El
  Vendedor solo ve Datos.
- **Datos.** Se guarda al salir de cada campo, con «Deshacer». El CUIT, el correo y el nombre
  repetido se validan en el lugar. «Dar de baja» (Alt D) muestra antes cuántos productos pierden su
  costo y cuántos quedan dados de baja.
- **Cómo cobra.**
  - Moneda, IVA incluido, descuentos, IVA de arranque y qué pasa al cambiarlo.
  - Al costado, la cuenta de un producto de verdad, que cambia al instante.
  - Agregar un descuento es Alt A. Alt + ↑ ↓ cambian el orden del que tiene el cursor.
  - Con «Recalcular», antes se confirma «Cambiar 1.231 costos».
- **Listas.** Todas, con su estado, su archivo, quién la subió y quién la aplicó.
- **Productos.** Buscador, la cuenta de cada costo y «Dados de baja» aparte (Alt J).
- **Ofertas.**
  - Vigentes, y aparte terminadas y anuladas.
  - «Cargar una oferta» (Alt C) es para un producto o una marca. Avisa si el producto ya tiene la de
    su marca y confirma con «Poner en oferta 207 productos».
  - Cada oferta vigente tiene «Cambiar» y «Anular».
- **Los casos de «Estados»:** cada proveedor (Ferretera Sur dado de baja, Delta en dólares,
  Sanitarios sin listas) y «Se está aplicando una lista», que no deja dar de baja.

### La lista propia (`own-list/`)

Es la misma pantalla del proveedor, con estas diferencias:

- sin CUIT, vendedor, teléfono, correo ni «Dar de baja», y el nombre no se cambia;
- «Bajar la planilla modelo» (Alt P), con sus columnas a la vista;
- en Productos, los servicios marcados, con su precio de venta.

Con «Estados» → «Vacía» se ve cómo empieza.

## Reglas que me parecieron malas (las respeté igual)

- **F1 para «Así se calcula» (07)** contradice 00 · R2.8, que no quiere teclas de función. Dejé las
  dos: Alt A y la marca «F1». Hay que elegir una.
- **La ficha tiene unas 30 teclas Alt** (márgenes, foto, proveedores, stock, unir, historia…).
  Cumple «todo con teclado», pero nadie las va a aprender. Propondría que la ficha tenga su propio
  ↑ ↓ por secciones y menos letras.
- **Al unir desde Duplicados se abre la ficha del unido (R12.11)** y eso saca a la persona de la cola
  de sugerencias. Lo hice así: va a Productos con la ficha abierta, «Deshacer» y «Ir a Duplicados».
  Para revisar 30 sugerencias seguidas, sería mejor quedarse en la cola.
- **Los descuentos «en orden» (08 · R3.2)** y el atajo para reordenarlos no cambian nada: los
  porcentajes encadenados dan lo mismo en cualquier orden (25 % y 5 % o 5 % y 25 %). La maqueta
  lo dice al reordenar. Solo tendría sentido con descuentos en pesos fijos.
- **«Al terminar de leer, se pasa a ver qué cambia» (08 · 2)** choca con subir varias listas y seguir
  trabajando (R4.10): un salto de pantalla mientras se hace otra cosa. Puse una cuenta de 3
  segundos con «Quedarme acá».
- **«Dar de baja con sus 12 productos» (R2.4)** nombra los que quedan dados de baja. Pero los que
  pierden su costo son más, y en la Bulonera son casi los mismos (1.230 de 1.231): el botón asusta y
  se lee distinto según quién. El diálogo dice los dos números.
- **«El botón dice lo que hace» en Unir** («Unir: queda Tarugo S8, con 34 un.») se rompe con
  descripciones largas. Lo corto a 34 letras.
- **El «promedio» de cambio de costo (R6.2)** incluye los de «Para revisar»: con un +312 % mal leído,
  el promedio da +11,8 % en vez de +7 %. Mejor sin ellos.
- **La lista propia tiene «Cómo cobra» y «Ofertas»** porque la regla dice «la pantalla del
  proveedor, con estas diferencias» y no las saca. Descuentos y ofertas en lo propio no parecen
  tener sentido.
- **Las ids de adentro** (`product-detail`, `merge-products`, `stock-adjust`…) no tienen carpeta, y
  el marco solo navega a carpetas. Se abren por la dirección (`?p=`, `?part=offers`) o desde su
  pantalla.
- **El kit pone el número de «Duplicados» fijo en 3.** Duplicados lo corrige con el de verdad (6).
  Las demás pantallas siguen diciendo 3.

## Piezas que sumé (el kit no se tocó)

- **`products/catalog-data.js` (`window.CAT`)**: el catálogo y los proveedores que comparten mis seis
  pantallas.
  - Las cuentas de verdad: el costo de 08 · R3.3 (con oferta y dólares), el proveedor en uso de
    07 · R10 y el precio de 07 · R2.2.
  - Suma 14 íconos de Lucide 0.460 que el kit no tenía, sin tocar `common/icons.js`: upload,
    file-spreadsheet, merge, bot, mail, trending-down, dollar-sign, arrow-up, arrow-down,
    maximize-2, equal-not, equal, map-pin y file-question. Convendría pasarlos al kit.
- **`FB.openMerge` y `FB.mergeApply`** (`duplicates/merge.js` y `merge.css`): Unir, que usan
  Duplicados y la ficha.
- **`FB.openStockAdjust`** (en `products.js`): «Hay N» y «Sacar N», para que Depósito pueda abrir el
  mismo diálogo.
- **`FB.openUpload`, `FB.pickSupplier`, `FB.newSupplier` y `FB.dropUpload`**
  (`price-lists/upload.js` y `upload.css`): subir una lista con su bandeja, elegir un proveedor y
  darlo de alta. Los usan Listas, el proveedor y la lista propia.
- **`FB.openReaderChat`** (`price-list-review/reader-chat.js`): el chat con la IA, que se abre desde
  la bandeja, Listas, el proveedor y Ver qué cambia.
- **Permisos que no estaban en la lista del kit:** `manageSuppliers` («Administrar proveedores») y
  `chatAi` («Chatear con la IA»). El Administrador los tiene por «*»; el Vendedor, no.
- **`supplier/supplier.js`** sirve a las dos pantallas: con `data-screen="own-list"` es la lista
  propia.
- **Lo que entiende cada pantalla en la dirección:**
  - Productos: `?p=`, `?save=`, `?phone=`, `?rate=none`, `?merged=`;
  - Duplicados: `?ai=`, `?dups=none`, `?race=1`, `?search=other`, `?merge=applying`;
  - Ver qué cambia: `?list=` (`new&s=&kind=&file=`), `?case=mass|older` y `?apply=fail|race`;
  - Listas, el proveedor y la lista propia: `?chat=`;
  - el proveedor: `?s=`, `?part=`, `?applying=1`;
  - la lista propia: `?own=empty`;
  - Listas: `?sup=none`.
