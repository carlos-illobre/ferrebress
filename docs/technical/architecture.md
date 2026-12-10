# Arquitectura

Cómo está armado el sistema por dentro. El porqué de cada decisión está en los
[ADR](adr/README.md); el diseño de cada módulo, en [modules/](modules/README.md); los pedidos que
la aplicación hace sola y lo que gastan de los datos del celular, en
[mobile-data.md](mobile-data.md). Esta página no tiene reglas del negocio: esas están en los
[capítulos](../chapters/README.md).

**La arquitectura genérica es la de Zócalo** ([su arquitectura](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/architecture.md)), como está en su `main`:
Zócalo está en pausa (ADR-025). **Ferrebress es un monolito:** todo el código, también el de la
plataforma y los módulos de los capítulos de Zócalo (00 a 06, y los de Ferrebress 12, 15, 17 y 19),
vive y se programa acá, y esta página lo describe entero. Lo propio de Ferrebress es lo que nombra a
la ferretería: los precios en `src/shared/`, sus módulos, las fotos de los productos, el índice para
buscar productos y sus ADR (021 a 023). Un control mantiene lo genérico sin nada de la ferretería
(«Lo genérico y lo de la ferretería», abajo), para que un módulo pase a Zócalo sin rehacerlo el día
que otra aplicación lo necesite.

## Las piezas

```
                    ┌──────────────────────────────┐
  celular ─┐        │  proxy de la máquina (HTTPS, │
           ├─HTTPS─▶│  certificado, un dominio por │
  compu  ──┘        │  aplicación)                 │
                    └──────────────┬───────────────┘
                                   │ puerto local
                    ┌──────────────▼───────────────┐
                    │  Caddy (sirve la aplicación, │
                    │  cabeceras, /api al servidor)│
                    └──────────────┬───────────────┘
     ▲                             │
     │ conexión directa            ▼
     │ (Wi-Fi del local)   ┌───────────────┐    ┌──────────────┐
     └─────────────────────│  server (Node)│───▶│ PostgreSQL   │  el presente
                           │  un proceso,  │    └──────────────┘
                           │  un módulo por│    ┌──────────────┐
                           │  capítulo     │───▶│ SQLite       │  la auditoría
                           └───────┬───────┘    └──────────────┘
                                   │ red interna    ┌──────────────┐
                                   └───────────────▶│ images       │  achica las fotos
                                                    └──────────────┘
```

Cuatro contenedores: Caddy, el servidor, PostgreSQL e `images`, que achica las fotos que llegan de
afuera sin ver la base, los archivos, las claves ni internet (ADR-023). La auditoría es un archivo del servidor. El
proxy de la máquina no es parte de Ferrebress: lo comparten las aplicaciones de la VM, y Ferrebress
le agrega un archivo con sus dominios (ADR-011).

## Una instalación por ferretería

Cada ferretería tiene su propio servidor, en la nube, a nombre de ella: sus contenedores, su base, su
auditoría y sus archivos. Nada se comparte entre ferreterías y los datos no dicen de qué ferretería
son. Todas corren la misma imagen, que se actualiza sola fuera del horario del local, con vuelta
atrás; un control central sabe que cada una está viva y con qué versión, y las copias son
automáticas. **Cada servidor tiene todo instalado:** no hay extensiones ni catálogo en esta etapa, y lo
que era una extensión es un permiso de rol (02 · R9), que el servidor controla en cada pedido como
cualquier otro (Zócalo 02 · R7.6). El porqué, en ADR-024.

## El código

```
src/
├── shared/          TypeScript puro que usan el servidor y la aplicación
│   ├── pricing/     costo, margen, precio, redondeo y su explicación
│   ├── money/       pesos y cantidades
│   ├── payments/    los medios de pago: varios medios, lo que falta, el vuelto, el recargo
│   ├── contracts/   la forma de lo que entra y sale por la API, por módulo; y, por módulo, lo que
│   │                registra en lo genérico: permissions/, settings/, anomalies/
│   └── assembly/    de la ferretería: junta lo que registró cada módulo (el catálogo de permisos,
│                    los roles fijos, los ajustes, los tipos de anomalía) para los dos main.ts
├── server/
│   ├── main.ts      arma el servidor: registra cada módulo
│   ├── platform/    tecnología sin negocio: storage/ (db, audit/, files), device, http, session,
│   │                permissions, events, realtime, config, clock, workers/ (el grupo de procesos)
│   │                e images/ (achicar imágenes; su contenedor, ADR-023)
│   ├── adapters/    lo que habla con un proveedor que se puede cambiar; cumple una interfaz
│   │                que define el módulo que lo usa
│   └── modules/<module>/
└── app/             la lógica, sin dibujo, y aparte las vistas que la dibujan (ADR-019)
    ├── main.ts      arranca la plataforma, elige la vista y la monta
    ├── platform/    tecnología sin negocio ni dibujo: api, realtime, peer, mirror, storage,
    │                offline, camera, router, clock, meter, images (las imágenes en memoria);
    │                view/ es el contrato de las vistas
    ├── keyboard/    el teclado, en dos capas que se ponen o se sacan: shortcuts/ (los atajos, con
    │                su mapa de teclas) y navigation/ (las reglas de las flechas, Enter y Esc, iguales para
    │                toda la aplicación, con su mapa)
    ├── shell/       la lógica de la aplicación entera: arrancar, la sesión, qué pantalla va
    ├── modules/<module>/  la lógica de cada módulo y el modelo de cada pantalla
    ├── assembly/    de la ferretería: las partes del menú con sus pestañas, permisos y números
    └── views/<view>/      una vista: su composición, sus piezas (ui/), sus estilos (styles/) y
                           las pantallas de cada módulo. La 1.5 es views/v15/ (ADR-026)
```

`src/` no tiene reglas que no estén en `docs/`. Cada módulo puede tener un `README.md` corto que
explique su código y enlace su diseño en `docs/technical/modules/`.

Fuera de `src/`:

```
packages/<layer>/    la parte general de cada capa enchufable, sin nada de Ferrebress, como un
                     paquete del espacio de trabajo (ADR-020): hoy, keyboard/
```

```
docs/manual/         el manual (su contenido, no su código): la lista de capítulos, un archivo
                     por capítulo y media/ con las capturas y los clips
tools/               los controles de pnpm check; tools/manual/ es el lector que arma el manual
tests/               las pruebas de punta a punta (e2e/), las de captura (screens/) y el programa
                     que saca las capturas y los clips del manual (manual/)
deploy/              Caddy, los Dockerfile y el compose
```

**El manual** se arma con la aplicación: el lector de `tools/manual/` lee `docs/manual/` y deja
archivos fijos en `/manual/` del armado, con el código de su pantalla. Caddy sirve `/manual/*` aparte
de `/assets/`, sin guardarse (`no-store`), y el service worker no lo guarda ([diseño del
manual](modules/manual.md)).

## Un módulo del servidor

Siempre los mismos archivos, así quien abrió uno sabe dónde está cada cosa en todos:

| Archivo | Qué hace | Qué no hace |
|---|---|---|
| `index.ts` | La fachada: lo único que pueden usar los otros módulos, y el registro del módulo (rutas, permisos, eventos que escucha) | No tiene lógica propia |
| `routes.ts` | La entrada HTTP: declara sus pasos comunes (leer y validar el cuerpo, el límite de pedidos), mira el permiso, llama a la regla y responde | No decide nada del negocio ni toca la base |
| `rules.ts` | La regla del negocio: qué se puede, qué se calcula, en qué orden | No importa tecnología: ni el framework web ni la base |
| `data.ts` | Las consultas a las tablas de su esquema, siempre en lote | No decide: guarda y lee lo que le piden |
| `events.ts` | Los eventos que publica, con su texto para la auditoría | |
| `migrations/` | Las migraciones de su esquema | |
| `tables.generated.ts` | Los tipos de las tablas de su esquema, que `pnpm db:types` genera desde las migraciones (ADR-018); `data.ts` toma de ahí los que usa | No se edita a mano |

Si un archivo crece, se parte por responsabilidad con el mismo nombre en plural de carpeta
(`rules/charge.ts`, `rules/void.ts`).

**Los pasos comunes de una ruta** están en `platform/guards.ts`, iguales para cualquier módulo:
leer y validar el cuerpo (`readBody`), frenar por límite de pedidos con las claves de la dirección
y del dispositivo (`limit`, que anota en la auditoría una vez por ventana) y anotar en la
auditoría con lo que trae el pedido (`record`), o una sola vez por ventana y por clave, para un
rechazo que se repite (`recordOnce`). La ruta los declara antes de lo suyo
(`http.post(ruta, cuerpo.step, limit(…), manejador)`), así queda solo con su regla. Lo que
depende de la regla (un límite por cuenta después de verificar quién es, uno que vale solo en un
caso) se llama desde adentro con `throttle`.

**Una transacción que publica eventos** se abre con `events.transaction(db, …)`: lo que devuelven
los módulos que reaccionan corre recién al confirmarla, y si se deshace, no corre.

**El nombre del producto** está en un solo lugar, `src/shared/contracts/product.ts`: la cabecera de
cada respuesta, lo que la aplicación guarda en el dispositivo y el nombre de la huella salen de
ahí. Los códigos de error de la plataforma están aparte de los de cada módulo
(`src/shared/contracts/errors.ts`). Así la base no tiene nada de Ferrebress adentro y podría
usarse en otro proyecto.

La dirección es siempre `routes → rules → data`. Entre módulos, solo por `index.ts`, sin ciclos.
Una transacción puede abarcar varios módulos: quien la abre se la pasa a la fachada del otro, que
escribe solo sus tablas (ADR-001).

## Un módulo de la aplicación

La lógica y la vista están separadas (ADR-019): el módulo no dibuja nada, y cada vista dibuja sus
pantallas con los modelos del módulo.

| Archivo | Qué hace |
|---|---|
| `index.ts` | La fachada para los demás módulos y el arranque: el registro (sus rutas, su lugar en el menú, lo que baja para trabajar sin conexión), liviana |
| `model.ts` | La fachada para las vistas: los modelos, los textos y las cuentas que muestran; se baja con la pantalla |
| `api.ts` | Las llamadas al servidor del módulo, una sola vez |
| `state.ts` | La máquina de estados del proceso (la venta en curso, el ingreso): acciones con nombre y un reductor puro |
| `rules.ts` | Las reglas puras de la aplicación, si las hay |
| `texts.ts` | Los textos en castellano, con su forma corta, la que se ve, y la larga, la de su ayuda «?», iguales en la computadora y en el celular (Zócalo 00 · R3.1, R3.2) |
| `shortcuts/<screen>.ts` | Los atajos de una pantalla: sus comandos sobre el modelo, sin teclas (las pone `keyboard/shortcuts/keymap.ts`) |
| `use<Screen>.ts` | El modelo de una pantalla: los datos listos para mostrar y las acciones con nombre. Todo el estado y los efectos de la pantalla están acá |

Y en cada vista (`views/<view>/<module>/`):

| Archivo | Qué hace |
|---|---|
| `<Screen>.tsx` | Dibuja el modelo de su pantalla y le avisa lo que toca la persona, sin lógica |
| `<Screen>.css` | Su estilo, para el celular y la computadora, con media queries (ADR-002) |
| `index.ts` | La carga diferida de las pantallas del módulo en esa vista |

Una vista usa solo los tokens de sus `styles/` y las piezas de sus `ui/`. **El modo claro y el oscuro**
(Zócalo 00 · R11) son el mismo juego de variables de color con un valor por modo: las piezas y las pantallas
usan solo la variable, y el modo lo pone una marca en la raíz del documento, fijada antes de dibujar
para que no parpadee al abrir. La elección se guarda en el dispositivo (`localStorage`, sin persona,
sin servidor y sin espejo); sin elección, manda `prefers-color-scheme`. **Las paletas** (Zócalo 04 · R11:
`lavender`, la de arranque, `clay`, `steel` y `forest`) son otro juego de valores de las mismas
variables de color, con su claro y su oscuro: cada una, una hoja de `styles/palettes/` que redefine
solo colores bajo una segunda marca en la raíz (`data-palette`), sola y combinada con la del modo
(`[data-palette="clay"]` y `[data-palette="clay"][data-theme="dark"]`), con más especificidad que
`:root` y que el modo para no depender del orden de carga. Lavanda es la de `:root` y no lleva hoja.
Modo y paleta se combinan sin saber uno del otro (Zócalo 00 · R11.9), y la paleta se guarda igual que el
modo: en el dispositivo, sin persona, sin servidor y sin espejo; un valor que no es de la lista vale
como Lavanda. Las dos marcas las fija el mismo guion antes de dibujar; la hoja de una paleta va en
el arranque, para que se vea sin red y sin parpadeo. Lo que no cambia entre paletas (los medios de
pago, las señales, el contraste, 00 · R11.10 y Zócalo 00 · R11.11) se controla en las pruebas de captura, que
miden el contraste de cada paleta en los dos modos. Un halo o una sombra que sale de un color se
escribe con `color-mix()` sobre su variable, así sigue a cualquier paleta. El sol y la luna pasa de un
modo al otro, y en la computadora también Alt O, desde cualquier pantalla y desde la entrada: es un
atajo del contexto `app` del mapa de teclas (ADR-019), que ninguna pantalla puede usar para otra cosa
(Zócalo 13 · R3.1; Zócalo 00 · R11.2). Volver a seguir al sistema es borrar la elección, y lo hace solo «Volver a como
viene» de Configuración (Zócalo 04 · R1.11, Zócalo 00 · R11.7). Lo impreso sale siempre en claro y con colores neutros:
con `@media print` valen los valores neutros de la impresión, esté como esté la marca del modo y la
de la paleta (Zócalo 00 · R11.8). Lo que cualquier vista
tiene que cumplir (el teclado, lo privado, los avisos, los textos, la accesibilidad) está en
`platform/view/` (ADR-019, «El contrato de la vista»). Cada módulo se baja recién cuando se abre
(`platform/lazy.ts`). Lo que repiten varios modelos está una sola vez en `platform/`: si la pantalla
es angosta, al día con la ventana (`narrow.ts`), quedarse con la respuesta del último pedido
(`latest.ts`), esperar a que lo escrito se asiente antes de pedir (`settled.ts`) y llamar desde un
efecto a la función de ahora (`current.ts`). Guardar al elegir, sin botón «Guardar», con el valor que
se vio y «Deshacer» durante un rato, es una sola pieza (`view/save-choice.ts`); y una vista avisa al
modelo que se ve el último renglón de una lista larga con `useSeen` (`view/page.ts`), para traer la
página siguiente.

**Lo que se ve vive en valores con nombre.** La dirección, lo abierto encima (una hoja, un detalle,
una confirmación), lo escrito en un buscador o en un campo, lo elegido y lo que trajo el servidor para
mostrar no van en estado local de la pantalla: van en valores con nombre de `platform/mirror/`
(`useMirrored`, y `useMirroredQuery` para lo que se pide al servidor), dentro del modelo. Sin vínculo se comportan como
valores comunes; con el celular y la computadora vinculados, el espejo los copia al otro dispositivo sin
que la pantalla lo sepa (ADR-003, ADR-017). Lo que es solo del dispositivo (el menú minimizado, dónde
está el cursor, la cámara abierta) queda local, con un comentario que dice por qué. Lo que vive fuera de
las pantallas y tiene un dueño (lo que sube un dispositivo, que solo él puede cambiar) se espeja con
`mirrorByOwner`: cada lado comparte lo suyo en su propio valor y recibe lo del otro, así ninguno pisa al
otro. El módulo solo dice qué comparte y qué hace con lo que llega; la pieza no sabe de qué negocio es,
ni cuáles son los lados, y sirve igual en otro proyecto. El teclado son
dos capas aparte (`keyboard/`, ADR-019) y la cola sin conexión guarda comandos (ADR-007).

**El lector de códigos es un servicio de la plataforma** (`platform/scanner/`, Zócalo 03 · R9): una pantalla
le pide un código para un lugar suyo (`scanner.open(place, onCode)`) y lo recibe una vez, leído con la
cámara o tipeado, de este lado o del otro dispositivo. Se espeja con `mirrorByOwner` (lo que cada lado
pide, contesta y cierra, con el número del pedido); el pedido abierto vive en la memoria de quien
pide, así el otro no puede hacer usar un código que nadie pidió, y su respuesta se usa solo con el
vínculo conectado. Cambiar de dirección lo cierra. Es genérico (`createScanner(deps)`, en
`create.ts`, recibe lo de la aplicación) y `scanner.ts` lo engancha a Ferrebress; la cámara
(`platform/camera/`) tampoco lee la configuración: qué lee, su tope y sus tiempos se le pasan al
llamarla. No sabe de productos ni del vínculo: el estado del
otro dispositivo le llega por un punto de enganche, `otherDevice` (`platform/peer/other.ts`), que llena
el vínculo (`modules/device-link/other/fill.ts`); sin el vínculo, el lector es la caja para tipear y la
cámara de este dispositivo. La hoja del lector es del marco (`modules/frame/scanner/`) y se monta una
vez, en él.

**La foto para la computadora es otro servicio igual** (`platform/photo-request/`, Zócalo 03 · R10): la
computadora pide una foto (`photoRequest.open({ what, maxSide }, onPhoto)`) y el celular vinculado la
saca o la elige, la achica en su navegador (`platform/images/`) y la manda. Se espeja con
`mirrorByOwner`, con una sola forma para los dos lados; la imagen no va por el espejo sino por el
mensaje `file` del vínculo, en partes de 44 KB, por el otro punto de enganche, `peerFiles`
(`platform/peer/files.ts`, que llena `modules/device-link/other/files.ts`). Lo que llega escribe solo si
es la foto del pedido abierto de esta computadora, y se entrega como un `File` que la pantalla sube
como un archivo elegido. No sabe de productos; su hoja (en el celular) y su franja (en la computadora)
son del marco (`modules/frame/photo-request/`). Diseño: [catalog-photo-request.md](modules/catalog-photo-request.md).

## La vista 1.5

La maqueta final es la 1.5 ([`docs/design/mockups/v15/`](../design/mockups/v15/screens.md)), con su
kit en `common/`. En el código es la vista `views/v15/` ([ADR-026](adr/ADR-026-view-v15.md)), que
dibuja los mismos modelos que la de hoy (`views/basic/`) y la reemplaza entera al terminar el paso de
lo hecho («Pasar un módulo hecho a la 1.5», abajo).

### El kit, en piezas

Cada pieza del kit (`common/index.html`, `common/phone.html` y las notas de diseño, «Piezas») es un
componente de `views/v15/ui/<pieza>/`, con su CSS al lado, sin lógica: recibe datos y avisa lo que se
toca. Las que usan todas las pantallas:

| Pieza | En la maqueta | Qué recibe del modelo |
|---|---|---|
| `help/` | La ayuda «?» (`help-q`): globo en la computadora, hoja con «Entendido» en el celular | La forma larga del texto (`texts.ts`) |
| `disclosure/` | El desplegable con su resumen (`disclosure`, `in-card`) | El resumen de una línea y lo de adentro; si arranca abierto («lo que pide algo se ve abierto») |
| `tabs/` | Las pestañas segmentadas con la píldora que se desliza | Las pestañas con su nombre, su número y la elegida |
| `stat-pill/` | La pastilla con número que filtra | Cada filtro con su número y su tono; la que vale 0 no se dibuja salvo que esté puesta |
| `search-top/` | El buscador grande con «Escanear» | Lo escrito, el lugar del lector (`scanner.open`) y si anda la foto |
| `setting-row/`, `go-row/`, `hero/`, `group-head/` | La fila de un ajuste, la que lleva a otra pantalla, el número grande, el encabezado de grupo | Nombre, valor, ayuda y acción |
| `dots/` | El «…» de la pantalla («Otras cosas», Zócalo 00 · R2.14) | Las acciones con nombre del modelo, agrupadas en «Filtros» y «Acciones» |
| `split/` | La pantalla dividida: la lista y la ficha al costado (Productos, Stock) | La lista, lo elegido y la ficha |
| `sheet/`, `dialog/`, `toast/` | La hoja, el diálogo, la tostada | Lo abierto encima, que es otra pantalla con su nombre (`platform/screens.ts`) |
| `amount/` | Un importe, que el ojo tapa con «$ ••••» | `{ cents, sensitive }`: el modelo marca lo sensible (00 · R1.13) |
| `offline-pill/` | «Sin mandar» y «En revisión» | El estado de lo hecho sin conexión |
| `palette-pick/` | La muestra de colores | Las paletas y la elegida |
| `payment-method/` | El medio de pago con su color (00 · R11.10) | El medio, su importe y si se puede usar, con el motivo |
| `icon/` | Los íconos | Su nombre (`platform/view/icon-name.ts`) |

Los tokens (`common/palette.css`, `theme-dark.css`, `palettes/`) pasan a `views/v15/styles/` con los
mismos nombres; la letra (Kanit y Manrope) va local. Los colores de los medios de pago son de la
ferretería y van en `styles/payment-methods.css`, que ninguna pieza genérica nombra. El movimiento
es el de la maqueta: solo `transform` y `opacity`, de 160 a 320 ms, y nada con las animaciones
apagadas o `prefers-reduced-motion`.

### El marco

La lógica del marco es del módulo `frame` (genérico); su dibujo, de `views/v15/frame/`. El marco no
nombra ninguna parte de la ferretería: **las partes, sus pestañas y sus números los registra la
ferretería** en `src/app/assembly/menu.ts` (ADR-028), y `main.ts` se los da al marco:

```ts
// src/app/assembly/menu.ts (de la ferretería)
export const menu: MenuPart[] = [
  { id: 'sell', icon: 'shopping-cart', tabs: [
      { id: 'sell', path: '/sell', permission: 'sales.sell' },
      { id: 'today-sales', path: '/sell/today', permission: 'sales.sell' }, … ] },
  { id: 'cash', icon: 'wallet', pinnedBeside: 'sell',          // en el celular, pestaña de Vender
    tabs: [{ id: 'cash', path: '/cash', anyOf: ['business-overview.cash-move',
      'business-overview.closings', 'business-overview.close-register'] }, … ] },
  …
];
```

- **En la computadora:** el menú de 232 px a la izquierda, que se minimiza a íconos (Zócalo 00 ·
  R1.6), con la marca, el sol y la luna arriba, las seis partes (00 · R1.1) con su número, y abajo la
  persona y la luz de la conexión, que abre su tarjeta (el estado, el vínculo con el teléfono de
  latas, lo que gasta y lo pendiente). Arriba de cada pantalla, su título, sus pestañas (las que no
  entran van a «Más» al final de la tira, Zócalo 00 · R1.11), sus botones, el ojo y el «…».
- **En el celular:** la barra de abajo con cinco partes (Vender, Catálogo, Depósito, Negocio y Más);
  la parte con `pinnedBeside` va como pestaña fija al lado de la primera de la otra y nunca va a «Más»
  (00 · R1.1). La cabecera tiene el título, el sol y la luna, los botones, el ojo y el «…»; debajo, el
  indicador del vínculo y, si no está todo en línea, la luz.
- **Más** (Zócalo 00 · R1.2) es del marco: Procesos, Mejoras y errores, Usuarios, Configuración,
  Administración y Manual, cada una con su permiso; en la computadora, un menú flotante; en el
  celular, una hoja, con el menú de la persona («Avisar» y «Salir»). Su número suma solo lo que pide
  hacer algo (las anomalías abiertas, Zócalo 00 · R1.9).
- **Los números** de las partes y las opciones llegan en la cabecera de las respuestas (`piggyback`),
  un campo por módulo, solo para quien puede abrir esa opción: las anomalías abiertas (`anomalies`),
  los duplicados (`catalog`), el stock bajo (`stock`), las facturas vencidas de proveedores
  (`purchases`) y lo nuevo en Mejoras y errores (`tickets`).
- **El ojo** (Zócalo 00 · R1.13 a R1.16) es del marco: su estado vive en el dispositivo
  (`localStorage`, por persona), se ve solo si la persona tiene algún permiso marcado `sensitive`
  (ADR-027), y cada importe que el modelo marca sensible lo tapa `ui/amount/`. Lo que se manda o se
  imprime sale completo.
- **«Sin permiso» y «Ya no tenés permiso»** son del marco, como hoy (`modules/frame/permission.ts`),
  sobre el registro del menú.

### Cómo usa una pantalla el kit sin tocar su lógica

Una pantalla de la 1.5 llama al modelo de su pantalla (`use<Screen>()`, del `model.ts` de su módulo)
y lo dibuja con piezas de `ui/`. No calcula, no pregunta por permisos, no elige textos y no pide nada:

```tsx
// views/v15/stock/StockList.tsx
export function StockList() {
  const m = useStockList();                         // modules/stock/model.ts
  return (
    <Screen title={m.texts.title} actions={m.actions}>      {/* lo que no entra va al «…» */}
      <StatPills filters={m.filters} onPick={m.filter} />
      <SearchTop query={m.query} onInput={m.search} scan={m.scan} />
      <Split list={<StockRows rows={m.rows} onOpen={m.open} />} sheet={m.opened && <StockCard />} />
    </Screen>
  );
}
```

- **Los textos** salen del modelo: la forma corta a la vista y la larga en `help/` (Zócalo 00 · R3.2).
- **Lo que pide un permiso** llega del modelo como un dato (`m.showsCosts`, `m.canAdjust`).
- **Lo que se usa poco** son acciones con nombre del modelo; la vista decide cuáles van al «…» según
  el ancho y la maqueta.
- **Lo que un módulo pone en la pantalla de otro** va en un lugar con nombre de `views/v15/slots/`:
  la ficha del producto ofrece `catalog.product-sheet`, y `stock`, `purchases` y `stock-counts`
  registran ahí su tarjeta desde el `index.ts` de su carpeta en la vista (ADR-026).
- **Lo privado** lleva `privateProps()` y **lo sensible**, `ui/amount/`; **lo marcado por el teclado**,
  los roles de accesibilidad (ADR-019).

### Las paletas, el modo oscuro y los «Para vos»

Valen las reglas de «Un módulo de la aplicación» (arriba): las dos marcas en la raíz, fijadas por el
guion de antes de dibujar. **El modo claro u oscuro lo elige cualquiera** (Zócalo 00 · R11); **la
paleta, quien tiene «Configuración completa»** (Zócalo 04 · R12): sin el permiso se ve Lavanda y la
elección guardada no se borra (02 · R9.5). Como el guion corre antes de saber quién entró, lee del
dispositivo la elección y si la última persona que entró tenía el permiso, que la aplicación anota al
entrar y cada vez que cambian sus permisos. Las demás preferencias de «Configuración completa» (las
animaciones, la hora, el nombre del dispositivo) siguen la misma regla: `effective(elegido,
tiene el permiso, de arranque)` ([ADR-027](adr/ADR-027-role-permissions.md)).

## Los permisos de rol

En esta etapa no hay extensiones: cada una es un permiso de rol (02 · R9). Los permisos que las
reemplazan son permisos como cualquier otro: los define el módulo que los usa y la vista y el
servidor los miran igual que «Ver costos». Cómo y por qué, en
[ADR-027](adr/ADR-027-role-permissions.md).

### El catálogo

Cada módulo declara sus permisos en `src/shared/contracts/permissions/<module>.ts`, con su grupo, lo
que incluyen y sus marcas (`superadmin`, `personal`, `sensitive`); la ferretería los junta en
`src/shared/assembly/permissions.ts`, que cierra las inclusiones y falla al arrancar si algo no
cierra. Los identificadores son `<module>.<qué deja>` y el diseño de cada módulo usa estos:

| Grupo | Permiso | Identificador | Incluye | Marcas |
|---|---|---|---|---|
| Usuarios | Ver las personas | `users.view` | | |
| | Administrar personas | `users.manage` | `users.view` | |
| | Cortar sesiones y huellas | `users.cut` | `users.view` | |
| | Administrar roles | `roles.manage` | `users.view` | |
| | Ver quién hizo qué | `audit-log.view` | `users.view`; `price-lists.costs` (lo suma `price-lists`) | `sensitive` |
| Vender | Vender | `sales.sell` | | |
| | Poner precio a mano | `sales.manual-price` | `sales.sell` | |
| | Hacer descuentos sobre el tope | `sales.over-discount` | `sales.sell` | |
| | Vender en cuenta corriente | `sales.on-account` | `sales.sell` | |
| | Vender sobre el límite | `sales.over-limit` | `sales.on-account` | |
| | Ver las ventas del día | `sales.today` | `sales.sell` | `sensitive` |
| | Ver ventas de otros días | `sales.other-days` | `sales.today` | `sensitive` |
| | Anular ventas del día | `sales.void-today` | `sales.today` | |
| | Anular ventas de cualquier día | `sales.void-any` | `sales.void-today`, `sales.other-days` | |
| | Registrar devoluciones | `sales.returns` | `sales.today` | |
| | Aceptar cambios sin la venta | `sales.exchange-without-sale` | `sales.sell` | |
| | Ver lo que no se vendió | `sales.not-sold` | `business-overview.full` | |
| Catálogo | Ver costos | `price-lists.costs` | | `sensitive` |
| | Administrar proveedores | `price-lists.suppliers` | `price-lists.costs` | |
| | Cargar listas | `price-lists.load` | `price-lists.costs` | |
| | Cambiar márgenes | `catalog.margins` | `price-lists.costs` | |
| | Cambiar los datos de un producto | `catalog.products` | | |
| | Unir productos | `catalog.merge` | `catalog.duplicates` | |
| | Chatear con la IA | `price-lists.ai-chat` | `price-lists.ai-readers` | |
| | Duplicados e historia | `catalog.duplicates` | | |
| | Lectores generados por IA | `price-lists.ai-readers` | `ai.use` | |
| | Otros formatos y ofertas | `price-lists.formats` | | |
| | Productos propios y combos | `price-lists.own` | | |
| | Productos en dólares | `price-lists.dollars` | | |
| Depósito | Ajustar stock | `stock.adjust` | | |
| | Contar stock | `stock-counts.count` | `stock-counts.use` | |
| | Conteos | `stock-counts.use` | | |
| Compras | Encargar compras | `purchases.order` | | |
| | Recibir mercadería | `purchases.receive` | | |
| | Anular compras | `purchases.void` | | |
| | Registrar pagos a proveedores | `purchases.pay` | `purchases.debt` | |
| | Ver la deuda con proveedores | `purchases.debt` | | `sensitive` |
| Clientes | Ver clientes | `customers.view` | | |
| | Administrar clientes | `customers.manage` | | |
| | Cobrar cuentas corrientes | `customers.collect` | | |
| | Devolver saldo a favor | `customers.refund-credit` | | |
| Caja | Cerrar la caja | `business-overview.close-register` | | |
| | Mover dinero de la caja | `business-overview.cash-move` | | |
| | Ver los cierres de caja | `business-overview.closings` | | `sensitive` |
| | Ajustar la caja | `business-overview.adjust-register` | `business-overview.closings` | |
| Negocio | Ver cómo va el negocio | `business-overview.view` | | `sensitive` |
| | Ver la ganancia | `business-overview.profit` | `business-overview.view`, `price-lists.costs`, `purchases.debt` | `sensitive` |
| | Cargar gastos | `business-overview.expenses` | | |
| | Cómo va el negocio completo | `business-overview.full` | | |
| Mejoras y errores | Atender mejoras y errores | `tickets.handle` | | |
| Procesos | Ver procesos · Dibujar procesos | `processes.view` · `processes.draw` | (`processes.draw` incluye `processes.view`) | |
| Sin conexión | Trabajar sin conexión | `offline.work` | | |
| Administración | Cambiar los ajustes | `settings.change` | | |
| | Revisar las anomalías | `anomalies.review` | | |
| | Administración completa | `administration.full` | | |
| | IA | `ai.use` | | |
| | Cambiar la clave de la IA | `ai.key` | | `superadmin` |
| | Cargar el certificado de ARCA | `sales.arca-certificate` | | `superadmin` |
| Configuración | Configuración completa · Espejo · Atajos de teclado | `device-settings.full` · `device-link.mirror` · `keyboard-shortcuts.use` | | `personal` |
| Conectar una IA | Conectar una IA | `mcp.connect` | | |

Las inclusiones son las de 02 · R7.1, 02 · R9.2, 10 · R1.3 y 16 · R1.2; si un capítulo dice otra cosa,
manda el capítulo y se corrige esta tabla. Los que ya existen en el código (`users.*`, `roles.manage`,
`audit-log.view`, `offline.work`, `settings.change`, `anomalies.review` y los de 07 y 08) conservan su
identificador, así los roles guardados siguen valiendo.

### Cómo se pregunta

| Dónde | Cómo |
|---|---|
| Una ruta | `permissions.require(id)` o `permissions.requireAny(ids)` en sus pasos comunes |
| Una regla del servidor | Recibe `can(id)` de la ruta; lo que no se puede ver no se arma en la respuesta |
| Un tema del canal, un campo de la cabecera | Lo declara al registrarse (`realtime.ts`) |
| Una parte, una pestaña o una opción de Más | `permission` o `anyOf` en el registro del menú |
| Una parte de una pantalla | El modelo la expone como un dato, con `can(person, id)` (`src/shared/contracts/can.ts`) |
| Una capa entera (un «Para vos») | El arranque le pasa `enabled()`: el teclado mira `keyboard-shortcuts.use`; el espejo, `device-link.mirror`; las preferencias, `device-settings.full` |
| Lo que hace el servidor solo | No mira permisos: es del negocio entero (02 · R9.3) |

### El arranque de cada rol

Al arrancar, `users` pone al día los roles en una transacción ([ADR-027](adr/ADR-027-role-permissions.md)):
los permisos nuevos van al Superadministrador y, salvo los `superadmin`, al Administrador (Zócalo 02 ·
R7.4); cada rol recibe lo que incluyen los suyos; y los roles fijos que faltan se crean por su clave:
`superadmin`, `admin` y `seller` (Vendedor, que registra la ferretería con los permisos de 02 · R8.2 y
ninguno de los de 02 · R9.2). Un rol fijo ya creado no se vuelve a sembrar: lo cambia quien tiene
«Administrar roles». El primer Administrador del `.env` recibe el Superadministrador (Zócalo 02 · R7.4).

### Sacar un permiso no borra nada

Un permiso decide quién ve y usa pantallas y acciones; sacarlo no borra ni esconde nada en la base
(02 · R9.6). Lo del negocio entero sigue para todos (02 · R9.3). Lo que alguien eligió con un «Para
vos» queda guardado y vuelve con el permiso (02 · R9.5). Ninguna ruta, migración ni tarea borra datos
porque un rol perdió un permiso.

## Lo que cruza entre módulos

Cómo se hablan los módulos, en [ADR-028](adr/ADR-028-module-contract.md): **la fachada hacia atrás,
un puerto o un evento hacia adelante**. Un módulo llama por su fachada (`index.ts`) solo a los que
están antes que él en el orden de abajo, dentro de la transacción de quien llama; lo que necesita de
uno que está después lo pide por un puerto (una interfaz en su `context.ts` que `src/server/modules.ts`
llena, con un valor inofensivo si el otro módulo no está) o lo escucha como evento. Así no hay ciclos
y cada módulo se puede entregar sin los que le siguen.

### El orden y los dueños de los datos

Cada tabla tiene un solo dueño, el módulo que la usa en sus consultas; los demás la leen por su
fachada y la nombran por su identificador, sin clave foránea entre esquemas.

| Orden | Módulo | Esquema y tablas de las que es dueño |
|---|---|---|
| 1 | Los genéricos (`users`, `sign-in`, `administration`, `anomalies`, `audit-log`, `tickets`, `documents`, `ai`, …) | Los suyos; `documents.links` (ADR-029); `ai.spend` (ADR-031) |
| 2 | `catalog` (07) | `catalog.products`, sus códigos, fotos, márgenes y la historia de las uniones |
| 3 | `price-lists` (08) | `price_lists.suppliers`, las listas, sus filas y los lectores |
| 4 | `stock` (09) | `stock.levels`, `stock.reservations`, `stock.faulty`, `stock.sectors` (los sectores son de stock aunque los cambie Conteos, 16) |
| 5 | `customers` (13) | `customers.customers`, `account_entries`, `payments`, `payment_allocations`, `balances` |
| 6 | `sales` (10) | `sales.sales`, sus líneas y cobros, las facturas, las notas de crédito, las devoluciones, los reintegros, los presupuestos, los pedidos de clientes, «No llevó» y lo que pasó a la caja |
| 7 | `purchases` (11) | `purchases.orders`, recepciones, facturas, pagos, imputaciones, notas de crédito, saldos, bultos y condiciones de cada proveedor |
| 8 | `business-overview` (14) | `business_overview.cash_movements`, cierres, ajustes, categorías de gastos, gastos y gastos fijos |
| 9 | `stock-counts` (16) | `stock_counts.counts`, sus líneas y las clases de productos |

`customers` va antes que `sales`: la venta en cuenta corriente carga la cuenta del cliente en la misma
transacción. La caja y los números del negocio son de 14, que lee lo cobrado y lo pagado de las
fachadas de 10, 11 y 13 (`cashBetween`): mientras 14 no está, nadie guarda un total que después haya
que rehacer.

### Las fachadas

Lo que cada módulo ofrece a los que vienen después. Los nombres son los que usan los diseños; cada
diseño fija sus tipos y lo que devuelve.

| Módulo | Funciones |
|---|---|
| `catalog` | `forSale(ids)` (nombre, precio, unidad, si se vende y lo que pide el precio), `namesOf(ids)`, `costOf(ids)` y las que ya ofrece |
| `price-lists` | `costSourceOf(productId)` (ya existe), `suppliers.namesOf(ids)`, `suppliers.of(productId)` |
| `stock` | `levelsOf(ids)`; `take(trx, { ref, lines })` y `giveBack`; `receive` y `unreceive`; `reserve(holder, …)` y `release(holder)`; `addFaulty`, `closeFaulty`, `reopenFaulty`; `setCounted` y `countSnapshot` (para 16); `sectors.*`; `lowStock()`; lo que pide la valuación |
| `customers` | `pick(query)`, `forSale(id)` (nombre, límite, saldo, si puede comprar en cuenta), `quickCreate`, `fromTaxRegistry(cuit)`; `accounts.charge`, `credit`, `useCredit`, `reverse`; `cashBetween(from, to)`; `namesOf`; `debtSummary()` |
| `sales` | `cashBetween`, `lateArrivals`, `report`, `unitsSold(ids, desde)`, `customerOrders.pending/arrived`, `notSold.toBuy/ordered`, `activityOf(customerId)`, `describeHolders(holders)`, `invoicesForAccountant` |
| `purchases` | `cashBetween`, `report`, `vatForAccountant`, `overdueCount()`, `packSizeOf(productId, supplierId)` |
| `business-overview` | Lo que muestra; nadie la llama |
| `stock-counts` | Lo que muestra; nadie la llama |

### Los eventos

Se emiten dentro de la transacción y quien escucha decide si corre en ella o después de confirmar
(`AfterCommit`), con el tipo sumado a `ServerEvents` en el `index.ts` de quien lo emite.

| Evento | Lo emite | Lo escuchan |
|---|---|---|
| `catalog.products-merged { keptId, mergedIds }` | `catalog` | `price-lists`, `stock`, `sales`, `purchases`, `stock-counts`: pasan lo suyo al que queda |
| `catalog.product-split { fromId, newId, carry }` | `catalog` | `stock` (lo que se lleva el nuevo) |
| `catalog.unit-changed { productId, from, to }` | `catalog` | `stock` |
| `price-lists.list-applied { supplierId, listId, created }` | `price-lists` | `purchases` (los pedidos en curso) |
| `stock.reservation-reduced { holder, productId, quantity }` | `stock` | `sales` (el pedido del cliente que reservó) |
| `customers.customers-merged { keptId, mergedIds }`, `customers.customer-erased { id }` | `customers` | `sales` |

### Los puertos

| Puerto | Lo pide | Lo llena | Sin el que lo llena |
|---|---|---|---|
| `StockReader.levelsOf` | `catalog` (el stock en la lista y la ficha) | `stock` | Sin columna de stock |
| `costSourceOf` | `catalog` | `price-lists` | Ya existe |
| `ReservationHolders.describe` | `stock` (quién reservó) | `sales` | «Reservado» sin nombre |
| `CustomerActivity` | `customers` (si se puede borrar o unir) | `sales` | Sin actividad |
| `TaxIdRegistry` | `customers` (el padrón de ARCA) | El adaptador de ARCA | Se escribe a mano |
| `InvoiceIssuer` | `sales` (la factura electrónica) | El adaptador de ARCA | Sin factura: la venta queda «Para facturar» |

### Los registros

Lo que un genérico necesita de la ferretería se registra (ADR-020, ADR-028): cada módulo deja lo suyo
en un archivo propio y la ferretería lo junta.

| Registro | Cada módulo lo deja en | Lo junta |
|---|---|---|
| Permisos | `src/shared/contracts/permissions/<module>.ts` | `src/shared/assembly/permissions.ts` |
| Roles fijos | — | `src/shared/assembly/roles.ts` |
| Ajustes de Administración | `src/shared/contracts/settings/<module>.ts` | `src/shared/assembly/settings.ts` |
| Tipos de anomalía | `src/shared/contracts/anomalies/<module>.ts` | `src/shared/assembly/anomalies.ts` |
| Grupos de quién hizo qué | `src/shared/audit-log/<module>.ts` (ya existe) | el mismo |
| Menú y números | — y `<module>/realtime.ts` | `src/app/assembly/menu.ts` |
| Usos de la IA | El `index.ts` del módulo | `ai.register` (ADR-031) |
| Documentos | El `index.ts` del módulo | `documents.register` (ADR-029) |
| Funciones para una IA conectada | El `index.ts` del módulo | `mcp` (Zócalo 19) |
| Lo que se hace sin conexión | La carpeta de la capa del módulo | `offline` (ADR-007) |
| Lugares en otra pantalla | `views/v15/<module>/index.ts` | `views/v15/slots/` (ADR-026) |

### Lo que se comparte en la aplicación

- **Buscar un producto** (`useProductSearch`, el lector y la foto) es de `catalog`, y lo usan Vender,
  Stock, Compras y Conteos.
- **Elegir un cliente** (`useCustomerPick`, con el alta rápida) es de `customers`, y lo usa Vender.
- **Los medios de pago** (cuáles hay, sus recargos y la cuenta del vuelto) están en
  `src/shared/payments/`, una sola vez para el servidor y la aplicación, como `pricing/`.

### La plata y lo que se hace sin conexión

- **La plata** va en centavos (`bigint` en la base, `number` entero en TypeScript); los costos, en
  millonésimas, como en 07 y 08. Cada línea de venta guarda el costo de ese momento, así la ganancia
  no cambia cuando cambia la lista.
- **Lo que se puede hacer sin conexión** (vender, cobrar, recibir, contar; 15) se escribe desde el
  principio como un comando con su identificador del cliente (UUID v7) y la hora estimada del
  servidor; el servidor lo aplica una sola vez. Así la segunda entrega de sin conexión (15b) no rehace
  los módulos.

## Pasar un módulo hecho a la 1.5

Los módulos hechos (01 a 08) tienen su vista en `views/basic/`. Su paso a la 1.5 es una tarea por
módulo, que no toca las reglas ni el servidor:

1. Se lee la pantalla de la 1.5 (`docs/design/mockups/v15/`) y su `screens.md`, y se lista lo que la
   maqueta muestra y el modelo no da. Si falta un dato o una acción, es un cambio de diseño de ese
   módulo, aparte, con su prueba.
2. Se arma `views/v15/<module>/` con piezas de `ui/`, y la pantalla se registra en el menú.
3. Las pruebas de captura y las de punta a punta del módulo pasan con `?view=v15`, en el celular y la
   computadora, en claro y oscuro.
4. Lo que la maqueta pone en otra pantalla va por un lugar de `slots/`.

Mientras dura el paso, la aplicación de pruebas abre la 1.5 con `?view=v15`; producción sigue con la
de hoy. Cuando pasan todos, la 1.5 queda como la única y `views/basic/` se borra (ADR-026). Un permiso
que la 1.5 pide y el módulo no tiene (por ejemplo, «Chatear con la IA» en 08) es su propia tarea, con
su cambio en el diseño del módulo.

## Las conexiones

Un solo módulo, `realtime`, con cuatro formas de conectarse. Cada funcionalidad declara qué
necesita (un tema, o un campo de la cabecera si puede esperar) y el módulo elige cómo (ADR-003, ADR-017).
Es un juego de herramientas: cada vez que algo necesita recibir datos del servidor sin pedirlos, el
diseño técnico elige la forma más conveniente de estas y dice por qué; si ninguna es óptima, se le
avisa a Carlos antes de diseñar otra, para sumarla al juego (ADR-020):

| Forma | Para qué | Cómo | Prioriza |
|---|---|---|---|
| `request` | Todo lo normal | HTTP | — |
| `piggyback` | Lo continuo: versión nueva, luz de conexión, sesión cerrada, permisos y lo de cada módulo que puede esperar | En la cabecera `X-Ferrebress` de las respuestas que ya se hacen, con un campo por módulo calculado de la memoria del servidor; sin conexión abierta | Bajo consumo |
| `temporary` | Esperar algo: el QR de entrada, el código de vincular, presentar al celular y la computadora, la foto del celular, el avance de una lista | Un solo SSE por pestaña, abierto solo mientras una pantalla a la vista espera un tema; todos los temas lo comparten | Tiempo real |
| `peer` | Celular y computadora vinculados | Un transporte: directo por el Wi-Fi (WebRTC, sin servidores externos), presentado por el canal; o por el servidor, de respaldo | Tiempo real sin servidor |

En el servidor, `platform/realtime/` tiene el hub (los canales y quién escucha cada tema), los campos
que cada módulo suma a la cabecera y los códigos de 60 segundos que comparten la entrada y el vínculo; en la aplicación,
`platform/realtime/` (el canal de la pestaña), `platform/peer/` (los transportes) y
`platform/mirror/` (los valores con nombre). Cada módulo declara sus temas al registrarse.

## Los datos

- **PostgreSQL**, una base con un esquema por módulo. Solo el estado actual; lo que deja de valer
  se borra. Cada módulo es dueño de su esquema.
- **SQLite para la auditoría**, un archivo por año, escrito por tandas (ADR-004).
- **Los archivos que se suben** (las listas de precios), en un almacén aparte, no en la base: un
  volumen del servidor (`FILES_PATH`), con cada archivo una vez por contenido (su SHA-256), guardado y
  leído como flujo, detrás de `platform/storage/files.ts` para poder pasarlo a un bucket sin tocar los
  módulos. La base guarda de cada uno su tamaño y quién lo usa, y se borran solos (diseño de 08).
- **Las fotos de los productos**, en `photos/` del mismo almacén: de cada una, dos WebP que arma el
  servidor (la grande y la miniatura), una vez por contenido; el original que se sube nunca se guarda.
  El producto guarda solo su huella, y una foto que ningún producto usa se borra sola (diseño de la
  foto del producto). Si se pierde la carpeta, la base nombra fotos que no están: entra en el plan de
  copias.
- **En el dispositivo**, solo si habilitó trabajar sin conexión: lo justo para atender y la cola
  de lo pendiente, en IndexedDB (ADR-007). Si no lo habilitó, solo lo que no es del negocio ni
  secreto, en `localStorage`: el identificador del dispositivo, sus preferencias, el nombre y rol de
  quien entró, la zona horaria del negocio (diseño de 06), una salida pendiente, el último aviso de
  «Algo salió mal» y, con el vínculo del celular y la
  computadora, la tira del día de cada persona y el diario de la conexión, sin datos personales
  (diseño de 03); y, en IndexedDB, la llave
  de prueba de la sesión, que no se puede exportar (ADR-015).
- **Los secretos del negocio** (la clave de la IA, el certificado y la clave de ARCA) se guardan
  cifrados en la base, con una llave que vive fuera de ella (`platform/secrets.ts`,
  [ADR-030](adr/ADR-030-business-secrets.md)); de cada uno se muestra solo lo que lo reconoce.
- **Los documentos** (facturas, remitos, presupuestos, resúmenes de cuenta) no se guardan: se arman al
  pedirlos de lo que hay en la base. Lo que se guarda es el enlace para mandarlos, con su huella y su
  vencimiento (`documents.links`, [ADR-029](adr/ADR-029-documents.md)).
- **Los identificadores** los genera quien crea el dato (UUID v7, ordenables por tiempo), así lo
  que se repite no se duplica.
- **La hora** la pone el servidor (ADR-007).

## Escala

Hoy un proceso alcanza de sobra. Si algún día hacen falta varias copias del servidor, cambia lo que
vive en memoria, sin tocar las reglas: las sesiones (de la memoria a la base), el hub de los canales y
lo que los módulos guardan en memoria para él, como los vínculos y los códigos de 03 (a `LISTEN/NOTIFY`
de PostgreSQL y una tabla chica), los nombres de los dispositivos de 04 y los ajustes para todos de 06
(cada copia los carga al arrancar; un cambio tendría que avisar a las demás), cuántas anomalías hay
abiertas (se cuentan al arrancar y se suman o restan al confirmar: con varias copias, se contarían en la
base o se avisarían entre ellas) la auditoría (un solo escritor) y el índice para buscar productos de 07 (cada copia arma el suyo al
arrancar; un cambio confirmado en una tendría que avisar a las demás, ADR-022). El reenvío entre el celular y la
computadora necesita además que los dos caigan en la misma copia (ADR-017).

Las listas de precios se leen fuera del proceso del servidor, en dos procesos lectores que se reusan, cada
uno con tope de memoria, y de a bloques de 5.000 filas: un CSV se lee como flujo, sin tenerlo entero en
memoria; un Excel, entero (ADR-021). Con más listas a la vez esperan su turno; si no alcanza, se suman
procesos lectores, y con varias copias del servidor cada una tiene los suyos. El almacén de archivos
tendría que ser uno solo para todas (un bucket).

Las fotos de los productos se achican igual, fuera del proceso del servidor, en un proceso propio del
grupo de procesos (`platform/workers/`), con tope de memoria y de tiempo (ADR-023). Con varias copias
del servidor, el almacén de las fotos sería el mismo bucket, y el proceso bajaría el original a un
temporal antes de achicarlo.

## Lo genérico y lo de la ferretería

Los módulos son de dos clases, y la lista de cuáles son genéricos está en un solo lugar, la
configuración de `pnpm imports` (ADR-025):

| Clase | Módulos (servidor y aplicación) |
|---|---|
| **Genéricos:** vienen de capítulos de Zócalo | `sign-in`, `users`, `device-link`, `device-settings`, `audit-log`, `administration`, `anomalies`, `frame`, `manual`, `tickets`, `offline`, `processes`, `mcp`, `ai` (Zócalo 10, ADR-031), `documents` (ADR-029) y `keyboard-shortcuts` (Zócalo 13); y `platform/`, `keyboard/`, `packages/` y, en la vista, `ui/`, `styles/` (salvo los colores de los medios de pago), `frame/` y `slots/` |
| **De la ferretería** | `catalog`, `price-lists`, `stock`, `sales`, `purchases`, `customers`, `business-overview`, `stock-counts`; lo de la ferretería en `src/shared/` (`pricing/`, `payments/`, `assembly/` y los contratos y registros de estos módulos); `src/app/assembly/`; y los adaptadores que nombran a un proveedor del negocio (ARCA) |

**Lo genérico no importa nada de la ferretería;** la ferretería sí importa lo genérico, por su
fachada. Lo que un módulo genérico necesita de la ferretería (sus permisos, sus ajustes, sus tipos de
anomalía, lo que muestra en el menú, las funciones que le ofrece a una IA conectada, lo que se guarda
sin conexión) se lo da la ferretería registrándolo en los puntos con nombre del módulo genérico
(ADR-020), al armar el servidor y la aplicación en `main.ts`. Es la misma regla que «`platform/` sin
negocio», un escalón más arriba: así un módulo genérico pasa a Zócalo moviendo sus carpetas.

Los permisos que reemplazan a las extensiones (02 · R9.2) son permisos como cualquier otro: los define
el módulo que los usa, y la vista y el servidor los miran igual que «Ver costos».

## Controles en `pnpm check`

- Tipos de TypeScript estrictos.
- Qué puede importar a qué: entre módulos solo por la fachada; `rules.ts` sin tecnología;
  `platform/` sin negocio; los módulos genéricos sin nada de la ferretería («Lo genérico y lo de la
  ferretería»); `shared/` sin nada de afuera; ningún módulo importa un adaptador (solo `main.ts` los
  conecta); un módulo llama solo a la fachada de los que están antes que él («Lo que cruza entre
  módulos»); las vistas no importan nada de `platform/` ni de las reglas, solo modelos y piezas.
- Complejidad, tamaño de archivo y de función, y código repetido, con los límites del ADR-016.
- Pruebas unitarias con cobertura del 100 % (ADR-005).
- Los enlaces de `docs/` funcionan.
- El peso del arranque de la aplicación y que el código del manual vaya aparte (`pnpm boot`).
- Que la aplicación no arme HTML con texto ni ponga estilos en el HTML (en `pnpm lint`).
