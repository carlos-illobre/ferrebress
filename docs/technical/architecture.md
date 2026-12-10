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
│   └── contracts/   la forma de lo que entra y sale por la API, por módulo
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
    └── views/<view>/      una vista: su composición, sus piezas (ui/), sus estilos (styles/) y
                           las pantallas de cada módulo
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
| **Genéricos:** vienen de capítulos de Zócalo | `sign-in`, `users`, `device-link`, `device-settings`, `audit-log`, `administration`, `anomalies`, `frame`, `manual`, `tickets`, `offline`, `processes`, `mcp`; y `platform/`, `keyboard/` y `packages/` |
| **De la ferretería** | `catalog`, `price-lists`, `stock`, `sales`, `purchases`, `customers`, `business-overview`, `stock-counts`, y lo de la ferretería en `src/shared/` (`pricing/` y los contratos de estos módulos) |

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
  conecta).
- Complejidad, tamaño de archivo y de función, y código repetido, con los límites del ADR-016.
- Pruebas unitarias con cobertura del 100 % (ADR-005).
- Los enlaces de `docs/` funcionan.
- El peso del arranque de la aplicación y que el código del manual vaya aparte (`pnpm boot`).
- Que la aplicación no arme HTML con texto ni ponga estilos en el HTML (en `pnpm lint`).
