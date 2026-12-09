# Revisión de seguridad del código · 07 · Catálogo (`catalog`), parte a2: las pantallas

## Paso 7: el código

Revisión independiente, como atacante, del código de los commits `cb34467`, `6e06452` y `5b6519b`
(`git diff 92ece95..HEAD`), contra las [reglas de 07](../../chapters/07-catalog/rules.md) (sobre todo
R4.1, R4.2, R6.1 y R6.2), las [pantallas](../../chapters/07-catalog/screens.md), el
[diseño de a2](catalog-app.md) (§ 8, «Seguridad», y la fila «Seguridad» de § 9) y la
[revisión de seguridad del diseño](catalog-app-security-review.md).

Leí del servidor `routes/products.ts`, `routes/changes.ts`, `routes/context.ts`, `rules/views.ts`,
`data/pages.ts`, `index.ts`, las migraciones del catálogo (qué índices tiene la tabla), y lo que cambió
en `price-lists/data/items.ts` (`sourceOf`), `shared/contracts/catalog.ts` y `shared/search/index.ts`
y `built.ts`. De la aplicación, `modules/catalog/` entero (`api.ts`, `schemas.ts`, `pages.ts`,
`products/`, `product/`, `texts.ts`), las vistas de `views/basic/catalog/`, y lo común que tocan o
usan: `platform/view/page.ts` (`useSeen`), `save-choice.ts`, `settled.ts`, `last-seen.ts`,
`mirror/query.ts`, `server/api.ts`, `view/notify.ts`, la tostada, `frame/notices/crash/crash.ts`,
`shell/app.ts` (el arranque y lo que se escucha) y `sign-in/session.ts`. Para el punto 2 leí también
cómo Preact vuelve a poner un `ref` (`preact/src/diff/children.js`).

Corrí:

- las pruebas de la aplicación del catálogo, de las pestañas, de `App.test.tsx` y del índice (16
  archivos, 95 pruebas) y las del servidor del catálogo (8 archivos, 56 pruebas): **pasan todas**;
- `pnpm audit --prod`: **sin fallas conocidas**. Los commits no cambian `package.json` ni
  `pnpm-lock.yaml`: no hay bibliotecas nuevas;
- una medida propia de `positionAfter` (`src/shared/search/index.ts`, desde un archivo fuera del
  repositorio) con 200.000 productos de descripciones de 8 a 12 palabras, la mitad sin precio. Los
  números del punto 1 salen de ahí; son de esta máquina y de datos inventados, así que valen como orden
  de magnitud.

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar lo que una regla reserva.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**No encontré nada que frene.** Lo que pedía la revisión del diseño quedó casi todo hecho (tabla al
final): el modelo deja de mostrar el margen, el costo, el proveedor y «Así se calcula» en el momento en
que se pierde «Ver costos», y lo vuelve a pedir; el identificador de la dirección se valida como UUID
antes de pedir nada; lo que llega del otro dispositivo pasa por los topes del contrato; ↓ apretada pide
una sola ficha; las páginas paran a los 500 renglones; nada del catálogo se guarda en el dispositivo;
la baja (`gone`) y su fecha salen solo con «Ver costos», sin identificador de lista; las marcas se
piden con un esquema estricto y la consulta de los dados de baja escapa `%`, `_` y `\`. No encontré
inyección (SQL ni HTML) ni rutas sin sesión.

Lo más serio es de disponibilidad, y está en el servidor:

1. **Cualquier persona con sesión, aunque no tenga ningún permiso, puede trabar el servidor entero**
   unos 50 segundos por minuto con 120 pedidos de la página siguiente armados a mano: `positionAfter`
   recorre todo lo encontrado calculando la clave de cada producto, unos 0,4 s por pedido con 100.000
   encontrados. Con un producto que se dio de baja mientras tanto, el mismo recorrido falla con `500`
   (punto 1).
2. **La página siguiente que falla se vuelve a pedir sola, sin parar,** mientras el último renglón
   esté a la vista: sin conexión, con `429` o con `500`, la pantalla pide en bucle (punto 2).

Y dos de lo que queda en la pantalla y en el dispositivo, que tiene que mirar Carlos porque chocan con
reglas aprobadas:

3. **Cuando la sesión vence por inactividad, la ficha con el costo sigue en la pantalla, debajo de la
   entrada** (Zócalo 01 · R3.4: «encima de lo que había, sin borrarlo»): quien se sienta después lo lee con
   las herramientas del navegador (punto 3).
4. **La captura de «Algo salió mal» todavía deja ver el margen** por tres lados que no están marcados,
   y el proveedor; y el aviso guardado no se borra si la sesión venció con la aplicación cerrada
   (puntos 4 y 5).

| # | Punto | Gravedad |
|---|---|---|
| 1 | `after` con un producto que no está en lo encontrado: 0,4 s de servidor trabado por pedido, o `500` | Mejora (disponibilidad grave) |
| 2 | La página siguiente que falla se pide en bucle mientras se ve el último renglón | Mejora (disponibilidad) |
| 3 | El costo queda en la pantalla, debajo de la entrada, cuando la sesión vence | Mejora (importante, decide Carlos) |
| 4 | La captura y los pasos dejan ver el margen y el proveedor | Mejora (decide Carlos) |
| 5 | El aviso guardado sobrevive a una sesión que venció con la aplicación cerrada | Mejora |
| 6 | La primera página que llega del otro dispositivo entra casi sin forma | Mejora (menor) |
| 7 | Faltan pruebas que intenten cada ataque de § 9 | Mejora |

## Los puntos

### 1. `after` con un producto que no está en lo encontrado: 0,4 s de servidor trabado por pedido, o `500` — Mejora (disponibilidad grave)

**Dónde:** `src/shared/search/index.ts:154` a `:162` (`positionAfter`), sobre todo `:160`:

```ts
const next = ids.findIndex((other) => keyOf(docs.get(other) as SearchDoc) > key);
```

`keyOf` (`built.ts`) calcula `searchKey(description)` (normalizar, sacar acentos, minúsculas) de **cada**
producto que recorre, en cada pedido. Lo llama `src/server/modules/catalog/routes/products.ts:116`
(`foundPage`) cada vez que `after` trae un identificador que no está en lo encontrado. El límite es el
de buscar: 120 por minuto por persona (`settings.ts`).

**El ataque** (un cajero sin ningún permiso, desde la consola del navegador de su propia sesión: el
`fetch` lleva la cookie y la cabecera del dispositivo la copia de cualquier pedido de la pestaña Red):

1. Pide `GET /api/catalog/products?show=noPrice`. Con el catálogo recién cargado de las listas, casi
   todo está «sin precio»; en mi medida, 100.000 encontrados. El servidor guarda lo encontrado para su
   sesión por un minuto.
2. Busca un producto **con** precio cuya descripción vaya al final del orden (busca «z…» y toma el
   identificador de un renglón). Ese no está en lo encontrado con «Sin precio».
3. Manda 120 veces `GET /api/catalog/products?show=noPrice&after=0:<ese id>`. En cada una el servidor
   reusa lo guardado, `ids.indexOf` no lo encuentra (7 ms) y `findIndex` recorre los 100.000
   calculando la clave de cada uno hasta el final: **0,41 s por pedido** medido, con el hilo único del
   servidor ocupado.
4. 120 × 0,41 s ≈ **50 s de servidor trabado por minuto**, y lo vuelve a hacer cada minuto. Con dos
   personas (o dos cuentas) no queda nada. Mientras tanto no contesta nada: ni la entrada, ni el canal
   del espejo, ni Listas, ni (cuando exista) vender. Una sola línea por minuto queda en Quién hizo qué,
   la del límite, y recién después de los 120.

Además, `docs.get(other)` puede no estar: lo encontrado guardado tiene los productos que había al
buscar, y si una lista dio de baja alguno en ese minuto (o mientras el índice se rearma de a pedazos
con más de 2.000 cambios, que busca en el grande sin saltear los que se fueron), el recorrido llega a
uno que ya no está y falla con `Cannot read properties of undefined (reading 'description')`: el
pedido contesta `500` y queda la traza en el registro. Lo reproduje con el índice solo. Con el uso
normal (E31) es raro, porque el último que se vio casi siempre está en lo guardado; armado a mano sale
siempre que se cumpla lo anterior.

Fuera de seguridad, para la revisión del código: con lo buscado, `found.ids` son los tres grupos de
R3.2 uno detrás del otro, no un solo orden por clave; «el primero que va después de él» puede caer en
el primer grupo aunque el último que se vio fuera del tercero.

**Qué propongo:**

- Que la clave de cada producto se calcule una vez, al ponerlo en el índice (un `Map` id → clave al
  lado de `docs`, que `replace` mantiene), o que `Found` guarde las claves que ya tiene `together`; así
  el recorrido es comparar textos (unos ms con 200.000).
- Saltear los identificadores que ya no están en `docs`, en vez de suponer que están.
- Mejor todavía, no recorrer desde el principio: buscar cerca de `after.at` (la posición que mandó la
  aplicación) hacia adelante, con un tope (por ejemplo, una página o dos); si no lo encuentra, seguir
  desde `after.at`.

**Costo:** unas diez líneas en `index.ts`, una prueba de que no falla con un producto que se fue de
lo encontrado y una meta en `pnpm perf` (`positionAfter` con 200.000, menos de 5 ms).

### 2. La página siguiente que falla se pide en bucle mientras se ve el último renglón — Mejora (disponibilidad)

**Dónde:** `src/app/views/basic/catalog/Products.tsx:93` a `:95` (el `ref` del último renglón es una
función nueva en cada dibujo); `src/app/platform/view/page.ts:83` a `:93` (`useSeen`: cada vez que lo
llaman desconecta el observador y arma uno nuevo); `src/app/modules/catalog/products/use-pages.ts:31`
a `:37` (`ask`: si falla, solo pone `asking` en `false`).

**Lo que pasa** (no hace falta un atacante):

1. Preact vuelve a poner un `ref` cuando cambia la función (`preact/src/diff/children.js`: `if
   (oldVNode.ref != childVNode.ref)`). Como el `ref` del renglón se escribe en el lugar, **cada vez que
   se dibuja la lista** se llama `seen(null)` y `seen(elemento)`, y `useSeen` arma un
   `IntersectionObserver` nuevo.
2. Un observador nuevo siempre avisa una primera vez, con si se ve o no (es como lo define el
   navegador). Si el último renglón está a la vista, avisa «se ve» y el modelo pide la página
   siguiente.
3. La persona llegó al final de la lista (para eso se pide la siguiente) y el pedido falla: se cortó el
   Wi-Fi del celular, el servidor se está reiniciando por una subida a `main` (Caddy contesta `502`, que
   la aplicación toma como sin conexión), contesta `429` o el `500` del punto 1.
4. `ask` hace `setAsking(false)` y vuelve: eso dibuja la lista otra vez, el `ref` se vuelve a poner, el
   observador nuevo avisa «se ve», y sale **otro pedido igual**. Y así sin parar, uno por cuadro o por
   ida y vuelta, mientras la persona no se mueva del final.

**Qué consigue:** sin conexión, el celular gira gastando batería sin que nadie lo vea; con conexión,
cada pantalla así manda decenas de pedidos por segundo: con `429` hasta que pasa el minuto, con `500`
sin fin (y con el punto 1, cada uno cuesta). Rompe la regla de que no hay pedidos automáticos nuevos (§
6 del diseño, constitución III). La prueba de E30 (`products-pages.test.tsx`) no lo ve porque el
observador es de mentira y avisa solo cuando la prueba lo llama.

**Qué propongo:** que el `ref` del último renglón no cambie entre dibujos (un `ref` fijo de la vista,
o que `useSeen` observe el elemento solo si es otro que el de antes); y en el modelo, que una página que
falló no se vuelva a pedir sola: quede «No se pudieron traer más» con «Reintentar», y sin conexión no
se pida. **Costo:** unas líneas en `page.ts`, `Products.tsx` y `use-pages.ts`, y una prueba con el
observador de verdad (o uno de mentira que avise al observar, como el del navegador) y una respuesta
que falla: cuenta que sale un solo pedido.

### 3. El costo queda en la pantalla, debajo de la entrada, cuando la sesión vence — Mejora (importante, decide Carlos)

**Dónde:** `src/app/views/basic/index.tsx` (el marco queda montado con `who` y la entrada se dibuja
encima); `src/app/modules/catalog/products/use-products.ts:31` (`usePermissions` mira solo los
permisos de la persona, no si la sesión está cerrada). Es lo que pide Zócalo 01 · R3.4: «la entrada encima de
lo que había, sin borrarlo».

**El ataque:**

1. Un encargado con «Ver costos» deja la computadora del mostrador con la ficha de un producto abierta:
   el costo, el margen, el proveedor y «Así se calcula», y la lista con el margen de cada renglón.
2. Pasa el tiempo sin uso y la sesión vence (Zócalo 01 · R3.1). Aparece la entrada encima.
3. Un cajero se sienta, aprieta F12 y lee el costo en el HTML de la ficha, o borra el elemento de la
   entrada y la ve entera. No necesita entrar ni tener ningún permiso.

**Qué consigue:** lo que R4.1 reserva a «Ver costos», justo en el caso para el que existe el
vencimiento por inactividad. No es nuevo de 07 (R3.4 vale para toda la aplicación), pero hasta ahora lo
que quedaba debajo no tenía nada reservado por un permiso; con el catálogo y las listas, sí. Pide las
herramientas del navegador, como el punto 6 de la revisión del diseño; por eso no lo pongo como frena.

**Qué propongo:** el modelo ya sabe esconder los costos en el momento en que se pierde el permiso (§
3); que trate la sesión cerrada igual: `costs` en `false` mientras `sessionClosed` tenga un motivo. Si
vuelve a entrar la misma persona, se piden de nuevo (la clave de la lista y la ficha ya cambian con
`costs`) y sigue donde estaba, como dice R3.4; si entra otra, ve lo suyo. Vale lo mismo para las
pantallas de 08. Que Carlos decida si R3.4 lo dice («lo que había, sin lo que pide un permiso»).
**Costo:** una línea en `usePermissions` (y la misma idea en 08) y una prueba: con la ficha abierta, la
sesión se cierra y el costo deja de estar en el HTML.

### 4. La captura y los pasos dejan ver el margen y el proveedor — Mejora (decide Carlos)

**Dónde:** lo marcado `data-private` en las vistas (bien: el costo, el margen de la ficha y de cada
renglón, el precio de cada margen rápido, «Así se calcula», y la tostada, que ya es privada). Lo que
falta:

- `Product.tsx:181` (`product-said`, sin marca): «Lo cambió otra persona recién: ahora dice 45 %»
  (`texts.ts:76`) es el margen;
- `Margin.tsx` (`Quick`): los botones de los márgenes rápidos dicen «45 %» y el elegido está
  `aria-pressed`, que se ve resaltado: si el margen es uno de los rápidos, la captura lo muestra;
- `Margin.tsx` (`Other`): lo escrito en «Otro margen» va en la captura (html-to-image copia el valor
  de las cajas);
- los pasos: un margen rápido sin costo (sin precio adentro) no lleva nada marcado y queda «Tocó
  «45 %»»; el proveedor es un botón sin marca: «Tocó «Ferretería Norte»», y su nombre sale en la
  captura.

**El ataque:** el mismo del punto 6 de la revisión del diseño: el aviso de quien tiene «Ver costos»
queda en el dispositivo (o lo verá quien revise los errores cuando exista Mejoras y errores), y con el
margen y el precio de venta, que se ve, sale el costo. El proveedor de cada producto también lo
reserva R4.1.

**Qué propongo:** marcar `product-said`, la caja de «Otro margen» y el nombre del proveedor; en los
márgenes rápidos, que el resaltado del elegido no salga en la captura (marcar el grupo entero, o que la
captura no copie `aria-pressed`), y que todo botón dentro de la sección del margen no vaya a los pasos.
Que Carlos diga si el nombre del proveedor también se tapa (el diseño dice «los importes»; R4.1 reserva
también los proveedores, y las pantallas de 08 los muestran sin tapar). **Costo:** unas marcas en
`Product.tsx` y `Margin.tsx` y una prueba que arma la captura (o el filtro) con la ficha abierta y
mira que no quede ningún texto con «%» ni el proveedor.

### 5. El aviso guardado sobrevive a una sesión que venció con la aplicación cerrada — Mejora

**Dónde:** `src/app/shell/app.ts:118` a `:125` (lo que se escucha borra el aviso cuando
`sessionClosed` toma un motivo); `:79` (`boot`: si al abrir el servidor dice que no hay nadie, llama a
`confirmed(undefined)` y no pone `sessionClosed`); `sign-in/session.ts` (`confirmed`, que no borra el
aviso).

**Lo que pasa:**

1. El encargado con «Ver costos» toca «Avisar y seguir» en la ficha: el aviso queda en `localStorage`
   (`crash-report`), con los pasos y la captura (con lo que el punto 4 no tapa).
2. Cierra la pestaña o apaga la computadora sin tocar «Salir». Durante la noche la sesión vence.
3. A la mañana, el cajero abre la aplicación: `/api/start` contesta sin persona, `boot` borra la sesión
   guardada y muestra la entrada, pero `sessionClosed` nunca toma un motivo y el aviso sigue ahí. Lo
   lee con F12, o se manda a su nombre cuando exista Mejoras y errores.

Lo que se agregó cubre el caso de la sesión que se cierra con la aplicación abierta (la prueba de
`App.test.tsx`), que es el menos común en una computadora de mostrador.

**Qué propongo:** borrar el aviso también cuando el arranque encuentra que la sesión guardada ya no
vale (en `confirmed(undefined)` habiendo una guardada, o en `boot`), y cuando entra otra persona
(`enter`, junto a `discardWork`). **Costo:** dos líneas y una prueba: aviso guardado, `/api/start` sin
persona, el aviso ya no está.

### 6. La primera página que llega del otro dispositivo entra casi sin forma — Mejora (menor)

**Dónde:** `src/app/modules/catalog/schemas.ts:14` (`page`: solo mira que `products` sea un arreglo).
La revisión del diseño (punto 5) pedía la respuesta con `ProductsPage` y `ProductRow` estrictos.

**Lo que pasa:** el espejo une solo dispositivos de la misma persona (Zócalo 03 · R1.1), así que para mandar
algo armado hay que tener el otro dispositivo de esa persona, que ya tiene su sesión. Con eso, un
renglón con `sale: "x"` hace que `priceText(BigInt(row.sale))` (`products/lines.ts`) tire un error al
dibujar, y la pantalla cae en «Algo salió mal» cada vez que se abre Catálogo mientras ese valor siga en
el espejo. No da acceso a nada; es tirar la pantalla del propio dueño. Lo que no pasa: un margen
llegado por el espejo a quien no tiene «Ver costos» no se ve, porque `rowLines` mira el permiso de
ahora (lo leí; no hay prueba, punto 7).

**Qué propongo:** un esquema de la página con los campos que se dibujan (`id` UUID, textos con tope,
`sale` y `cost` como dígitos, `state` de su lista, `total`, `noPrice` y `stepCents` números, `next`
con tope). **Costo:** unas líneas en `schemas.ts` y dos casos más en `schemas.test.ts`.

### 7. Faltan pruebas que intenten cada ataque de § 9 — Mejora

La fila «Seguridad» de § 9 nombra seis; están tres enteras (`security.test.tsx`: quitar «Ver costos»
con la ficha abierta, ↓ apretada, lo buscado con el tope; `mirror.test.tsx`: lo que llega pasado de
los topes) y una por el costado (el identificador que no es UUID, en `slot.test.tsx`, con la pantalla
de mentira: mira que no hay ninguno elegido, no que no sale ningún pedido). Faltan:

- **la captura sin importes**: ninguna prueba del catálogo mira `data-private` ni la captura (punto 4);
- **quitar «Ver costos» con la lista en gris** (sin conexión, lo último que se vio) y con un producto
  cambiado guardado: la prueba de hoy mira la ficha;
- **un renglón con margen llegado por el espejo** a quien no tiene «Ver costos» (punto 6);
- en el servidor: `brands` con `q` de 81 letras (`400`), `after` mal formado (`5`, `5:x`,
  `5:<uuid>:x`, un JSON roto con «Dados de baja»): `400`, y `after` con un producto que no está en lo
  encontrado y otro que ya se fue (punto 1);
- la página siguiente que falla con el último renglón a la vista (punto 2) y el aviso guardado al
  abrir con la sesión vencida (punto 5).

**Costo:** unas pruebas, del tamaño de las de `security.test.tsx`.

## Lo que pidió la revisión del diseño

| Punto del paso 4 | Cómo quedó |
|---|---|
| 1. Los costos que ya se ven, al perder «Ver costos» | Hecho: `usePermissions` mira el permiso de ahora; la lista, la ficha y el precio de cada margen rápido se esconden enseguida; la clave de la lista lleva `costs` (se pide de nuevo y se descarta lo cambiado); la ficha se pide de nuevo; lo último que se vio es por persona y en memoria. Con prueba de la ficha (falta la de la lista en gris, punto 7). Queda la sesión vencida (punto 3) |
| 2. El modo del espejo | Hecho: la primera página en `forward`; las siguientes y la ficha, de cada dispositivo; las marcas, sin espejo |
| 3. ↑ ↓ y el límite por persona | Hecho: la ficha, quieta 150 ms en cada dispositivo; ↑ ↓ y el espejo reemplazan el paso del historial; `429` con su texto en los cambios. Con prueba |
| 4. Las páginas sin tope | Hecho: 500 renglones solos, después «Ver más»; solo la primera viaja por el espejo. Pero falla en bucle (punto 2) |
| 5. Lo que entra | Hecho: la dirección con UUID (`pages.ts`), lo espejado y lo escrito con los topes del contrato, `brandsQuery` estricto. La primera página, casi sin forma (punto 6) |
| 6. La captura y los pasos | Hecho a medias: los importes marcados y el aviso borrado al cerrarse la sesión con la aplicación abierta; quedan el margen y el proveedor (punto 4) y la sesión que venció cerrada (punto 5) |
| 7. `discontinuedSince` | Mejor que lo pedido: `gone` (por qué y la fecha), solo con «Ver costos», sin identificador de lista; sin él, solo «Dado de baja». Con prueba del servidor |
| 8. Las marcas | Hecho: con `q`, de un arreglo ordenado con búsqueda binaria que se rearma solo si cambió una marca; las de los dados de baja, de la base, con `%`, `_` y `\` escapados. Falta la prueba de `q` largo (punto 7) |
| 9. Lo cambiado y «Deshacer» | Hecho: lo cambiado vive en el estado de la pantalla y se va con ella o al cambiar la búsqueda o el permiso; «Deshacer» dura 5 s en la tostada (privada) |
| 10. Las pruebas de ataque | A medias (punto 7) |

## Lo que miré y no encontré nada

- **Entrar sin permiso:** a2 no suma formas de entrar. Las tres lecturas (`products`, `products/:id`,
  `brands`) piden sesión y su límite por persona; los cambios, su permiso en el servidor, como en a1.
- **Permisos en las respuestas:** la ficha manda `supplier`, `basis`, `raw` y `gone` solo con «Ver
  costos», y `quickMargins` solo con «Cambiar márgenes», que incluye «Ver costos»
  (`permissions.ts`). La respuesta de un cambio y la del `409` salen de `rowOf` con los permisos de
  quien pide; suman solo el paso del redondeo, que es de Administración y no es secreto.
  `discontinuedTotal` es cuántos dados de baja hay: lo ve cualquiera con sesión, como el catálogo.
- **Lo ajeno por un identificador:** el catálogo es uno para todo el local. El identificador de la
  ficha y el de `after` se validan como UUID en el servidor y en la aplicación; uno que no existe en
  `after` sigue desde la posición, sin error. Los enlaces al proveedor y a la lista se arman con lo que
  manda el servidor y llevan a pantallas que piden «Ver costos» en el servidor.
- **Inyección SQL:** las consultas nuevas (`discontinuedCount`, `discontinuedBrands`, `sourceOf`) van
  con parámetros; el `like` escapa sus comodines y el límite es un número fijo. La zona horaria de
  `sourceOf` sale de la configuración, no del pedido.
- **HTML:** todo lo que viene del servidor o del otro dispositivo se muestra como texto con Preact; no
  hay `dangerouslySetInnerHTML` ni enlaces armados con texto.
- **Costo de las consultas nuevas:** contar los dados de baja y sus marcas recorre la parte
  `discontinued` del índice `(discontinued, search_key, id)` y la tabla; con el límite de 120 por
  minuto no preocupa. Las marcas de los que siguen, en memoria, sin consultas.
- **El dispositivo:** el catálogo no usa `localStorage` ni IndexedDB; lo último que se vio vive en
  memoria, por persona (`last-seen.ts`, un `WeakMap` por el objeto de la persona).
- **Pedidos desde otros sitios, la página dentro de otra, terceros:** sin cambios: los `GET` no llevan
  la cookie desde otro sitio ni la cabecera del dispositivo; los cambios son `POST` JSON con `Origin`;
  Caddy y la CSP no cambian; a2 no baja nada de afuera.
- **«Deshacer» con otra persona:** la tostada dura 5 s y no sobrevive a una entrada nueva en la
  práctica; lo que manda va con la sesión de ese momento y el servidor mira su permiso y el `before`.
- **Sin conexión:** nada se cambia sin conexión (`touchable` exige conexión) y nada va a la cola de 15:
  no hay hora ni persona que falsear.
- **Auditoría:** a2 no suma cambios; los cambios y los límites ya los anota a1 (el límite, una vez por
  ventana, así el bucle del punto 2 no llena Quién hizo qué).
- **Datos personales y secretos:** ninguno nuevo; nada sale a terceros. Los commits no tocan el `.env`,
  Caddy ni el compose.
- **Dependencias:** ninguna nueva; `pnpm audit --prod`, sin fallas conocidas.
