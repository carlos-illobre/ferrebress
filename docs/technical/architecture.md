# Arquitectura

Cómo está armado el sistema por dentro. El porqué de cada decisión está en los
[ADR](adr/README.md); el diseño de cada módulo, en [modules/](modules/README.md); los pedidos que
la aplicación hace sola y lo que gastan de los datos del celular, en
[mobile-data.md](mobile-data.md). Esta página no tiene reglas del negocio: esas están en los
[capítulos](../chapters/README.md).

**Ferrebress es un monolito** (ADR-025): todo el código, también el de la plataforma y los módulos
que sirven para cualquier negocio (los de los capítulos 00 a 06, 12, 15, 17 y 19), vive y se programa
acá, y esta página lo describe entero. Lo propio de Ferrebress es lo que nombra a
la ferretería: los precios en `src/shared/`, sus módulos, las fotos de los productos, el índice para
buscar productos y sus ADR (021 a 023). Un control mantiene lo genérico sin nada de la ferretería
(«Lo genérico y lo de la ferretería», abajo), para que un módulo se pueda llevar a otro proyecto sin
rehacerlo.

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
cualquier otro (02 · R7.6). El porqué, en ADR-024.

## El código

```
src/
├── shared/          TypeScript puro que usan el servidor y la aplicación
│   ├── pricing/     costo, margen, precio, redondeo y su explicación
│   ├── money/       pesos y cantidades
│   ├── quantity/    las cantidades en centésimos y su unidad (ADR-070)
│   ├── visibility/  hide.ts: lo tapado por permiso, que comparten anomalies y audit-log (ADR-033)
│   ├── payments/    los medios de pago: varios medios, lo que falta, el vuelto, el recargo; la
│   │                cuenta (`Bill`) y el reparto proporcional (ADR-080), que usan Cobrar y la venta;
│   │                allocate.ts, imputar un crédito a lo más viejo (clientes y proveedores)
│   ├── sales/       las reglas de la venta que corren en los dos lados (ADR-080)
│   ├── purchases/   las de las compras (ADR-091)
│   ├── business/    los datos del negocio que muestran los documentos
│   ├── tax-id/      el CUIT y el DNI: forma y dígito
│   ├── phone/       el teléfono: limpiar y validar
│   ├── search/      la clave para buscar y para «no se repite» sin acentos ni mayúsculas
│   ├── contracts/   la forma de lo que entra y sale por la API, por módulo; y, por módulo, lo que
│   │                registra en lo genérico: permissions/, settings/, anomalies/, ai-uses/; los
│   │                contratos comunes amount.ts ({ cents, sensitive, private? }), units.ts (las
│   │                unidades y sus abreviaturas), header/ (la cabecera X-Ferrebress y sus letras
│   │                genéricas, header-fields.ts) y
│   │                private-fields.ts (lo que no sale a una IA conectada ni a la copia sin conexión)
│   └── assembly/    de la ferretería: permissions.ts, roles.ts, settings.ts, anomalies.ts,
│                    header-fields.ts y ai-uses.ts, para los dos main.ts (assembly.md)
├── server/
│   ├── main.ts      arranca el servidor con lo que arma assembly/
│   ├── assembly/    de la ferretería: modules.ts crea los módulos, llena sus puertos y junta sus
│   │                registros (hoy src/server/modules.ts); boot.ts, lo que corre al arrancar;
│   │                processes.ts, los procesos del sistema
│   ├── platform/    tecnología sin negocio: storage/ (db, audit/, files), device, http, session,
│   │                permissions, events, realtime, config, clock (con onBusinessDay), secrets
│   │                (ADR-030, ADR-033), actor, ids, yielding (las tandas de 20 ms), workers/ (el
│   │                grupo de procesos: las fotos y los documentos) e images/ (achicar imágenes; su
│   │                contenedor, ADR-023)
│   ├── adapters/    lo que habla con un proveedor que se puede cambiar; cumple una interfaz
│   │                que define el módulo que lo usa
│   └── modules/<module>/
└── app/             la lógica, sin dibujo, y aparte las vistas que la dibujan (ADR-019)
    ├── main.ts      arranca la plataforma con lo que arma assembly/, elige la vista y la monta
    ├── platform/    tecnología sin negocio ni dibujo: api, realtime, peer, mirror, storage,
    │                offline, camera, router, clock, meter, images (las imágenes en memoria);
    │                view/ es el contrato de las vistas
    ├── keyboard/    el teclado, en dos capas que se ponen o se sacan: shortcuts/ (los atajos, con
    │                su mapa de teclas) y navigation/ (las reglas de las flechas, Enter y Esc, iguales para
    │                toda la aplicación, con su mapa)
    ├── shell/       la lógica de la aplicación entera: arrancar, la sesión, qué pantalla va
    ├── modules/<module>/  la lógica de cada módulo y el modelo de cada pantalla
    ├── assembly/    de la ferretería: index.ts (lo que cada módulo registra en los genéricos de la
    │                aplicación), menu.ts (las partes del menú con sus pestañas, permisos y números)
    │                y landing.ts (lo que vende la entrada)
    └── views/<view>/      una vista: su composición, sus piezas (ui/), sus estilos (styles/) y
                           las pantallas de cada módulo. La 1.5 es views/v15/ (ADR-026)
```

`src/` no tiene reglas que no estén en `docs/`. Cada módulo puede tener un `README.md` corto que
explique su código y enlace su diseño en `docs/technical/modules/`.

Fuera de `src/`:

```
packages/<layer>/    la parte general de cada capa enchufable, sin nada de Ferrebress, como un
                     paquete del espacio de trabajo (ADR-020): hoy, keyboard/ y flow/ (el dibujo
                     de los procesos, processes.md)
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
| `context.ts` | Lo que recibe al armarse: los puertos que pide a los módulos de después (ADR-028) | No importa otro módulo: solo declara la interfaz |
| `settings.ts` | Sus valores fijos y límites, con su porqué | No tiene los ajustes que cambia una persona (son del registro de Administración) |
| `realtime.ts` | Sus temas del canal y sus campos de la cabecera, cada uno con su `need` | |
| `offline/` | Los comandos que acepta sin conexión, si atiende clientes o proveedores | |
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
| `texts.ts` | Los textos en castellano, con su forma corta, la que se ve, y la larga, la de su ayuda «?», iguales en la computadora y en el celular (00 · R3.1, R3.2) |
| `shortcuts/<screen>.ts`, `shortcuts/keys.ts` | Los atajos de una pantalla: sus comandos sobre el modelo, con el nombre de cada acción y sin teclas; las teclas de arranque del módulo, en `keys.ts` |
| `use<Screen>.ts` | El modelo de una pantalla: los datos listos para mostrar y las acciones con nombre. Todo el estado y los efectos de la pantalla están acá |

**La aplicación depende del contrato, no del servidor:** `api.ts` habla con la forma de
`src/shared/contracts/<module>.ts`, y los modelos y las vistas se programan y se prueban contra la API de
mentira de las pruebas con esa forma. Por eso la tarea de los modelos de un módulo depende de la de su
contrato, no de las de su servidor; la prueba contra el servidor de verdad va al final de la entrega.

Y en cada vista (`views/<view>/<module>/`):

| Archivo | Qué hace |
|---|---|
| `<Screen>.tsx` | Dibuja el modelo de su pantalla y le avisa lo que toca la persona, sin lógica |
| `<Screen>.css` | Su estilo, para el celular y la computadora, con media queries (ADR-002) |
| `index.ts` | La carga diferida de las pantallas del módulo en esa vista |

Una vista usa solo los tokens de sus `styles/` y las piezas de sus `ui/`. **El modo claro y el oscuro**
(00 · R11) son el mismo juego de variables de color con un valor por modo: las piezas y las pantallas
usan solo la variable, y el modo lo pone una marca en la raíz del documento, fijada antes de dibujar
para que no parpadee al abrir. La elección se guarda en el dispositivo (`localStorage`, sin persona,
sin servidor y sin espejo); sin elección, manda `prefers-color-scheme`. **Las paletas** (04 · R11:
`lavender`, la de arranque, `clay`, `steel` y `forest`) son otro juego de valores de las mismas
variables de color, con su claro y su oscuro: cada una, una hoja de la copia de la maqueta (`mockup/common/palettes/`) que redefine
solo colores bajo una segunda marca en la raíz (`data-palette`), sola y combinada con la del modo
(`[data-palette="clay"]` y `[data-palette="clay"][data-theme="dark"]`), con más especificidad que
`:root` y que el modo para no depender del orden de carga. Lavanda es la de `:root` y no lleva hoja.
Modo y paleta se combinan sin saber uno del otro (00 · R11.9), y la paleta se guarda igual que el
modo: en el dispositivo, sin persona, sin servidor y sin espejo; un valor que no es de la lista vale
como Lavanda. Las dos marcas las fija el mismo guion antes de dibujar; la hoja de una paleta va en
el arranque, para que se vea sin red y sin parpadeo. Lo que no cambia entre paletas (los medios de
pago, las señales, el contraste, 00 · R11.10 y R11.11) se controla en las pruebas de captura, que
miden el contraste de cada paleta en los dos modos. Un halo o una sombra que sale de un color se
escribe con `color-mix()` sobre su variable, así sigue a cualquier paleta. El sol y la luna pasa de un
modo al otro, y en la computadora también Alt O, desde cualquier pantalla y desde la entrada: es un
atajo del contexto `app` del mapa de teclas (ADR-019), que ninguna pantalla puede usar para otra cosa
(21 · R3.1; 00 · R11.2). Volver a seguir al sistema es borrar la elección, y lo hace solo «Volver a como
viene» de Configuración (04 · R1.11, 00 · R11.7). Lo impreso sale siempre en claro y con colores neutros:
con `@media print` valen los valores neutros de la impresión, esté como esté la marca del modo y la
de la paleta (00 · R11.8). Lo que cualquier vista
tiene que cumplir (el teclado, lo privado, los avisos, los textos, la accesibilidad) está en
`platform/view/` (ADR-019, «El contrato de la vista»). Cada módulo se baja recién cuando se abre
(`platform/lazy.ts`). Lo que repiten varios modelos está una sola vez en `platform/`: si la pantalla
es angosta, al día con la ventana (`narrow.ts`), quedarse con la respuesta del último pedido
(`latest.ts`), esperar a que lo escrito se asiente antes de pedir (`settled.ts`) y llamar desde un
efecto a la función de ahora (`current.ts`). **Todo buscador que pide mientras se escribe** usa
`platform/view/typed-search.ts`, que junta las dos: 150 ms quieto, desde 2 letras, y cancela el pedido
anterior con `AbortController` (el catálogo, el manual, «Elegir en la venta» de clientes, los proveedores,
los buscadores de compras). Con 10.000 clientes, `like` sobre `search_text` alcanza: sin `pg_trgm`. Guardar al elegir, sin botón «Guardar», con el valor que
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

**El lector de códigos es un servicio de la plataforma** (`platform/scanner/`, 03 · R9): una pantalla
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

**La foto para la computadora es otro servicio igual** (`platform/photo-request/`, 03 · R10): la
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

### El código de la maqueta, tal cual

La 1.5 se arma con componentes tomados de la maqueta ([ADR-034](adr/ADR-034-mockup-code-as-is.md)). El HTML y
el CSS de la maqueta se copian **una sola vez** a `views/v15/`, y esa copia es el código de la aplicación: la
maqueta no se toca, y en la copia se saca lo que es solo de la maqueta (el panel «Estados», los datos de
demostración, su JS, los selectores por id), se parten las hojas y se pasa el HTML a Preact, sin cambiar cómo
se ve. Si después cambia la maqueta, el cambio se pasa a mano a la copia.

Tres pasos, en este orden: **el catálogo** de lo que tienen en común todas las pantallas de la maqueta, en la
computadora y en el celular (`docs/technical/v15-components.md`); **la biblioteca**, un componente de Preact de
`ui/` o del marco por cada pieza del catálogo, que dibuja el HTML de la maqueta con la misma estructura y las
mismas clases, con sus reglas de CSS tomadas de la copia; y **las pantallas**, armadas con la biblioteca
siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de ella, y conectadas al modelo, que da los
datos y las acciones.

La base copiada está en `views/v15/mockup/common/` y la carga `styles/index.css`: `palette.css` y
`theme-dark.css` para todos los anchos, el kit de la computadora (`v15.css`) desde 900 px, el del celular
(`phone.css`) por debajo, y las tres paletas. `mockup/` es lo copiado que todavía no pasó a la biblioteca:
cada paquete muda de ahí las reglas que toma, y se vacía; mientras dura, queda fuera de los controles de forma.
Cada componente y cada pantalla dibuja el HTML de la computadora o el del celular según `useNarrow`. Lo que una
regla pide y la maqueta no dibuja va en una hoja propia y chica, con los tokens y las clases de la maqueta, que
nunca pisa una regla tomada de ella; lo impreso, en `styles/print.css`.

### El kit, en piezas

Cada pieza del kit (`common/index.html`, `common/phone.html` y las notas de diseño, «Piezas») es un
componente de `views/v15/ui/<pieza>/` de la biblioteca: dibuja el HTML de la maqueta con sus clases, sin
lógica; recibe datos y avisa lo que se toca. Sus reglas de CSS son las de la maqueta, tomadas de la copia.
Las que usan todas las pantallas:

| Pieza | En la maqueta | Qué recibe del modelo |
|---|---|---|
| `help/` | La ayuda «?» (`help-q`): globo en la computadora, hoja con «Entendido» en el celular | La forma larga del texto (`texts.ts`) |
| `disclosure/` | El desplegable con su resumen (`disclosure`, `in-card`) | El resumen de una línea y lo de adentro; si arranca abierto («lo que pide algo se ve abierto») |
| `tabs/` | Las pestañas segmentadas con la píldora que se desliza | Las pestañas con su nombre, su número y la elegida |
| `stat-pill/` | La pastilla con número que filtra | Cada filtro con su número y su tono; la que vale 0 no se dibuja salvo que esté puesta |
| `search-top/` | El buscador grande con «Escanear» | Lo escrito, el lugar del lector (`scanner.open`) y si anda la foto |
| `setting-row/`, `go-row/`, `hero/`, `group-head/` | La fila de un ajuste, la que lleva a otra pantalla, el número grande, el encabezado de grupo | Nombre, valor, ayuda y acción |
| `dots/` | El «…» de la pantalla («Otras cosas», 00 · R2.14) | Las acciones con nombre del modelo, agrupadas en «Filtros» y «Acciones» |
| `split/` | La pantalla dividida: la lista y la ficha al costado (Productos, Stock) | La lista, lo elegido y la ficha |
| `sheet/`, `dialog/`, `toast/` | La hoja, el diálogo, la tostada | Lo abierto encima, que es otra pantalla con su nombre (`platform/screens.ts`) |
| `amount/` | Un importe, que el ojo tapa con «$ ••••» | `{ cents, sensitive }`: el modelo marca lo sensible (00 · R1.13) |
| `offline-pill/` | «Sin mandar» y «En revisión» | El estado de lo hecho sin conexión |
| `palette-pick/` | La muestra de colores | Las paletas y la elegida |
| `payment-method/` | El medio de pago con su color (00 · R11.10) | El medio, su importe y si se puede usar; apagado, el motivo corto y la ayuda larga (payments.md, R5.7) |
| `progress-wait/` | La espera con avance de lo que tarda (00 · R7.3) | Lo hecho, el total y qué está haciendo |
| `icon/` | Los íconos | Su nombre (`platform/view/icon-name.ts`) |

Los tokens (`common/palette.css`, `theme-dark.css`, `palettes/`), la letra (Kanit y Manrope, locales) y los
colores de los medios de pago son los de la maqueta, copiados en `views/v15/mockup/common/` (ADR-034). El movimiento es
el de la maqueta: solo `transform` y `opacity`, de 160 a 320 ms, y nada con las animaciones apagadas o
`prefers-reduced-motion`.

### El marco

La lógica del marco es del módulo `frame` (genérico); su dibujo, de `views/v15/frame/`. El marco no
nombra ninguna parte de la ferretería: **las partes, sus pestañas y sus números los registra la
ferretería** en `src/app/assembly/menu.ts` (ADR-028), y `main.ts` se los da al marco:

```ts
// src/app/assembly/menu.ts (de la ferretería)
export const menu: MenuPart[] = [
  { id: 'sell', icon: 'shopping-cart', tabs: [
      { id: 'sell', path: '/sell', need: 'sales.sell' },
      { id: 'today-sales', path: '/sell/today', need: 'sales.today' }, … ] },
  { id: 'cash', icon: 'wallet', pinnedBeside: 'sell',          // en el celular, pestaña de Vender
    tabs: [{ id: 'cash', path: '/cash', need: { any: ['business-overview.cash-move',
      'business-overview.closings', 'business-overview.close-register'] } }, … ] },
  …
];
```

- **En la computadora:** el menú de 232 px a la izquierda, que se minimiza a íconos (00 ·
  R1.6), con la marca, el sol y la luna arriba, las seis partes (00 · R1.1) con su número, y abajo la
  persona y la luz de la conexión, que abre su tarjeta (el estado, el vínculo con el teléfono de
  latas, lo que gasta y lo pendiente). Arriba de cada pantalla, su título, sus pestañas (las que no
  entran van a «Más» al final de la tira, 00 · R1.11), sus botones, el ojo y el «…».
- **En el celular:** la barra de abajo con cinco partes (Vender, Catálogo, Depósito, Negocio y Más);
  la parte con `pinnedBeside` va como pestaña fija al lado de la primera de la otra y nunca va a «Más»
  (00 · R1.1). La cabecera tiene el título, el sol y la luna, los botones, el ojo y el «…»; debajo, el
  indicador del vínculo y, si no está todo en línea, la luz.
- **Más** (00 · R1.2) es del marco: Procesos, Mejoras y errores, Usuarios, Configuración,
  Administración y Manual, cada una con su permiso; en la computadora, un menú flotante; en el
  celular, una hoja, con el menú de la persona («Avisar» y «Salir»). Su número suma solo lo que pide
  hacer algo (las anomalías abiertas, 00 · R1.9).
- **Los números** de las partes y las opciones llegan en la cabecera de las respuestas (`piggyback`),
  un campo por módulo, solo para quien puede abrir esa opción: las anomalías abiertas (`anomalies`),
  los duplicados (`catalog`), el stock bajo (`stock`), las facturas vencidas de proveedores
  (`purchases`) y lo nuevo en Mejoras y errores (`tickets`). Cómo se cuentan, en «Lo que cruza entre
  módulos», «Los números del menú».
- **El ojo** (00 · R1.13 a R1.16) es del marco: su estado vive en el dispositivo
  (`localStorage`, por persona), está siempre para quien entró («Los permisos de rol», «Cuándo se ve
  el ojo»), y cada importe que el modelo marca sensible lo tapa `ui/amount/`. Lo que se manda o se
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

- **Los textos** salen del modelo: la forma corta a la vista y la larga en `help/` (00 · R3.2).
- **Lo que pide un permiso** llega del modelo como un dato (`m.showsCosts`, `m.canAdjust`).
- **Lo que se usa poco** son acciones con nombre del modelo; la vista decide cuáles van al «…» según
  el ancho y la maqueta.
- **Lo que un módulo pone en la pantalla de otro** va en un lugar con nombre de `views/v15/slots/`,
  registrado desde el `index.ts` de su carpeta en la vista con su `need` (ADR-026). La lista de lugares
  y los diálogos compartidos (Cobrar, «Hay N»), en «Lo que cruza entre módulos».
- **Lo privado** lleva `privateProps()` y **lo sensible**, `ui/amount/`; **lo marcado por el teclado**,
  los roles de accesibilidad (ADR-019).

### Las paletas, el modo oscuro y los «Para vos»

Valen las reglas de «Un módulo de la aplicación» (arriba): las dos marcas en la raíz, fijadas por el
guion de antes de dibujar. **El modo claro u oscuro lo elige cualquiera** (00 · R11); **la
paleta, quien tiene «Configuración completa»** (04 · R12): sin el permiso se ve Lavanda y la
elección guardada no se borra (02 · R9.5). Como el guion corre antes de saber quién entró, lee del
dispositivo la elección y si la última persona que entró tenía el permiso, que la aplicación anota al
entrar y cada vez que cambian sus permisos. Es solo estético, no un control: lo que se esconde de
verdad lo esconde el servidor. Las demás preferencias de «Configuración completa» (las
animaciones, la hora) siguen la misma regla: `effective(elegido, tiene el permiso, de arranque)`
([ADR-027](adr/ADR-027-role-permissions.md)). El nombre del dispositivo no: se ve siempre, y solo
ponerlo o cambiarlo pide el permiso ([device-settings-b.md](modules/device-settings-b.md), § 13.5).

## Los permisos de rol

En esta etapa no hay extensiones: cada una es un permiso de rol (02 · R9). Los permisos que las
reemplazan son permisos como cualquier otro: los define el módulo que los usa y la vista y el
servidor los miran igual que «Ver costos». Cómo y por qué, en
[ADR-027](adr/ADR-027-role-permissions.md).

### El catálogo

Cada módulo declara sus permisos en `src/shared/contracts/permissions/<module>.ts`, con su grupo, lo
que incluyen y sus marcas (`superadmin`, `personal`); la ferretería los junta en
`src/shared/assembly/permissions.ts`, que cierra las inclusiones y falla al arrancar si algo no
cierra: un identificador repetido, una inclusión a uno que no existe, un ciclo, o **un permiso sin
`superadmin` que incluya, directo o encadenado, uno con `superadmin`**. Una prueba fija el catálogo
cerrado entero (cada permiso con todo lo que incluye) contra la tabla de abajo, así una inclusión
nueva se ve en el commit y en la revisión. Los identificadores son `<module>.<qué deja>` y el diseño
de cada módulo usa estos. **El catálogo entero se declara una sola vez, en la base**
([users.md](modules/users.md), § 25.11, tarea 12), también los permisos de los módulos que se construyen
después: la tarea de los contratos de cada módulo los usa y no los vuelve a declarar.

| Grupo | Permiso | Identificador | Incluye | Marca |
|---|---|---|---|---|
| Usuarios | Ver las personas | `users.view` | | |
| | Administrar personas | `users.manage` | `users.view` | |
| | Cortar sesiones y huellas | `users.cut` | `users.view` | |
| | Administrar roles | `roles.manage` | `users.view` | |
| | Ver quién hizo qué | `audit-log.view` | `users.view` | |
| Vender | Vender | `sales.sell` | | |
| | Poner precio a mano | `sales.manual-price` | `sales.sell` | |
| | Hacer descuentos sobre el tope | `sales.over-discount` | `sales.sell` | |
| | Vender en cuenta corriente | `sales.on-account` | `sales.sell` | |
| | Vender sobre el límite | `sales.over-limit` | `sales.on-account` | |
| | Ver las ventas del día | `sales.today` | `sales.sell` | |
| | Ver ventas de otros días | `sales.other-days` | `sales.today` | |
| | Anular ventas del día | `sales.void-today` | `sales.today` | |
| | Anular ventas de cualquier día | `sales.void-any` | `sales.void-today`, `sales.other-days` | |
| | Registrar devoluciones | `sales.returns` | `sales.today` | |
| | Aceptar cambios sin la venta | `sales.exchange-without-sale` | `sales.sell` | |
| | Ver lo que no se vendió | `sales.not-sold` | `business-overview.full` | |
| Catálogo | Ver costos | `price-lists.costs` | | |
| | Administrar proveedores | `price-lists.suppliers` | `price-lists.costs` | |
| | Cargar listas | `price-lists.load` | `price-lists.costs` | |
| | Cambiar márgenes | `catalog.margins` | `price-lists.costs` | |
| | Cambiar los datos de un producto | `catalog.products` | | |
| | Unir productos | `catalog.merge` | `catalog.duplicates`, `price-lists.costs` | |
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
| | Ver la deuda con proveedores | `purchases.debt` | | |
| Clientes | Ver clientes | `customers.view` | | |
| | Administrar clientes | `customers.manage` | `customers.view` | |
| | Cobrar cuentas corrientes | `customers.collect` | | |
| | Devolver saldo a favor | `customers.refund-credit` | | |
| Caja | Cerrar la caja | `business-overview.close-register` | | |
| | Mover dinero de la caja | `business-overview.cash-move` | | |
| | Ver los cierres de caja | `business-overview.closings` | | |
| | Ajustar la caja | `business-overview.adjust-register` | `business-overview.closings` | |
| Negocio | Ver cómo va el negocio | `business-overview.view` | | |
| | Ver la ganancia | `business-overview.profit` | `business-overview.view`, `price-lists.costs`, `purchases.debt` | |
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

Las inclusiones son las de 02 · R7.1, R9.2, 07 · R2.7, R4.3 y R16.1, 08 · R1.2, R10.14 y R17.2,
10 · R1.3, 11 · R1.2, 13 · R1.2, 14 · R1.2 y R9.2, y 16 · R1.2; si un capítulo dice otra cosa, manda
el capítulo y se corrige esta tabla y su prueba. Los que ya existen en el código (`users.*`,
`roles.manage`, `audit-log.view`, `offline.work`, `settings.change`, `anomalies.review` y los de 07 y 08)
conservan su identificador, así los roles guardados siguen valiendo.

**«Ver quién hizo qué» no incluye otros permisos de ver** (05 · R3.1, R3.2). Hay una sola forma de
tapar importes en Quién hizo qué, para todos los módulos: el grupo de la auditoría de cada módulo
(`src/shared/audit-log/<module>.ts`) declara, en cada campo que muestra un importe (un costo, un
margen, un precio de compra, la caja, un cobro o un pago, una cuenta corriente, una venta de otro día),
el permiso que lo deja ver en la pantalla de donde viene la acción (`shownWith`). `audit-log` no manda
ese valor a quien no tiene el permiso, sino la marca de tapado, y la vista dibuja la acción igual, con
«$ •••» en su lugar.

### Cuándo se ve el ojo

**El ojo está siempre para quien entró** (00 · R1.15): todos ven algún importe sensible (los
saldos de la lista de clientes los ve cualquiera con sesión, 13 · R1.3). Por eso los permisos no llevan
una marca para el ojo: lo sensible lo marca el modelo en cada importe (`{ cents, sensitive: true }`,
00 · R1.13) y lo tapa `ui/amount/`.

### Un permiso, o una condición

Lo que pide permisos se escribe siempre con la misma forma, `Need`, en el menú, las rutas, los
registros, los temas y los modelos:

```ts
// src/shared/contracts/can.ts
type Need = PermissionId | { all?: PermissionId[]; any?: PermissionId[] };
// { all: ['stock-counts.use'], any: ['stock-counts.count', 'stock.adjust'] }:
// «Conteos» y, además, «Contar stock» o «Ajustar stock» (16 · R1.3, R10.1)
```

`can(person, need)` cumple si tiene todos los de `all` y, si hay `any`, alguno de ellos; una lista vacía no
pide nada, y sin persona no cumple nunca. «Sin permiso» nombra el primero de `all` que falta o, si están
todos, el primero de `any` (`missingPermission(person, need)`), con quién lo tiene. Una
parte que pedía dos extensiones (02 · R9.3), como buscar con una foto (07 · R17.3), es un `all`.

### Cómo se pregunta

| Dónde | Cómo |
|---|---|
| Una ruta | `permissions.require(need)` en sus pasos comunes |
| Una regla del servidor | Recibe `can` de la ruta; lo que no se puede ver no se arma en la respuesta |
| Un tema del canal, un campo de la cabecera | Su `need` al registrarse (`realtime.ts`): el canal lo mira al suscribirse y lo vuelve a mirar con `users.permissions-changed`, en todos los temas, sin que cada uno lo pida; el `authorize` del tema queda para lo que depende del dato. Un tema sin `need` dice que alcanza la sesión (`need: 'session'`) |
| Una parte, una pestaña o una opción de Más | `need` en el registro del menú |
| Un registro que saca datos o cambia algo (documentos, funciones para una IA conectada, lugares de otra pantalla, ajustes, tipos de anomalía) | Su `need`, y si cambia algo (`changes`) («Lo que cruza entre módulos», «Los registros») |
| Una parte de una pantalla | El modelo la expone como un dato, con `can(person, need)` |
| Una capa entera (un «Para vos») | El arranque le pasa `enabled()`: el teclado mira `keyboard-shortcuts.use`; el espejo, `device-link.mirror`; las preferencias, `device-settings.full` |
| Lo que hace el servidor solo | No mira permisos: es del negocio entero (02 · R9.3) |

Una prueba recorre todas las rutas, los temas y los registros que sacan datos, y falla si alguno no
declara su `need` (cerrado por defecto, como `routes-permissions.test.ts`).

### El arranque de cada rol

Al arrancar, `users` pone al día los roles en una transacción ([ADR-027](adr/ADR-027-role-permissions.md)),
**buscándolos por su clave** (`superadmin`, `admin`, `seller`), no por la marca `system`:

1. Los permisos nuevos van al Superadministrador y, salvo los `superadmin`, al Administrador
   (02 · R7.4). A Vendedor y a los demás roles, nada.
2. Cada rol recibe lo que incluyen los suyos; lo que suma a cada rol queda anotado en Quién hizo qué,
   como lo del paso 1.
3. **Saca de todo rol que no sea el Superadministrador los permisos `superadmin`**, y lo anota: es el
   único que los tiene (02 · R7.4), y así un error de una versión se corrige solo en la
   siguiente. Es la única vez que el arranque saca un permiso.
4. Crea los roles fijos que faltan: `superadmin` y `admin` son de `users`; `seller` (Vendedor, con los
   permisos de 02 · R8.2 y ninguno de los de 02 · R9.2) lo registra la ferretería en
   `src/shared/assembly/roles.ts`. Un rol fijo ya creado no se vuelve a sembrar: lo cambia quien tiene
   «Administrar roles».

**Los permisos `superadmin` se controlan sobre lo cerrado** (02 · R7.14): al guardar un rol, el
servidor mira lo tildado más lo que incluye, y también al duplicar el Superadministrador y al darle a
alguien un rol que, cerrado, tiene uno de esos permisos. El primer Administrador, el que carga el
comando de arranque (`first-administrator.ts`) cuando no hay nadie, recibe el Superadministrador.

### Sacar un permiso no borra nada

Un permiso decide quién ve y usa pantallas y acciones; sacarlo no borra ni esconde nada en la base
(02 · R9.6). Lo del negocio entero sigue para todos (02 · R9.3). Lo que alguien eligió con un «Para
vos» queda guardado y vuelve con el permiso (02 · R9.5). Ninguna ruta, migración ni tarea borra datos
porque un rol perdió un permiso.

## Lo que cruza entre módulos

Cómo se hablan los módulos, en [ADR-028](adr/ADR-028-module-contract.md): **la fachada hacia atrás,
un puerto o un evento hacia adelante**. Un módulo llama por su fachada (`index.ts`) solo a los que
están antes que él en el orden de abajo, dentro de la transacción de quien llama; lo que necesita de
uno que está después lo pide por un puerto (una interfaz en su `context.ts` que
`src/server/assembly/modules.ts` llena) o lo escucha como evento. Así no hay ciclos y cada módulo se
puede entregar sin los que le siguen.

**Una fachada devuelve los datos sin filtrar por permisos:** quien los saca del servidor (una ruta, un
documento, una función para una IA conectada, un tema) aplica su `need`. **Una fachada que escribe
recibe quién lo hace** (`Actor`: la persona, el dispositivo, la dirección y, si corresponde, `via` de
una IA conectada u `offline` con las dos horas; [ADR-033](adr/ADR-033-shared-platform-pieces.md)), así
lo que anota en Quién hizo qué dice quién, aunque lo escriba otro módulo. Las que escriben reciben la
transacción de quien llama y devuelven lo que movieron, para la acción de quien llama.

### El orden y los dueños de los datos

Cada tabla tiene un solo dueño, **el módulo que la usa en sus consultas**, aunque el dato se cargue
en la pantalla de otro; los demás la leen por su fachada y la nombran por su identificador, sin clave
foránea entre esquemas. El orden es el de las dependencias; un módulo solo llama a los de un número
menor.

| Orden | Módulo | Es dueño de |
|---|---|---|
| 1 | `users` | Las personas, los roles y sus permisos |
| 2 | `administration` | Los ajustes para todos y los datos del negocio |
| 3 | `sign-in` | Las sesiones, las huellas y los dispositivos (`users` le pide cuántas tiene cada persona por un puerto, como hoy) |
| 4 | `device-link` | Los vínculos |
| 5 | `device-settings` | Lo suyo (diseños de 04) |
| 6 | `audit-log` | La lectura de la auditoría y sus filtros |
| 7 | `anomalies` | Las anomalías y su estado |
| 8 | `documents` | `documents.links` (ADR-029) |
| 9 | `ai` | La clave, los ajustes y `ai.spend` (ADR-031) |
| 10 | `tickets` | Los avisos de errores y mejoras |
| 11 | `offline` | La revisión de lo hecho sin conexión |
| 12 | `keyboard-shortcuts`, `manual`, `processes`, `mcp` | Lo suyo; `mcp` recibe las funciones de los demás por su registro |
| 13 | `catalog` (07) | Los productos, sus códigos, fotos y márgenes, la historia de las uniones, **los combos y sus componentes** |
| 14 | `price-lists` (08) | Los proveedores con su **CUIT**, las listas, sus filas, los lectores, **las ofertas, la lista propia con los servicios y la cotización del dólar** |
| 15 | `stock` (09) | `stock.levels`, `reservations`, `faulty`, `sectors` y **el mínimo de cada producto**; las cantidades, en centésimos enteros de la unidad ([ADR-070](adr/ADR-070-stock-quantities.md)), y su espejo en memoria ([ADR-071](adr/ADR-071-stock-levels-and-memory.md)) |
| 16 | `customers` (13) | Los clientes, su cuenta corriente (`account_entries`, `account_payments`, `account_payment_parts`, `payment_allocations`, `balances`; [ADR-081](adr/ADR-081-customer-account-ledger.md)); «Para recordar» se calcula de ahí, sin tabla |
| 17 | `sales` (10) | Las ventas con sus líneas y cobros, las facturas con lo que mostraron al emitirse, las notas de crédito, las devoluciones, los reintegros, los presupuestos, los pedidos de clientes, «No llevó» y **los ítems libres** |
| 18 | `purchases` (11) | Los pedidos, recepciones, facturas, pagos, imputaciones, notas de crédito, saldos, **«viene de a N» de cada producto y el plazo de pago de cada proveedor** |
| 19 | `business-overview` (14) | La caja: aperturas, movimientos, cierres y ajustes; los gastos, sus categorías y los gastos fijos |
| 20 | `stock-counts` (16) | Los conteos y sus líneas; las clases A, B y C no se guardan: se calculan una vez por día, en memoria ([ADR-074](adr/ADR-074-abc-classes-computed.md)) |

`frame` es solo de la aplicación. Entre los genéricos, lo que uno necesita de uno de número mayor
también va por un puerto (`sign-in` ↔ `users`, como hoy).

- **Los sectores existen siempre** y son de `stock`: la lista de stock se ordena por ellos. Quien
  recibe mercadería los asigna (`purchases` llama a `stock.sectors.assign` con el permiso de recibir);
  «Conteos» solo habilita contar. Las rutas que crean, renombran, ordenan, borran y asignan sectores
  son de `stock` y llegan en E2 con `{ any: ['stock.adjust', 'stock-counts.count'] }` (16 · R10.1); saber
  si un sector tiene un conteo abierto (16 · R2.6) es el puerto `SectorCounts`, que llena `stock-counts`.
- **Lo que se carga en la ficha de otro** (el mínimo y «viene de a N» en la del producto, el plazo de
  pago en la del proveedor) lo dibuja el dueño en un lugar de esa ficha y lo guarda con su ruta, que
  pide el permiso del capítulo (`catalog.products` para los datos del producto).
- **`customers` va antes que `sales`:** la venta en cuenta corriente carga la cuenta del cliente en la
  misma transacción.
- **La caja (14) no copia lo de los otros:** lee lo cobrado y lo pagado de cada módulo por el puerto
  `CashSources` (abajo), con la hora de cada cosa, también de lo anulado: una anulación es `voided` del
  mismo punto, y la caja arma la contrapartida («Anulado», o «Ajuste de caja» después del cierre, 13 ·
  R7.9, 14 · R7.3 y R7.8) sin que nadie escriba otro punto ([ADR-090](adr/ADR-090-cash-register-by-time-windows.md)).
  Así la caja se entrega antes que Compras y suma los pagos a proveedores cuando llegan.
- **Los medios de pago** se nombran en el código con los nombres del glosario en todos los módulos:
  `cash`, `debit`, `credit`, `transfer`, `creditAccount` y `storeCredit` (`src/shared/payments/`). Un
  permiso no es un medio: `sales.on-account` sigue siendo el permiso de vender en cuenta corriente.

### Las fachadas

Lo que cada módulo ofrece a los que vienen después. Los nombres son los que usan los diseños; cada
diseño fija sus tipos y lo que devuelve.

| Módulo | Funciones |
|---|---|
| `catalog` | `forSale(ids)` (nombre, precio, unidad, IVA, `kind`, si tiene precio, si está dado de baja con su último precio y, si es un combo, sus componentes con cantidad, precio, IVA y costo); `namesOf(ids)` (descripción, marca y unidad); `costOf(ids)`; `resolve(ids)`; `search(text, { limit, stocked?, withDiscontinued? })` (los identificadores, en el orden del catálogo) y `cardsOf(ids)` (los renglones); `idsByBrand(brand)`; `discontinuedAmong(ids)`; `setCosts`, `create`, `linkSuppliers`, `setListedWithStock`, `duplicates.findFor` (para `price-lists` y `stock`) |
| `price-lists` | `costSourceOf(productId)` (ya existe); `suppliers.namesOf(ids)` (con el teléfono), `suppliers.of(productIds)` (en lote: el proveedor en uso y los demás con su costo y sus datos de contacto), `suppliers.byTaxId(cuit)`, `suppliers.byName(name)`, `suppliers.create(trx, actor, { name })`, `suppliers.setTaxIdIfMissing`, `suppliers.sell(supplierId, productIds)`; `costsFrom(supplierId, productIds)`; `itemsByCode(supplierId, codes)`; `ownProductIds(ids)`; `productIdsOf(supplierId)`; `dollarRate()` |
| `stock` | `levelsOf(ids)`, `levelAt(ids, at)`; `take(trx, actor, { ref, lines })` y `giveBack`; `receive` y `unreceive`; `reserve(trx, actor, holder, …)`, `release`, `reserved`; `addFaulty`, `openFaulty`, `closeFaulty`, `reopenFaulty`; `setCounted`, `countSnapshot`, `largeChange`, `countables` (para 16); `sectors.list` y `sectors.of` (la ABM y la asignación son rutas de `stock`); `lowStock()`; `quantities()` (la valuación). Diseño: [stock.md](modules/stock.md), § 10 |
| `customers` | `pick(query)`, `forSale(id)` (nombre, límite, saldo, si puede comprar en cuenta), `quickCreate`, `fromTaxRegistry(cuit)`; `accounts.charge`, `credit`, `useCredit`, `reverse`; `namesOf`; `debtSummary()` (el total, lo atrasado sin los dados de baja y el saldo a favor) |
| `sales` | `report(ranges, parts)` (por día, para el resumen de `business-overview`), `ranking(range, options)`, `soldSince(day)` (los productos vendidos desde ese día), `lastSoldAt(productIds)` (para una página), `unitsSold(since)` (solo los vendidos, una consulta agrupada), `invoicesForAccountant(month)`, `customerOrders.pending/pendingByDescription/arrived` (`arrived` reparte lo pedido por producto y por descripción), `notSold.toBuy/ordered/dismiss/restore`. Quién tiene apartado no va en la fachada: es el puerto `ReservationHolders` |
| `purchases` | `report(ranges)`, `vatForAccountant(month)`, `overdueCount()` |
| `business-overview` | Lo que muestra; nadie la llama |
| `stock-counts` | Lo que muestra; nadie la llama |

Un combo se vende tomando el stock de sus componentes: `sales` los recibe de `catalog.forSale` y se
los pasa a `stock.take` ya abiertos. Lo cobrado y lo pagado no está en las fachadas: lo lee la caja por
`CashSources`.

### Los eventos

Se emiten dentro de la transacción y quien escucha decide si corre en ella o después de confirmar
(`AfterCommit`), con el tipo sumado a `ServerEvents` en el `index.ts` de quien lo emite.

| Evento | Lo emite | Lo escuchan |
|---|---|---|
| `catalog.products-merged { keptId, mergedIds }` | `catalog`, cuando vence el «Deshacer» de la unión: la unión queda pendiente esos segundos y nadie escribe código para deshacerla ([ADR-060](adr/ADR-060-merge-confirmed-after-undo.md)); también pasa al que queda los combos que usaban a los unidos | `price-lists`, `stock`, `sales`, `purchases`, `stock-counts`: pasan lo suyo al que queda |
| `catalog.product-split { fromId, newId, supplierId, carry }` | `catalog` | `stock` (lo que se lleva el nuevo), `price-lists` (el artículo del proveedor) |
| `catalog.products-discontinued { ids, discontinued }` | `catalog`, cuando una lista da de baja o trae de vuelta productos (en E2, con Stock) | `stock` |
| `sales.day-changed { businessDay }` | `sales`, en la transacción de cualquier escritura que toca una venta de un día anterior a hoy (llega sin conexión, se anula, se corrige o se cambia) | `business-overview`: borra ese día de su resumen |
| `catalog.unit-changed { productId, from, to }` | `catalog`; «Deshacer» publica el mismo evento al revés (09 · E86) | `stock`: el stock queda «sin contar» (09 · R9.1) y «Deshacer» repone lo que había. `purchases`, `sales` y `stock-counts`: lo abierto conserva su número, sin convertir, marcado «en la unidad anterior» (09 · R9.1, E119; [catalog.md](modules/catalog.md), § 14) |
| `price-lists.list-applied { supplierId, listId, created }` | `price-lists` | `purchases` (los pedidos en curso) |
| `stock.reservation-reduced { holder, productId, quantity }` y `stock.reservation-restored` | `stock`, cuando lo reduce un «Hay N», un conteo o una compra anulada (al cobrar, `take` devuelve lo reducido y no se publica) | `sales` (el pedido del cliente que reservó) |
| `stock.products-counted { productIds }` | `stock` | `purchases` (cierra «La anulación dejó el stock en 0»), `stock-counts` (el renglón ya contado: gana el «Hay N») |
| `user.sessions-cut { userId, how }` | `users`, con «Cerrar todas» y «Se perdió un celular» (02 · R5.4) | `mcp` (corta las IA conectadas de esa persona) |
| `customers.customers-merged { keptId, mergedIds }`, `customers.customer-erased { id }` | `customers` | `sales` (con el borrado, también el `buyer` de las ventas sin factura emitida) |
| `sales.offline-cash-applied { at }`, `customers.offline-cash-applied { at }` | `sales`, `customers`, al aplicar un comando sin conexión que mueve dinero | `business-overview` (marca el cierre de esa caja) |
| `administration.setting-changed { key, before, after }` | `administration`, después de confirmar | Quien depende de un ajuste (`ai`, los números del menú) |

### Los puertos

Un puerto que no se llenó es un error de armado y el servidor no arranca: al arrancar, todo puerto
cuyo módulo está registrado tiene que estar lleno. Mientras el módulo que lo llena todavía no se
construyó, el puerto tiene un valor de reemplazo, y **el de un puerto que decide si se puede borrar o
unir algo es «no se puede»**, nunca «no hay nada». **La excepción es `SectorCounts`:** los conteos los crea
solo `stock-counts`, el mismo módulo que llena el puerto, así que mientras no está no puede haber un conteo
abierto: «ningún sector tiene un conteo abierto» es lo que pasa, no un supuesto. Con «no se puede», no se
podría borrar ningún sector hasta que llegaran los conteos. La regla vale para los demás, donde el dato que
impide borrar existe antes que el puerto (una venta antes de que `sales` llene `CustomerActivity`).

| Puerto | Lo pide | Lo llena | Mientras no está quien lo llena |
|---|---|---|---|
| `StockReader` (`levelsOf`, `stockedDiscontinued`) | `catalog` (el stock en la lista y la ficha: la cantidad, la unidad, «sin contar», lo apartado, «stock bajo» y el sector) | `stock` | Sin columna de stock |
| `SupplierItems.of(productIds)` | `catalog` (los artículos de cada proveedor, para la ficha, unir y separar) | `price-lists` | Sin proveedores; unir y separar no se pueden |
| `costSourceOf` | `catalog` | `price-lists` | Ya existe |
| `ReservationHolders.describe` | `stock` (el nombre de quién reservó, para mostrarlo; quién pierde primero es el más nuevo por `created_at`, sin el puerto) | `sales` | «Reservado» sin nombre |
| `SectorCounts.openIn(sectorId)` | `stock` (no borrar un sector con un conteo abierto, 16 · R2.6) | `stock-counts` | Ningún sector tiene un conteo abierto |
| `CustomerActivity` (`counts`, `invoiceLabels`, `mostBought`) | `customers` (si se puede borrar o unir; la factura de cada venta impaga; lo que más compra) | `sales` | No se puede borrar ni unir; la venta sin su factura |
| `RegisterClosings.closedThrough(at)` | `sales` y `customers` (si una venta todavía se corrige, 10 · R14.2; si un pago anulado deja el tilde, 13 · R7.9) | `business-overview` | «No cerró nunca» |
| `CashSources` (`cashBetween(from, to)`, `pendingRefunds()`, con la forma `CashPoint` de [business-overview-cash.md](modules/business-overview-cash.md), § 11) | `business-overview` (la caja) | Una fuente por módulo: `customers` (cobros de cuenta y saldo devuelto), `sales` (ventas, señas y reintegros) y `purchases` (pagos a proveedores) | La caja sin lo de ese módulo |
| `TaxIdRegistry.lookup(cuit)` → `{ legalName, address, vatCondition }` o `not-found` | `customers` (el padrón) | El adaptador de ARCA ([ADR-032](adr/ADR-032-arca.md)) | Se escribe a mano |
| `InvoiceIssuer` (las cuatro funciones de [sales-invoicing.md](modules/sales-invoicing.md), § 10; los rechazos clasificados: `unreachable`, `rejected`, `date-not-accepted`) | `sales` (la factura electrónica) | El adaptador de ARCA | La venta queda «Para facturar» |

### Los registros

Lo que un genérico necesita de la ferretería se registra (ADR-020, ADR-028): cada módulo deja lo suyo
en un archivo propio y la ferretería lo junta en su `assembly/`. **Cada registro declara su `need` y, si
hace algo, `changes`**, y su forma está fijada acá; el diseño de cada módulo solo dice qué registra.

**Dos registros se llenan todos juntos, con el módulo que los usa:** las funciones para una IA conectada,
con `mcp` ([mcp.md](modules/mcp.md), § 16, tarea 5), y lo que se hace sin conexión, con `offline` en su
etapa b ([offline-b.md](modules/offline-b.md), § 14, tarea 11). El código de cada una vive en la carpeta
de su dueño, pero ninguna entrega anterior las programa: así ninguna entrega espera a una posterior.

| Registro | Forma | Cada módulo lo deja en | Lo junta |
|---|---|---|---|
| Permisos | `PermissionDef { id, group, name, explanation, includes, superadmin?, personal? }` | `src/shared/contracts/permissions/<module>.ts` | `src/shared/assembly/permissions.ts` |
| Roles fijos | `{ key, name, permissions }`; Vendedor: `sales.sell`, `sales.today`, `sales.on-account`, `sales.returns`, `customers.collect`, `business-overview.cash-move` y `business-overview.close-register` (02 · R8.2) | — | `src/shared/assembly/roles.ts` |
| Ajustes de Administración | `SettingDef { id, group, name, help, edition: 'simple' \| 'full', see: Need, change: Need, initial?, schema, confirm?, reauth? }`: sin `initial`, el ajuste se carga al instalar y mientras falta lo dice; `confirm` pide la vista previa de lo que cambia (el redondeo, la cotización), que llena su dueño en `SettingConfirmations`; `reauth`, volver a identificarse (06 · R23) | `src/shared/contracts/settings/<module>.ts` | `src/shared/assembly/settings.ts` |
| Tipos de anomalía | `AnomalyTypeDef { id, group, name, says(summary), link(summary), schema, see: Need, counts, shownWith?, privateFields?, decided?, action?: { id, need? } }`: `privateFields`, los campos de `summary` con datos personales, que nunca salen hacia una IA; `id` empieza con el módulo; `group`, el filtro; `decided`, si se resuelve en su tarjeta en vez de marcarse «Revisada»; `action`, lo que lo resuelve a un toque, con su propio `need` si pide otro permiso que verla (10 · E318) | `src/shared/contracts/anomalies/<module>.ts` | `src/shared/assembly/anomalies.ts` |
| Grupos de quién hizo qué | Los de hoy, con `shownWith` en cada campo con importe, `privateFields` en los datos de las personas de afuera y `movesStock` en los tipos que llevan `stockMovements` | `src/shared/audit-log/<module>.ts` | el mismo |
| Menú | `MenuPart { id, icon, pinnedBeside?, tabs: MenuTab[] }`; `MenuTab { id, name, path, need, screens, count?: { field, toPart }, offline, lazy }` (`need: 'session'` si alcanza la sesión); `MoreOption` para Más ([frame.md](modules/frame.md), § 7.1) | El diseño de cada módulo lo lista | `src/app/assembly/menu.ts` |
| Números del menú | Una letra de la cabecera con su `need`, en una sola lista por lado ([ADR-033](adr/ADR-033-shared-platform-pieces.md)) | `<module>/realtime.ts` | `src/shared/contracts/header/header-fields.ts` y `src/shared/assembly/header-fields.ts` |
| Usos de la IA | `AiUseDef { id, name, group, withoutAi, need, model, maxTokens }` ([ADR-050](adr/ADR-050-ai-settings-and-uses.md)) | `src/shared/contracts/ai-uses/<module>.ts` | `src/shared/assembly/ai-uses.ts` |
| Documentos | `DocumentKind { kind, name, group, need, idSchema, canRead(person, can, id), describe(id), render(id), linkDays? }`: `kind` es `<module>.<cosa>`; `render` devuelve `undefined` si el dato ya no existe (404); sin `linkDays`, se baja y no se manda por enlace | El `index.ts` del módulo | `documents.register` (ADR-029) |
| Funciones para una IA conectada | `{ id, title, description, input, output, list?, need, changes?: { propose, apply } }`: `mcp` mira el `need` en ese momento, rechaza lo que cambia en «Solo leer» y manda lo que cambia a «Lo que pide la IA» (19 · R2; [mcp.md](modules/mcp.md), § 4.1) | El `index.ts` del módulo | `mcp` |
| Datos privados | La lista de campos de las personas de afuera (13 · R12.3), que reciben `mcp` y la copia sin conexión | — | `src/shared/contracts/private-fields.ts` |
| Lo que se hace sin conexión | El comando con su esquema, `accept`, `reject`, `describe` y `rejectSays`; y su parte de la copia con su esquema y sus `exceptions` ([ADR-104](adr/ADR-104-offline-commands.md), [ADR-105](adr/ADR-105-offline-copy-buckets.md)) | La carpeta `offline/` del módulo | `offline` |
| Lugares en otra pantalla | `{ slot, need, card }`; lo que muestra la tarjeta lo trae su propia ruta, con su permiso | `views/v15/<module>/index.ts` | `views/v15/slots/` (ADR-026) |
| Pantallas de Administración | `{ id, need, title, screen, jump?, count? }` en `administration.screens`; `{ id, group, need, panel }` en `administration.panels` | El `index.ts` de la vista del módulo | `slots/` |
| Secciones de Configuración | `{ id, need, title, section, group, desktopOnly?, offline? }` (`group: 'mine'`, lo de «Lo tuyo») | El `index.ts` de la vista del módulo | `slots/` (`device-settings.sections`) |
| Atajos de cada pantalla | `defineShortcuts` con `name` en cada comando ([keyboard-shortcuts.md](modules/keyboard-shortcuts.md)) | `src/app/modules/<module>/shortcuts/keys.ts` | `keyboard-shortcuts` |
| Procesos del sistema | `{ id, name, need, drawing }` ([processes.md](modules/processes.md)) | — | `src/server/assembly/processes.ts` |

### Los lugares con nombre

Lo que un módulo pone en la pantalla de otro, según la maqueta 1.5 y las secciones «Lo que se agrega a
otras pantallas» de los capítulos. Quien ofrece el lugar lo diseña vacío; quien pone algo, su tarjeta.

| Lugar | Lo ofrece | Ponen algo | Qué |
|---|---|---|---|
| `catalog.product-sheet` | `catalog` | `stock`, `purchases`, `stock-counts`, `price-lists` | El stock, el mínimo y el sector, los fallados y «Hay N»; «viene de a N» y los pedidos; el último conteo; los proveedores, las ofertas y el costo en dólares |
| `price-lists.supplier-sheet` | `price-lists` | `purchases` | El plazo de pago, la deuda y el saldo a favor |
| `stock.sector-extra` | `stock` (las pantallas de los sectores, desde E2) | `stock-counts` | El último conteo y quién lo cerró, el conteo abierto, la letra de cada producto, «Contar» y el PDF del sector |
| `customers.customer-sheet` | `customers` | `sales` | Las ventas, presupuestos y pedidos del cliente, y lo que más compra (13 · R1.2) |
| `sales.charge-invoice`, `customers.charge-allocations` | `payments` (dentro de Cobrar) | `sales`, `customers` | Los datos de la factura; qué ventas paga un cobro de cuenta |
| `administration.screens` | `administration` | `price-lists`, `ai`, `mcp`, `business-overview` | Archivos de listas y Lectores; IA; IA conectadas; categorías de gastos |
| `administration.panels` | `administration` | `price-lists`, `sales` | La cotización del dólar con su vista previa; el CUIT y el certificado de ARCA |
| `device-settings.sections` | `device-settings` | `offline`, `mcp`, `keyboard-shortcuts` | «Trabajar sin conexión», «Mis IA conectadas», los atajos |
| `anomalies.action` | `anomalies` | El dueño de cada tipo | La acción a un toque, por el `action` de su tipo (lo hecho sin conexión, de `offline`, va aquí) |
| `frame.pinned-dialogs` | `frame` | `offline` | Los avisos que no se cierran solos (15 · R10.4) |

### Los diálogos compartidos

- **Cobrar** lo usan Vender, los pedidos de clientes y cobrar una cuenta corriente (13). Es del módulo
  de la aplicación `payments` (sin servidor, antes de `customers`), con la regla de
  `src/shared/payments/`: elige los medios, calcula lo que falta, el recargo y el vuelto, y devuelve los
  cobros; no manda nada. Quien lo abre manda su propio comando con esos cobros.
- **«Hay N»** (`stock.adjust`, ajustar el stock de un producto) es de `stock`. Lo abren la ficha del
  producto (por `catalog.product-sheet`), la lista de stock y una anomalía (por su `action`).
- **Buscar un producto** (`useProductSearch`, el lector y la foto) es de `catalog`, y lo usan Vender,
  Stock, Compras y Conteos. Cada uno pide lo que necesita con sus opciones (sin stock, sin servicios ni
  combos); sin «Productos propios y combos» no trae combos, propios ni servicios (10 · R20.4). **Elegir un cliente** (`useCustomerPick`, con el alta rápida) es de
  `customers`, y lo usa Vender.

### Los números del menú

Los números de las partes y de Más salen de la memoria del servidor, como hoy las anomalías abiertas:
cada módulo los cuenta al arrancar y los ajusta al confirmar lo que los cambia; lo que depende de la
fecha (las facturas vencidas, los clientes atrasados) se recalcula con `clock.onBusinessDay`
([ADR-033](adr/ADR-033-shared-platform-pieces.md)), sin esperar una escritura. Cada uno es una letra de
la cabecera con su `need`: `a` anomalías, `n` Mejoras y errores, `m` lo que pide una IA conectada,
`w` sin conexión, `k` los atajos, `d` duplicados, `s` stock bajo y `o` facturas vencidas
([frame.md](modules/frame.md), § 5).

### La plata, los identificadores y lo que se hace sin conexión

- **La plata** va en centavos: `bigint` en la base y `number` entero en TypeScript; los costos, en
  millonésimos (`src/shared/money/`). Cada línea de venta guarda el costo de ese momento, así la
  ganancia no cambia cuando cambia la lista (14 · R12).
- **Lo que se puede hacer sin conexión** (vender, cobrar, recibir, contar; 15) se escribe desde el
  principio como un comando con su identificador del dispositivo (UUID v7) y la hora estimada del
  servidor; el servidor lo aplica una sola vez. Así la segunda entrega de sin conexión (15b) no rehace
  los módulos.
- **Con conexión, la hora es siempre la del servidor:** el contrato de una ruta con conexión no tiene
  `at`, `timeUnconfirmed` ni otra hora que mueva dónde cae la plata (es estricto: un `at` contesta
  `400`). La hora de un comando sin conexión la resuelve `offline` y se la pasa al `apply` del módulo,
  fuera de lo que manda el dispositivo. Una fecha que es de un documento (la del comprobante de una
  compra) no es la hora del movimiento de caja, que es la del servidor.
- **Un identificador que manda el dispositivo se valida** (`platform/ids.ts`, con `isUuidV7`): tiene que ser un UUID
  v7 con su hora cerca de la del servidor (minutos con conexión; sin conexión, la ventana que fije
  15b), y que no exista. El servidor **nunca saca la hora del identificador** ni ordena por él para
  decidir un día. Un comando se reconoce como repetido por su identificador, su dispositivo y la
  huella de lo que trae: el mismo identificador con otro contenido se rechaza y se anota. Lo que se crea
  solo con conexión y no se repite (un cliente, un proveedor) puede llevar identificador del servidor.

## Pasar un módulo hecho a la 1.5

Los módulos hechos (01 a 06, 07a y b, 08a y 15a) tienen su vista en `views/basic/`. Su paso a la 1.5
es una tarea por módulo, que no toca las reglas ni el servidor:

1. Se lee la pantalla de la 1.5 (`docs/design/mockups/v15/`) y su `screens.md`, y se lista lo que la
   maqueta muestra y el modelo no da. Si falta un dato o una acción, es un cambio de diseño de ese
   módulo, aparte, con su prueba.
2. Se arma `views/v15/<module>/` con la biblioteca, siguiendo el HTML de su maqueta, y lo que es solo de la
   pantalla, tomado de su HTML tal cual («El código de la maqueta, tal cual», arriba); se conecta al modelo y
   se registra en el menú.
3. Las capturas de referencia de `tests/screens/` se sacan de nuevo con `?view=v15` en el celular y la
   computadora, en claro y oscuro; las de punta a punta, una vez, en claro (el modo es solo CSS).
4. Lo que la maqueta pone en otra pantalla va por un lugar con nombre.
5. Las pruebas de los escenarios del módulo corren también con la 1.5: el proyecto `app-v15` de Vitest
   (`src/app/vitest.v15.config.ts`) cambia el kit de pruebas de `views/basic/<module>/` por el de
   `views/v15/<module>/`, que busca las mismas partes con las clases de la 1.5. Lo que no depende de la
   vista (los datos de prueba y cómo se monta) va en `modules/<module>/scenario-kit.tsx`; cada módulo que
   pasa se agrega a la lista de ese proyecto.
6. Lo que las dos vistas harían igual (los atributos de un control, lo que muestra un componente según el
   estado, qué hace un gesto) va al modelo del módulo y no se copia: el control de repetidos compara las
   dos. El modelo no toca la página: lo que mide o mueve el navegador (dónde cayó un toque, arrastrar,
   deslizar, desplazar una lista y lo que la contiene) es una pieza genérica de `platform/view/`
   (`touch/pointer.ts`, `touch/scroll-chain.ts`), y el modelo solo decide qué hacer con lo que mide (el lugar de 0 a 1,
   cuánto se movió el dedo).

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
| `piggyback` | Lo continuo: versión nueva, luz de conexión, sesión cerrada, permisos y lo de cada módulo que puede esperar | En la cabecera `X-Ferrebress` de las respuestas que ya se hacen, con un campo por módulo calculado de la memoria del servidor, siempre en el mismo orden; la hora del servidor va aparte, en `X-Ferrebress-Time`, así la cabecera sin cambios la guarda HTTP/2; sin conexión abierta | Bajo consumo |
| `temporary` | Esperar algo: el QR de entrada, el código de vincular, presentar al celular y la computadora, la foto del celular, el avance de una lista | Un solo SSE por pestaña, abierto solo mientras una pantalla a la vista espera un tema; todos los temas lo comparten | Tiempo real |
| `peer` | Celular y computadora vinculados | Un transporte: directo por el Wi-Fi (WebRTC, sin servidores externos), presentado por el canal; o por el servidor, de respaldo | Tiempo real sin servidor |

En el servidor, `platform/realtime/` tiene el hub (los canales y quién escucha cada tema), los campos
que cada módulo suma a la cabecera y los códigos de 60 segundos que comparten la entrada y el vínculo; en la aplicación,
`platform/realtime/` (el canal de la pestaña), `platform/peer/` (los transportes) y
`platform/mirror/` (los valores con nombre). Cada módulo declara sus temas al registrarse.

- **El hub dice quién escucha:** `realtime.listeners(topic)` devuelve los dispositivos que escuchan un tema
  `temporary`, con su nombre, y `realtime.sendTo(deviceId, topic, data)` le manda a uno solo (la lista de
  «Pasar a la caja», ADR-033).
- **El espejo tiene una sola puerta:** `platform/mirror/` recibe `enabled()` desde el arranque, que es
  `can(persona, 'device-link.mirror')`; con la puerta cerrada no se manda ni se adopta nada, y lo del
  núcleo (el lector, la foto) sigue por `mirrorByOwner` ([device-link.md](modules/device-link.md), § 23.2).
- **Caddy** pasa al servidor `/api/*`, `/d/*`, `/mcp`, `/mcp/*` y `/.well-known/oauth-*`, y sirve la
  aplicación también en `/connect-ai` ([mcp.md](modules/mcp.md)). No anota en sus registros el cuerpo de
  `/mcp/token` ni las direcciones de `/d/*` (ADR-029). En `/api/*` comprime `application/json*` y
  `application/x-ndjson` (la copia sin conexión), no el canal SSE.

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
  cifrados en la base, con la llave `SECRETS_KEY` del `.env`, que se respalda aparte de la base
  (`platform/secrets.ts`, [ADR-030](adr/ADR-030-business-secrets.md)); de cada uno se muestra solo lo
  que lo reconoce.
- **Los documentos** (facturas, presupuestos, resúmenes de cuenta) no se guardan: se arman al
  pedirlos. La factura y la nota de crédito se arman solo con lo que mostraron al emitirse, que guarda
  `sales` con ellas; lo demás, de lo que hay hoy en la base. Lo que se guarda es el enlace para
  mandarlos, con su huella y su vencimiento (`documents.links`, [ADR-029](adr/ADR-029-documents.md)).
- **Los identificadores** los genera quien crea el dato (UUID v7, ordenables por tiempo), así lo
  que se repite no se duplica; el servidor valida los que manda el dispositivo («Lo que cruza entre
  módulos», «La plata, los identificadores y lo que se hace sin conexión»).
- **«Sin repetir sin acentos ni mayúsculas»** se controla siempre con la misma función de
  `src/shared/search/` guardada en una columna `*_key` con su `unique` (los sectores, las categorías de
  gastos, las descripciones de `sales`), nunca con otra normalización en SQL.
- **Las ventas, las compras y los pagos se guardan todos,** sin borrar los viejos: «Cómo va el
  negocio» compara con el año anterior. Cuánto se guardan se revisa junto con la auditoría (T116).
  `business-overview` guarda **un resumen por día cerrado** en su esquema (`sales_days`: lo que
  contestó `sales.report` para ese día, con la versión de las reglas), que se llena al leer y se borra
  con `sales.day-changed`: «este año» o tres años leen unas mil filas, no millones de renglones
  ([performance-review.md](performance-review.md), F4).
- **Las conexiones de la base:** un grupo de 10 por proceso. Lo largo de fondo (aplicar una lista, la
  pasada de cada día, buscar duplicados, recalcular el redondeo) usa como mucho 2 a la vez, en su propia
  cola: vender siempre encuentra conexión. Una respuesta que se manda como flujo lee cada tanda entera,
  suelta la conexión y recién entonces escribe al cliente.
- **Muchos identificadores** van a una consulta como un solo parámetro `uuid[]` (`id = any($1)`), y una
  fachada no recibe «todos los productos»: el que llama pide solo los que le hacen falta.
- **La hora** la pone el servidor (ADR-007).

## Escala

Hoy un proceso alcanza de sobra. Si algún día hacen falta varias copias del servidor, cambia lo que
vive en memoria, sin tocar las reglas: las sesiones (de la memoria a la base), el hub de los canales y
lo que los módulos guardan en memoria para él, como los vínculos y los códigos de 03 (a `LISTEN/NOTIFY`
de PostgreSQL y una tabla chica), los nombres de los dispositivos de 04 y los ajustes para todos de 06
(cada copia los carga al arrancar; un cambio tendría que avisar a las demás), cuántas anomalías hay
abiertas y los demás números del menú (se cuentan al arrancar y se suman o restan al confirmar: con
varias copias, se contarían en la base o se avisarían entre ellas), la auditoría (un solo escritor) y el índice para buscar productos de 07 (cada copia arma el suyo al
arrancar; un cambio confirmado en una tendría que avisar a las demás, ADR-022). El reenvío entre el celular y la
computadora necesita además que los dos caigan en la misma copia (ADR-017). También viven en memoria el
espejo del stock de cada producto ([ADR-071](adr/ADR-071-stock-levels-and-memory.md)) y las letras A, B y C
de los conteos ([ADR-074](adr/ADR-074-abc-classes-computed.md)): cada copia los armaría al arrancar y se
avisarían los cambios. Lo mismo las huellas por fila de la copia sin conexión
([ADR-105](adr/ADR-105-offline-copy-buckets.md)), el último cierre de cada caja, el ranking de «Cómo va el
negocio» por sesión y los resultados de búsqueda por sesión: con varias copias, cada una arma lo suyo y los
cambios se avisan entre ellas, o el pedido de una sesión cae siempre en la misma. Lo que corre con
`clock.onBusinessDay` es idempotente: corre de nuevo al arrancar si se perdió el día, y con varias copias
correría en cada una sin hacer nada dos veces. Lo que vive en memoria suma menos de 300 MB con 100.000
productos ([performance-review.md](performance-review.md), «La memoria del servidor»).

**Lo que se arma al arrancar va a la vez:** el índice del catálogo, el espejo del stock, las huellas de la
copia y los números del menú, cada uno con su conexión; mientras el índice no está, buscar contesta `503
starting` con `Retry-After: 2`. El servidor atiende en menos de 3 s después de un despliegue.

**Nada sin esperas dura más de 20 ms seguidos en el proceso principal:** lo largo de fondo (el índice del
catálogo, los candidatos de duplicados, las huellas de la copia, las letras A, B y C, la pasada de cada día
de las listas) corre en tandas que ceden el turno con una sola función, `platform/yielding.ts`. Así un
cobro espera como mucho 20 ms.

Las listas de precios se leen fuera del proceso del servidor, en dos procesos lectores que se reusan, cada
uno con tope de memoria, y de a bloques de 5.000 filas: un CSV se lee como flujo, sin tenerlo entero en
memoria; un Excel, entero (ADR-021). Con más listas a la vez esperan su turno; si no alcanza, se suman
procesos lectores, y con varias copias del servidor cada una tiene los suyos. El almacén de archivos
tendría que ser uno solo para todas (un bucket).

Las fotos de los productos se achican igual, fuera del proceso del servidor, en un proceso propio del
grupo de procesos (`platform/workers/`), con tope de memoria y de tiempo (ADR-023). Con varias copias
del servidor, el almacén de las fotos sería el mismo bucket, y el proceso bajaría el original a un
temporal antes de achicarlo.

Los PDF y las planillas se arman en el grupo de procesos (`platform/workers/`) desde la primera entrega,
en un proceso que se reusa, con tope de 256 MB y de 10 s (ADR-029): el proceso principal reúne los datos,
le pasa el documento ya tapado y manda lo que vuelve como flujo. Así una planilla de 10.000 filas no frena
el mostrador.

## Lo genérico y lo de la ferretería

Los módulos son de dos clases, y la lista de cuáles son genéricos está en un solo lugar, la
configuración de `pnpm imports` (ADR-025):

| Clase | Módulos (servidor y aplicación) |
|---|---|
| **Genéricos:** sirven para cualquier negocio | `sign-in`, `users`, `device-link`, `device-settings`, `audit-log`, `administration`, `anomalies`, `frame`, `manual`, `tickets`, `offline`, `processes`, `mcp`, `ai` (06 · R13, ADR-031), `documents` (ADR-029) y `keyboard-shortcuts` (21); y `platform/`, `keyboard/`, `packages/` (`keyboard/`, `flow/`) y, en la vista, `ui/`, `styles/` (salvo los colores de los medios de pago), `frame/` y `slots/` |
| **De la ferretería** | `catalog`, `price-lists`, `stock`, `sales`, `purchases`, `customers`, `business-overview`, `stock-counts`; en la aplicación, además, `payments` (el diálogo Cobrar); lo de la ferretería en `src/shared/` (`pricing/`, `payments/`, `assembly/` y los contratos y registros de estos módulos); `src/server/assembly/` y `src/app/assembly/`; y los adaptadores que nombran a un proveedor del negocio (ARCA, [ADR-032](adr/ADR-032-arca.md)) |

**Lo genérico no importa nada de la ferretería;** la ferretería sí importa lo genérico, por su
fachada. Lo que un módulo genérico necesita de la ferretería (sus permisos, sus ajustes, sus tipos de
anomalía, lo que muestra en el menú, las funciones que le ofrece a una IA conectada, lo que se guarda
sin conexión) se lo da la ferretería registrándolo en los puntos con nombre del módulo genérico
(ADR-020), al armar el servidor y la aplicación en `main.ts`. Es la misma regla que «`platform/` sin
negocio», un escalón más arriba: así un módulo genérico se lleva a otro proyecto moviendo sus carpetas.

Los permisos que reemplazan a las extensiones (02 · R9.2) son permisos como cualquier otro: los define
el módulo que los usa, y la vista y el servidor los miran igual que «Ver costos».

## Controles en `pnpm check`

- Tipos de TypeScript estrictos.
- Qué puede importar a qué: entre módulos solo por la fachada; `rules.ts` sin tecnología;
  `platform/` sin negocio; los módulos genéricos sin nada de la ferretería («Lo genérico y lo de la
  ferretería»); `shared/` sin nada de afuera; ningún módulo importa un adaptador (solo `main.ts` los
  conecta); un módulo llama solo a la fachada de los que tienen un número menor en el orden («Lo que
  cruza entre módulos», con la lista en un solo lugar, junto a la de los genéricos); las vistas no
  importan nada de `platform/` ni de las reglas, solo modelos y piezas.
- Que ningún módulo genérico importe `assembly/` ni un módulo de la ferretería, y que nada que no sea un
  `main.ts` o una prueba importe `assembly/` (T152, [assembly.md](modules/assembly.md), § 6).
- Que cada ruta, tema y registro que saca datos declare su `need`, que el catálogo de permisos cerrado
  sea el de la tabla, y que cada puerto de un módulo registrado esté lleno (en `pnpm test`).
- Complejidad, tamaño de archivo y de función, y código repetido, con los límites del ADR-016.
- Pruebas unitarias con cobertura del 100 % (ADR-005).
- Los enlaces de `docs/` funcionan.
- El peso del arranque de la aplicación y que el código del manual vaya aparte (`pnpm boot`).
- Que la aplicación no arme HTML con texto ni ponga estilos en el HTML (en `pnpm lint`).
