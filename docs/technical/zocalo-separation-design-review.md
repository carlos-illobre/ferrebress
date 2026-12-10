# Revisión del diseño técnico de la separación de Zócalo

> **En pausa, junto con Zócalo** (ADR-025): Ferrebress se construye entero como un monolito y este documento no se aplica hasta que otra aplicación necesite un módulo. Lo que quedó a medio hacer está en la rama `pausa-librerias`.

Revisión de [zocalo-separation.md](zocalo-separation.md) (etapa 3c), contra el código de hoy (`src/`,
`packages/`, `tools/`, `tests/`, `deploy/`, `.github/`), la constitución y la arquitectura de los dos
repositorios, el ADR-024 y el ADR-025 de Ferrebress y el ADR-020, el ADR-021 y el ADR-022 de Zócalo.

**Cómo se comprobó.** Cada afirmación sobre el código se buscó en el archivo que nombra. Tres cosas se
probaron con un ejemplo armado aparte, fuera del repositorio:

- Node 22 corta con `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING` si un `.ts` está dentro de
  `node_modules`, y corre bien si llega por un enlace cuya ruta real está fuera. La afirmación de 3.3 es
  cierta.
- `tsc -b` (TypeScript 6.0.3), con un proyecto `composite` que importa un paquete enlazado cuyo `exports`
  apunta a `.ts`, **controla los tipos del fuente del paquete con las opciones de quien lo importa**: un
  error de tipos en el «Zócalo» enlazado hace fallar el control de la «aplicación».
- El `Migrator` de Kysely 0.29.7 corta si falta una migración ya corrida o si una nueva queda, en orden
  de nombre, antes de una ya corrida (`kysely/dist/migration/migrator.js:453-508`).

**Lo que no se pudo comprobar** se dice en cada punto.

**El resumen.** El enfoque es bueno: separar primero adentro de Ferrebress con un límite controlado
(tareas 4 a 10) y mudar después, de abajo hacia arriba, es la forma de hacerlo sin romper nada. El corte
carpeta por carpeta es en buena parte correcto. Hay cuatro bloqueantes: las dependencias del paquete
único, que el modo del espacio de trabajo y el publicado no se comportan igual, el orden de las tareas,
que no deja todo verde en cada entrega, y un control de las palabras del rubro que se cae en cuanto
corre. También hay cortes que faltan en la tabla de 2.4, sobre todo la marca en los textos y en el
service worker.

---

## Bloqueantes

### B1. Un solo paquete arrastra las herramientas a la imagen del servidor

**Lo que se ve.** El paquete único lleva el código, la configuración (`./config/*`), el preset de Vite
(`./vite`) y los controles (`bin: zocalo`: `check`, `db-types`, `kit`) (3.2). Para que `bin` y `config`
anden, sus herramientas tienen que estar en las dependencias del paquete: Biome, TypeScript,
dependency-cruiser, jscpd, secretlint, Vitest, Playwright, kysely-codegen, PGlite y Vite. Hoy son
`devDependencies` de Ferrebress (`package.json:30-42`, `src/server/package.json:23-29`,
`src/app/package.json:15-23`). El servidor se instala con `pnpm install --prod --filter
@ferrebress/server...` (`deploy/server.Dockerfile:16-17`): con Zócalo como dependencia de producción,
baja todo lo que el paquete declare en `dependencies`. Medido en `node_modules/.pnpm`: el binario de
Biome pesa 83 MB por plataforma, TypeScript 24 MB, PGlite 26 MB y playwright-core 8,6 MB.

**Por qué importa.**

- La meta de la imagen del servidor («hasta 5 MB más», sección 9) no se puede cumplir.
- `pnpm audit --prod` (el control `vulnerable`) pasaría a revisar herramientas de desarrollo como si
  fueran de producción.
- Entra en el contenedor código que no corre nunca, y eso agranda lo que se puede atacar.

El diseño solo menciona el caso inverso (`sharp` en la imagen web, 3.1).

**Qué propongo.** Que el diseño diga, dependencia por dependencia, dónde va cada una:

- `dependencies`: solo lo que corre en el servidor o en la aplicación (hono, kysely, pg, sharp, zod,
  @simplewebauthn, jose, @zxing, qrcode-generator, html-to-image…).
- `peerDependencies`: `preact`, y como **opcionales** (`peerDependenciesMeta`) `vite`,
  `@preact/preset-vite`, `vitest`, `typescript`, `@biomejs/biome`, `dependency-cruiser`,
  `kysely-codegen`, `@electric-sql/pglite`, `playwright`… La aplicación las pone en sus
  `devDependencies`.

Hay que revisar `auto-install-peers` (pnpm lo trae prendido): con esa opción, pnpm podría instalar los
pares opcionales en el armado del servidor. Si los pares opcionales se vuelven difíciles, la alternativa
es un segundo paquete solo para desarrollo, `@carlos-illobre/zocalo-tools`, publicado en el mismo flujo y
con el mismo número de versión. Ese paquete no rompe el «tren» de ADR-022, porque el kit sigue con el
código. En los dos casos se suma la meta medida en la tarea que muda el servidor (la 12, no la 11 como
dice la sección 9).

### B2. Lo que anda en el espacio de trabajo no anda publicado, y nada lo prueba antes de publicar

En el espacio de trabajo Ferrebress usa el **fuente** de Zócalo; instalado del registro, el **`dist/`
compilado** (3.3). Las dos formas se comportan distinto en cuatro cosas, y el diseño no prueba la forma
publicada hasta que Ferrebress ya pasó a la versión nueva (6.1):

1. **Los `import.meta.glob` buscan `.ts`.** `src/app/keyboard/shortcuts/index.ts:13-14` busca
   `'../../modules/*/shortcuts/*.ts'` y `src/app/main.ts:29` busca `'./keyboard/*/index.ts'`. En `dist/`
   esos archivos son `.js`: el glob no encuentra nada, no hay error, y la capa del teclado queda sin
   atajos. En el espacio de trabajo anda.
2. **Vitest no transforma lo que está en `node_modules`.** Hay 78 archivos de `src/app` que importan
   `.css`, más las importaciones de `.svg` y los `import.meta.glob`. Instalado del registro, una prueba
   de Ferrebress que importa una pantalla de Zócalo falla al importar un `.css`, salvo con
   `test.server.deps.inline: ['@carlos-illobre/zocalo']`. El diseño habla de `optimizeDeps.exclude` para
   Vite, pero no de Vitest. En el espacio de trabajo el paquete enlazado se transforma solo, así que anda.
3. **El control `pack` no puede hacer lo que promete** (7.1: «que cada `publishConfig.exports` exista y
   Node lo importe desde una carpeta `node_modules`»). Node no importa un archivo de `app/` que importa
   `.css` o `.svg` o usa `import.meta.glob`. Para pasar, el control tendría que saltarse toda la
   aplicación, que es justamente donde están los problemas 1 y 2.
4. **Los tipos.** Probado: en el espacio de trabajo, `tsc --build` de Ferrebress controla el fuente de
   Zócalo con las opciones de Ferrebress; publicado, lee los `.d.ts`. Un error de tipos de Zócalo aparece
   en el control de Ferrebress, y el control tarda más. La afirmación «Los controles corren igual en los
   dos modos» (6.1) no es cierta, y tampoco que `pnpm check` lea «los tipos de Zócalo ya hechos»
   (sección 9) en el espacio de trabajo.

**Por qué importa.** El orden de 6.1 (se prueba en el espacio de trabajo, se publica y recién después se
pasa Ferrebress) deja que una versión rota llegue publicada: no se puede reemplazar (8, «una versión
publicada no se reemplaza»), así que hay que sacar otra.

**Qué propongo.**

- Globs que no dependan de la extensión (`*.{ts,js}` y `!**/*.test.*`), o que la aplicación le pase a
  Zócalo lo que encuentra.
- La configuración base de Vitest (`./config/vitest`) ya con `server.deps.inline` del paquete.
- Que `pack` haga lo que de verdad importa: arma el `.tgz`, lo instala en una carpeta vacía junto con
  la aplicación de ejemplo, corre ahí `vite build` y sus pruebas unitarias, y arranca el servidor
  compilado con Node. Eso prueba la forma publicada antes de publicar.

### B3. Las tareas no dejan todo verde en cada entrega

La sección 10 promete «`pnpm check` y las e2e verdes en los dos repositorios» en cada tarea. Eso no se
puede cumplir así:

- **Zócalo no tiene contra qué probar hasta la tarea 14.** Desde la tarea 11, el código que se muda
  necesita sus pruebas unitarias con cobertura del 100 %, y esas pruebas necesitan los puntos con nombre
  llenos: un menú, permisos, ajustes. Además, `boot` corre sobre «la aplicación de ejemplo armada»,
  `screens` «con la marca de ejemplo», y las e2e también son de la aplicación de ejemplo (7.1, 7.2).
  Pero la aplicación de ejemplo llega recién en la tarea 14. Entre la 11 y la 13, Zócalo no puede tener
  `pnpm check` verde ni correr e2e.
- **El token llega tarde.** En la tarea 3 Ferrebress ya depende del paquete (por el kit), pero el token
  para instalar entra recién en la 11 («el `Dockerfile` y `deploy.yml` instalando con el token»). Desde
  la tarea 3:
  - `check.yml` instala todo con `--frozen-lockfile` y tiene `permissions: contents: read`
    (`.github/workflows/check.yml:8-9`): sin `packages: read` no puede bajar el paquete.
  - `mockups.yml` tampoco tiene ese permiso.
  - Los dos Dockerfile copian `.npmrc` (`deploy/server.Dockerfile:11`, `deploy/web.Dockerfile:13`).

  No pude comprobar si pnpm corta o sigue cuando `${NODE_AUTH_TOKEN}` no existe en `.npmrc`. Pero
  `check.yml` corta seguro.
- **El visor no se vuelve a armar al cambiar de versión.** `mockups.yml` corre solo cuando cambian
  `docs/design/**`, `tests/field/**` o el flujo (`.github/workflows/mockups.yml:8`). Pasar de versión
  cambia `pnpm-workspace.yaml` y el lockfile, y el visor publicado queda con el kit viejo.

**Qué propongo.**

- Adelantar el esqueleto de la aplicación de ejemplo a antes de la tarea 11: la marca, un menú vacío y
  los mínimos de cada punto. Cada tarea de mudanza le suma los valores de los puntos que muda, y la
  tarea 14 queda para `notes`, las e2e y las capturas.
- Si no se adelanta, que el diseño diga qué controles de Zócalo están apagados en las tareas 11 a 13 y
  por qué.
- Pasar a la tarea 3 todo el cableado del token: `.npmrc`, `packages: read` en `check.yml` y en
  `mockups.yml`, el secreto en los dos Dockerfile y en `deploy.yml`, la credencial de la nube y el
  armado de imágenes de las e2e.
- Sumar `pnpm-workspace.yaml` y `pnpm-lock.yaml` a los `paths` de `mockups.yml`.

### B4. El control de las palabras del rubro se cae en cuanto corre

**Lo que se ve.** La lista de 7.1 incluye «precio», «proveedor», «margen» y «código de barras». Zócalo
usa esas palabras con razón:

- La tienda de extensiones dice «su precio» y «Gratis» (Zócalo `chapters/07-extension-store/rules.md`,
  R2.3, R8).
- ADR-021 lo repite para la ficha de cada extensión.
- ADR-006 y ADR-015 hablan de «proveedor de identidad».
- El lenguaje visual dice «Margen de pantalla».

En el código, `margin` está en cada CSS. Hoy hay además 89 líneas, en 54 archivos de las carpetas que
van a Zócalo, con palabras del rubro, buena parte en textos que ve la persona (I1).

**Por qué importa.** Es el único control de que «Zócalo no conoce la ferretería» (ADR-022). Si da falsos
positivos desde el primer día, se llena de excepciones o se apaga.

**Qué propongo.** Que el diseño defina:

- Qué mira: textos y comentarios en castellano, nombres en inglés o las dos cosas.
- Una lista de palabras compuestas, no sueltas: «lista de precios», «código de barras», «costo»,
  «redondeo», «ferretería», `price-list`, `catalog`, `product`.
- Una lista de permitidos, escrita en Ferrebress, con el porqué de cada una (por ejemplo, el precio de
  una extensión en 07).

---

## Importantes

### I1. La marca está en mucho más que la cabecera y las claves

El contrato de «La marca» es `{ id, name }` (2.3) y solo nombra la cabecera, la huella, las claves del
dispositivo, el service worker y el aviso de versión. En el código, la marca está también en:

- **Textos que ve la persona**, en módulos que van a Zócalo:
  - `src/app/modules/sign-in/texts.ts:98,107,115,125` («Ahora Ferrebress abre tu sesión»).
  - `confirm-texts.ts:5`.
  - `users/texts.ts:80`.
  - `device-link/detail/texts.ts:30,31,102`.
  - `device-settings/texts.ts:51,63` («Instalá Ferrebress…»).
  - `frame/no-permission-texts.ts:24`.
  - `frame/scanner/texts.ts:26-27`, `frame/photo-request/texts.ts:26-27`.
  - `manual/place/back.ts:15,22,40`.
  - `frame/menu.ts:109`.
- **Imágenes del logo importadas desde vistas genéricas**: `views/basic/frame/Side/Side.tsx:5`,
  `sign-in/Entrance/qr/QrBlock.tsx:6`, `sign-in/Entrance/entering/Entering.tsx:9` y
  `device-link/Code/Code.tsx:7` importan `styles/brand/isotype.svg`, que según 2.2 se queda en
  Ferrebress. También están los `alt="Ferrebress"` de `Side.tsx:23` y `Card.tsx:90`.
- **Otros nombres fijos**: `lockName = 'ferrebress.mirror'` (`device-link/tabs.ts:5`, un nombre de Web
  Locks compartido entre pestañas) y los temporales `ferrebress-received-`
  (`server/platform/storage/files.ts:151`) y `ferrebress-pglite-`.
- **El nombre de la aplicación instalada**, que el índice de Zócalo pone en «La marca». Hoy está en
  `public/manifest.webmanifest` y en «Ferrebress pruebas» (`vite.config.ts:45-60`).

Ninguno está en la tabla de 2.4.

**Qué propongo.**

- Que `brand` sea `{ id, name, installedName, logo }` (el logo, como un recurso de la vista).
- Que los textos de Zócalo sean funciones de la marca, o que Zócalo escriba «la aplicación».
- Que `lockName` pase a armarse con `brand.id`, y que la mudanza conserve el valor de hoy.

Hay además un detalle en la cabecera: `X-${name}` se rompe con un nombre que lleve espacios o acentos.
Conviene que la cabecera salga de `id` (con la primera letra en mayúscula da `X-Ferrebress`) o que se
valide como un nombre de cabecera.

### I2. El service worker leería la marca antes de que nadie la llene

`src/app/platform/offline/worker.ts:11` arma `boxName = product.id` al cargar el archivo. `sw.ts` es una
entrada aparte (`vite.config.ts`, `input.sw`) que **no corre `main.ts`**, así que `startApp(app)` nunca
llena la marca en el contexto del service worker. Con la regla de 2.3 («un punto leído antes de llenarse
es un error que corta»), el service worker se cae al instalarse: no hay aplicación instalada ni
apertura sin conexión (Zócalo 00 · R3.6, R5). Lo mismo pasa con cualquier otra entrada que no sea
`main.ts`: `google-button.ts`, y en el servidor `images/serve.ts`, `first-administrator.ts` y los
procesos hijos.

**Qué propongo.** Que el preset (`zocaloVite(app)`) inyecte en el armado, con `define`, lo poco que
necesitan las entradas sin `startApp` (`brand.id`). Que el diseño liste cada entrada y diga de dónde
saca sus puntos.

### I3. La versión del contrato de la API mezcla los dos repositorios

`contractVersion = 3` (`src/shared/contracts/header/server-header.ts:65`) es un número único para toda la API,
genérica y de la ferretería. El comentario de ahí dice que subió a 3 por el redondeo en centavos, que
es de la ferretería. El archivo va a Zócalo (2.2, `shared/contracts`), y el diseño no dice quién sube
el número cuando cambia un contrato de Ferrebress ni cuando cambia uno de Zócalo. La aplicación la
manda en `X-App-Version` y el servidor rechaza las menores (00 · R5.5).

**Qué propongo.** Dos números en la misma cabecera: el de Zócalo, que sube Zócalo, y el de la
aplicación, que es un punto con nombre. El servidor rechaza si cualquiera de los dos es menor.

### I4. Cortes que faltan en la tabla de 2.4, y un punto que falta en 2.3

- **La auditoría de Administración usa la plata.** `src/shared/audit-log/administration.ts:3` importa
  `stepText` de `../money/money.ts`, que es de Ferrebress. Además tiene una tabla, `shown` (líneas
  17-55), con el nombre y la forma de mostrar **cada** ajuste, también los de precios, listas y fotos,
  más el texto «(cambiaron N precios)» (línea 75) y el caso histórico `inCents`. El contrato de
  `settings` (2.3) no trae cómo se nombra ni cómo se muestra un ajuste en Quién hizo qué, y
  `SettingConfirm` no trae el texto de lo que cambió («precios»). Hay que sumar al contrato
  `audit: { name; value(raw) }` y, en `confirm`, el sustantivo de lo que cuenta.
- **Los formatos.** Zócalo ya tiene el punto «Los formatos» (decimales y unidades, 00 · R8.2) en su
  índice, y el diseño no lo menciona. Lo pide el punto anterior.
- **`views/basic/administration/Administration.tsx:15,18`** importa `catalogShapes` y
  `priceListsShapes`. No está en 2.4: hoy figuran solo `AuditLog.tsx` e `Icon.tsx`.
- **`src/app/testing/menu.ts`** es de Ferrebress: esconde la pantalla de Catálogo. 2.2 manda
  `src/app/testing/` entero a Zócalo.
- **Sin destino en 2.2**: `src/app/views/index.ts`, las pruebas sueltas de la raíz de `src/app/`
  (`App.test.tsx`, `App-session.test.tsx`, `entrance-open.test.tsx`, `manual-app.test.tsx`,
  `offline-app.test.tsx`) y las de `src/server/` (`app.test.ts`, `audit-catalog.test.ts`,
  `routes-permissions.test.ts`, `table-types.test.ts`).
- **`google-button.html` y `google-button.ts`** quedan en repositorios distintos (2.2), y la página no
  nombra la marca. Que vayan juntos al preset.

### I5. Las migraciones juntadas por esquema se rompen en la primera migración nueva de cualquiera de los dos

3.6 propone que las migraciones 002 y 003 de Ferrebress se junten con la 001 de Zócalo en la misma tabla
de `administration` y corran «en orden de nombre». Kysely exige dos cosas (`migrator.js:453-508`): que
toda migración corrida siga en la lista, y que cada nueva vaya, por nombre, después de la última
corrida.

Zócalo no conoce los nombres de Ferrebress. Si su próxima migración de `administration` se llama
`002-…`, en la base de pruebas, que ya corrió `002-step-cents` y `003-photo-sizes`, queda en el medio:
el servidor no arranca y dice «corrupted migrations». Lo mismo si los dos suman una `004-…`. Las pruebas
no lo ven, porque PGlite arranca de cero y corre todo en orden. Recién se ve en el despliegue.

**Qué propongo.** La opción c) de la Pregunta 2, abajo. Si se mantiene la a), hacen falta:

- Un prefijo por dueño (`zocalo-004-…`, `app-004-…`), o `allowUnorderedMigrations` en los esquemas
  compartidos.
- Un control de que no se repita un nombre.

### I6. El kit: las pantallas de Zócalo cargan archivos que el diseño deja en Ferrebress

En `docs/design/mockups/v15/`:

- **Archivos de la ferretería.** Casi todas las pantallas de Zócalo cargan archivos que 4.2 deja en el
  `common/` de Ferrebress:
  - `desktop/users`, `roles`, `audit-log`, `administration`, `anomalies`, `tickets`, `processes`, …
    cargan `../../common/stock-adjust.js` y `whatsapp.js`.
  - Las del celular cargan `phone-data.js`.
  - Muchas cargan `icons-more.js`.
  - `extension-store` carga `extensions-data.js`.
  - `phone/tickets`, `ticket`, `all-tickets`, `processes`, `process` y `process-editor` cargan
    `../price-lists/lists.css`, el CSS de una pantalla de la ferretería.
- **El logo, con ruta fija.** `frame.js:936` y las entradas (`desktop/sign-in`, `sign-in-landing`) piden
  el logo en `../../common/brand/…`. En cambio 4.4 pone el logo de ejemplo en `kit/example/`: o las
  pantallas de Zócalo no encuentran el logo en su propio visor, o Zócalo trae `common/brand/` y la copia
  choca con la de Ferrebress, y según 4.2 eso corta.
- **`desktop/ready.js` y `phone/ready.js`** (`FB_READY`) listan juntas las pantallas de los dos. 4.1 no
  los nombra, y van a chocar al copiar.
- **`design-notes.md`** enlaza `logo/index.html`, que queda en Ferrebress.

**Por qué importa.** La tarea 2 es bastante más que mover carpetas, y la regla «choca → corta» se dispara
con `ready.js` en cuanto se use.

**Qué propongo.** Que 4.1 diga qué pasa con cada uno de estos archivos:

- `icons-more.js` pasa a Zócalo, o se parte.
- `stock-adjust.js` y `whatsapp.js` se cargan solo si `app.js` los pide.
- El logo sale de `app.js`.
- `ready.js` pasa a ser un punto de `app.js`.

### I7. `zocalo kit` en `postinstall`

- **Corre donde no hay maquetas.** Corre en cada `pnpm install`: también en los Dockerfile, donde
  `docs/design` no está copiado, y en `check.yml`. No pude comprobar si pnpm corre el `postinstall` de la
  raíz con `--filter`. Si lo corre, el armado de la imagen falla o escribe donde no debe.
- **Los enlaces sí dependen de la copia.** «`pnpm links` no se entera» (4.2) no es cierto: hay 37
  enlaces en los capítulos de Ferrebress a pantallas de Zócalo dentro de `v15/`, por ejemplo
  `docs/chapters/02-users/screens.md:6` y `06-administration/screens.md:21`. Sin la copia, `pnpm links`
  falla. La constitución pide para un cambio solo de `.md` «`pnpm links && pnpm secrets`»: en un clon
  sin `pnpm install`, eso no pasa.
- **El `.gitignore` se escribe solo.** O se sube, y entonces cambia con cada versión, o se ignora a sí
  mismo.

**Qué propongo.**

- `pnpm kit` explícito: en `mockups.yml`, en `check.yml` antes de `links`, y a mano para mirar las
  maquetas. No en `postinstall`.
- Que los capítulos de Ferrebress no enlacen las pantallas de Zócalo, y nombren el capítulo de Zócalo
  como manda ADR-025.
- Una sola línea fija en el `.gitignore` de Ferrebress que ignore las carpetas que pone el kit, por
  ejemplo un archivo `v15/.zocalo-kit` con la lista y `zocalo kit --clean`.

### I8. El espacio de trabajo de los dos repositorios, en detalle

- **El archivo de arriba manda.** Al instalar desde la carpeta de arriba, pnpm usa el
  `pnpm-workspace.yaml` y el `.npmrc` de **esa** carpeta. El `catalog` de Ferrebress (3.4), su
  `save-exact`, `engine-strict` y la regla del alcance `@carlos-illobre` hacia GitHub (6.4, y la defensa
  contra la confusión de dependencias de la sección 8) tienen que estar repetidos ahí, o
  `"catalog:"` no resuelve.
- **Pasar de un modo al otro reinstala todo.** Además, `pnpm audit` (`vulnerable`) usa el lockfile del
  repositorio y no el de arriba: en el espacio de trabajo audita lo publicado.
- **Puede haber dos copias de Zócalo.** Si la versión de un par difiere entre Zócalo y la aplicación
  (preact, zod, kysely, hono), hay dos copias. Lo mismo si los paquetes de Ferrebress que dependen de
  Zócalo (`shared`, `server`, `app`) le resuelven pares distintos: pnpm arma una variante del paquete
  por cada juego de pares. Con dos copias de Zócalo, un registro se llena en una y se lee en la otra.
  El control `zocalo` («una sola copia») lo detecta, pero el diseño lo prende recién en la tarea 13.
  Tiene que estar desde la primera tarea que instala el paquete.

### I9. El acceso al registro de GitHub desde otro repositorio

Según la documentación de GitHub sobre el registro npm, el `GITHUB_TOKEN` de un flujo de Ferrebress
puede instalar un paquete enlazado a **otro** repositorio solo si en la configuración del paquete se le
da acceso a ese repositorio («Manage Actions access»). Si no, hace falta un token personal. No pude
comprobar si esto vale también para un paquete público. 6.2 y 6.4 no lo dicen: hay que sumarlo a la
tarea 1, junto con la visibilidad pública.

Hay dos cosas más que no pude comprobar:

- **La nube.** Que el entorno de la nube pueda agregar una credencial por dominio (6.4). Además, las
  descargas del registro npm de GitHub suelen redirigir a otro dominio, que también tendría que estar
  permitido.
- **El token en el armado.** El secreto de BuildKit es un archivo; para que pnpm lo lea hay que pasarlo
  a la variable (`--mount=type=secret,id=npm,env=NODE_AUTH_TOKEN` con la sintaxis de Dockerfile
  reciente, o `NODE_AUTH_TOKEN=$(cat /run/secrets/npm)`).

### I10. La Pregunta 3 a) contradice el control `pack`, y la sección 5 no describe las e2e de hoy

- **Las pruebas no viajan.** La opción a) dice que «Zócalo las exporta y Ferrebress las corre», pero
  `pack` exige que el paquete «no tenga pruebas» (7.1) y `files` no las incluye (8).
- **El armado es de Ferrebress.** Las e2e de hoy arman su entorno con `deploy/Caddyfile` y la imagen de
  `deploy/web.Dockerfile` de Ferrebress (`tests/e2e/stack/caddy.ts:9-17`).
- **No corren en Docker con PostgreSQL.** Levantan el servidor con Node y **PGlite en memoria**
  (`tests/e2e/stack/start.ts:73-84`, `DATABASE_URL: 'memory://'`). La sección 5 dice que Zócalo las
  corre «con el mismo armado de Docker que Ferrebress (Caddy, servidor, PostgreSQL, `images`)», y no es
  así.

**Qué propongo.** Que las especificaciones e2e y el armado vayan en una subruta `./testing/e2e`, como
excepción declarada de `pack`, con el Caddyfile, la entrada del servidor y el `.env` como parámetros.
Que la sección 5 describa el armado real.

### I11. «Cada módulo dice de qué extensión es» no tiene tarea

La sección 1 dice que «la separación deja a cada módulo diciendo de qué extensión es», como pide Zócalo
ADR-021. `ServerModule` no tiene ese dato (`src/server/platform/modules.ts:52-56`), ni el contrato de
`serverModules` (2.3) ni ninguna tarea de la sección 10 lo agregan. O se suma un campo, por ejemplo
`extension?: string`, a la tarea 10, o se saca la frase de la sección 1.

---

## Mejoras

1. **`exports` con comodines (`./server/*`, `./app/*`) hace pública cada carpeta interna.** Un cambio
   adentro de un módulo de Zócalo pasa a romper la API pública según SemVer, y Ferrebress puede saltarse
   la fachada: la regla `entre-modulos-solo-la-fachada` de `.dependency-cruiser.cjs:38-45` mira
   `^src/…` y no las rutas del paquete. Propongo exportar solo las fachadas (`modules/*/index`),
   `platform/*`, `testing/*` y `contracts/*`, o sumar la regla sobre las rutas del paquete. Cuidado: la
   ruta resuelta cambia entre los dos modos (`../zocalo/src/…` y `node_modules/…/dist/…`), y las reglas
   tienen que contemplar las dos.
2. **Dos entradas para lo mismo.** `zocalo db-types` (3.6) y un `db-types.ts` de pocas líneas en
   Ferrebress (2.2); `zocalo check` y un `tools/cli.ts` de pocas líneas. Conviene elegir una sola forma:
   el `bin` con un archivo de configuración de la aplicación (sus rutas, `manual`, `overrides`).
3. **El control `neutral` sobra.** `files` ya deja `example/` afuera, y dependency-cruiser ya impide que
   `src/` lo importe. Buscar el nombre de la aplicación de ejemplo («Ejemplo», «notas») en todo lo demás
   da más falsos positivos que errores encontrados.
4. **«Nada importa una ruta de Zócalo que no está en `exports`»** (7.1) ya lo controlan Node y
   TypeScript con `exports`. No hace falta una regla más.
5. **El Caddyfile y los Dockerfile, repetidos.** La aplicación de ejemplo necesita las mismas cabeceras
   de seguridad (la política de contenido, `X-Frame-Options`, el botón de Google). Copiar el
   `deploy/Caddyfile` a Zócalo deja dos copias que se desparejan. Mejor que Zócalo traiga en `config/`
   un Caddyfile base (`import`) y que el de Ferrebress sume solo lo suyo.
6. **Las metas de la sección 9 se contradicen con el resto.**
   - «`pnpm check` de Ferrebress no más lento» no cierra con la Pregunta 3 a), que suma minutos, ni con
     el espacio de trabajo (B2, punto 4).
   - «La imagen del servidor … en la tarea 11» debería decir 12.
   - El peso del paquete (4 MB y 12 MB) no se midió. El kit sin capturas ya pesa unos 6,9 MB sin
     comprimir (`v15/` sin los `.png`), más el código compilado y sus `.d.ts`.
7. **Lo privado y los importes sensibles.** 2.3 usa `private: true` en los permisos y lo llama «punto
   Lo privado». En el índice de Zócalo, «Lo privado» es la lista de datos personales de afuera, y lo
   que esconde `may.ts` (`src/app/modules/sign-in/may.ts:12-15`) es más bien «Los importes sensibles».
   Conviene usar el nombre del índice, o uno nuevo como `hiddenWhenSignedOut`, para no mezclar los dos.
8. **Las licencias de las letras.** El kit publica Manrope y Kanit, y la vista,
   `google-sans-latin.woff2`. Manrope y Kanit tienen licencia OFL, que exige acompañarlas con su texto,
   y en el repositorio no está. No pude comprobar la licencia del archivo de Google Sans. La sección 8
   («Qué no debe salir en un paquete público») tendría que sumar «las licencias de lo de terceros que
   viaja».
9. **La tabla de permisos por ruta, repetida.** `routes-permissions.test.ts` en Ferrebress «sobre las
   rutas de los dos» (8) repite en Ferrebress la tabla de las rutas de Zócalo, y cada versión de Zócalo
   con una ruta nueva la rompe. Mejor que Zócalo exporte su tabla en `server/testing` y que Ferrebress
   le sume la suya.
10. **`zocalo:verify` corre solo cuando alguien se acuerda** (6.3). Puede correr en `check.yml` cuando
    el lockfile cambia la versión de Zócalo.
11. **6.5 confunde.** Dice «Lo mismo el primer Administrador en `deploy/oracle/install.sh`», pero según
    2.2 `src/server/first-administrator.ts` queda en Ferrebress con la misma ruta, y entonces
    `install.sh:125` no cambia. Además, el `command` de `images` en `deploy/compose.yml:55` sí cambia.
    Eso alcanza a la máquina sin tocarla, porque `deploy/oracle/deploy.sh:50` baja el compose de cada
    commit, y conviene decirlo, así nadie corre `install.sh` de nuevo.
12. **`sibling(import.meta.url, 'process')`** (2.4) también hace falta para
    `server/modules/price-lists/reading/pool.ts:14`, cuando Ferrebress se arme alguna vez compilado.
    Hoy no hace falta, porque Ferrebress corre su fuente. Basta una línea que lo diga.

---

## Las preguntas para Carlos

1. **El registro.** De acuerdo en respetar lo que decidió Carlos, pero la pregunta subestima el costo
   del token: son seis lugares (la máquina de Carlos, la nube, tres flujos y dos Dockerfile), más dar
   acceso al repositorio de Ferrebress en el paquete (I9) y quizás un dominio más en la nube. Falta una
   opción c), que se queda en GitHub y no pide token: **publicar el `.tgz` como archivo de una versión
   (*release*) de Zócalo** y que Ferrebress lo instale por su dirección pública
   (`https://github.com/carlos-illobre/zocalo/releases/download/v0.4.2/zocalo-0.4.2.tgz`).
   - Lo que se mantiene: el lockfile guarda la suma igual, la atestación es la misma y la versión
     sigue fija en el `catalog`.
   - Lo que se gana: no hay token en ningún lugar.
   - Lo que se pierde: no es un «registro», y no hay rangos de versión, que de todos modos no se usan.

   Recomendaría c) antes que a).
2. **La base de pruebas.** El planteo es engañoso: la b) no es la única alternativa a juntar migraciones.
   La 002 y la 003 **no hacen nada en una base nueva**: actualizan o borran filas que no existen. Solo
   importan en la base de pruebas, donde ya corrieron. Una opción c), más simple que las dos:
   - Zócalo se queda solo con la 001.
   - Ferrebress borra la 002 y la 003.
   - Una vez, en la base de pruebas, se borran las dos filas de `administration.kysely_migration`:
     a mano, o con un paso de Ferrebress antes de migrar que se saca en la versión siguiente.
   - No se pierde ningún dato, y no queda para siempre un mecanismo de migraciones con dos dueños, que
     además se rompe (I5).

   El punto «Las migraciones que suma la aplicación» se diseña el día que haga falta de verdad.
   Recomiendo c).
3. **Las e2e y las capturas.** Mientras dura la mudanza (tareas 11 a 13), es a) sí o sí: es la única
   prueba de que «Carlos no ve diferencias» antes de que lo vea él. Después, un juego chico de e2e
   genéricas en Ferrebress (entrar, cabeceras, sin conexión) y las capturas de la entrada y del marco con
   su marca, no todas. Antes hay que resolver I10: hoy `pack` no deja exportarlas. Y la constitución
   pide justificar ante Carlos cada e2e antes de escribirla.
4. **Lo que comparten la maqueta y la aplicación.** De acuerdo con a). La prueba que controla que los
   íconos y las piezas tengan los mismos nombres puede esperar a T135: hasta entonces la aplicación
   dibuja con «Mostrador» y no hay nada que comparar.
5. **Quién publica.** De acuerdo con a). No suma riesgo: el mismo agente ya sube directo a `main` de
   Ferrebress, que se despliega solo. Lo que importa es que el flujo controle que el commit de la
   etiqueta esté en `main` (`git merge-base --is-ancestor`), porque una etiqueta se puede poner en
   cualquier commit subido.
6. **La historia.** Recomiendo **b)**, al revés que el diseño:
   - **Trae las palabras del rubro.** La historia de esos archivos está llena de mensajes de commit y de
     versiones viejas con palabras de la ferretería (`product.ts`, los ajustes de precios). Llevarla a
     Zócalo contradice «Zócalo nace sin palabras de ningún rubro» (ADR-022).
   - **Se pierde igual.** Filtrar por rutas corta la historia de los archivos que ya se movieron antes
     dentro de Ferrebress.
   - **No hace falta.** Ferrebress es público, y su historia sigue a mano con el commit de la mudanza
     que nombra el de origen.
7. **La licencia.** De acuerdo con a), pero por otra razón. El ADR-021 ya protege las extensiones pagas
   con un repositorio privado, así que la licencia del núcleo no es lo que permite cobrarlas. La razón
   buena es que se puede volver atrás: siempre se puede abrir después, y una versión publicada con MIT no
   se puede cerrar. Falta sumar las licencias de lo de terceros que viaja en el paquete (mejora 8).
