# Diseño técnico de la separación de Zócalo

Cómo pasa lo genérico de Ferrebress a Zócalo sin cambiar lo que hace Ferrebress. Es la tarea T151 del
[plan](../project/roadmap.md) (T007 del plan de Zócalo).

**Zócalo es una colección de librerías independientes**
([ADR-023 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-023-a-collection-of-libraries.md)),
en un solo repositorio y con una sola versión. Una de ellas son las extensiones. Ferrebress toma solo las
librerías que usa y decide cuáles van fijas y cuáles como extensión.

Zócalo queda adentro de Ferrebress como **submódulo de git**, fijado en una etiqueta de versión, y
Ferrebress usa su código fuente por el espacio de trabajo de pnpm
([ADR-022 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-022-zocalo-platform.md)).
Al servidor de una ferretería va solo lo fijo y las extensiones instaladas
([ADR-024](adr/ADR-024-one-installation-per-store-and-extensions.md);
[ADR-021 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-021-one-installation-per-business-and-extensions.md)).

Este diseño toma como base dos fuentes:

- **Las dos revisiones del diseño anterior**, la [de diseño](zocalo-separation-design-review.md) y la
  [de seguridad](zocalo-separation-security-review.md). Qué se tomó de ellas y qué no está en la
  sección 14.
- **Lo que ya separó la segunda aplicación, Supermercado**, en sus paquetes por capa (`packages/*`).

**Decidido por Carlos:**

- **Zócalo es un submódulo**, fijado en una etiqueta `v0.x.y` de `main`, sin registro ni paquete
  publicado.
- **El kit visual viaja con Zócalo.**
- **Al servidor va solo lo fijo y lo instalado.**
- **Las e2e:** Ferrebress corre las de Zócalo desde el submódulo, más una nueva, «Ver costos» al cerrar
  la sesión.
- **La maqueta y la aplicación comparten ya la paleta y la letra.** Los íconos y las piezas, con T135.
- **El agente crea la etiqueta** en `main` de Zócalo después de probar contra Ferrebress.
- **La historia no se lleva:** el código se copia.
- **Zócalo va sin licencia.**
- **Las migraciones 002 y 003 de Administración** se iban a borrar. Con este corte no hace falta, porque
  Administración queda en Ferrebress (sección 2.3; Pregunta 1).

El resto es la propuesta del arquitecto. Lo que hace Carlos en GitHub son las tareas `[carlos]` de la
sección 12.

## 1. Qué resuelve y qué no

**Resuelve:**

- Qué librerías tiene Zócalo, de cuáles depende cada una, su forma de uso y qué va de Ferrebress a cada
  una (sección 2).
- Cómo Ferrebress arma su aplicación llamando a las librerías, en lugar de llenar puntos con nombre
  (sección 3).
- La forma del repositorio de Zócalo, sus dependencias y sus versiones (sección 4).
- El kit visual (sección 5) y las aplicaciones de ejemplo (sección 6).
- El submódulo, el despliegue, los visores y las sesiones en la nube (sección 7).
- La librería de extensiones, el molde, qué va fijo y qué como extensión en Ferrebress, y las imágenes
  solo con lo fijo (sección 8).
- Los controles y las pruebas (sección 9), la seguridad (sección 10), las metas (sección 11), las tareas
  (sección 12) y los ADR (sección 13).
- Lo que Supermercado tendría que hacer para pasarse (sección 15).

**No resuelve:**

- **Los capítulos de cada librería en Zócalo.** Se reescriben con la etapa 3 (T148), uno por librería,
  como pide el ADR-023.
- **La tienda y el catálogo.** Firmar los paquetes, el servicio del catálogo, instalar y desinstalar
  desde la pantalla, «Para vos» por persona y la licencia son otra entrega (Zócalo 07, Ferrebress 18).
  Esta separación deja listos:
  - el molde;
  - los paquetes sin firmar;
  - la carga de lo instalado;
  - el control de que ninguna imagen trae código de una extensión.
- **El manual.** Queda en Ferrebress (2.3).
- **La interfaz 1.5 en la aplicación** (T135).

**Lo que no cambia, y se controla.** Si una tarea de la sección 12 necesita cambiar algo de esta lista,
vuelve a Carlos.

- Lo que la persona ve y hace, también cada texto.
- Las rutas y los códigos de la API, y el número del contrato.
- Los esquemas, las tablas y los nombres de las migraciones. Así la base de pruebas sigue igual, sin
  ningún paso de una vez.
- Los tipos de la auditoría.
- Lo que la aplicación guarda en el dispositivo y sus claves (`ferrebress…`).
- El candado entre pestañas (`ferrebress.mirror`).
- La cabecera (`X-Ferrebress`).
- El `rpName` y el dominio de las huellas.
- El nombre de la aplicación instalada.
- El peso del arranque.

Ahora estos valores **los pasa Ferrebress a cada librería como parámetro**. Las extensiones que hoy anda
la instalación siguen instaladas (8.5).

## 2. Las librerías

### 2.1. La regla

**Una librería resuelve una cosa, no conoce a ninguna aplicación y tiene una forma de uso chica**, que
dice su `README.md`: qué exporta, qué recibe y de dónde sale.

- **Lo que depende de la aplicación lo recibe al armarse,** como parámetros o como funciones. Por
  ejemplo, la marca, los nombres, los topes, quién puede entrar y las consultas a la base.
- **No guarda estado global.**
- **Puede traer sus pantallas** (Preact, con las piezas de `ui`).
- **Puede traer sus tablas listas en `./postgres`**, que la aplicación usa o no: una aplicación puede
  guardar a su manera y darle sus consultas, como hace Supermercado con la entrada.

**Va a Zócalo lo que ya usa más de una aplicación, y lo genérico que ya está hecho** y nombra el ADR-023.
Lo que solo usa Ferrebress y es del rubro queda en Ferrebress. También queda lo genérico que hoy solo usa
Ferrebress y que no vale la pena separar todavía (2.3).

**Zócalo empieza desde los paquetes de Supermercado** (Pregunta 2 a). Esos paquetes ya están separados de
Ferrebress, con la aplicación como parámetro y con sus pruebas. Cada tarea que muda algo de Ferrebress le
suma a la librería lo que Ferrebress usa y Supermercado no, como opciones que no cambian lo que ya anda.
Así hay una sola versión de cada cosa, en vez de dos parecidas.

### 2.2. La lista

Cada librería es un paquete del espacio de trabajo en `zocalo/packages/<nombre>/`, con el nombre
`@carlos-illobre/<nombre>`, el mismo que ya usa Supermercado. Así, para Supermercado, pasarse es cambiar
de carpeta y no de `import`.

| Librería | Qué hace | Su forma de uso (lo principal) | Depende de | Usa | Sale de |
|---|---|---|---|---|---|
| `server-kit` | Lo común de un servidor Hono | `createHttp({ contractHeader, contract, origin, limits, trustedProxy })`, `fail`, `readBody`, `createRateLimiter`, `createEvents<E>()`, `createShutdown`, `systemClock`, `newId`, el tipo `ServerModule` | — | Ver abajo | Supermercado; Ferrebress `server/platform/{http,guards,limits,events,ids,clock,header-fields,request-checks,network,start-parts}` |
| `storage` | La base y los archivos | `openDatabase(url)`, `migrate(db, schemas)`, `diskFiles(root, { tempPrefix })` (con recibir por flujo, de Ferrebress), `./table-types` (recibe los esquemas por parámetro), `./testing` | — | Ver abajo | Supermercado; Ferrebress `server/platform/storage/{db,files}`, `table-types.ts`, `testing/pglite-template` |
| `audit` | Quién hizo qué: escribir, leer y la pantalla | `createAudit({ path, timeZone, now })` con `record`. `./read` es la consulta por año y por filtro. `./views` es la pantalla, que recibe `types`, `groups` y `nameOf(id)` | `ui`, `app-kit` (solo `./views`) | Ver abajo | Supermercado; Ferrebress `server/platform/storage/audit/`, `modules/audit-log/`, `views/basic/audit-log/` |
| `realtime` | El canal SSE por temas | `./server`: `createHub({ topics })`, con `authorize`, el parámetro y el estado inicial por tema como opciones de Ferrebress. `./browser`: `createRealtime({ path })` con `want(tema, handler)` | `server-kit` | Ver abajo | Supermercado; Ferrebress `server/platform/realtime/`, `app/platform/realtime/` |
| `sign-in` | Entrar con Google y con la huella, y las sesiones | Ver abajo | `server-kit`, `storage` (solo `./postgres`), `ui` y `app-kit` (solo `./views`) | Ver abajo | Supermercado; Ferrebress `modules/sign-in/` (los dos lados) y `views/basic/sign-in/` |
| `users` | Personas, roles fijos y permisos | Ver abajo | `sign-in`, `storage`, `realtime`, `ui`, `app-kit` | Ferrebress | Ferrebress `modules/users/` (el núcleo simplificado, Zócalo 02 · R8.1) |
| `roles` | «Usuarios completo» | Armar roles, las sesiones y las huellas de otro, y «Sin permiso» completo: `createRoles(users)` | `users` | Ferrebress | Ferrebress `modules/users/roles/` y lo de Zócalo 02 · R8.7 |
| `device-link` | El vínculo del celular con la computadora, el lector y las fotos | `createDeviceLink({ db, realtime, sessions, pairingDays, lockName })`. Sus pantallas reciben `appName` | `sign-in`, `realtime`, `camera`, `storage`, `ui`, `app-kit` | Ferrebress | Ferrebress `modules/device-link/` sin el espejo |
| `mirror` | «Espejo» | `useMirrored(nombre, valor)`, que sin la librería es local. `createMirror(deviceLink)` | `device-link`, `realtime`, `app-kit` | Ferrebress | Ferrebress `app/platform/mirror/` y el espejo de `device-link` |
| `offline` | «Sin conexión»: hoy, la entrada sin conexión | `createOfflineSignIn({ sessions, storageKey })` | `sign-in`, `app-kit` | Ferrebress | Ferrebress `app/platform/offline/`, su parte de `sign-in` |
| `preferences` | El tema claro u oscuro y «Configuración completa» | `./theme` (el `theme` de Supermercado), las animaciones, el formato de la hora, el nombre del dispositivo y la pantalla, con `storageKey` | `app-kit`, `ui` | Supermercado (el tema); Ferrebress (lo demás) | Supermercado `theme`; Ferrebress `modules/device-settings/preferences` |
| `keyboard` | «Atajos de teclado» | `createKeyboard({ keymap, shortcuts })` y el mapa de atajos | `app-kit` | Ferrebress | Ferrebress `packages/keyboard/`, `app/keyboard/` |
| `app-kit` | Lo común de una aplicación web instalable | `./api`, `./store`, `./router`, `./lazy`, `./last-seen`, `./notices`, `./update`, `./service-worker` (con `cacheName`) | `preact` | Ver abajo | Supermercado; Ferrebress `app/platform/` |
| `ui` | Las piezas de la vista y los íconos | Los componentes de `views/basic/ui`, `Icon` con las formas que le pasa la aplicación | `kit`, `preact` | Ferrebress | Ferrebress `app/views/basic/ui/` |
| `frame` | El marco: el menú, Más, la luz de conexión, la versión nueva y «Algo salió mal» | `Frame({ menu, screens, overlays, person, onSignOut, connection })`. El menú lo arma la aplicación | `ui`, `app-kit` | Ferrebress | Ferrebress `modules/frame/`, `views/basic/frame/`, `shell/` |
| `kit` | El kit visual de las maquetas y la paleta y la letra de la aplicación | Ver la sección 5 | — | Ver abajo | Ferrebress `v15/common/` y las maquetas de Zócalo |
| `images` | Abrir fotos y PDF en un contenedor aislado | `createImagesClient({ url, timeMs })`, `./local`, la entrada del contenedor | — | Ver abajo | Supermercado; Ferrebress `server/platform/images/` (el grupo de procesos y lo de las fotos de productos) |
| `camera` | La cámara: sacar una foto y leer códigos | `createCamera({ device, maxSide, quality })`, `findQr`, `scan(video, formats)` (de corrido, de Ferrebress) y `permissionHelp(…, appName)` | — | Ver abajo | Supermercado; Ferrebress `app/platform/{camera,scanner,images}` |
| `spreadsheet` | Leer y escribir planillas (SheetJS en el repositorio) | `readSheet`, `writeSheet` | — | Ver abajo | Supermercado; Ferrebress `server/vendor/` y la lectura de las listas |
| `extensions` | Las extensiones: el molde, la carga, los paquetes y después la tienda | Sección 8 | `server-kit`, `storage`, `app-kit`, `ui` | Ferrebress | Nuevo |
| `checks` | Los controles de `pnpm check` y las configuraciones base | Ver abajo | — | Ver abajo | Supermercado; Ferrebress `tools/checks/`, `tools/{files,source-code}.ts` |

Las celdas que dicen «Ver abajo»:

- **La columna «Usa».** «Los dos» quiere decir Supermercado y Ferrebress, y vale para:
  - `server-kit`, `storage`, `audit`, `realtime` y `sign-in`;
  - `app-kit`, `kit`, `images`, `camera`, `spreadsheet` y `checks`.

  En `audit`, Supermercado usa solo escribir.
- **La forma de uso de `sign-in`:**
  - `./server`: `verifyGoogleCredential`, la huella, `createSessions({ data, limits })`, la cookie,
    `createOneUse` y `createAttempts`;
  - la política, aparte: `createSignIn({ isAllowed(identity), record })`;
  - `./browser`: el marco de Google, la huella y `createLock({ afterMs })`, el bloqueo al ocultarse, de
    Supermercado;
  - `./views`: la entrada, con `appName`, `logo`, `scene` y `texts`;
  - `./postgres`: las tablas de Ferrebress, con sus nombres de hoy.
- **La forma de uso de `users`:**
  - `createPermissions(definitions)` da `can()`, tipado por la lista: un genérico, no un registro;
  - `createUsers({ db, sessions, fixedRoles, permissions })` y sus pantallas;
  - `isAllowed` para `sign-in`: es una persona activa.
- **La forma de uso de `checks`:** cada control es una función que recibe sus carpetas y sus topes, y la
  aplicación los llama desde su `tools/cli.ts`. Además trae `./config/*`, las bases de `tsconfig`,
  Biome, dependency-cruiser, Vitest y Playwright, y el Caddyfile base.

**Las que vienen después**, cuando se programen: `ai`, `ai-connections`, `feedback` (Mejoras y errores)
y `processes`.

**Las que quedan en Supermercado** hasta que otra aplicación las necesite: `ai-extract` y `mail-in`.
`ai-extract` pasa a Zócalo cuando Ferrebress programe sus lectores generados por IA (08 b).

### 2.3. Lo que queda en Ferrebress, y por qué

| Qué | Por qué queda |
|---|---|
| El catálogo, las listas de precios, los precios, la plata y la búsqueda | Son del rubro |
| **Administración**: los ajustes para todos, sus grupos, la confirmación, el redondeo y la pantalla | Ver abajo |
| **Las anomalías** | Solo Ferrebress las tiene, y hoy todas sus resoluciones son de las listas de precios |
| **El manual** (`tools/manual/`, la pantalla y `docs/manual/`) | Lo usa solo Ferrebress, y la etapa 5 lo rehace |
| La configuración del dispositivo, sin «Configuración completa» | Lo que queda es poco: «Instalar en este dispositivo» llama a `app-kit`, y «Lo tuyo» a `sign-in` |
| La composición: la marca, el menú, la lista de permisos y qué va fijo y qué como extensión | Es lo que la hace Ferrebress (sección 3) |

**Por qué Administración queda en Ferrebress:**

- Hoy la usa solo Ferrebress. Supermercado tiene sus pocos ajustes en su propio módulo (`settings`).
- Separarla pedía el contrato más grande de todos: `confirm`, `audit.value`, los grupos y los paneles.
- Lo que una librería necesita de un ajuste lo recibe como función: `sessions.limits()`,
  `deviceLink.pairingDays()` y la hora de actualizar para `extensions`.
- Sus migraciones, también la 002 y la 003, siguen donde están.

Si una segunda aplicación la necesita, se separa entonces.

**Con la Pregunta 1 b**, Administración y las anomalías van a Zócalo como librería. Vuelven el contrato
de los ajustes del diseño anterior y borrar las migraciones 002 y 003, con su paso de una vez.

### 2.4. Qué va de Ferrebress a cada librería

La columna «Sale de» de 2.2 dice la carpeta de Ferrebress de cada una. Además:

- **Las pruebas de Ferrebress del código que se muda van con él**, a la librería. Las que prueban cómo
  lo usa Ferrebress quedan en Ferrebress.
- **Los dobles de prueba van al `./testing` de su librería:**
  - el Google de mentira y la huella de mentira, a `sign-in`;
  - la plantilla de PGlite, a `storage`;
  - las imágenes locales, a `images`.
- **`server/testing/config.ts`** pasa a `server-kit/testing`, con `example.com` y `192.0.2.x`.
- **Lo que hoy nombra a Ferrebress adentro del código genérico** pasa a ser un parámetro que Ferrebress
  le da a la librería al armarla:
  - el nombre de la cabecera y su número;
  - el prefijo de las claves del dispositivo;
  - `lockName`;
  - los prefijos de los temporales;
  - el `rpName`;
  - `appName` en los textos;
  - el logo en las pantallas.
- **Los textos de las pantallas de una librería** viven en la librería, con `appName` donde hoy dicen
  «Ferrebress». Ferrebress pasa `'Ferrebress'`, así no cambia ningún texto.

Lo que hoy importa lo genérico de Ferrebress, y cómo se corta:

| Hoy | Se corta con |
|---|---|
| `server/modules.ts` junta todo | Lo arma Ferrebress en su `app.ts` (sección 3) |
| Administración `recalculator.ts`, los ajustes de precios en `shared/contracts/administration.ts` | Quedan en Ferrebress con Administración |
| `contracts/product.ts`, los textos con «Ferrebress», el logo en `Side`, `QrBlock`, `Entering`, `Code` y `Card` | Parámetros (`appName`, `logo`, `storageKey`, `lockName`, `contractHeader`) |
| `shared/contracts/permissions.ts`, `frame/permission-icons.ts`, `sign-in/may.ts` | `createPermissions` con la lista de Ferrebress, que suma las de cada librería |
| `shared/audit-log/index.ts` y la pantalla con los tipos del catálogo | La pantalla de `audit` recibe `types` y `groups` |
| `anomalies/{rows,summary}.ts` | Quedan en Ferrebress |
| `frame/menu.ts`, `counts.ts`, `views/basic/index.tsx` | `Frame({ menu, screens, overlays })`: lo arma Ferrebress |
| `app/keyboard/shortcuts/keymap.ts` y los `shortcuts/` de cada módulo | `createKeyboard({ keymap, shortcuts })`, en la carpeta de Ferrebress de esa extensión |
| `table-types.ts` con `createModules` | `./table-types` recibe los esquemas |
| `vite.config.ts` con el manual y «Ferrebress pruebas» | El preset de `app-kit/vite` recibe el nombre; el manual queda en Ferrebress |
| `server/testing/sign-in/sign-in-server.ts` con `PriceListsOptions` | El servidor de prueba de `sign-in` recibe sus rutas, sin módulos ajenos |

## 3. Cómo arma Ferrebress su aplicación

En lugar de llenar registros globales (los «puntos con nombre»), **Ferrebress llama a cada librería y le
pasa lo suyo**:

- **El servidor.** `src/server/app.ts`:
  1. abre la base;
  2. arma `createHttp` con su cabecera y su contrato;
  3. arma `sign-in` con `isAllowed` de `users`;
  4. arma `users` con su lista de permisos y sus roles fijos;
  5. arma `device-link`, `realtime`, `audit` e `images`;
  6. arma sus propios módulos;
  7. monta las rutas de todos;
  8. corre `migrate(db, schemas)` con la lista de esquemas en el orden de hoy.

  Es largo pero plano, y se lee de arriba abajo.
- **La aplicación.** `src/app/main.ts`:
  1. arma `createApi`, `createRealtime`, `createPermissions` y `createLock`;
  2. arma la entrada de `sign-in` con su logo y su escena;
  3. arma su menú y sus pantallas;
  4. dibuja `Frame`.
- **Los permisos.** Cada librería exporta sus definiciones (`usersPermissions`, `deviceLinkPermissions`,
  …). Ferrebress las junta con las suyas en `src/shared/permissions.ts` y llama a `createPermissions`.
  - El tipo de `can()` sale de esa lista, sin `Register` ni declaración de módulos.
  - `hideOnSignOut` es obligatorio en `PermissionDefinition`.
  - Que un permiso incluya otro lo escribe Ferrebress en su lista: ya no hace falta `amend`.
- **El único registro que queda es el de las extensiones instaladas** (8.4), porque se conocen recién
  al arrancar. La librería `extensions` las carga y le devuelve a Ferrebress sus partes: las rutas, las
  opciones del menú, las pantallas, los permisos y los esquemas. Ferrebress las suma a lo suyo antes de
  armar. No hay otro estado global.
- **El número del contrato vuelve a ser uno solo, el de Ferrebress**, porque Ferrebress monta todas las
  rutas. Cuando una versión de Zócalo cambia una ruta de una librería, su `README.md` lo dice, y
  Ferrebress sube su número al pasar a esa versión.

## 4. El repositorio de Zócalo

- **Las carpetas:**
  - `packages/<librería>/`: cada una con su `package.json`, sus dependencias exactas, `exports` al
    fuente (`./src/…ts`), su `README.md` y sus pruebas;
  - `examples/`: las aplicaciones de ejemplo (sección 6);
  - `kit/` (sección 5);
  - `docs/`.
- **Las dependencias de cada librería son exactas** y declaran solo lo que usa:
  - `preact` va como par, porque con dos copias los hooks se rompen;
  - las herramientas van en las `devDependencies` de la raíz de Zócalo y en `checks`.

  Ninguna dependencia de los dos repositorios lleva rango. Hoy `fake-indexeddb: ^6.2.6` sí lleva, y se
  fija.
- **Una librería no importa otra que no declara.** El control `imports` de Zócalo lo controla con
  dependency-cruiser, y también que no haya ciclos entre librerías. La tabla de 2.2 es la fuente.
- **El código fuente, sin compilar.** Node le saca los tipos, porque llega por un enlace del espacio de
  trabajo a `zocalo/packages/…`, no a `node_modules`. Vite y Vitest lo tratan como código propio. Lo que
  se prueba es lo que se despliega.
- **Las versiones:**
  - SemVer, desde `0.1.0`;
  - una versión es una etiqueta anotada `v0.x.y` sobre un commit de `main` con `check.yml` verde, y que
    se probó contra Ferrebress;
  - todas las librerías llevan la misma versión;
  - las etiquetas no se mueven ni se borran (C1);
  - el `README.md` de cada librería dice qué cambió en su forma de uso en cada versión.

## 5. El kit visual

Se mantiene lo del diseño anterior, ahora como la librería `kit` (`zocalo/packages/kit/`):

- **Qué tiene:**
  - `common/`: la paleta, las paletas, las letras con su licencia OFL, los íconos, `frame.js`,
    `phone-frame.js` y los muestrarios;
  - las maquetas de las pantallas de las librerías de Zócalo, sin capturas y con correos de
    `example.com`;
  - `app.js` y `example/`: lo que pone la aplicación en la maqueta, con valores de ejemplo. Son la
    marca, el menú, las pantallas listas, los colores, las extensiones y los guiones propios.
- **`pnpm kit` copia el kit del submódulo** en `docs/design/mockups/v15/`, salvo `app.js` y `example/`,
  así Ferrebress tiene solo sus pantallas y su `app.js`.
  - Si choca con un archivo de Ferrebress, corta.
  - Anota lo copiado en `.git/info/exclude`.
  - Es un guion de Node sin dependencias y no corre en `postinstall`.
  - `mockups.yml` lo corre sin instalar dependencias.
- **Los capítulos de Ferrebress nombran el capítulo de Zócalo** en vez de enlazar sus pantallas: son 37
  enlaces.
- **La paleta y la letra son un solo archivo para la maqueta y la aplicación.** `ui` las importa de
  `kit`, y la aplicación las usa con T135. Los íconos y las piezas, con una prueba que se escribe con
  T135.
- **Supermercado ya tiene las mismas letras Kanit**, idénticas. Las toma de `kit` y borra las suyas.

## 6. Las aplicaciones de ejemplo

**Dos configuraciones mínimas, que comparten un módulo `notes`** (escribir una nota y verlas), en
`zocalo/examples/`. Prueban que las librerías se arman sin Ferrebress, de las dos formas en que se usan
hoy:

| Ejemplo | Imita a | Librerías | Extensiones |
|---|---|---|---|
| `solo`: una persona | Supermercado | Ver abajo | Ninguna |
| `team`: un negocio con empleados | Ferrebress | Ver abajo | `roles`, `mirror`, `offline`, `preferences`, `keyboard` y la de ejemplo `note-colors` |

Las librerías de cada ejemplo:

- **`solo`:** `server-kit`, `storage`, `realtime`, `audit` (solo escribir), `sign-in` (`isAllowed` = el
  dueño, `createLock`), `app-kit`, `ui`, `kit`, `preferences/theme`, `images`, `camera` y `checks`. Sin
  `users`, sin `device-link` y sin `extensions`.
- **`team`:** todas las fijas de Ferrebress (8.3), más `extensions`.

**Con qué se prueba**, en `check.yml` de Zócalo:

- las pruebas unitarias de cada librería, en su carpeta, que son las principales;
- las de captura de las pantallas;
- las e2e de cada ejemplo, con el armado de hoy de Ferrebress: Node y PGlite `memory://`, Vite, Caddy y
  un Google de prueba;
- en `team`, el núcleo solo, con todas las extensiones y con cada una sola (ADR-021).

Las aplicaciones de ejemplo no tienen despliegue ni datos que parezcan de un negocio. Ferrebress las deja
fuera de su espacio de trabajo.

## 7. El submódulo y el despliegue

Se mantiene lo del diseño anterior:

- **El submódulo.** Zócalo está en `zocalo/`, con la dirección pública en `.gitmodules`, y en cada copia
  se configura `submodule.recurse`.
- **El espacio de trabajo.** `pnpm-workspace.yaml` de Ferrebress lista **solo las librerías que usa**
  (`zocalo/packages/server-kit`, …), no `zocalo/examples`. pnpm se corre solo desde la raíz de Ferrebress.
- **Un cambio que toca los dos repositorios:**
  1. se hace en el submódulo, en una rama local de Zócalo;
  2. se prueba ahí con todo Ferrebress;
  3. se sube Zócalo y se espera su `check.yml`;
  4. el agente crea la etiqueta;
  5. `pnpm zocalo:use v0.x.y` controla la etiqueta, que esté en `main` y la versión, y mueve el submódulo;
  6. se sube Ferrebress.
- **El control `zocalo`** repite eso en cada `pnpm check`. También controla una sola copia de `preact` y
  ninguna dependencia con rango.
- **GitHub Actions:**
  - `actions/checkout` con `submodules: true` y `persist-credentials: false` en `check.yml`, `deploy.yml`
    y `mockups.yml`;
  - sin tokens;
  - los flujos corren también cuando solo se mueve el submódulo.
- **Las imágenes:**
  - **La del servidor** se arma en dos pasos:
    1. una etapa copia `zocalo/packages/` entero y borra las librerías que no son fijas, con la lista de
       `src/pieces.ts` (8.3);
    2. después instala con `pnpm install --frozen-lockfile --prod --filter @ferrebress/server...`.

    La etapa final copia solo lo que quedó. Las librerías quedan como carpetas enlazadas fuera de
    `node_modules`, así Node les saca los tipos como hoy.
  - **La de la aplicación** lleva solo la salida de lo fijo (8.4).
  - **El contenedor `images`** arranca con la entrada del contenedor de la librería `images`. Cambia la
    línea `command` de `deploy/compose.yml`, y `deploy.sh` la toma sola.
- **La vuelta atrás** se hace con `deploy.sh <sha>`.
- **Los visores.** Cada repositorio publica el suyo en GitHub Pages, sin guardar nada de valor, porque
  comparten el mismo origen. Las pruebas de campo van al de Zócalo.
- **Las sesiones en la nube** corren `git submodule update --init`. Para subir a Zócalo desde el
  submódulo, el entorno tiene que incluir a Zócalo con permiso de subir (C3).
- **Lo que se pierde:** que terceros lo instalen con `npm install`. Además, Zócalo solo se prueba con su
  propio lockfile, y clonar lleva un paso más.

Sumar npm después no cambia el resto, porque los `import` ya usan los nombres de los paquetes. Hace falta
armar `dist/`, un flujo que publique y cambiar `workspace:*` por la versión.

## 8. Las extensiones

### 8.1. La regla

**Al servidor de una ferretería va solo lo fijo, más las extensiones instaladas.** El código de una que
no está instalada no está en ninguna imagen ni llega a la máquina.

Qué va fijo y qué como extensión lo decide Ferrebress con la regla del ADR-023:

- si quien usa la aplicación tiene que poder elegirlo, va como extensión;
- si es infraestructura o seguridad, va fijo.

### 8.2. El molde

**Una librería que puede ir como extensión exporta su molde en `./extension`**, además de su uso de
siempre. El molde es `defineExtension({ … })`, de la librería `extensions`, con estos campos:

| Campo | Qué dice |
|---|---|
| `id` | Su nombre, que no cambia: `roles`, `mirror`, `offline`, `preferences`, `keyboard`, … |
| `needs` | De qué otras extensiones depende |
| `scope` | `'personal'` («Para vos») o `'businessWide'` («Para todo el negocio») |
| `server(deps)` | Devuelve sus rutas y sus esquemas, a partir de lo fijo que recibe (`deps`: la base, `http`, `realtime`, `audit`, …) |
| `app(deps)` | Devuelve sus opciones del menú, sus pantallas, sus permisos y lo que corre al arrancar |
| `without` | Qué pasa sin ella: el texto que muestra la tienda, que repite la regla «El núcleo y las extensiones» de su capítulo |
| `onUninstall` | Qué pasa con sus datos: por omisión quedan, ADR-021 |

**La misma librería se usa fija o como extensión con el mismo código:**

- **Fija:** la aplicación la llama directamente al armarse (sección 3).
- **Como extensión:** la aplicación tiene una carpeta corta, `extensions/<id>/`, que importa el molde de
  la librería, le pasa lo de la aplicación y lo exporta. Por ejemplo, las teclas del catálogo para
  `keyboard`. Una extensión propia de Ferrebress tiene ahí su código entero.

**Lo que el núcleo hace sin la extensión** lo hace la parte fija que la usa. Por ejemplo, `useMirrored`
es local hasta que `mirror` lo cambia, y la configuración usa los valores de Zócalo 04 · R12.2 hasta que
llega `preferences`.

### 8.3. Qué va fijo y qué como extensión en Ferrebress

Una sola configuración, `src/pieces.ts`:

```ts
export const pieces = {
  fixed: ['server-kit', 'storage', 'audit', 'realtime', 'sign-in', 'users', 'device-link', 'camera',
    'images', 'spreadsheet', 'app-kit', 'ui', 'kit', 'frame', 'extensions'],
  extensions: ['roles', 'mirror', 'offline', 'preferences', 'keyboard', 'full-administration'],
} as const;
```

- **`full-administration`** es una extensión propia de Ferrebress («Administración completa»), porque
  Administración queda en Ferrebress (2.3).
- **Las librerías de `extensions` son dependencias solo de `@ferrebress/extensions`**, el paquete de la
  carpeta `extensions/`, nunca de `@ferrebress/server` ni de `@ferrebress/app`. Lo controla
  dependency-cruiser: lo fijo no importa ninguna librería de la lista `extensions` ni nada de
  `extensions/`.
- **Pasar una pieza de una lista a la otra** es cambiar esta lista, sus `package.json` y quién la llama.
  Es un cambio de Ferrebress, con su prueba, que vuelve a Carlos.

### 8.4. Cómo se arman y se cargan

- **La imagen del servidor** lleva solo las librerías fijas y el `src/` de Ferrebress (sección 7).
- **La aplicación se arma una vez por versión con Vite.** Tiene una entrada para lo fijo y una por
  extensión, y reparte los trozos por carpeta (`manualChunks`). El código de una librería o de una
  carpeta que solo usa una extensión cae solo en los trozos de esa extensión. La imagen de la aplicación
  lleva solo los trozos de lo fijo.
- **El servidor de cada extensión se arma en un archivo JavaScript**, con Vite en modo servidor:
  - las librerías fijas y las dependencias que ya tiene la imagen quedan afuera;
  - lo demás va adentro.

  Así no necesita su propio `node_modules`.
- **`extensions pack`** arma un paquete por extensión, `<id>-<versión>.tgz`. Adentro van `extension.json`
  (el `id`, la versión de Zócalo, la de Ferrebress, `needs`, `scope` y el `sha256` de cada archivo), el
  `server.js` y `app/`.
- **La carga.** Cada instalación tiene dos volúmenes. `extensions` es de solo lectura para el servidor.
  `extensions-app` lo sirve Caddy en `/extensions/<id>/` y tiene solo las partes `app/`.
  1. Al arrancar, `loadInstalled(dir, versions)` controla cada paquete: su versión, sus sumas y sus
     `needs`. Uno que no pasa no se carga, queda anotado y lo fijo arranca igual.
  2. Importa cada `server.js` y le devuelve a Ferrebress las partes (sección 3).
  3. La aplicación pide la lista de las instaladas, que no necesita sesión porque dice solo los `id`.
  4. Importa sus entradas antes de dibujar.
  5. El service worker guarda esos archivos como código.
- **Firmar y el catálogo** son de la entrega de la tienda. El formato deja lugar para la firma.

### 8.5. Hasta que exista la tienda

- **Qué está instalado lo dice `deploy/extensions.json`:** las seis de 8.3, que son las que la
  instalación tiene andando hoy. Carlos no ve ninguna diferencia.
- **`deploy.yml` arma con esos paquetes una imagen `extensions`**, fijada por su huella como las demás.
- **Un servicio de una sola vez, `extensions-install`,** la desarma en los volúmenes antes del servidor.
  Es el único que escribe en ellos.
- **Una extensión fuera de la lista no llega a la máquina.**
- **Con la tienda**, ella llena los mismos volúmenes con paquetes firmados, y la imagen `extensions` y la
  lista desaparecen.

## 9. Los controles y las pruebas

### 9.1. Los controles

| Control | Zócalo | Ferrebress |
|---|---|---|
| `types`, `lint`, `repeated`, `secrets`, `vulnerable`, `sizes`, `headers`, `links`, `db:types:check` | Cada librería y los ejemplos | Su `src/`, `extensions/`, `tools/` y `docs/`. `types` revisa también el fuente de las librerías que importa |
| `imports` | Cada librería importa solo las que declara, sin ciclos; nada importa `examples/` | Las reglas de hoy por capa, y además: lo fijo no importa ninguna librería de la lista `extensions` ni nada de `extensions/` |
| `test` (cobertura del 100 %) | Cada librería | Su código |
| `boot`, `screens` | Los ejemplos | Ferrebress armada, con las extensiones instaladas |
| `core-only` | Ver abajo | Lo mismo, con su `src/pieces.ts` y sus Dockerfile; en `deploy.yml`, también sobre las imágenes armadas |
| `zocalo` | — | Ver abajo |

**Qué controla `core-only`** en los ejemplos: que ningún trozo de lo fijo tenga código de una librería
de la lista `extensions` ni de una carpeta `extensions/`.

**Qué controla `zocalo`:**

- la etiqueta, que esté en `main`, la versión y la dirección del submódulo;
- que el submódulo esté limpio;
- una sola copia de `preact`;
- que ninguna dependencia lleve rango;
- desde la tarea 17, las palabras del rubro.

Los controles son funciones de `checks`. Cada repositorio los llama desde su `tools/cli.ts` con sus
carpetas y sus topes, como Supermercado. No hay archivo de configuración aparte.

**Las palabras del rubro** se controlan desde Ferrebress, sobre `zocalo/` sin `node_modules`. Busca
palabras compuestas y nombres del rubro:

- en castellano: «ferretería», «Ferrebress», «lista de precios», «código de barras», «costo», «redondeo»,
  «producto»;
- en inglés: `price-list`, `priceList`, `catalog`, `product`, `supplier`, `rounding`.

Tiene una lista de permitidos, con el porqué de cada uno. Supermercado puede sumar su propia lista: por
ejemplo, «ticket», «súper» o «comercio».

### 9.2. Las pruebas

| Pruebas | Dónde viven | Sobre qué corren |
|---|---|---|
| Unitarias de cada librería | Zócalo, en `packages/<librería>/` | La librería sola, con sus dobles de `./testing` |
| Unitarias de Ferrebress | Ferrebress | Sus módulos, su composición y sus carpetas de extensión. Fijan que «Ver costos» y «Cambiar márgenes» siguen con `hideOnSignOut`, y que «Ver quién hizo qué» sigue incluyendo «Ver costos» |
| Lo fijo y las extensiones | Zócalo (`team`); Ferrebress, el arranque | Zócalo: el núcleo solo, con todas y con cada una. Ferrebress: arranca sin ninguna y con las seis |
| Los permisos de cada ruta | Cada librería trae la tabla de las suyas en `./testing`; Ferrebress las junta en `routes-permissions.test.ts` | Todas las rutas que monta |
| E2E | Zócalo, sobre los ejemplos. Hasta la tarea 15, quedan en Ferrebress tal cual | Ver abajo |
| De campo, de rendimiento | Con el código que miden | Cada repositorio |

**Las e2e de Ferrebress:**

- Corre desde `zocalo/tests/e2e/` las de las librerías que usa, contra sí misma.
- Suma la nueva: cerrar la sesión con «Ver costos» en pantalla y controlar que no queda a la vista.
- Corren con las extensiones de `deploy/extensions.json` instaladas.

## 10. Seguridad

**Qué datos toca:** ninguno nuevo. Las tablas, los esquemas, las migraciones, la auditoría y las claves
del dispositivo no cambian (sección 1). Los ajustes para todos siguen sin guardar secretos, en Ferrebress.

**Quién puede hacer cada cosa:** igual que hoy. La lista de permisos es una sola, la de Ferrebress, que
suma las de cada librería.

- **`hideOnSignOut` es obligatorio.** Así ninguno nuevo queda a la vista debajo de la entrada.
- **Que un permiso incluya otro lo escribe Ferrebress**, en un solo lugar y con prueba.
- **Las librerías reciben quién puede qué como función** (`can`, `isAllowed`). Ninguna decide por su
  cuenta a quién deja entrar.
- **Sin una extensión instalada, sus rutas no existen.**

**Qué entra de afuera.** El código de Zócalo:

- **Lo fija el commit del submódulo** en el historial de Ferrebress, de una etiqueta de `main`
  controlada por `zocalo:use` y por el control `zocalo`.
- **Las reglas de GitHub** impiden mover o borrar las etiquetas y forzar `main` (C1, C2).
- **Lo revisa Ferrebress en cada versión que toma**, y producción sale solo cuando Carlos lo pide.
- **Sus dependencias** están en el lockfile de Ferrebress, con versión exacta. `pnpm audit` las ve
  directo, y `--prod` deja las herramientas fuera de la imagen.
- **Al instalar** no corre ningún guion más allá de `onlyBuiltDependencies`.
- **Lo que trae Supermercado** entra a Zócalo por un commit revisado, con sus pruebas, como cualquier
  otro código.

**Las extensiones:**

- **Hasta la tienda, salen por la misma cadena que las imágenes:** las arma `deploy.yml` y van fijadas
  por su huella.
- **El servidor controla la suma de cada archivo y la versión.** Así encuentra un paquete dañado o de
  otra versión, no a alguien que pueda escribir en el volumen.
- **Solo `extensions-install` escribe en los volúmenes,** y el servidor los lee de solo lectura.
- **Caddy sirve solo las partes `app/`,** nunca el `server.js`.
- **Con la tienda, cada paquete llega firmado** y se verifica antes de instalarlo.

**Qué secretos usa:** ninguno nuevo.

**Qué no debe estar en el repositorio público de Zócalo:** `.env` con valores; dominios, IP o correos
reales (las pruebas usan `example.com` y `192.0.2.x`); y palabras o archivos de una aplicación. Lo
controlan `secrets` y el control de las palabras. Las letras y los íconos de terceros van con su licencia.

**La auditoría:** lo mismo que hoy, con los mismos tipos.

## 11. Metas de performance

| Qué | Meta | Cómo se mide |
|---|---|---|
| El arranque de la aplicación | El mismo tope de hoy, contando lo fijo y las entradas de las extensiones instaladas | `pnpm boot` |
| El arranque del servidor con las seis extensiones | Hasta 1 s más que hoy | El arranque de las e2e, en la tarea 14 |
| La imagen del servidor | No más grande que hoy, porque sale el código de las extensiones | `docker image inspect`, en las tareas 6 y 14 |
| `pnpm check` de Ferrebress | No más lento que hoy, sin contar las e2e de Zócalo | Actions, antes y después |
| Las respuestas de la API | Iguales | Las pruebas de rendimiento de hoy |

## 12. Tareas

**Entregas chicas:** cada una muda una o dos librerías y deja **`pnpm check` y las e2e verdes en los dos
repositorios**, con Ferrebress desplegado en pruebas sin cambios visibles. Cada entrega de Zócalo
termina con una etiqueta, y Ferrebress pasa a ella con `zocalo:use` y borra su copia de lo mudado. El
orden va de lo que no depende de nada a lo que depende de todo (2.2).

**Lo que hace Carlos en GitHub:**

| # | Qué | Antes de |
|---|---|---|
| C1 `[carlos]` | En Zócalo, dos conjuntos de reglas: para `main`, sin forzar ni borrar; para las etiquetas `v*`, las crea solo él (con la identidad del agente) y nadie las borra ni las mueve | Tarea 1 |
| C2 `[carlos]` | En Ferrebress, reglas para `main`: sin forzar ni borrar | Tarea 1 |
| C3 `[carlos]` | Sumar Zócalo, con permiso de subir, al entorno de la nube de Ferrebress | Tarea 1 |

**Las tareas del agente:**

| # | Qué | Depende de |
|---|---|---|
| 1 | **El esqueleto.** En Zócalo: el espacio de trabajo de `packages/`, `check.yml` y la etiqueta `v0.1.0`. En Ferrebress: el submódulo, `submodules: true` en los flujos, `zocalo:use`, el control `zocalo` y `submodule.recurse` en la nube | Este diseño; C1 a C3 |
| 2 | **`kit`** en Zócalo, con el visor de Zócalo; `v0.2.0` | 1 |
| 3 | **Ferrebress toma `kit`:** `pnpm kit`, su `app.js`, los 37 enlaces y `mockups.yml`. Carlos ve el visor igual | 2 |
| 4 | **Zócalo trae los paquetes de Supermercado** (Pregunta 2 a): `server-kit`, `storage`, `audit`, `realtime`, `app-kit`, `camera`, `images`, `spreadsheet`, `sign-in`, `checks` y `preferences/theme`, con sus pruebas y sus `README.md`, y el ejemplo `solo`; `v0.3.0`. Ferrebress no cambia | 1 |
| 5 | **`checks`:** se le suman los controles de Ferrebress que no tiene (el estado local, las horas, el manual queda en Ferrebress) y las bases de `config/`. Ferrebress llama a `checks` desde su `tools/cli.ts` y borra `tools/checks/`. El control de las palabras, con su lista de pendientes. Ver abajo | 4 |
| 6 | **`server-kit` y `storage`:** se les suma lo de Ferrebress (los guardias, los nombres de dispositivo, recibir por flujo y los temporales con prefijo). Ferrebress los usa y borra `server/platform/{http,…}` y `storage/`. Se mide la imagen | 5 |
| 7 | **`audit` y `realtime`:** se les suma leer, la pantalla de Quién hizo qué, `authorize`, el parámetro y el estado inicial por tema. Ferrebress los usa | 6 |
| 8 | **`images`, `camera` y `spreadsheet`:** se les suma el grupo de procesos, el lector de corrido y lo de las listas. Ferrebress los usa, y el `command` del contenedor `images` cambia | 6 |
| 9 | **`app-kit` y `ui`:** `ui` nace de `views/basic/ui`. Ferrebress los usa | 7 |
| 10 | **`sign-in`:** se le suman la llave de prueba del dispositivo, el QR para la computadora, `./views` y `./postgres` con las tablas de Ferrebress. Ferrebress da `isAllowed` | 9 |
| 11 | **`users` y `roles`:** se parte «Usuarios completo». Ferrebress usa los dos, fijos por ahora | 10 |
| 12 | **`device-link` y `mirror`:** se parte el espejo. Fijos por ahora | 11 |
| 13 | **`offline`, `preferences` y `keyboard`:** las tres partes de hoy salen del núcleo. Fijas por ahora. Se suma el ejemplo `team` | 12 |
| 14 | **`frame` y `extensions`.** Ver abajo | 13 |
| 15 | **Las e2e.** Zócalo: las e2e y las de campo sobre los ejemplos. Ferrebress: las corre desde el submódulo, suma la de «Ver costos» y borra las que se mudaron | 14 |
| 16 | **El control de las palabras sobre el submódulo**, con la lista vacía. La licencia de la letra de Google | 14 |
| 17 | **Los documentos y las revisiones.** Ver abajo | 15, 16 |

El detalle de las tareas que lo necesitan:

- **5. `checks`.** Los controles que se le suman a `checks` son el del estado local y el de las horas;
  el del manual queda en Ferrebress.
- **14. `frame` y `extensions`.**
  - **`frame`:** el marco con `Frame({ menu, … })`. Ferrebress arma su menú.
  - **`extensions`:** el molde, la carga, `extensions pack` y `core-only`.
  - **En Ferrebress:** `src/pieces.ts`; sus carpetas `extensions/<id>/`, con `full-administration`;
    `deploy/extensions.json`; la imagen `extensions`; `extensions-install` y los volúmenes; Caddy en
    `/extensions/`; y el control sobre las imágenes.
  - **Al final:** se despliega y Carlos no ve diferencias.
- **17. Los documentos y las revisiones.**
  - Un `README.md` por librería, los capítulos de Zócalo por librería (T148) y las arquitecturas.
  - Los ADR de la sección 13.
  - Los planes: T147, T149, T002 y T004.
  - Las revisiones de código y de seguridad.

Las tareas 6 a 13 no esperan unas a otras más de lo que dice la columna «Depende de». Si una se
complica, las demás siguen.

**Queda para la entrega de la tienda:** firmar, el catálogo, instalar y desinstalar desde la pantalla,
«Para vos» y la licencia. La tienda llena los volúmenes que hoy llena `extensions-install`.

## 13. Los ADR que hacen falta

| Repositorio | ADR | Decisión propuesta |
|---|---|---|
| Zócalo | ADR-023 | Ya está: una colección de librerías |
| Zócalo | Nuevo: la forma de una librería | <ul><li>Una carpeta y un paquete por librería, con `exports` al fuente, dependencias exactas y `README.md` con su forma de uso.</li><li>Lo de la aplicación se recibe por parámetro o por función, sin estado global.</li><li>Las tablas, opcionales en `./postgres`.</li><li>Los dobles de prueba, en `./testing`.</li><li>Una sola versión, y etiquetas que no se mueven.</li></ul> |
| Zócalo | Nuevo: el molde de una extensión | <ul><li>`defineExtension` en `./extension` de la librería.</li><li>Lo que hace sin ella lo hace la parte fija.</li><li>El armado de Vite con trozos por carpeta y el servidor en un archivo.</li><li>El paquete y su `extension.json`.</li><li>La carga desde los volúmenes.</li><li>`core-only`.</li><li>Lo que suma la tienda.</li></ul>Completa el ADR-021 |
| Zócalo | Nuevo: el kit y los ejemplos | <ul><li>`kit` con la forma de la maqueta, `app.js` y `pnpm kit`.</li><li>Los ejemplos `solo` y `team`.</li></ul> |
| Zócalo | Cambian ADR-016, ADR-020 y ADR-022 | <ul><li>Los controles son funciones de `checks`.</li><li>Las capas generales son librerías.</li><li>ADR-022 deja de hablar de núcleo y puntos (lo dice ADR-023).</li></ul> |
| Ferrebress | Nuevo, ADR-026: cómo usa Ferrebress a Zócalo | <ul><li>El submódulo, `zocalo:use` y el control `zocalo`.</li><li>La composición en `app.ts` y `main.ts`.</li><li>`src/pieces.ts` con lo fijo y lo que va como extensión.</li><li>Administración, las anomalías y el manual se quedan.</li><li>Las e2e desde el submódulo.</li></ul> |
| Ferrebress | Cambian ADR-024, ADR-025, ADR-014, ADR-016, ADR-018 y ADR-020 | <ul><li>Las extensiones de Ferrebress, y «Administración completa» como propia.</li><li>Zócalo como librerías.</li><li>Las imágenes solo con lo fijo, y los volúmenes.</li><li>Los controles de `checks`.</li><li>Los tipos de las tablas con `storage/table-types`.</li><li>Las capas.</li></ul> |

## 14. Lo que se tomó de las revisiones y lo que no

**Con el corte en librerías**, varios hallazgos de las dos revisiones cambian de forma o dejan de
aplicar:

| Hallazgo | Cómo queda |
|---|---|
| B1, las herramientas en la imagen | En las `devDependencies` de Zócalo y en `checks`; la imagen instala `--prod` y solo lo fijo |
| B2, publicado contra espacio de trabajo | No hay publicado: se prueba y se despliega el mismo fuente |
| B3, las tareas | Entregas chicas, una o dos librerías cada una, todas verdes |
| B4, las palabras | 9.1, con palabras compuestas y una lista de permitidos |
| I1, I2, la marca y las entradas | Ya no hay marca global: cada librería recibe lo suyo por parámetro (2.4) |
| I3, el número del contrato | Uno solo, el de Ferrebress (sección 3) |
| I4, los cortes | 2.4 |
| I5, las migraciones | No se mueve ninguna (2.3) |
| I6, I7, el kit | Sección 5 |
| I8, I9, el espacio de trabajo y el registro | Sección 7, sin registro ni token |
| I10, las e2e | 9.2 |
| I11, la extensión de cada módulo | Sección 8 |
| Mejoras 1 a 12 | Las que siguen valiendo, en sus secciones; sin `neutral` |
| Seguridad 1, 2, 4, 7, 8, 10 (publicar, verificar, tokens) | Dejan de aplicar: no se publica nada, y el commit del submódulo fija el código |
| Seguridad 3, las etiquetas y `main` | C1, C2 y el control `zocalo` |
| Seguridad 5, las migraciones | No se mueven |
| Seguridad 6, `amend` | Desaparece: la lista de permisos es una sola, de Ferrebress |
| Seguridad 9, lo que no sale | Lo que no está en el repositorio de Zócalo ni en las imágenes (sección 10) |
| Seguridad 11, 12, la marca y los ajustes | Parámetros; los ajustes, en Ferrebress |
| Seguridad 13, 14, 15 | Sección 7 y el control `zocalo` |

**Lo que no se tomó:**

- **El `.gitignore` con una línea fija:** se usa `.git/info/exclude`.
- **Correr `pnpm kit` antes de `links`:** los capítulos ya no enlazan las pantallas de Zócalo.
- **La red cerrada para las herramientas:** no hay un trabajo que publique.

## 15. Lo que Supermercado tendría que hacer para pasarse

1. **Sumar Zócalo como submódulo** en una etiqueta, y listar en su espacio de trabajo las librerías que
   usa.
2. **Borrar sus `packages/`** que pasaron a Zócalo: `server-kit`, `storage`, `realtime`, `app-kit`,
   `images`, `camera`, `checks`, `sign-in`, `audit`, `theme` y `spreadsheet`. Los nombres son los mismos,
   así sus `import` no cambian, salvo `theme`, que pasa a `@carlos-illobre/preferences/theme`.
3. **Ajustar lo que cambió en las librerías** al sumarles lo de Ferrebress. Son opciones nuevas con
   valores por omisión, así debería ser poco: lo dice el `README.md` de cada una. Su regla del dueño
   queda en su `rules.ts` y se la pasa a `sign-in` como `isAllowed`. Su candado de 5 minutos pasa a
   `createLock`.
4. **Dejar `ai-extract` y `mail-in` en su `packages/`.**
5. **Tomar las letras y el kit de `kit`.** Sus maquetas las toman con `pnpm kit` o como hoy.
6. **En CI:** `submodules: true`, el control `zocalo`, y los Dockerfile, que copian solo las librerías
   que usa.
7. **No toma** `users`, `roles`, `device-link`, `mirror`, `offline`, `keyboard`, `frame` ni `extensions`.

## Preguntas para Carlos

1. **¿Administración, las anomalías y el manual quedan en Ferrebress?**
   - **a) Sí, en Ferrebress (recomendada).** Hoy solo Ferrebress los usa. Separarlos pedía el contrato
     más grande (los ajustes, la confirmación, los grupos, los paneles), y la base no se toca, porque
     las migraciones 002 y 003 se quedan. Lo que una librería necesita de un ajuste lo recibe como
     función.
     - Desventaja: sus reglas de Zócalo (capítulo 06 y el manual de 00) vuelven a los capítulos de
       Ferrebress.
     - Desventaja: «Administración completa» pasa a ser una extensión de Ferrebress.
     - Desventaja: si otra aplicación los quiere, se separan entonces.
   - **b) A Zócalo, como librería.**
     - A favor: quedan listos para la próxima aplicación.
     - Desventaja: vuelve el contrato de los ajustes, y hay que borrar las migraciones 002 y 003 con un
       paso de una vez, para algo que hoy no usa nadie más.
2. **¿Desde dónde arrancan las librerías de Zócalo?**
   - **a) Desde los paquetes de Supermercado, sumándoles lo de Ferrebress (recomendada).** Ya están
     separados, con la aplicación como parámetro, con sus pruebas y con los nombres finales. Supermercado
     se pasa casi sin cambiar sus `import`.
     - Desventaja: mientras Supermercado no se pase, un arreglo en uno de sus paquetes hay que llevarlo
       también a Zócalo.
     - Desventaja: hay que acordar en la sesión del portafolio que Supermercado cambia sus librerías en
       Zócalo de ahí en adelante.
   - **b) Desde el código de Ferrebress, como estaba diseñado.**
     - A favor: no toca el trabajo de Supermercado ahora.
     - Desventaja: hay que separar de nuevo lo que Supermercado ya separó.
     - Desventaja: quedan dos versiones de cada pieza, y Supermercado tiene que adaptarse más al pasarse.
