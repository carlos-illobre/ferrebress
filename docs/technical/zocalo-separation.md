# Diseño técnico de la separación de Zócalo

Cómo pasa lo genérico de Ferrebress a Zócalo, que se publica como paquete con número de versión, sin
cambiar lo que hace Ferrebress. Es la tarea T151 del [plan](../project/roadmap.md) (T007 del plan de
Zócalo). El porqué de la separación está en el [ADR-025](adr/ADR-025-zocalo-platform.md) y en el
[ADR-022 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-022-zocalo-platform.md);
los puntos con nombre, en el [ADR-020](adr/ADR-020-pluggable-layers.md) y en el
[índice de capítulos de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/README.md)
(«Lo que pone la aplicación»). Este diseño ya tiene lo que encontraron sus dos revisiones, la
[de diseño](zocalo-separation-design-review.md) y la [de seguridad](zocalo-separation-security-review.md):
qué se tomó y qué no está al final (sección 12).

Lo que dice «**Pregunta**» lo decide Carlos, y está escrito para la opción recomendada, con lo que
cambia con las otras. El resto es la propuesta del arquitecto, que Carlos aprueba con el diseño entero
(etapa 3d). Lo que tiene que hacer Carlos en GitHub son tareas `[carlos]` de la sección 10.

## 1. Qué resuelve y qué no

**Resuelve:**

- Qué archivos van al paquete de Zócalo y cuáles quedan en Ferrebress, y cómo se parte lo que hoy mezcla
  los dos (sección 2).
- La forma del paquete, sus dependencias, cómo se compila, cómo se versiona y qué pasa con las
  migraciones (sección 3).
- El kit visual dentro del paquete, y cómo lo toman las maquetas de Ferrebress y su visor (sección 4).
- La aplicación de ejemplo de Zócalo (sección 5).
- Cómo se trabaja con los dos repositorios a la vez, cómo se publica, cómo se pasa de versión y qué
  cambia en el despliegue (sección 6).
- Qué controles y pruebas corren en cada repositorio (sección 7), la seguridad (sección 8), las metas
  (sección 9), las tareas (sección 10) y los ADR que faltan (sección 11).

**No resuelve:**

- Los diseños técnicos de los módulos genéricos: se rehacen en Zócalo con la etapa 3 (T148). Este diseño
  solo mueve código y abre los puntos con nombre que la mudanza necesita.
- Cómo se arman, firman y publican los paquetes de las extensiones en el catálogo de cada aplicación
  (ADR-024; Zócalo ADR-021): la tienda (07) todavía no está programada. La separación suma a cada módulo
  del servidor el campo que dice de qué extensión es (`extension?: string`, tarea 10), y nada más.
- El manual: su contenido y sus capturas siguen en Ferrebress hasta la etapa 5. El lector que lo arma
  (`tools/manual/`) sí va a Zócalo, porque no sabe de ninguna aplicación.
- La interfaz 1.5 en la aplicación (T135, etapa 4). La mudanza deja todo listo para que la aplicación y
  la maqueta compartan la paleta (sección 4), pero no cambia cómo se ve hoy.

**Lo que no cambia, y se controla:** lo que la persona ve y hace (también cada texto: donde hoy dice
«Ferrebress», sigue diciéndolo), las rutas y los códigos de la API, el número del contrato que manda la
aplicación (3.7), los nombres de los esquemas y las tablas, los tipos de acción anotados en la
auditoría (así lo ya anotado se sigue leyendo), lo que la aplicación guarda en el dispositivo y sus
claves (empiezan con el `id` de la marca, `ferrebress`), el candado entre pestañas
(`ferrebress.mirror`), el nombre de la cabecera (`X-Ferrebress`), el `rpName` y el dominio de las
huellas (así las huellas ya creadas siguen andando), el nombre de la aplicación instalada, el peso del
arranque y las imágenes que se despliegan. Si una tarea de la sección 10 necesita cambiar algo de esta
lista, vuelve a Carlos.

## 2. El corte

### 2.1. La regla

Va a Zócalo todo lo que no nombra a la ferretería: la plataforma del servidor y de la aplicación, la
vista básica con sus piezas, los módulos de los capítulos de Zócalo que ya están programados (00 el
marco y el manual, 01 entrar, 02 personas, 03 el vínculo, 04 la configuración, 05 quién hizo qué, 06
administración y anomalías, y la entrada sin conexión de 08), la capa del teclado, los controles de
`pnpm check` y las herramientas. Queda en Ferrebress lo que nombra la ferretería: el catálogo, las
listas de precios, los precios y la plata en `shared/`, la búsqueda de productos, su marca, su menú, sus
ajustes, sus permisos y lo que pone en cada punto con nombre.

Zócalo se publica como **un solo paquete** (sección 3) y adentro repite la misma forma de carpetas que
hoy tiene Ferrebress (`src/server`, `src/app`, `src/shared`), así cada archivo se muda a la misma ruta y
quien conoce uno conoce el otro.

### 2.2. Carpeta por carpeta

| Hoy, en Ferrebress | Destino | Qué se hace |
|---|---|---|
| `src/server/platform/` | Zócalo | Entera. Los comentarios que nombran productos o listas se reescriben; los temporales (`ferrebress-received-`) toman el `id` de la marca |
| `src/server/app.ts` (`createServer`) | Zócalo | Igual; recibe los módulos de Zócalo y los de la aplicación |
| `src/server/modules.ts` | Se parte | Zócalo arma sus módulos (`createZocaloModules`) con lo que le pasa la aplicación; Ferrebress arma los suyos y conecta los dos |
| `src/server/main.ts`, `first-administrator.ts` | Ferrebress, de pocas líneas | Llenan los puntos y llaman a lo de Zócalo; la lógica del primer Administrador va a Zócalo. Las rutas no cambian, así `deploy/oracle/install.sh` tampoco |
| `src/server/db-types.ts`, `table-types.ts` | Zócalo | Como un comando del paquete (`zocalo db-types`) que lee la configuración de la aplicación (3.2) |
| `src/server/{app,audit-catalog,routes-permissions,table-types}.test.ts` | Zócalo | Con la aplicación de prueba de Zócalo. La tabla de los permisos de cada ruta la exporta Zócalo en `server/testing`, y Ferrebress le suma la suya en su propia prueba |
| `src/server/modules/{sign-in,users,device-link,audit-log,anomalies}/` | Zócalo | Enteros |
| `src/server/modules/administration/` | Se parte | Zócalo: los ajustes, sus rutas, sus reglas y la migración 001. Ferrebress: los ajustes de precios, listas y fotos y el efecto del redondeo (`recalculator.ts`). Las migraciones 002 y 003 se borran (3.6, **Pregunta 2**) |
| `src/server/modules/{catalog,price-lists}/`, `src/server/vendor/` | Ferrebress | Sin cambios |
| `src/server/testing/` | Se parte | Zócalo: `config` (con un dominio y una IP de documentación, no los de pruebas de Ferrebress), `setup`, `pglite-template`, `realtime`, `device-link`, `images`, `perf`, `sign-in` y `users`, que la aplicación usa en sus pruebas. Ferrebress: `catalog/` y `price-lists/` |
| `src/shared/contracts/` | Se parte | Zócalo: los de sus módulos y la plataforma. Ferrebress: `catalog`, `price-lists*`. `permissions`, `administration`, `errors` y `server-header` (el número del contrato) se parten (2.3). `product.ts` desaparece: es el punto «La marca» |
| `src/shared/audit-log/` | Se parte | Zócalo: `kinds`, el registro (`index.ts`) y los tipos de sus módulos; `administration.ts` sin la plata ni la tabla de cada ajuste, que pasan al contrato de los ajustes (2.3). Ferrebress: `products.ts` y `price-lists.ts` |
| `src/shared/{time,images,peer}/`, `text/clean.ts` | Zócalo | Enteros |
| `src/shared/{pricing,money,catalog,search}/`, `text/search-key.ts` | Ferrebress | Sin cambios |
| `packages/keyboard/` | Zócalo, en `src/keyboard/` | El motor del teclado viaja dentro del paquete de Zócalo, con la misma regla de no importar nada de la aplicación (se actualiza el ADR-020 de Zócalo) |
| `src/app/platform/`, `src/app/shell/` | Zócalo | Enteros |
| `src/app/keyboard/` | Zócalo, salvo el mapa | La capa va entera; las teclas de las pantallas de Ferrebress salen de `keymap.ts` al punto «Los atajos de arranque» |
| `src/app/modules/{sign-in,users,device-link,device-settings,audit-log,anomalies,manual}/` | Zócalo | Enteros, con los cambios de 2.3. Sus textos con «Ferrebress» pasan a escribirse con el nombre de la marca |
| `src/app/modules/frame/` | Zócalo | Las partes del menú de Ferrebress (`menu.ts`) y sus números (`counts.ts`) salen al punto «El menú» |
| `src/app/modules/administration/` | Se parte | Zócalo: la pantalla, los grupos y los ajustes de acceso. Ferrebress: el redondeo, los márgenes rápidos, las listas y las fotos (`panel-lines`, `logic`, `list-rows` en lo que les toca) |
| `src/app/modules/{catalog,price-lists}/` | Ferrebress | Sin cambios |
| `src/app/views/index.ts`, `src/app/views/basic/` | Zócalo, salvo lo de abajo | La composición (`index.tsx`), `kit.ts`, `screen-kit.tsx`, `ui/`, `styles/` sin `brand/`, y las pantallas de los módulos de Zócalo. Las vistas que hoy importan `styles/brand/isotype.svg` (`Side`, `QrBlock`, `Entering`, `Code`) y los `alt="Ferrebress"` toman el logo y el nombre de la marca |
| `src/app/views/basic/{catalog,price-lists}/`, `styles/brand/`, `ui/icon/{catalog,price-lists}-shapes.tsx`, la escena de la entrada, `administration/{Rounding,Margins}.tsx` y los paneles de listas y fotos | Ferrebress | Se enganchan por puntos (2.3) |
| `src/app/{sw.ts,google-button.ts,google-button.html}` | Zócalo, los tres | Los arma el preset de Vite de Zócalo (3.3); la página del botón no nombra la marca |
| `src/app/{main.ts,index.html,public/,vite.config.ts}` | Ferrebress, de pocas líneas | `main.ts` llama a `startApp` con los puntos; `vite.config.ts` usa `zocaloVite` |
| `src/app/{App,App-session,entrance-open,manual-app,offline-app}.test.tsx` | Zócalo | Prueban el shell; corren con la aplicación de prueba de Zócalo |
| `src/app/testing/` | Zócalo, salvo `menu.ts` | `menu.ts` (esconde Catálogo en las pruebas del marco) es de Ferrebress |
| `tools/checks/`, `tools/{files,source-code}.ts`, `tools/manual/` | Zócalo | Con sus rutas en la configuración de la aplicación (3.2) |
| `tools/cli.ts` | Desaparece | Los scripts de Ferrebress llaman a `zocalo check <control>` |
| `.dependency-cruiser.cjs`, `biome.json`, `tsconfig.base.json`, `vitest.config.ts`, `deploy/Caddyfile` | Base en Zócalo (`config/`) | Ferrebress extiende la base y suma lo suyo; el Caddyfile de Ferrebress importa el de Zócalo y suma solo sus dominios |
| `tests/e2e/`, `tests/field/` | Zócalo | Las e2e se mudan con la aplicación de ejemplo (tarea 15); hasta entonces quedan en Ferrebress tal cual. Qué corre Ferrebress después, en la **Pregunta 3** |
| `tests/screens/` | Se parte | Zócalo: las de sus pantallas. Ferrebress: `catalog*`, y la entrada y el marco con su marca |
| `tests/manual/`, `docs/manual/` | Ferrebress | Hasta la etapa 5 |
| `deploy/`, `.github/workflows/` | Ferrebress | Con los cambios de 6.5 |
| `docs/design/mockups/v15/` | Se parte | La sección 4 |
| `docs/design/{common,mockups/v1,v2,v3}` y las carpetas viejas | Ferrebress | Quedan de consulta |

### 2.3. Lo que hoy mezcla, y los puntos que faltan

Hoy los registros centrales juntan lo genérico con lo de la ferretería en el mismo archivo. Cada uno
pasa a ser un **registro de Zócalo** con lo suyo, al que la aplicación le suma lo de ella al arrancar.
La forma es una sola para todos (sección 11, ADR de los puntos):

- La aplicación los llena **una vez, antes de usar nada**, desde un archivo suyo de `src/shared/` con lo
  que comparten los dos lados (la marca, los permisos, los ajustes, los tipos de la auditoría) y uno de
  cada lado con lo demás (`startServer(app)`, `startApp(app)`).
- **Zócalo no lee un punto al cargar un archivo**, sino al usarlo: un punto leído antes de llenarse es un
  error que corta, así una prueba lo encuentra. Por eso lo que hoy es una constante calculada al cargar
  (`serverHeaderName`, las claves del dispositivo, `lockName`, `boxName` del service worker) pasa a ser
  una función.
- **Cada entrada dice de dónde saca sus puntos**, porque no todas pasan por `startApp` o `startServer`:

  | Entrada | De dónde saca sus puntos |
  |---|---|
  | `main.ts` de la aplicación | `startApp(app)` |
  | El service worker (`sw.ts`) | Solo necesita el `id` de la marca: el preset de Vite lo inyecta al armarlo (`define`) |
  | La página del botón de Google | No lee ninguno |
  | `main.ts` y `first-administrator.ts` del servidor | Importan primero el archivo de los puntos de Ferrebress |
  | El servicio de `images` y los procesos de Zócalo (las fotos, el hilo de la auditoría) | No leen ninguno, y una prueba lo controla |
  | Los procesos de Ferrebress (las listas) | Los suyos, como hoy |

- **Los nombres quedan tipados**: Zócalo declara una interfaz vacía `Register`, y la aplicación le suma
  sus nombres (sus permisos, sus íconos, sus ajustes con el tipo de su valor) con la declaración de
  módulos de TypeScript. Así `can('catalog.margins')` sigue controlado por el compilador en los dos lados.
- Llenar dos veces, o con un nombre que ya es de Zócalo, es un error que corta.

| Punto | Hoy se mezcla en | Contrato |
|---|---|---|
| La marca | `shared/contracts/product.ts`; los textos de entrar, personas, el vínculo, la configuración, «Sin permiso», el lector, la foto y el manual; el logo en cuatro vistas; `lockName`; el manifiesto y «Ferrebress pruebas» | `brand: { id; name; installedName; logo }`. `id` se valida (`^[a-z][a-z0-9-]{1,30}$`), arma las claves del dispositivo, el candado y los temporales, y no cambia nunca. La cabecera sale de `id` con la primera letra en mayúscula (`X-Ferrebress`), así siempre es un nombre de cabecera válido. `name` va en los textos y en el `rpName`; `installedName`, en el manifiesto (y «… pruebas» en el de pruebas). `logo`, los archivos que pone la vista de la aplicación |
| Los formatos | Hoy la plata está en `shared/money/`, de Ferrebress | El punto que ya está en el índice de Zócalo (00 · R8.2): lo usa la línea de abajo para mostrar el valor de un ajuste |
| Los permisos | `shared/contracts/permissions.ts`, `frame/permission-icons.ts`, `sign-in/may.ts` | `permissions: PermissionDefinition[]` y `permissionGroups: Record<string, { name; detail; icon }>`. Cada permiso trae su `icon` y **`hideOnSignOut: boolean`, obligatorio**: si lo que muestra deja de estar en la página cuando se cierra la sesión (hoy, «Ver costos» y «Cambiar márgenes»). `amend: Record<ZocaloPermissionId, { includes?: AppPermissionId[]; explanation?: string }>` le suma a un permiso de Zócalo lo que incluye en la aplicación, **solo con permisos de la aplicación**: en el tipo y al llenar, un nombre de Zócalo corta |
| Los roles fijos y los permisos del Superadministrador | `users` | `fixedRoles` y `superAdministratorPermissions`, listas de nombres registrados |
| Los ajustes para todos | `shared/contracts/administration.ts` (`settingList`), `shared/audit-log/administration.ts` (`shown`, «(cambiaron N precios)», `inCents`) | `settings: Record<string, SettingDefinition>`, con `SettingDefinition = { group; initial; schema; audit: { name; value(raw, event) }; confirm? }` y `settingGroups` con su nombre y su panel. `confirm = { code; counted: { one; many }; preview(asker); changesWith(value); apply(value, trx) }`: lo que hoy es el `PriceRecalculator`, con el código que contesta el servidor cuando hace falta confirmar (Ferrebress pone `confirm-prices`, el de hoy) y el sustantivo de lo que cuenta («precio», «precios»). Cómo se escribe el valor viejo del redondeo (`inCents`) es del `audit.value` de Ferrebress. **Un ajuste para todos no guarda secretos:** lo lee cualquiera con sesión (`GET /api/administration`), como hoy |
| Las pantallas que suma a Administración | `views/basic/administration/` (`Rounding`, `Margins`, los paneles de listas y fotos, y los íconos del catálogo y las listas en `Administration.tsx`) | Cada grupo de ajustes de la aplicación trae su panel de la vista: `adminPanels: Record<group, LazyComponent>`; los íconos, por «Los íconos» |
| Los grupos y los tipos de Quién hizo qué | `shared/audit-log/index.ts` (junta `priceLists` y `products`), `views/basic/audit-log/AuditLog.tsx` | `auditTypes: Record<string, Entry>` y `auditGroups`, con la forma de hoy (`kinds.ts`). Los `type` no cambian |
| Los tipos de anomalía y lo que resuelve cada una | `app/modules/anomalies/{rows,summary}.ts`, que importan las listas de precios | `anomalyKinds: Record<kind, { summary(view): Texts; rows?(view): Row[]; resolve?: Action[] }>`; el servidor ya recibe las anomalías por la fachada |
| Los códigos de error | `shared/contracts/errors.ts`, con los del catálogo | Zócalo: los de la plataforma y sus módulos. Los de cada módulo de la aplicación, en su contrato |
| El número del contrato | `contractVersion = 3` en `server-header.ts`, uno para toda la API | Dos números: el de Zócalo, que sigue en `X-App-Version` y lo sube Zócalo (arranca en 3, el de hoy); y el de la aplicación, un punto (`contractVersion`) que va en `X-App-Contract` y arranca en 0. Sin la cabecera nueva vale 0, así una pestaña abierta de antes sigue andando. El servidor rechaza si cualquiera de los dos es menor que su mínimo (00 · R5.5) |
| El menú y sus números | `app/modules/frame/menu.ts` (Vender, Catálogo, Depósito, Negocio) y `counts.ts` | `menu: { parts: Option[]; more: Option[] }` con la forma `Option` de hoy, y `counts: Record<optionId, Store<number>>`. Zócalo suma las opciones de Más que son suyas |
| Las pantallas de cada opción | `views/basic/index.tsx` (`screens`) | `screens: Record<optionId, LazyComponent>`, por vista |
| Lo que va encima del marco | `views/basic/index.tsx` (`UploadsSlot`) | `overlays: Component[]`, que el marco dibuja con sesión y sin el manual abierto |
| Al arrancar | `app/main.ts` (`watchUploads`, `watchAnomalies`) | `watch: (() => void)[]`, que corren antes de dibujar |
| Los atajos de arranque | `app/keyboard/shortcuts/keymap.ts` (las teclas del catálogo) y el `import.meta.glob` de `modules/*/shortcuts/` | `keymap` con la forma de hoy, y `shortcuts: ScreenShortcuts[]` que la aplicación junta con su propio `import.meta.glob` en su `main.ts`. Los `import.meta.glob` de Zócalo no dicen la extensión (`*.{ts,js}`, sin `*.test.*` ni `*.d.ts`): así encuentran lo mismo en el fuente y compilado |
| Los íconos | `platform/view/icon-name.ts` y `ui/icon/*-shapes.tsx` | `icons: Record<string, Shape>`, sumados a los de Zócalo; los nombres, en `Register` |
| La entrada | La escena y los textos de `views/basic/sign-in/Entrance/` | `entrance: { texts; scene: Component }`, como dice Zócalo 01 · R7.1 |
| El manual | `tools/cli.ts` y `vite.config.ts` (la carpeta y `manualIcons`) | `manual: { dir: string; icons: Record<string, Shape> }`, en la configuración que leen el preset de Vite y los controles |
| Los módulos del servidor | `server/modules.ts` | `serverModules(zocalo): ServerModule[]`: la aplicación recibe las fachadas de Zócalo (los nombres de las personas, los ajustes, las anomalías) y devuelve sus módulos. `ServerModule` suma `extension?: string` |
| Los tipos de las tablas | `server/table-types.ts` (los `overrides` de `price_lists`) | `overrides` en la configuración de la aplicación |

Los puntos que ya están en el índice de capítulos de Zócalo («La marca», «Los formatos», «Los permisos»,
«Los ajustes para todos», «El menú», «Los atajos de arranque», «La entrada» y los demás) toman el
contrato de esta tabla. Los que son solo del código (las pantallas, lo que va encima, al arrancar, los
íconos, el manual, los módulos del servidor, el número del contrato y los tipos de las tablas) se
documentan en la arquitectura de Zócalo, «Los puntos del código», antes de usarlos.

### 2.4. Quién importa a quién

**De Ferrebress a lo genérico** (queda, por el nombre del paquete): los módulos del catálogo y de las
listas usan la plataforma del servidor (`guards`, `events`, `files`, `workers`, `images`,
`permissions`, `realtime`), las fachadas de Administración, Personas y Anomalías, la plataforma de la
aplicación (`mirror`, `store`, `server/api`, `lazy`, `scanner`, `photo-request`, `images`, `view/`) y
los contratos de `shared/`. Las vistas de Ferrebress usan solo `platform/view/` y las piezas de
`views/basic/ui/`, como hoy.

**De lo genérico a Ferrebress** (no debe quedar ninguno). Lo que hoy existe, y cómo se corta:

| Archivo genérico | Importa o nombra de Ferrebress | Se corta con |
|---|---|---|
| `server/modules.ts` | `catalog`, `price-lists` | Los módulos del servidor |
| `server/modules/administration/recalculator.ts` y `routes.ts` | El redondeo y los precios | Los ajustes para todos, `confirm` |
| `server/modules/sign-in/passkeys/webauthn.ts`, `shared/contracts/server-header.ts`, `app/platform/device/{device,proof-key}.ts`, `app/platform/offline/worker.ts`, `app/modules/frame/notices/update/update.ts`, `app/modules/device-link/tabs.ts` (`lockName`), `server/platform/storage/files.ts` y `server/testing/pglite-template.ts` (los temporales) | `contracts/product` o el nombre escrito | La marca |
| Los textos de `app/modules/{sign-in,users,device-link,device-settings,manual}` y de `frame/{no-permission-texts,menu,scanner/texts,photo-request/texts}.ts` | «Ferrebress» escrito | La marca (`name`) |
| `views/basic/frame/Side/Side.tsx`, `sign-in/Entrance/qr/QrBlock.tsx`, `sign-in/Entrance/entering/Entering.tsx`, `device-link/Code/Code.tsx`, `users/Card/Card.tsx` | `styles/brand/isotype.svg`, `alt="Ferrebress"` | La marca (`logo`, `name`) |
| `server/testing/sign-in/sign-in-server.ts` | `PriceListsOptions` | El servidor de prueba recibe los módulos de la aplicación |
| `server/testing/config.ts` | El dominio de pruebas y la IP de Ferrebress | Valores de documentación (`example.com`, `192.0.2.x`) |
| `server/table-types.ts` | `createModules`, `price_lists` | Los tipos de las tablas |
| `shared/contracts/permissions.ts` | El grupo y los permisos del catálogo | Los permisos |
| `shared/contracts/administration.ts` | Los ajustes de precios, listas y fotos | Los ajustes para todos |
| `shared/audit-log/administration.ts` | `money/money.ts`, la tabla `shown` de cada ajuste, «precios» | Los ajustes para todos (`audit`, `confirm.counted`) |
| `shared/contracts/errors.ts` | Los códigos del catálogo y `confirm-prices` | Los códigos de error; `confirm.code` |
| `shared/contracts/server-header.ts` | `contractVersion`, que subió por el redondeo | El número del contrato |
| `shared/audit-log/index.ts` | `products`, `price-lists` | Los tipos de Quién hizo qué |
| `app/main.ts` | `watchUploads` | Al arrancar |
| `app/modules/administration/{panel-lines,logic}.ts` | `money`, `pricing` | Las pantallas que suma a Administración |
| `app/modules/anomalies/{rows,summary}.ts` | `price-lists` | Los tipos de anomalía |
| `app/modules/sign-in/may.ts`, `app/modules/frame/permission-icons.ts` | Los permisos del catálogo | Los permisos (`hideOnSignOut`, `icon`) |
| `app/modules/frame/menu.ts` | Las partes de la ferretería | El menú |
| `app/keyboard/shortcuts/{index,keymap}.ts` | Las teclas y los atajos del catálogo | Los atajos de arranque |
| `app/views/basic/index.tsx` | `CatalogSlot`, `UploadsSlot` | Las pantallas; lo que va encima |
| `app/views/basic/{audit-log/AuditLog,administration/Administration}.tsx`, `ui/icon/Icon.tsx` | Los íconos del catálogo y de las listas | Los íconos |
| `app/testing/menu.ts` | Catálogo | Se queda en Ferrebress |
| `app/vite.config.ts`, `tools/cli.ts` | `docs/manual`, `manualIcons`, «Ferrebress pruebas» | El manual; la marca en el preset de Vite |

Además, dos archivos de Zócalo arman la ruta de otro archivo con su extensión
(`new URL('./process.ts', import.meta.url)` en `platform/images/images.ts` y `'./thread.ts'` en
`platform/storage/audit/reader.ts`). Compilados (3.3) esa ruta no existe: pasan a una función de la
plataforma, `sibling(import.meta.url, 'process')`, que usa la extensión del archivo que corre. Ferrebress
la usa también en `price-lists/reading/pool.ts` si algún día se arma compilado; hoy corre su fuente y no
le hace falta.

## 3. La forma del paquete

### 3.1. Uno solo

| Opción | A favor | En contra |
|---|---|---|
| **Un paquete, `@carlos-illobre/zocalo`, con subrutas** | Una sola versión para el código, el kit y las extensiones (el tren de ADR-021 y ADR-022 sale solo); una publicación; una línea para pasar de versión | La imagen web baja las dependencias del servidor (`sharp`) al armarse, aunque no las use: unos segundos de armado, nada en la imagen final |
| Tres paquetes (servidor, aplicación, kit) | Cada lado baja solo lo suyo | Tres versiones que tienen que ir juntas, tres publicaciones y una regla más para que no se desparejen |

**Propuesta: uno solo.** Si algún día pesa, se parte sin tocar los `import`, porque las subrutas ya
separan las capas.

### 3.2. Sus dependencias, lo que exporta y su configuración

**Las dependencias, una por una.** Lo que va en `dependencies` llega a la imagen del servidor
(`pnpm install --prod`), así que ahí va **solo lo que corre**:

| Dónde | Qué |
|---|---|
| `dependencies`, con versión exacta | Lo que corre en el servidor o en la aplicación: `hono`, `@hono/node-server`, `kysely`, `pg`, `sharp`, `zod`, `@simplewebauthn/server`, `jose`, `@zxing/library`, `qrcode-generator`, `html-to-image` |
| `peerDependencies` | `preact`: con dos copias, los hooks se rompen |
| `peerDependencies` opcionales (`peerDependenciesMeta`) | Las herramientas de los controles, las pruebas y el armado: `typescript`, `@biomejs/biome`, `dependency-cruiser`, `jscpd`, `secretlint`, `vitest`, `@vitest/coverage-v8`, `@playwright/test`, `vite`, `@preact/preset-vite`, `kysely-codegen`, `@electric-sql/pglite`, `kysely-pglite-dialect`. La aplicación las pone en sus `devDependencies`, con las mismas versiones |

Ferrebress pone `auto-install-peers=false` en su `.npmrc`, así pnpm nunca baja un par opcional en el
armado del servidor, y el control `zocalo` (7.1) controla que cada par tenga en Ferrebress la misma
versión que pide Zócalo. Si los pares opcionales se volvieran difíciles, la salida es un segundo paquete
solo de desarrollo (`@carlos-illobre/zocalo-tools`), con el mismo número y la misma publicación.

**Lo que exporta**, solo lo que la aplicación usa, así un cambio adentro de un módulo de Zócalo no rompe
nada de afuera y nadie se salta una fachada:

| Subruta | Qué tiene |
|---|---|
| `./server/platform/*`, `./app/platform/*` | La plataforma, por archivo |
| `./server/modules/*`, `./app/modules/*` | Solo la fachada de cada módulo (`modules/<módulo>/index`) |
| `./app/views/basic/ui/*` | Las piezas de la vista |
| `./shared/*` | Los contratos y lo compartido |
| `./server/testing/*`, `./app/testing/*` | Lo que usan las pruebas de la aplicación |
| `./testing/e2e/*` | Las e2e y su armado (Pregunta 3), con el Caddyfile, la entrada del servidor y el `.env` como parámetros |
| `./keyboard` | El motor del teclado |
| `./vite` | El preset de Vite (3.3) |
| `./config/*` | La base de `tsconfig`, Biome, dependency-cruiser, Vitest y el Caddyfile |
| `./kit/*` | El kit visual (sección 4) |
| `bin: zocalo` | `zocalo check <control>`, `zocalo db-types`, `zocalo kit` |

Node y TypeScript ya cortan si alguien importa algo que no está en `exports`: no hace falta otra regla.
Qué capa de Ferrebress puede importar qué subruta lo sigue controlando dependency-cruiser en Ferrebress,
con las reglas de hoy (las vistas, solo `platform/view/*` y `ui/*`; `rules.ts`, nada con tecnología). En
Zócalo, nada fuera de `testing/` importa `testing/`.

**Una sola configuración de la aplicación:** `zocalo.config.ts` en la raíz de Ferrebress dice sus
carpetas, el manual (`dir` e `icons`), los `overrides` de los tipos de las tablas y las listas de
pendientes de los controles. La leen `zocalo check`, `zocalo db-types`, `zocalo kit` y el preset. No hay
entradas de pocas líneas para las herramientas.

### 3.3. Compilado, y el código fuente en el espacio de trabajo

Node no le saca los tipos a un archivo `.ts` que está dentro de `node_modules` (comprobado por el
revisor): el servidor de Ferrebress no podría correr Zócalo instalado tal cual. Por eso **se publica
JavaScript compilado y sus tipos**:

- `tsc -p tsconfig.build.json` deja en `dist/` un `.js` y un `.d.ts` por archivo, con la misma forma de
  carpetas. Ya se escribe pensando en esto (`erasableSyntaxOnly`, `rewriteRelativeImportExtensions`):
  el JavaScript sale igual al fuente sin los tipos, y se lee. Las vistas se compilan con
  `jsx: react-jsx` y `jsxImportSource: preact`.
- Lo que no es TypeScript (CSS, letras, imágenes) se copia al lado, con la misma ruta (`tools/build.ts`).
- `package.json` apunta `exports` al **fuente** (`./src/...ts`) y `publishConfig.exports` a **`dist/`**:
  `pnpm pack` cambia uno por otro. Así, en el espacio de trabajo (6.1), Ferrebress usa el fuente del
  Zócalo de al lado sin compilar nada, y Node puede sacarle los tipos porque su ruta real no pasa por
  `node_modules`. Instalado de lo publicado, usa `dist/`.
- **Lo que en los dos modos no es igual, y cómo se cubre:**
  - Los `import.meta.glob` no dicen la extensión (2.3), así encuentran lo mismo en los dos.
  - Vitest no transforma lo que está en `node_modules`: la base de Vitest (`config/vitest`) trae
    `server.deps.inline` del paquete, así una prueba de Ferrebress que importa una pantalla de Zócalo
    con su `.css` anda igual publicada.
  - Vite tampoco debe empaquetarlo de antemano: el preset pone `optimizeDeps.exclude` del paquete, así
    procesa sus `import.meta.glob` y su `import.meta.env`.
  - Los tipos: en el espacio de trabajo, el control de tipos de Ferrebress revisa también el fuente de
    Zócalo, y publicado lee los `.d.ts`. Los dos usan la misma base de `tsconfig` (`config/`), así los
    errores son los mismos; en el espacio de trabajo tarda más.
  - Lo que de verdad prueba la forma publicada antes de publicarla es el control `pack` de Zócalo (7.1) y
    el paso del `.tgz` de 6.1.
- El preset `zocaloVite(config)` junta lo que hoy está en `vite.config.ts`: el service worker en
  `/sw.js` (con el `id` de la marca inyectado), la página del botón de Google, el manual, los dos
  manifiestos con `installedName`, `optimizeDeps.exclude` y el reparto en `manual/` y `assets/`.
- El paquete no declara `sideEffects: false`: Vite lo trata como trata hoy al código de `src/`, y el
  arranque pesa lo mismo (lo mide `pnpm boot`).

### 3.4. Las versiones

- **SemVer, empezando en `0.1.0`.** Mientras Ferrebress sea la única aplicación y las etapas 3 y 4 sigan,
  la versión menor puede romper (`0.x`); la `1.0.0` sale cuando Carlos lo diga.
- **Una versión publicada no se cambia ni se borra:** una mala se arregla con la siguiente. Lo asegura
  la configuración de GitHub (tarea `[carlos]` C1).
- **Ferrebress fija la versión exacta, en un solo lugar**: el `catalog` de `pnpm-workspace.yaml`, y cada
  paquete del espacio de trabajo dice `"catalog:"`. Pasar de versión es la tarea de 6.3.
- Ninguna dependencia de los dos repositorios lleva rango (hoy `fake-indexeddb: ^6.2.6` sí: se fija).
- Las extensiones de Zócalo llevan la versión de Zócalo (ADR-021): están en el mismo paquete.
- Cada versión de Ferrebress dice con qué versión de Zócalo anda: la del `catalog`. Cuando exista el
  catálogo de extensiones (ADR-024), se lee de ahí al armar el juego de cada versión.

### 3.5. El nombre

`@carlos-illobre/zocalo`, como lo nombró Carlos (y como lo pide el registro de GitHub si se elige en la
Pregunta 1).

### 3.6. Las migraciones y los esquemas

Escrito para la **Pregunta 2 a**.

- Cada módulo sigue con su esquema y sus migraciones (`ModuleSchema`). `createServer` migra primero los
  de Zócalo y después los de la aplicación, en el orden en que se registran, como hoy.
- **Los esquemas de Zócalo tienen nombres reservados** (`sign_in`, `users`, `device_link`,
  `administration`, `anomalies`): `createServer` corta si un módulo de la aplicación usa uno. La
  aplicación no puede sumar migraciones a un esquema de Zócalo: no hay SQL de la aplicación en tablas
  de Zócalo.
- **Las migraciones 002 y 003 de `administration` se borran.** En una base nueva no hacen nada (cambian o
  borran filas de ajustes que todavía no existen); solo importaban en la base de pruebas, donde ya
  corrieron. Zócalo se queda con la 001.
- **Una vez, en la base de pruebas,** Ferrebress borra antes de migrar las dos filas de
  `administration.kysely_migration` (`002-step-cents` y `003-photo-sizes`), para que Kysely no corte por
  migraciones que faltan. Es un paso de `main.ts` de Ferrebress que se saca en la versión siguiente. No
  se pierde ningún dato.
- **Con la Pregunta 2 b** (conservar el mecanismo): las migraciones de la aplicación en un esquema de
  Zócalo llevan prefijo (`app-002-step-cents`), juntarlas corta con un nombre repetido, y en vez de SQL
  libre la aplicación da `settingUpgrades: { name; key; up(value) }` que Zócalo corre solo sobre sus
  claves; una migración de Zócalo renombra una vez las dos filas. **Con la c** (borrar la base): no hace
  falta el paso de una vez.
- **Los tipos de las tablas** los genera cada repositorio para sus módulos (`zocalo db-types`): Zócalo,
  los suyos; Ferrebress, los de `catalog` y `price-lists`. `pnpm check` controla en cada uno que estén
  al día.

### 3.7. El número del contrato

Hoy uno solo (`contractVersion = 3`) para toda la API, y subió por el redondeo, que es de Ferrebress.
Pasan a ser dos (2.3): Zócalo sube el suyo cuando cambia un contrato de Zócalo; Ferrebress, el suyo,
cuando cambia uno de Ferrebress. La cabecera de hoy sigue igual y la nueva vale 0 si no viene: nada que
ya esté abierto deja de andar.

## 4. El kit visual en el paquete

### 4.1. Qué tiene

En `kit/` del paquete, con la misma forma que hoy tiene `docs/design/mockups/v15/`, así ningún camino
relativo de las maquetas cambia:

| En el kit | De dónde sale hoy |
|---|---|
| `common/`: `palette.css`, `palettes/`, `fonts/` (Kanit y Manrope, **con su licencia OFL**), `theme.js`, `theme-dark.css`, `v15.css`, `phone.css`, `block.css`, `icons.js`, `icons-more.js` (sus íconos son de Administración, Quién hizo qué, Mejoras y errores y Procesos), `frame.js`, `phone-frame.js`, `index.html` y `phone.html` (los muestrarios), y las piezas de las pantallas de Zócalo (`ai-*`, `extension-store.js`) | `v15/common/` |
| `desktop/` y `phone/`: las maquetas de las pantallas de Zócalo: `sign-in`, `sign-in-landing`, `users`, `roles`, `audit-log`, `audit-tape`, `device-settings`, `administration`, `anomalies`, `extension-store`, `ai-settings`, `ai-authorize`, `ai-connections`, `tickets`, `ticket`, `all-tickets`, `unreported-errors`, `processes`, `process`, `process-editor`, `keyboard-shortcuts`, `manual` y `soon`, sin sus capturas | `v15/desktop/` y `v15/phone/` |
| `palettes/` (el muestrario de las paletas) y `design-notes.md` (lo genérico, sin el enlace a `logo/`) | `v15/` |
| `app.js` y `example/`: **lo que pone la aplicación en la maqueta, con valores de ejemplo**, marcado así en su primer comentario | Hoy está adentro de `frame.js` y `phone-frame.js`, en `brand/`, en `ready.js` y en `extensions-data.js` |

**`app.js`, el punto de la maqueta,** tiene: la marca (el nombre y las rutas del logo, que `frame.js` y
las entradas dejan de pedir en `../../common/brand/`), el menú con sus partes, pestañas y permisos, las
pantallas listas (lo que hoy es `ready.js`: Zócalo trae la lista de las suyas y `app.js` suma las de la
aplicación), los colores con significado, las extensiones de la aplicación, los datos de ejemplo del
celular que son del rubro (la parte de rubro de `phone-data.js`) y los guiones de la aplicación que el
marco carga si los pide (`scripts`: en Ferrebress, `stock-adjust.js` y `whatsapp.js`). Las pantallas de
Zócalo dejan de cargar esos guiones por su cuenta, y las del celular de Mejoras y errores y Procesos
dejan de cargar `../price-lists/lists.css`: lo que usan de ahí pasa a una hoja del kit.

**Los datos de las maquetas de Zócalo no nombran a nadie real:** sus correos pasan a `example.com` (hoy
hay `gmail.com` en `users`, `sign-in` y `audit-log`, en los dos dispositivos).

Las capturas no viajan en el paquete (pesan y no sirven para armar nada): quedan en el repositorio de
Zócalo. Qué pantalla es de Zócalo lo dice el índice de capítulos de Zócalo; si T147 encuentra otra
pantalla que mezcla, la parte como el código, con un punto en `app.js`.

### 4.2. Cómo lo toman las maquetas de Ferrebress

- Ferrebress tiene en `docs/design/mockups/v15/` solo lo suyo: sus pantallas, su `app.js` y su `common/`
  propio (`brand/`, `photos/`, la parte de rubro de `phone-data.js`, `stock-adjust.js`, `whatsapp.js`).
- **`pnpm kit`** (`zocalo kit`) copia el kit del paquete instalado adentro de
  `docs/design/mockups/v15/`, salvo `app.js` y `example/`. Así las pantallas de Zócalo y las de Ferrebress
  quedan en las mismas carpetas `desktop/` y `phone/`, se enlazan entre sí con los caminos de hoy y las de
  Zócalo se ven con la marca y el menú de Ferrebress.
  - Si una ruta copiada choca con un archivo de Ferrebress, corta: una aplicación no tapa una maqueta de
    Zócalo, la cambia en Zócalo o pide un punto.
  - Anota lo que copió en `v15/.zocalo-kit` y lo agrega, entre dos marcas, a `.git/info/exclude`: nada de
    lo copiado entra en un commit y ningún archivo del repositorio cambia con cada versión.
    `pnpm kit --clean` borra lo copiado.
  - Copia solo archivos de la raíz del paquete, comparando con su ruta real (en el espacio de trabajo el
    paquete es un enlace), y solo adentro de `v15/`.
- **No corre en `postinstall`**, a propósito: no se corre al instalar (tampoco en los Dockerfile, donde no
  hay maquetas), y ningún código del paquete corre antes de verificarlo (6.3). Se corre a mano para mirar
  las maquetas y en `mockups.yml`.
- **Los capítulos de Ferrebress no enlazan las pantallas de Zócalo** (hoy hay 37 enlaces a ellas en los
  `screens.md`): nombran el capítulo de Zócalo, como manda el ADR-025. Así `pnpm links` no depende de la
  copia, y un cambio solo de `.md` se sigue controlando con `pnpm links && pnpm secrets` en un clon recién
  bajado.
- **En el visor publicado:** `mockups.yml` instala, corre `pnpm kit` y publica `docs/design` como hoy, en
  dos trabajos (6.5). Corre también cuando cambian `pnpm-workspace.yaml` o el lockfile, así el visor toma
  el kit de cada versión nueva. Las pantallas de Zócalo de `mockups/index.json` siguen con sus rutas.

### 4.3. Cómo comparten la paleta y las piezas la aplicación y la maqueta

Escrito para la **Pregunta 4 a**.

- **Un solo archivo de la paleta, de la letra y de las paletas:** `kit/common/palette.css`,
  `kit/common/palettes/` y `kit/common/fonts/`. La vista básica de Zócalo los importa desde el mismo
  paquete, así un cambio de color llega a la maqueta y a la aplicación con la misma versión. Los nombres
  de las variables ya son los mismos (la 1.5 usa los de la versión 1).
- **Cuándo:** la aplicación hoy dibuja con la paleta «Mostrador», que no es la de la 1.5. Pasarla a la
  del kit cambia cómo se ve, y la mudanza no cambia nada: se hace con la interfaz 1.5 (T135). La mudanza
  deja el archivo en su lugar y el camino abierto.
- **Los íconos y las piezas** tienen los mismos nombres y valores en la maqueta y en la aplicación, y lo
  controla una prueba que se escribe con T135: hasta entonces no hay nada que comparar. Con la **b**, la
  aplicación usaría además el CSS de las piezas de la maqueta; con la **c**, se decide todo con T135.

### 4.4. Dónde quedan el logo y los colores de ejemplo

- **De ejemplo, en Zócalo:** `kit/example/` (un logo neutro y sus variantes claro y oscuro) y
  `kit/app.js`, con el nombre «Ejemplo» y un color con significado de muestra. Son los que usa la
  aplicación de ejemplo (sección 5) en el código y en la maqueta.
- **De Ferrebress, en Ferrebress:** el logo (`v15/common/brand/` y `src/app/views/basic/styles/brand/`,
  que pasa a la vista de Ferrebress), la escena de la entrada, los colores de los medios de pago y las
  propuestas de logo (`v15/logo/`), que quedan de consulta.
- **La letra del botón de Google** (`google-sans-latin.woff2`): no viaja en el paquete hasta que se
  compruebe que su licencia lo permite (tarea 14); mientras, la pone la aplicación con su marca.

## 5. La aplicación de ejemplo de Zócalo

Para probar Zócalo solo, sin Ferrebress. En `example/` del repositorio de Zócalo, fuera del paquete
(`files` no la incluye).

- **Nace temprano, como esqueleto** (tarea 11): la marca «Ejemplo», un menú con una parte y los
  mínimos de cada punto. Cada tarea que muda código le suma los valores de los puntos que muda, así
  Zócalo tiene contra qué correr sus pruebas desde la primera mudanza.
- **Al final, mínima pero completa** (tarea 15): un módulo, `notes` (escribir una nota y verlas), con su
  esquema, su ruta y su pantalla en la computadora y en el celular. Lo justo para que **cada punto con
  nombre tenga un valor**, así cada camino de Zócalo que lee un punto se ejercita una vez:
  - la marca, su entrada y su logo de ejemplo;
  - el menú con su parte, un número del menú y una pantalla que suma a Administración;
  - un grupo de permisos con dos permisos (uno con `hideOnSignOut`), un rol fijo, un permiso del
    Superadministrador y un `amend`;
  - un ajuste para todos con confirmación (cuántas notas cambian), con su panel y su texto en Quién hizo
    qué;
  - un tipo de Quién hizo qué, un tipo de anomalía con lo que la resuelve, un ícono propio, una tecla de
    arranque y un atajo de pantalla, lo que va encima del marco, algo que corre al arrancar y su número
    del contrato;
  - el lector y la foto, que la pantalla de notas pide para adjuntar; lo que se hace sin conexión y la
    copia, cuando 08 b exista.
- **Lo que no tiene:** reglas de un rubro, datos de muestra que parezcan de un negocio, despliegue. No es
  un producto: es el banco de pruebas.
- **Con qué se prueba:**
  - sus pruebas unitarias y las de captura de las pantallas de Zócalo, con la marca de ejemplo;
  - las e2e de Zócalo, con **el mismo armado que tienen hoy las de Ferrebress**: el servidor corre con
    Node y PGlite en memoria (`DATABASE_URL: memory://`), la aplicación se arma con Vite y la sirve un
    Caddy con la imagen de Caddy de siempre y el Caddyfile base de `config/`, más un Google de prueba;
  - el control `pack` (7.1), que la instala desde el `.tgz`.
- **La maqueta del ejemplo** es el `kit/app.js`: el visor de Zócalo muestra las pantallas de Zócalo con
  el menú de ejemplo.

## 6. El espacio de trabajo, la publicación y el despliegue

Escrito para la **Pregunta 1 a**: el `.tgz` como archivo de una versión (*release*) de Zócalo en
GitHub, que se instala por su dirección pública, sin token. Lo que cambia con las otras opciones, en
6.6.

### 6.1. Los dos repositorios juntos

- Los dos repositorios, uno al lado del otro (`zocalo/` y `ferrebress/`, como en las sesiones en la
  nube). Zócalo trae en `workspace/` el `pnpm-workspace.yaml` y el `.npmrc` del espacio de trabajo de los
  dos, que se copian a la carpeta de arriba:
  - listan los paquetes de los dos repositorios y fuerzan
    (`overrides: '@carlos-illobre/zocalo': 'link:zocalo'`) que Ferrebress use el Zócalo de al lado;
  - **repiten lo que pnpm toma de la carpeta de arriba y no de cada repositorio:** el `catalog` de
    Ferrebress, `save-exact`, `engine-strict` y `auto-install-peers=false` (el control `zocalo` controla
    que sean iguales);
  - su lockfile queda en esa carpeta, fuera de los dos repositorios.
- `pnpm install` desde la carpeta de arriba arma los dos juntos; desde un repositorio, solo ese, con lo
  publicado. **Pasar de un modo al otro reinstala todo.** En el espacio de trabajo, `pnpm audit` de cada
  repositorio sigue auditando su lockfile, o sea lo publicado: la auditoría de lo nuevo la hace el
  control de Zócalo.
- **El orden para subir un cambio cruzado:**
  1. Se prueba en el espacio de trabajo: `pnpm check` en los dos y las e2e de Ferrebress.
  2. **Se prueba la forma publicada contra Ferrebress, antes de publicar:** `pnpm pack` en Zócalo, y en el
     espacio de trabajo el override apunta a ese `.tgz` (`file:zocalo/zocalo-x.y.z.tgz`); `pnpm check` y
     las e2e de Ferrebress otra vez.
  3. Se sube Zócalo y se publica la versión (6.2).
  4. Se pasa Ferrebress a esa versión (6.3) y se sube. `main` de Ferrebress nunca apunta a un Zócalo sin
     publicar.

### 6.2. Cómo se publica

Un flujo de GitHub Actions en Zócalo, `publish.yml`, que corre con una etiqueta `v*`, **en dos trabajos**,
así ninguna herramienta de desarrollo corre al lado de un permiso de escribir:

- **`build`**: `permissions: contents: read`, `actions/checkout` con `persist-credentials: false`.
  Controla que la etiqueta coincida con `version` de `package.json`, instala con `--frozen-lockfile
  --ignore-scripts` (las herramientas que necesiten su guion se nombran en `onlyBuiltDependencies`),
  corre `pnpm check` entero, compila, arma el `.tgz` con `pnpm pack` y lo sube como artefacto. Ningún
  token con escritura.
- **`publish`**: `needs: build`, en el entorno `release` (tarea `[carlos]` C1), con `contents: write`,
  `id-token: write` y `attestations: write`. **No hace checkout ni instala nada:**
  1. Controla con la API que el commit de la etiqueta sea parte de `main` (la comparación de `main` con
     ese commit da «idéntico» o «detrás»); si no, corta.
  2. Baja el artefacto y atesta **ese mismo `.tgz`** (`actions/attest-build-provenance`).
  3. Crea la versión de GitHub de la etiqueta con ese `.tgz` adjunto (`gh release create --verify-tag`).
- Las acciones van fijadas por su commit, como en Ferrebress.
- Quién pone la etiqueta, en la **Pregunta 5**: escrito para la a (el agente, sin aprobación).
- **Lo que queda de riesgo**, y lo cubre la verificación de 6.3: una dependencia de desarrollo
  comprometida todavía puede cambiar el `.tgz` dentro de `build`. Por eso Ferrebress no confía en la
  atestación sola: también la revisión del código de cada versión que toma.

### 6.3. Cómo pasa Ferrebress de versión

Con un comando de Ferrebress, no del paquete (el código que se verifica no puede ser el que verifica):
`pnpm zocalo:bump <versión>` (`tools/zocalo-verify.ts`).

1. **Verifica antes de instalar:** baja el `.tgz` de la versión, controla su atestación con todo lo que
   dice (`gh attestation verify` con `--repo carlos-illobre/zocalo`, `--signer-workflow
   carlos-illobre/zocalo/.github/workflows/publish.yml`, `--source-ref refs/tags/v<versión>` y
   `--deny-self-hosted-runners`) y que su commit sea parte de `main` de Zócalo.
2. Recién entonces cambia la versión en el `catalog` y corre `pnpm install`, y controla que la suma
   `sha512` que quedó en el lockfile sea la del `.tgz` verificado.
3. `pnpm check` y las e2e, y se sube con un commit que dice qué trae la versión y qué cambió en Ferrebress
   por ella.

**Y en cada `pnpm check`** (el control `zocalo`, 7.1) se repite la verificación sobre la versión del
lockfile: un commit que cambió la versión sin pasar por `zocalo:bump` no pasa. Cuesta unos segundos y
`gh` en el control (en Actions, con el `GITHUB_TOKEN` de solo lectura).

### 6.4. Instalar

- `pnpm-workspace.yaml` de Ferrebress tiene en el `catalog` la dirección del `.tgz`
  (`https://github.com/carlos-illobre/zocalo/releases/download/v0.4.2/zocalo-0.4.2.tgz`); el lockfile
  guarda su suma. Nada se busca por nombre en un registro, así no hay confusión de nombres posible.
- **No hace falta ningún token** en ningún lado: ni en Actions, ni en la máquina de Carlos, ni en la nube,
  ni en el armado de las imágenes. La versión de GitHub es pública como el repositorio.
- **Las sesiones en la nube** necesitan que el entorno deje bajar de `github.com` y del dominio al que
  GitHub redirige las descargas de las versiones (`release-assets.githubusercontent.com` u
  `objects.githubusercontent.com`; la tarea 1 comprueba cuál y se pide sumarlo).
- La tarea 1 comprueba también que pnpm acepte una dirección en el `catalog`; si no, la dirección va en
  cada uno de los tres `package.json` que la usan, y el control `zocalo` controla que sean iguales.

### 6.5. El despliegue de Ferrebress y los visores

Sigue igual (ADR-014): Actions arma las dos imágenes, las publica en GHCR y la máquina las baja. Cambia:

- `deploy/server.Dockerfile` y `web.Dockerfile` copian solo lo de Ferrebress; Zócalo llega con
  `pnpm install --frozen-lockfile --ignore-scripts`. Sin token, el trabajo que sube las imágenes no le
  pasa ningún secreto nuevo al armado.
- **La imagen del servidor no lleva lo que no corre:** después de instalar, el armado borra del paquete
  instalado `kit/`, `dist/app/`, `testing/` y las carpetas `dist/*/testing/`.
- El contenedor `images` arranca con una entrada de Ferrebress de pocas líneas (`src/server/images.ts`)
  que llama al servicio de Zócalo: **cambia la línea `command` de `deploy/compose.yml`**. La máquina la
  toma sola, porque `deploy/oracle/deploy.sh` baja el compose de cada commit: no hace falta volver a
  correr `install.sh`. `first-administrator.ts` queda en la misma ruta.
- **La vuelta atrás** se hace con `deploy.sh <sha>`, que usa las imágenes ya armadas en GHCR. Volver a
  armar un commit viejo necesita su versión de Zócalo, que sigue ahí porque las versiones no se borran
  (3.4).
- **Los visores:** Zócalo no despliega nada; su aplicación de ejemplo corre solo en sus pruebas. Su visor
  de maquetas y las pruebas de campo (`tests/field/`) se publican en el GitHub Pages de Zócalo. El visor
  de Ferrebress deja de armar las pruebas de campo: su dirección cambia y se le avisa a Carlos. Los dos
  visores quedan en el mismo origen (`carlos-illobre.github.io`) y comparten lo que guarda el navegador y
  el permiso de la cámara: por eso **los visores y las pruebas de campo no guardan nada de valor**, como
  hoy. `mockups.yml` (en los dos repositorios) pasa a dos trabajos: uno instala y corre `pnpm kit` sin
  `id-token` ni `pages`, y otro publica el artefacto.

### 6.6. Lo que cambia con las otras opciones de la Pregunta 1

**b) El registro de paquetes de GitHub**, como estaba decidido. Pide un token para instalar, aunque el
paquete sea público:

- `.npmrc` de Ferrebress (y el de `workspace/`) manda el alcance a GitHub y lee el token de una variable
  (`//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}`), y el control `zocalo` controla esas dos
  líneas.
- En Actions, el `GITHUB_TOKEN` con `packages: read`, en `check.yml`, `mockups.yml` y `deploy.yml`, y el
  paquete tiene que dar acceso de **lectura** al repositorio de Ferrebress («Manage Actions access»).
- En el armado de las imágenes, el token **no** puede ser el del trabajo que sube imágenes (que tiene
  `packages: write`): las dependencias se bajan en un trabajo aparte con `packages: read` (`pnpm fetch`
  a una caché que el armado lee).
- En la máquina de Carlos, un token clásico con solo `read:packages` y vencimiento de 90 días; en la
  nube, un token propio, de solo `read:packages`, distinto del que sube código, que el proxy agrega solo
  a `npm.pkg.github.com`.
- Hay que reservar el usuario `carlos-illobre` en npmjs, para que nadie publique ahí un
  `@carlos-illobre/zocalo` que una herramienta sin el `.npmrc` baje por error.
- `publish` publica el `.tgz` atestado con `npm publish ./zocalo-x.y.z.tgz` y `packages: write`.
- Todo ese cableado entra en la tarea 3, con la primera dependencia del paquete.

**c) npmjs**, con la publicación sin secretos (*trusted publishing*): se instala sin token como la a, el
nombre queda reservado en el registro por omisión y npm guarda la procedencia firmada. Suma una cuenta y
una organización en npm con doble factor, fuera de GitHub. `publish` publica con
`npm publish --provenance` sin token, y la verificación de 6.3 usa la de npm.

## 7. Los controles

### 7.1. `pnpm check` en cada repositorio

Los controles son de Zócalo (`zocalo check <control>`) y cada repositorio los corre sobre lo suyo, con
la misma lista que hoy:

| Control | Zócalo | Ferrebress |
|---|---|---|
| `db:types:check`, `types`, `lint` (Biome y los controles de la vista, del HTML, del estado local y de las horas), `repeated`, `secrets`, `vulnerable`, `sizes`, `headers`, `links` | Sobre `src/`, `tools/`, `kit/` y `example/` | Sobre su `src/`, `tools/` y `docs/` |
| `imports` (dependency-cruiser) | La base de reglas de hoy, más: nada de `src/` importa `example/`; nada fuera de `testing/` importa `testing/`; `src/keyboard/` no importa el resto | La base del paquete, más sus reglas por módulo |
| `test`, con cobertura del 100 % | `src/` y `tools/` (la aplicación de ejemplo, fuera de la cobertura) | Su `src/` y `tools/` |
| `boot` (el peso del arranque y el manual aparte) | La aplicación de ejemplo armada | Ferrebress armada: el mismo tope de hoy |
| `screens` (de captura) | Las pantallas de Zócalo, con la marca de ejemplo | Las suyas, la entrada y el marco |
| `pack` (nuevo) | Arma el `.tgz`, lo instala en una carpeta vacía con una copia de la aplicación de ejemplo y ahí corre su `vite build`, sus pruebas unitarias y su servidor compilado con Node hasta que contesta `/api/health`: **prueba la forma publicada antes de publicarla**. Además controla que el `.tgz` tenga solo lo de `files` (`dist/`, `kit/`, `config/` y lo declarado en `testing/e2e/`); que no tenga `.env`, capturas, `example/` ni cobertura; `secretlint` sobre su contenido; que no tenga dominios fuera de `example.com`, `example.org` y `localhost`, IP que no sean de documentación (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`), ni correos fuera de `example.*`; que cada letra o pieza de terceros viaje con su licencia; y su peso (sección 9) | — |
| `zocalo` (nuevo, desde la tarea 3) | — | La verificación de 6.3 sobre la versión del lockfile; que haya **una sola copia** de Zócalo instalada (dos copias duplican los registros); que la versión sea la del `catalog`; que los pares tengan la versión que pide Zócalo; que ninguna dependencia lleve rango; que `workspace/` y Ferrebress tengan las mismas opciones; y, desde la tarea 14, las palabras del rubro (abajo) |

**El control de que Zócalo no conozca la ferretería** vive en Ferrebress, a propósito: la lista de las
palabras del rubro nombraría el rubro si estuviera en Zócalo. Corre sobre el paquete instalado (`dist/`,
`kit/` y los tipos) y, en el espacio de trabajo, sobre el Zócalo de al lado; desde la tarea 4, también
sobre las carpetas de Ferrebress que van a Zócalo, con su lista de pendientes.

- **Qué mira:** los textos y los comentarios en castellano, y los nombres en inglés.
- **Qué busca: palabras compuestas o propias del rubro, no sueltas,** para no dar falsos positivos con lo
  que Zócalo dice con razón (el precio de una extensión en 07, el «proveedor de identidad», el `margin`
  de cada CSS): «ferretería», «Ferrebress», «lista de precios», «listas de precios», «código de barras»,
  «costo», «redondeo», «margen rápido», «proveedor de la lista», «producto», `price-list`, `priceList`,
  `price_lists`, `catalog`, `product`, `supplier`, `rounding`.
- **Lo permitido**, en una lista de Ferrebress, con el porqué de cada caso (por ejemplo, el lector de
  códigos de Zócalo 03 · R9 nombra los formatos de código de barras de `BarcodeDetector`).
- Las importaciones no hace falta controlarlas desde Zócalo: Zócalo no depende de Ferrebress, así que no
  puede importarlo.

GitHub corre `pnpm check` entero en cada subida a `main` de los dos repositorios, y en Zócalo, otra vez
antes de publicar.

### 7.2. Las pruebas

| Pruebas | Dónde viven | Sobre qué corren |
|---|---|---|
| Unitarias de lo genérico | Zócalo, al lado de su código | La plataforma y los módulos de Zócalo, con la aplicación de prueba de Zócalo; las que hoy prueban el redondeo o los márgenes en Administración pasan a Ferrebress |
| Unitarias de lo de Ferrebress | Ferrebress, como hoy | Sus módulos y sus puntos, con `server/testing` y `app/testing` de Zócalo. Dos fijan lo que no puede cambiar con la mudanza: que «Ver costos» y «Cambiar márgenes» siguen con `hideOnSignOut`, y que «Ver quién hizo qué» sigue incluyendo «Ver costos» |
| Los permisos de cada ruta | Zócalo exporta su tabla en `server/testing`; Ferrebress le suma la suya en `routes-permissions.test.ts` | Cada repositorio, todas las rutas que arma |
| De captura | Zócalo: sus pantallas, con la marca de ejemplo. Ferrebress: las suyas, la entrada y el marco | Cada repositorio, sus referencias |
| E2E | Hasta la tarea 15, en Ferrebress tal cual; después, en Zócalo, sobre la aplicación de ejemplo | Ferrebress, según la **Pregunta 3** |
| De campo (`tests/field/`) | Zócalo | Su GitHub Pages |
| De rendimiento (`pnpm perf`) | Con el código que miden | Cada repositorio |

**Escrito para la Pregunta 3 a:** Zócalo exporta sus e2e y su armado (`./testing/e2e`, la única
excepción de `pack` a «sin pruebas») con el Caddyfile, la entrada del servidor y el `.env` como
parámetros, y Ferrebress las corre contra sí misma, sin copiar ninguna; Playwright las toma de su ruta en
`node_modules` (`testIgnore` de la base). Además Ferrebress suma una e2e propia: cerrar la sesión con
«Ver costos» en pantalla y controlar que no queda a la vista. Con la **b**, Ferrebress guarda una copia
chica (entrar, las cabeceras, sin conexión y esa misma); con la **c**, ninguna.

Las e2e corren antes de cerrar cada tarea de la sección 10.

## 8. Seguridad

**Qué datos toca:** ninguno nuevo. La base, la auditoría, los archivos y lo guardado en el dispositivo
quedan igual, con los mismos nombres (sección 1). Mover código no cambia qué se guarda ni dónde. Los
ajustes para todos siguen sin guardar secretos y los lee cualquiera con sesión (2.3).

**Quién puede hacer cada cosa:** igual que hoy. Los permisos se mudan con sus mismos nombres y lo que
incluyen. Lo que podría agrandarlos sin querer se cierra en el contrato: `amend.includes` acepta solo
permisos de la aplicación (un permiso de Zócalo no puede pasar a incluir otro de Zócalo), y
`hideOnSignOut` es obligatorio en cada permiso, así ninguno nuevo queda visible debajo de la entrada por
olvido. Las dos cosas tienen su prueba en Zócalo, y Ferrebress fija las suyas (7.2).

**Qué entra de afuera, y cómo se valida:** lo nuevo es **el paquete mismo**, una dependencia que corre
con todos los permisos del servidor y de la aplicación. La cadena:

- **Quién publica:** solo el trabajo `publish` del flujo de Zócalo, en el entorno `release`, que acepta
  solo etiquetas `v*`, después de controlar que el commit esté en `main`. Ese trabajo no corre ninguna
  herramienta ni instala nada (6.2); el que corre las herramientas no tiene ningún permiso de escribir.
- **Quién pone las etiquetas:** las reglas de Zócalo restringen quién crea una etiqueta `v*` y nadie la
  borra ni la mueve; `main` no se fuerza ni se borra (tareas `[carlos]`). Ferrebress también protege su
  `main`, así la historia que se despliega no se reescribe.
- **Procedencia, antes de correr nada:** `zocalo:bump` verifica la atestación con el flujo, la etiqueta y
  el commit en `main` **antes** de instalar, con un código de Ferrebress; `pnpm check` lo repite en cada
  subida. Desde ahí, la suma `sha512` del lockfile y `--frozen-lockfile` en el control, en Docker y en el
  despliegue impiden que llegue otro contenido con el mismo número. Ningún código del paquete corre al
  instalar: el paquete no tiene guiones, Ferrebress no tiene `postinstall` y los Dockerfile instalan con
  `--ignore-scripts`.
- **Lo que no cubre la atestación:** que una herramienta de desarrollo comprometida cambie lo que se
  arma. Lo cubren la revisión del código de cada versión que Ferrebress toma y que producción sale solo
  cuando Carlos lo pide.
- **Confusión de nombres:** con la Pregunta 1 a no hay ninguna, porque nada se busca por nombre (6.4).
  Con la b, se reserva el nombre en npmjs y se controla el `.npmrc` (6.6).
- **Las dependencias de Zócalo:** con versión exacta y `pnpm audit` en los dos repositorios (el de
  Ferrebress las ve como transitivas). Las herramientas no llegan a producción: son pares opcionales
  (3.2), así `pnpm audit --prod` sigue mirando solo lo que corre.
- **Los puntos con nombre** son código de la aplicación, que se importa al armarla: nada se carga de
  afuera mientras corre. La marca se valida al llenarse (2.3), así un nombre no puede armar una cabecera
  inválida ni una clave que pise otra.
- **El kit en la maqueta:** `pnpm kit` copia solo archivos del paquete, comparando rutas reales, y solo
  adentro de `docs/design/mockups/v15/` (4.2).

**Qué secretos usa:** con la Pregunta 1 a, ninguno nuevo: instalar no pide token, y publicar usa el
`GITHUB_TOKEN` efímero del trabajo `publish`. Con la b, los tokens de lectura de 6.6, cada uno con sus
límites.

**Qué no debe salir en un paquete público:** `.env` y sus ejemplos con valores, pruebas (salvo las e2e
declaradas), datos de prueba, capturas, cobertura, la aplicación de ejemplo, documentación interna,
dominios, IP o correos reales, archivos de otra aplicación y cualquier palabra o archivo de Ferrebress.
Tiene que salir, en cambio, la licencia de cada cosa de terceros que viaja (Kanit y Manrope, OFL; los
íconos, ISC). `files` es una lista de lo que entra, y lo controla `pack` antes de cada publicación. El kit
entra al repositorio de Zócalo antes que al paquete, así nada del paquete deja de estar a la vista en el
repositorio.

**Qué queda en la auditoría:** lo mismo que hoy, con los mismos tipos. Publicar y pasar de versión
quedan en los commits, en las versiones de GitHub y en el registro de Actions.

## 9. Metas de performance

| Qué | Meta | Cómo se mide |
|---|---|---|
| El paquete | Se mide en la tarea 2 (el kit sin capturas ya pesa unos 7 MB sin comprimir) y se fija ahí; como guía, hasta 15 MB sin comprimir y 6 MB comprimido con el código | `pack` |
| Compilar Zócalo (`tsc` y la copia) | Hasta 60 s en Actions | El trabajo `build` |
| Publicar, desde la etiqueta | Hasta 15 min, `pnpm check` y `pack` incluidos | El flujo de publicación |
| El arranque de la aplicación | El mismo tope de hoy, sin un byte más | `pnpm boot` en Ferrebress |
| La imagen del servidor | Hasta 5 MB más que hoy | `docker image inspect` en la tarea 12 |
| `pnpm check` de Ferrebress | Con lo publicado, no más lento que hoy sin contar las e2e de Zócalo de la Pregunta 3 a (que suman sus minutos); en el espacio de trabajo tarda más, porque revisa también los tipos de Zócalo | Lo que tarda en Actions antes y después |
| Respuestas de la API, consultas por pedido | Iguales: el código es el mismo | Las pruebas de rendimiento de hoy |

## 10. Tareas

En orden. Cada una deja **`pnpm check` y las e2e verdes en los repositorios que toca**, y Ferrebress
desplegado en pruebas sin cambios visibles. Primero el camino del paquete, con lo que menos riesgo tiene
(el kit); después se separa **adentro de Ferrebress**, donde cada punto se prueba con todo andando;
recién entonces se muda el código, de abajo hacia arriba, así lo que se muda nunca necesita algo que
todavía no se mudó. En Zócalo, lo que todavía no se puede controlar en una tarea se dice en esa tarea.

**Lo que hace Carlos en GitHub** (con la ayuda del agente, que le dice dónde está cada cosa):

| # | Qué | Antes de |
|---|---|---|
| C1 `[carlos]` | En Zócalo: un conjunto de reglas para `main` (sin forzar, sin borrar); otro para las etiquetas `v*` (crearlas solo quien publica: él y, con la Pregunta 5 a, la identidad con la que sube el agente; nadie las borra ni las mueve, sin excepciones); el entorno `release`, que acepta solo etiquetas `v*` (con la Pregunta 5 b, con él como aprobador); y las versiones inmutables (*immutable releases*), así un archivo publicado no se cambia ni se borra | Tarea 1 |
| C2 `[carlos]` | En Ferrebress: un conjunto de reglas para `main` (sin forzar, sin borrar) | Tarea 3 |
| C3 `[carlos]` | Sumar al entorno de la nube el dominio de las descargas de GitHub que diga la tarea 1 | Tarea 3 |
| C4 `[carlos]`, solo con la Pregunta 1 b | Hacer público el paquete, darle a Ferrebress acceso de lectura en «Manage Actions access», crear su token de lectura con vencimiento y el de la nube, y reservar `carlos-illobre` en npmjs | Tarea 3 |
| C5 `[carlos]`, solo con la Pregunta 1 c | Crear la cuenta y la organización en npm con doble factor, y la publicación de confianza para el flujo de Zócalo | Tarea 1 |

**Las tareas del agente:**

| # | Repositorio | Qué | Depende de | Tarea del plan |
|---|---|---|---|---|
| 1 | Zócalo | El paquete vacío y su publicación: `package.json` publicable (nombre, `0.1.0`, `files`, `exports`, `publishConfig`, `repository`, la licencia de la Pregunta 7), `pnpm check` con `links`, `secrets` y la parte de `pack` que no necesita la aplicación de ejemplo, `publish.yml` con sus dos trabajos. Comprueba con una versión de prueba que pnpm instala la dirección desde el `catalog` y a qué dominio redirige GitHub | La aprobación de este diseño; C1; Preguntas 1, 5 y 7 | T149 / T004 |
| 2 | Zócalo | El kit (sección 4): `kit/common/` genérico con las licencias de las letras, las maquetas de las pantallas de Zócalo sin los guiones ni los estilos de la ferretería, con correos de `example.com`, el muestrario de paletas, `app.js` y `example/`; `frame.js` y `phone-frame.js` leen `app.js` (la marca, el menú, las pantallas listas, los guiones); el visor de Zócalo en su GitHub Pages; `zocalo kit`. Se mide el paquete y se fija su meta. Publica `0.1.0` | 1 | T147 / T002 |
| 3 | Ferrebress | Toma el kit del paquete: el `catalog`, `auto-install-peers=false`, `zocalo.config.ts`, `app.js` de Ferrebress y su `common/` propio, `pnpm kit` en `mockups.yml` (en dos trabajos, y con el lockfile en sus `paths`), `zocalo:bump` y el control `zocalo` (sin las palabras); los 37 enlaces de los capítulos a pantallas de Zócalo pasan a nombrar su capítulo; se borran el kit genérico y las maquetas de Zócalo de `v15/`. Carlos ve el visor publicado igual que antes | 2; C2; C3 (y C4 con la Pregunta 1 b) | T147 |
| 4 | Ferrebress | El límite, controlado: una regla de dependency-cruiser que impide que las carpetas que van a Zócalo (2.2) importen las de Ferrebress, y el control de las palabras del rubro (7.1) sobre esas carpetas, los dos con su lista de pendientes (lo de 2.4) | 3 | T149 |
| 5 | Ferrebress | La forma de los puntos (`Register`, llenar una vez, cortar si se lee antes) y la marca entera: el contrato con su validación, los textos, el logo en las vistas, `lockName`, los temporales, los manifiestos, el `id` del service worker por `define`; `sibling()`; `fake-indexeddb` sin rango | 4 | T149 |
| 6 | Ferrebress | Los permisos (`hideOnSignOut`, `icon`, `amend` solo con permisos de la aplicación), los roles fijos y sus pruebas | 5 | T149 |
| 7 | Ferrebress | Los ajustes para todos con `audit` y `confirm`, las pantallas que suman a Administración, «Los formatos», los códigos de error por módulo y el número del contrato partido en dos. Las migraciones 002 y 003 se borran, con el paso de una vez en la base de pruebas | 6; Pregunta 2 | T149 |
| 8 | Ferrebress | Los tipos de Quién hizo qué, los íconos y los tipos de anomalía | 6 | T149 |
| 9 | Ferrebress | El menú y sus números, las pantallas, lo que va encima del marco, al arrancar, los atajos (los globs sin extensión) y la entrada: `startApp(app)` y el `main.ts` de Ferrebress. `app/testing/menu.ts` queda de Ferrebress | 7, 8 | T149 |
| 10 | Ferrebress | El servidor: `createZocaloModules`, `startServer(app)`, `extension?` en `ServerModule`, los ayudantes de prueba con los módulos como parámetro y la tabla de permisos de las rutas partida, los tipos de las tablas con `overrides`; los controles leen `zocalo.config.ts`; `zocaloVite`; el Caddyfile partido en base y lo de Ferrebress; el paso de una vez de la tarea 7 se saca. La lista de pendientes de 4 queda vacía | 9 | T149 |
| 11 | Los dos | Se muda `src/shared/` genérico, `src/keyboard/` y la base de configuración (`config/`) y de los controles; nace el esqueleto de la aplicación de ejemplo (sección 5) con los puntos de lo que se muda. Desde acá Zócalo corre `types`, `lint`, `imports`, `test` y `pack` sobre lo que tiene; `boot`, `screens` y las e2e todavía no, porque no hay aplicación que armar. Publica `0.2.0`; Ferrebress pasa a usarla | 10; Pregunta 6 | T149 / T004 |
| 12 | Los dos | Se muda el servidor: la plataforma, los módulos de Zócalo, sus migraciones, `server/testing` y las herramientas de la base; el ejemplo suma sus puntos del servidor y `pack` arranca su servidor compilado. En Ferrebress, la entrada de `images`, el `command` del compose y el armado que borra lo que no corre. Publica `0.3.0`; Ferrebress se despliega en pruebas, se mide la imagen y Carlos no ve diferencias | 11 | T149 / T004 |
| 13 | Los dos | Se muda la aplicación: la plataforma, el shell, la capa del teclado, los módulos, la vista básica, `sw.ts`, la página del botón de Google, el preset de Vite y `app/testing`; el ejemplo suma sus puntos de la aplicación, y Zócalo prende `boot` y `screens`. Publica `0.4.0` | 12 | T149 / T004 |
| 14 | Ferrebress | El control de las palabras sobre el paquete instalado, con la lista de pendientes vacía; se comprueba la licencia de la letra de Google y se decide si viaja | 13 | T149 |
| 15 | Zócalo | La aplicación de ejemplo completa (`notes`), las e2e y las de campo con su armado en `./testing/e2e`, el visor de Zócalo con las pruebas de campo. Publica `0.5.0` | 13 | T149 / T004 |
| 16 | Ferrebress | Las e2e según la Pregunta 3 (y la nueva de «Ver costos», que Carlos aprueba con esa pregunta); se borran las que se mudaron; el visor deja de armar las pruebas de campo | 15; Pregunta 3 | T149 |
| 17 | Los dos | Los documentos: las arquitecturas, la sección «Los puntos del código» de Zócalo, los puntos nuevos en su índice de capítulos, los ADR de la sección 11, los planes (T147, T149, T002, T004 cerradas) y `workspace/`. Revisiones de código y de seguridad de la entrega | 16 | T149 / T004 |

Del 4 al 10 no se publica nada: es Ferrebress ordenándose adentro, y cada paso se prueba entero. Del 11
al 13, cada paso es un par de commits (Zócalo y Ferrebress) con una versión publicada en el medio, probada
antes contra Ferrebress con el `.tgz` (6.1). Con la Pregunta 6 a, el código se copia y el commit de la
mudanza nombra el de Ferrebress de donde viene; con la b, los pasos 11 a 13 traen su historia.

## 11. Los ADR que hacen falta

| Repositorio | ADR | Decisión propuesta |
|---|---|---|
| Zócalo | Nuevo: la forma del paquete | Un solo paquete con subrutas que exportan solo lo que la aplicación usa; dependencias que corren, Preact como par y las herramientas como pares opcionales; JavaScript compilado con `tsc` y sus tipos en `dist/`, el fuente en el espacio de trabajo con `publishConfig.exports`; SemVer desde `0.1.0`, versiones que no se cambian ni se borran |
| Zócalo | Nuevo: los puntos con nombre en el código | Registros que la aplicación llena una vez al arrancar (`startServer`, `startApp` y lo compartido), tipados con la interfaz `Register`, que cortan si se leen antes de llenarse o se llenan dos veces; de dónde saca sus puntos cada entrada; la lista de los puntos del código; la marca validada; `amend` y `hideOnSignOut` |
| Zócalo | Nuevo: la publicación | El `.tgz` como archivo de una versión de GitHub (Pregunta 1); el flujo en dos trabajos, el que publica en el entorno `release` sin herramientas ni instalación, con el control de que el commit está en `main`; la atestación del mismo `.tgz`; las reglas de `main` y de las etiquetas; quién pone la etiqueta (Pregunta 5) |
| Zócalo | Nuevo: el kit y la aplicación de ejemplo | El kit con la forma de la maqueta, `app.js` como el punto de la maqueta y `pnpm kit` que copia sin tapar y sin entrar en los commits; la aplicación de ejemplo, que nace como esqueleto y llena cada punto, fuera del paquete |
| Zócalo | Cambia el ADR-020 | La parte general de una capa vive en `src/<capa>/` del paquete, no en `packages/` |
| Zócalo | Cambia el ADR-016 | Los controles son del paquete y leen la configuración de la aplicación; se suma `pack` |
| Ferrebress | Nuevo, ADR-026: cómo toma Ferrebress a Zócalo | La versión exacta en el `catalog`; `zocalo:bump` y la verificación antes de instalar y en cada `pnpm check`, con un código de Ferrebress; sin `postinstall` y con `--ignore-scripts`; el espacio de trabajo y la prueba con el `.tgz` antes de publicar; el control de las palabras del rubro sobre el paquete; con la Pregunta 1 b, los tokens y sus límites |
| Ferrebress | Cambian ADR-014, ADR-016 y ADR-020 | La imagen del servidor sin lo que no corre y la vuelta atrás con `deploy.sh <sha>`; los controles que vienen del paquete; el teclado y las capas, en Zócalo |

## 12. Lo que se tomó de las revisiones y lo que no

**Se tomó todo** lo bloqueante, importante, alto y medio, y casi todas las mejoras y los bajos: cada uno
está en la sección que dice su número.

| Revisión | Hallazgo | Dónde quedó |
|---|---|---|
| Diseño | B1 las herramientas en la imagen | 3.2 |
| Diseño | B2 el espacio de trabajo y lo publicado | 2.3 (globs), 3.3, 6.1, `pack` en 7.1 |
| Diseño | B3 las tareas | El esqueleto del ejemplo en la tarea 11; lo que Zócalo no controla en cada tarea; los `paths` de `mockups.yml`; el token, con la Pregunta 1 b, en la tarea 3 |
| Diseño | B4 las palabras del rubro | 7.1 |
| Diseño | I1 la marca, I2 las entradas | 2.3 y 2.4 |
| Diseño | I3 el número del contrato | 2.3 y 3.7 |
| Diseño | I4 los cortes que faltaban | 2.2, 2.3 y 2.4 |
| Diseño | I5 las migraciones | 3.6 y la Pregunta 2 |
| Diseño | I6 el kit, I7 `pnpm kit` | 4.1 y 4.2 |
| Diseño | I8 el espacio de trabajo | 6.1 y el control `zocalo` desde la tarea 3 |
| Diseño | I9 el acceso al registro | Sin token con la Pregunta 1 a (6.4); con la b, 6.6 y C4 |
| Diseño | I10 las e2e | 5, 7.2 y la Pregunta 3 |
| Diseño | I11 la extensión de cada módulo | 1, 2.3 y la tarea 10 |
| Diseño | Mejoras 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 y 12 | 3.2, 7.1 (sin `neutral`), 9, 2.3 (`hideOnSignOut`), 4.1 y 8, 7.2, 6.3, 6.5, 2.4 |
| Seguridad | 1 el trabajo que publica, 10 los permisos de la atestación | 6.2 |
| Seguridad | 2 verificar antes y siempre | 6.3, 4.2 (sin `postinstall`), 7.1 |
| Seguridad | 3 las etiquetas y `main` | 6.2 y C1, C2 |
| Seguridad | 4 el token en el armado, 7 el nombre en npmjs, 8 los tokens de lectura | No existen con la Pregunta 1 a; con la b, 6.6 y C4 |
| Seguridad | 5 las migraciones | 3.6 |
| Seguridad | 6 `amend` y lo privado | 2.3 y 8 |
| Seguridad | 9 lo que no sale en el paquete | `pack` en 7.1, 2.4, 4.1, 6.5 |
| Seguridad | 11 la marca, 12 los ajustes sin secretos | 2.3 |
| Seguridad | 13 los visores en el mismo origen, 14 la vuelta atrás | 6.5 y C1 |
| Seguridad | 15 los rangos y los enlaces | 3.4, 4.2 y el control `zocalo` |

**Lo que no se tomó, o se tomó de otra forma:**

- **El `.gitignore` con una línea fija** (diseño, I7): en su lugar, `pnpm kit` anota lo copiado en
  `.git/info/exclude`. Una línea fija tendría que ignorar carpetas que se mezclan con las de Ferrebress;
  el archivo local no cambia nada del repositorio y sirve igual.
- **El segundo paquete de herramientas** (diseño, B1): queda como salida si los pares opcionales se
  complican, no como plan. Uno solo es más simple.
- **Correr `pnpm kit` en `check.yml` antes de `links`** (diseño, I7): no hace falta, porque los
  capítulos dejan de enlazar las pantallas de Zócalo.
- **La red cerrada en el trabajo `build`** (seguridad, 1): se toma `--ignore-scripts`, pero no se arma
  una red cerrada para las pruebas: cuesta más que lo que cubre, y lo que queda lo cubre la revisión de
  cada versión (8).
- **Reservar el nombre en npmjs** (seguridad, 7) se hace solo con la Pregunta 1 b: con la a, nada se
  busca por nombre.

## Preguntas para Carlos

1. **¿Cómo se publica el paquete?** Decidiste el registro de paquetes de GitHub. Los dos revisores
   encontraron que ese registro **pide un token para instalar, aunque el paquete sea público**, en seis
   lugares, y que ese token es lo que más riesgo agrega.
   - **a) El `.tgz` como archivo de cada versión de Zócalo en GitHub (recomendada):** sigue todo en
     GitHub, sin otra cuenta, y no hay ningún token en ningún lado; la versión queda fija igual y la
     atestación es la misma. Desventaja: no es un «registro» (no hay rangos de versión, que no se usan) y
     la nube necesita permitir el dominio de las descargas de GitHub.
   - **b) El registro de paquetes de GitHub, como decidiste:** es la forma de siempre de publicar un
     paquete. Desventaja: un token de lectura en tu máquina, en la nube, en tres flujos y en el armado de
     las imágenes, con sus límites y vencimientos; darle acceso a Ferrebress en el paquete; y reservar tu
     nombre en npmjs para que nadie lo use.
   - **c) npmjs, con la publicación sin secretos:** sin token para instalar, y npm guarda la procedencia
     firmada. Desventaja: una cuenta y una organización en npm con doble factor, fuera de GitHub.
2. **¿Qué pasa con la base del ambiente de pruebas?** Dos migraciones de Administración tocan ajustes de
   la ferretería y no pueden quedar en Zócalo.
   - **a) Se borran esas dos migraciones (recomendada):** en una base nueva no hacen nada, y en la de
     pruebas ya corrieron; se borra una vez su anotación y no perdés ningún dato. Es lo más simple y no
     deja un mecanismo con dos dueños que se rompe en la próxima migración de cualquiera de los dos.
     Desventaja: un paso de una sola vez en el servidor, que se saca en la versión siguiente.
   - **b) Se conservan, con un mecanismo para que una aplicación sume cambios a los ajustes de Zócalo:**
     sirve si algún día hace falta de verdad. Desventaja: más código hoy, para un caso que no existe.
   - **c) Se borra la base y se arranca de cero:** no hace falta ningún paso. Desventaja: perdés lo que
     cargaste para probar.
3. **¿Qué e2e corre Ferrebress cuando las de lo genérico pasen a Zócalo?** Mientras dura la mudanza,
   Ferrebress sigue corriendo las ocho de hoy, sin tocarlas.
   - **a) Las de Zócalo, desde el paquete, más una nueva (recomendada):** Ferrebress corre contra sí misma
     las mismas pruebas que Zócalo, sin copiar ninguna, y suma una que cierra la sesión con «Ver costos»
     en pantalla y controla que no queda a la vista: es lo único que prueba que Ferrebress llenó bien los
     puntos (su Caddy, su cabecera, sus permisos, lo que se esconde). Desventaja: unos minutos más en cada
     control, y las pruebas viajan en el paquete.
   - **b) Una copia chica en Ferrebress:** entrar, las cabeceras, sin conexión y la de «Ver costos».
     Desventaja: tres pruebas repetidas en los dos repositorios, que se desparejan.
   - **c) Solo en Zócalo:** el control de Ferrebress es más rápido. Desventaja: un error en cómo
     Ferrebress se engancha aparece recién cuando lo probás vos.
4. **¿Qué comparten la maqueta y la aplicación?**
   - **a) La paleta, las paletas y la letra, como un solo archivo, desde ya; los íconos y las piezas, con
     los mismos nombres y una prueba que se escribe con la interfaz 1.5 (recomendada):** un cambio de
     color llega a los dos con la misma versión, y la aplicación no queda atada al código de una maqueta
     que se tira. Desventaja: las piezas se mantienen en dos lugares.
   - **b) También el CSS de las piezas:** menos para mantener. Desventaja: los componentes de la
     aplicación tendrían que usar las clases de la maqueta, y un cambio en una pantalla de prueba puede
     romper la aplicación.
   - **c) Nada hasta la interfaz 1.5, y se decide entonces:** no se adelanta nada. Desventaja: la paleta
     queda dos veces hasta entonces.
5. **¿Quién publica una versión de Zócalo?**
   - **a) El agente, cuando una aplicación necesita lo nuevo (recomendada):** pone la etiqueta después de
     subir el cambio a `main` con todo verde y probarlo contra Ferrebress; el flujo controla que el
     commit esté en `main`. No suma riesgo: el agente ya sube directo a `main` de Ferrebress. Desventaja:
     una versión de Zócalo llega a todas las aplicaciones sin que la mires antes (producción sigue
     saliendo solo cuando vos lo pedís).
   - **b) Vos, aprobando cada publicación en GitHub:** un clic por versión, y nada se publica sin que lo
     sepas. Desventaja: cada cambio cruzado espera tu clic.
   - **c) Automática con cada subida a `main` de Zócalo:** nadie pone etiquetas. Desventaja: una versión
     por cada commit, también los de documentación, y Ferrebress tiene que elegir entre muchas.
6. **¿La historia del código genérico se lleva a Zócalo?** Cambié la recomendación, por lo que encontró
   la revisión.
   - **a) No: se copia el código y el commit de la mudanza nombra el de Ferrebress de donde viene
     (recomendada):** Zócalo nace sin palabras de la ferretería también en su historia, y la historia
     sigue a mano en Ferrebress, que es público. Desventaja: para el porqué de una línea vieja hay que ir
     a Ferrebress.
   - **b) Sí, filtrando la historia de Ferrebress:** cada línea dice su porqué en Zócalo. Desventaja: trae
     mensajes y versiones viejas con palabras de la ferretería, y la historia de los archivos que ya se
     movieron se corta igual.
   - **c) Sí, y reescribiendo los mensajes sin palabras del rubro:** lo mejor de las dos. Desventaja:
     mucho trabajo, y los commits reescritos ya no coinciden con los de Ferrebress.
7. **¿Con qué licencia se publica Zócalo?** Hoy ningún repositorio tiene. Las letras y los íconos viajan
   con la suya en cualquier caso.
   - **a) Sin licencia, como hoy (recomendada):** el código se ve pero nadie más puede usarlo, y se puede
     abrir después; una versión publicada con una licencia abierta no se puede cerrar. Desventaja: nadie
     más puede aprovecharlo.
   - **b) Una licencia abierta (MIT):** cualquiera puede usar Zócalo. Desventaja: también para competir,
     y no tiene vuelta atrás.
   - **c) Una licencia que deja usarlo sin fines comerciales:** otros pueden aprender y probar, pero no
     venderlo. Desventaja: hay que elegirla bien y no es una licencia abierta de verdad.
