# Diseño técnico de la separación de Zócalo

> **En pausa, junto con Zócalo** (ADR-025): Ferrebress se construye entero como un monolito y este documento no se aplica hasta que otra aplicación necesite un módulo. Lo que quedó a medio hacer está en la rama `pausa-librerias`.

Cómo pasa lo genérico de Ferrebress a Zócalo sin cambiar lo que hace Ferrebress. Zócalo queda adentro de
Ferrebress como **submódulo de git**, fijado en una etiqueta de versión, y Ferrebress usa su código fuente
por el espacio de trabajo de pnpm. Es la tarea T151 del [plan](../project/roadmap.md) (T007 del plan de
Zócalo). El porqué de la separación está en el [ADR-025](adr/ADR-025-zocalo-platform.md) y en el
[ADR-022 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-022-zocalo-platform.md);
las extensiones, en el [ADR-024](adr/ADR-024-one-installation-per-store-and-extensions.md) y en el
[ADR-021 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-021-one-installation-per-business-and-extensions.md);
los puntos con nombre, en el [ADR-020](adr/ADR-020-pluggable-layers.md) y en el
[índice de capítulos de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/README.md)
(«Lo que pone la aplicación»). Este diseño ya tiene lo que encontraron sus dos revisiones, la
[de diseño](zocalo-separation-design-review.md) y la [de seguridad](zocalo-separation-security-review.md):
qué se tomó y qué no, en la sección 13.

**Decidido por Carlos:**

- Zócalo es un submódulo de git de Ferrebress, fijado en una etiqueta `v0.x.y` de `main` de Zócalo, sin
  registro ni paquete publicado.
- Al servidor de una ferretería va solo el núcleo de Zócalo y el de Ferrebress. El código de una
  extensión llega recién cuando se instala.
- Las migraciones 002 y 003 de Administración se borran, junto con su anotación.
- Ferrebress corre las e2e de Zócalo desde la carpeta del submódulo, más una nueva: «Ver costos» al
  cerrar la sesión.
- La maqueta y la aplicación comparten ya la paleta y la letra. Los íconos y las piezas se comparten con
  T135.
- El agente crea la etiqueta en `main` de Zócalo después de probar contra Ferrebress.
- La historia no se lleva: el código se copia.
- Zócalo no tiene licencia.

El resto es la propuesta del arquitecto, que Carlos aprueba con el diseño entero (etapa 3d). Lo que hace
Carlos en GitHub son las tareas `[carlos]` de la sección 11.

## 1. Qué resuelve y qué no

**Resuelve:**

- Qué archivos van a Zócalo y cuáles quedan en Ferrebress, y cómo se parte lo que hoy mezcla los dos
  (sección 2).
- La forma de Zócalo como paquete del espacio de trabajo, sus dependencias, sus versiones y las
  migraciones (sección 3).
- El kit visual y cómo lo toman las maquetas de Ferrebress y su visor (sección 4).
- La aplicación de ejemplo de Zócalo (sección 5).
- El submódulo: cómo se trabaja con los dos repositorios, cómo sale una versión de Zócalo, cómo pasa
  Ferrebress de versión y qué cambia en las imágenes, el despliegue, los visores y las sesiones en la
  nube (sección 6).
- Las extensiones: en qué carpeta vive cada una, cómo se dejan afuera de las imágenes, cómo se cargan
  las instaladas y cómo se parte el código de hoy que mezcla una extensión con el núcleo (sección 7).
- Los controles y las pruebas (sección 8), la seguridad (sección 9), las metas (sección 10), las tareas
  (sección 11) y los ADR que faltan (sección 12).

**No resuelve:**

- **Los diseños técnicos de los módulos genéricos.** Se rehacen en Zócalo con la etapa 3 (T148). Este
  diseño solo mueve código y abre los puntos con nombre que la mudanza necesita.
- **La tienda y el catálogo de extensiones** (Zócalo 07, Ferrebress 18; ADR-024 y Zócalo ADR-021). Son
  otra entrega: firmar los paquetes, el servicio del catálogo, instalar y desinstalar desde la pantalla,
  «Para vos» por persona y la licencia. Esta separación deja listos:
  - las carpetas de las extensiones;
  - el armado de un paquete por extensión, sin firmar;
  - la carga de las instaladas desde una carpeta de la instalación;
  - el control de que ninguna imagen trae código de una extensión.

  Hasta que exista la tienda, el despliegue pone en esa carpeta las extensiones que la instalación ya
  tiene (7.5).
- **El manual.** Su contenido y sus capturas siguen en Ferrebress hasta la etapa 5. El lector que lo arma
  (`tools/manual/`) sí va a Zócalo, porque no sabe de ninguna aplicación.
- **La interfaz 1.5 en la aplicación** (T135, etapa 4). La mudanza deja todo listo para que la aplicación
  y la maqueta compartan la paleta (sección 4), pero no cambia cómo se ve hoy.

**Lo que no cambia, y se controla.** Si una tarea de la sección 11 necesita cambiar algo de esta lista,
vuelve a Carlos:

- Lo que la persona ve y hace, también cada texto: donde hoy dice «Ferrebress», sigue diciéndolo.
- Las rutas y los códigos de la API.
- El número del contrato que manda la aplicación (3.6).
- Los nombres de los esquemas y de las tablas.
- Los tipos de acción anotados en la auditoría, así lo ya anotado se sigue leyendo.
- Lo que la aplicación guarda en el dispositivo y sus claves, que empiezan con el `id` de la marca,
  `ferrebress`.
- El candado entre pestañas (`ferrebress.mirror`).
- El nombre de la cabecera (`X-Ferrebress`).
- El `rpName` y el dominio de las huellas, así las huellas ya creadas siguen andando.
- El nombre de la aplicación instalada.
- El peso del arranque.

Las extensiones que la instalación tiene hoy siguen instaladas: Carlos no ve ninguna diferencia (7.5).
Lo único que cambia en lo desplegado es cómo llega ese código: aparte de las imágenes.

## 2. El corte

### 2.1. La regla

**Va a Zócalo todo lo que no nombra a la ferretería:**

- la plataforma del servidor y la de la aplicación;
- la vista básica, con sus piezas;
- los módulos de los capítulos de Zócalo que ya están programados:
  - 00, el marco y el manual;
  - 01, entrar;
  - 02, personas;
  - 03, el vínculo;
  - 04, la configuración;
  - 05, quién hizo qué;
  - 06, administración y anomalías;
  - la entrada sin conexión de 08;
- las extensiones de Zócalo que hoy están mezcladas en ese código (7.6);
- los controles de `pnpm check` y las herramientas.

**Queda en Ferrebress lo que nombra la ferretería:**

- el catálogo y las listas de precios;
- los precios y la plata en `shared/`;
- la búsqueda de productos;
- su marca, su menú, sus ajustes y sus permisos;
- lo que pone en cada punto con nombre y en cada extensión de Zócalo.

**Zócalo es un solo paquete del espacio de trabajo** (sección 3). Adentro repite la forma de carpetas que
hoy tiene Ferrebress (`src/server`, `src/app`, `src/shared`). Así cada archivo se muda a la misma ruta, y
quien conoce un repositorio conoce el otro. Las extensiones van aparte, en `extensions/` (sección 7).

### 2.2. Carpeta por carpeta

| Hoy, en Ferrebress | Destino | Qué se hace |
|---|---|---|
| `src/server/platform/` | Zócalo | Entera. Los comentarios que nombran productos o listas se reescriben. Los temporales (`ferrebress-received-`) toman el `id` de la marca |
| `src/server/app.ts` (`createServer`) | Zócalo | Igual. Recibe los módulos de Zócalo, los de la aplicación y los de las extensiones instaladas (7.4) |
| `src/server/modules.ts` | Se parte | Zócalo arma sus módulos (`createZocaloModules`) con lo que le pasa la aplicación. Ferrebress arma los suyos y conecta los dos |
| `src/server/main.ts`, `first-administrator.ts` | Ferrebress, de pocas líneas | Llenan los puntos y llaman a lo de Zócalo. La lógica del primer Administrador va a Zócalo. Las rutas no cambian, así `deploy/oracle/install.sh` tampoco |
| `src/server/db-types.ts`, `table-types.ts` | Zócalo | Pasan a ser un comando, `zocalo db-types`, que lee la configuración de la aplicación (3.2) |
| `src/server/{app,audit-catalog,routes-permissions,table-types}.test.ts` | Zócalo | Corren con la aplicación de prueba de Zócalo. Zócalo exporta la tabla de los permisos de cada ruta en `server/testing`, y Ferrebress le suma la suya en su propia prueba |
| `src/server/modules/{sign-in,users,device-link,audit-log,anomalies}/` | Zócalo | Su núcleo. Lo que es de una extensión se parte en 7.6 |
| `src/server/modules/administration/` | Se parte | **Zócalo:** los ajustes, sus rutas, sus reglas y la migración 001. **Ferrebress:** los ajustes de precios, listas y fotos, y el efecto del redondeo (`recalculator.ts`). Las migraciones 002 y 003 se borran (3.5) |
| `src/server/modules/{catalog,price-lists}/`, `src/server/vendor/` | Ferrebress | Sin cambios |
| `src/server/testing/` | Se parte | **Zócalo:** `config` (con un dominio y una IP de documentación, no los de pruebas de Ferrebress), `setup`, `pglite-template`, `realtime`, `device-link`, `images`, `perf`, `sign-in` y `users`, que la aplicación usa en sus pruebas. **Ferrebress:** `catalog/` y `price-lists/` |
| `src/shared/contracts/` | Se parte | **Zócalo:** los de sus módulos y los de la plataforma. **Ferrebress:** `catalog` y `price-lists*`. Se parten `permissions`, `administration`, `errors` y `server-header`, donde está el número del contrato (2.3). `product.ts` desaparece: es el punto «La marca» |
| `src/shared/audit-log/` | Se parte | **Zócalo:** `kinds`, el registro (`index.ts`) y los tipos de sus módulos, y `administration.ts` sin la plata ni la tabla de cada ajuste, que pasan al contrato de los ajustes (2.3). **Ferrebress:** `products.ts` y `price-lists.ts` |
| `src/shared/{time,images,peer}/`, `text/clean.ts` | Zócalo | Enteros |
| `src/shared/{pricing,money,catalog,search}/`, `text/search-key.ts` | Ferrebress | Sin cambios |
| `packages/keyboard/` | Zócalo, en la extensión «Atajos de teclado» | El motor del teclado es de esa extensión (7.6) |
| `src/app/platform/`, `src/app/shell/` | Zócalo | Su núcleo. `platform/mirror/` y `platform/offline/` son de extensiones (7.6) |
| `src/app/keyboard/` | Zócalo, en la extensión «Atajos de teclado» | Las teclas de las pantallas de Ferrebress salen de `keymap.ts` a lo que Ferrebress le pone a esa extensión |
| `src/app/modules/{sign-in,users,device-link,device-settings,audit-log,anomalies,manual}/` | Zócalo | Su núcleo, con los cambios de 2.3. Lo que es de una extensión, en 7.6. Los textos que dicen «Ferrebress» pasan a escribirse con el nombre de la marca |
| `src/app/modules/frame/` | Zócalo | Las partes del menú de Ferrebress (`menu.ts`) y sus números (`counts.ts`) salen al punto «El menú» |
| `src/app/modules/administration/` | Se parte | **Zócalo:** la pantalla, los grupos y los ajustes de acceso. **Ferrebress:** el redondeo, los márgenes rápidos, las listas y las fotos (lo que les toca de `panel-lines`, `logic` y `list-rows`) |
| `src/app/modules/{catalog,price-lists}/` | Ferrebress | Sin cambios, salvo sus `shortcuts/`, que van a lo de Ferrebress en «Atajos de teclado» (7.6) |
| `src/app/views/index.ts`, `src/app/views/basic/` | Zócalo, salvo lo de la fila siguiente | La composición (`index.tsx`), `kit.ts`, `screen-kit.tsx`, `ui/`, `styles/` sin `brand/`, y las pantallas de los módulos de Zócalo. Las vistas que hoy importan `styles/brand/isotype.svg` (`Side`, `QrBlock`, `Entering`, `Code`) y los `alt="Ferrebress"` toman el logo y el nombre de la marca |
| `src/app/views/basic/{catalog,price-lists}/`, `styles/brand/`, `ui/icon/{catalog,price-lists}-shapes.tsx`, la escena de la entrada, `administration/{Rounding,Margins}.tsx` y los paneles de listas y fotos | Ferrebress | Se enganchan por puntos (2.3) |
| `src/app/{sw.ts,google-button.ts,google-button.html}` | Zócalo, los tres | Los arma el preset de Vite de Zócalo (3.2). La página del botón no nombra la marca |
| `src/app/{main.ts,index.html,public/,vite.config.ts}` | Ferrebress, de pocas líneas | `main.ts` llama a `startApp` con los puntos, y `vite.config.ts` usa `zocaloVite` |
| `src/app/{App,App-session,entrance-open,manual-app,offline-app}.test.tsx` | Zócalo | Prueban el shell y corren con la aplicación de prueba de Zócalo. `offline-app` va con la extensión «Sin conexión» |
| `src/app/testing/` | Zócalo, salvo `menu.ts` | `menu.ts` esconde Catálogo en las pruebas del marco: es de Ferrebress |
| `tools/checks/`, `tools/{files,source-code}.ts`, `tools/manual/` | Zócalo | Leen sus rutas de la configuración de la aplicación (3.2) |
| `tools/cli.ts` | Desaparece | Los scripts de Ferrebress llaman a `zocalo check <control>` |
| `.dependency-cruiser.cjs`, `biome.json`, `tsconfig.base.json`, `vitest.config.ts`, `deploy/Caddyfile` | Base en Zócalo (`config/`) | Ferrebress extiende la base y suma lo suyo. El Caddyfile de Ferrebress importa el de Zócalo y suma solo sus dominios |
| `tests/e2e/`, `tests/field/` | Zócalo | Las e2e se mudan con la aplicación de ejemplo (tarea 19). Hasta entonces quedan en Ferrebress tal cual, y después Ferrebress las corre desde el submódulo (8.2) |
| `tests/screens/` | Se parte | **Zócalo:** las de sus pantallas. **Ferrebress:** `catalog*`, y la entrada y el marco con su marca |
| `tests/manual/`, `docs/manual/` | Ferrebress | Hasta la etapa 5 |
| `deploy/`, `.github/workflows/` | Ferrebress | Con los cambios de 6.5 y 7.5 |
| `docs/design/mockups/v15/` | Se parte | Lo dice la sección 4 |
| `docs/design/{common,mockups/v1,v2,v3}` y las carpetas viejas | Ferrebress | Quedan de consulta |

### 2.3. Lo que hoy mezcla, y los puntos que faltan

Hoy los registros centrales juntan en el mismo archivo lo genérico y lo de la ferretería. Cada uno pasa a
ser un **registro de Zócalo** con lo suyo, al que la aplicación le suma lo de ella al arrancar. La forma
es una sola para todos (sección 12, ADR de los puntos):

- **La aplicación llena los puntos una vez, antes de usar nada.** Lo que comparten los dos lados (la
  marca, los permisos, los ajustes, los tipos de la auditoría) va en un archivo suyo de `src/shared/`. Lo
  demás va en uno de cada lado: `startServer(app)` y `startApp(app)`. Las extensiones instaladas suman lo
  suyo en ese mismo arranque, antes de que se cierren los registros (7.4).
- **Zócalo lee un punto al usarlo, no al cargar un archivo.** Leer un punto antes de llenarlo es un error
  que corta, así una prueba lo encuentra. Por eso lo que hoy es una constante calculada al cargar pasa a
  ser una función: `serverHeaderName`, las claves del dispositivo, `lockName` y el `boxName` del service
  worker.
- **Cada entrada dice de dónde saca sus puntos**, porque no todas pasan por `startApp` o `startServer`:

  | Entrada | De dónde saca sus puntos |
  |---|---|
  | `main.ts` de la aplicación | `startApp(app)` |
  | El service worker (`sw.ts`) | Solo necesita el `id` de la marca: el preset de Vite lo inyecta al armarlo (`define`) |
  | La página del botón de Google | No lee ninguno |
  | `main.ts` y `first-administrator.ts` del servidor | Importan primero el archivo de los puntos de Ferrebress |
  | El servicio de `images` y los procesos de Zócalo (las fotos, el hilo de la auditoría) | No leen ninguno, y una prueba lo controla |
  | Los procesos de Ferrebress (las listas) | Los suyos, como hoy |

- **Los nombres quedan tipados.** Zócalo declara una interfaz vacía, `Register`, y la aplicación le suma
  sus nombres (sus permisos, sus íconos, sus ajustes con el tipo de su valor) con la declaración de
  módulos de TypeScript. Así `can('catalog.margins')` sigue controlado por el compilador en los dos lados.
- **Llenar dos veces, o con un nombre que ya es de Zócalo, es un error que corta.**

| Punto | Hoy se mezcla en | Contrato |
|---|---|---|
| La marca | `shared/contracts/product.ts`; los textos de entrar, personas, el vínculo, la configuración, «Sin permiso», el lector, la foto y el manual; el logo en cuatro vistas; `lockName`; el manifiesto y «Ferrebress pruebas» | `brand: { id; name; installedName; logo }`:<ul><li>`id` se valida (`^[a-z][a-z0-9-]{1,30}$`) y no cambia nunca. Arma las claves del dispositivo, el candado y los temporales.</li><li>La cabecera sale de `id` con la primera letra en mayúscula (`X-Ferrebress`), así siempre es un nombre de cabecera válido.</li><li>`name` va en los textos y en el `rpName`.</li><li>`installedName` va en el manifiesto, y «… pruebas» en el de pruebas.</li><li>`logo` son los archivos que pone la vista de la aplicación.</li></ul> |
| Los formatos | Hoy la plata está en `shared/money/`, de Ferrebress | El punto que ya está en el índice de Zócalo (00 · R8.2). Lo usa la fila de los ajustes para mostrar el valor de un ajuste |
| Los permisos | `shared/contracts/permissions.ts`, `frame/permission-icons.ts`, `sign-in/may.ts` | `permissions: PermissionDefinition[]` y `permissionGroups: Record<string, { name; detail; icon }>`. Cada permiso trae su `icon` y **`hideOnSignOut: boolean`, obligatorio**: dice si lo que muestra deja de estar en la página cuando se cierra la sesión (hoy, «Ver costos» y «Cambiar márgenes»). `amend: Record<ZocaloPermissionId, { includes?: AppPermissionId[]; explanation?: string }>` le suma a un permiso de Zócalo lo que incluye en la aplicación, **solo con permisos de la aplicación**: en el tipo y al llenar, un nombre de Zócalo corta. Una extensión suma sus permisos con la misma forma (Zócalo 02 · R8.3) |
| Los roles fijos y los permisos del Superadministrador | `users` | `fixedRoles` y `superAdministratorPermissions`: listas de nombres registrados |
| Los ajustes para todos | `shared/contracts/administration.ts` (`settingList`), `shared/audit-log/administration.ts` (`shown`, «(cambiaron N precios)», `inCents`) | `settings: Record<string, SettingDefinition>`, con `SettingDefinition = { group; initial; schema; core: boolean; audit: { name; value(raw, event) }; confirm? }`, y `settingGroups` con su nombre y su panel. Ver la fila siguiente |
| Los ajustes para todos: `core` y `confirm` | (los mismos archivos) | <ul><li>`core` dice si el ajuste se ve en el núcleo o solo con «Administración completa» (Zócalo 06 · R23.1).</li><li>`confirm = { code; counted: { one; many }; preview(asker); changesWith(value); apply(value, trx) }` es lo que hoy hace el `PriceRecalculator`. `code` es el código que contesta el servidor cuando hace falta confirmar: Ferrebress pone `confirm-prices`, el de hoy. `counted` es el sustantivo de lo que cuenta («precio», «precios»).</li><li>Cómo se escribe el valor viejo del redondeo (`inCents`) es del `audit.value` de Ferrebress.</li><li>**Un ajuste para todos no guarda secretos:** lo lee cualquiera con sesión (`GET /api/administration`), como hoy.</li></ul> |
| Las pantallas que suma a Administración | `views/basic/administration/` (`Rounding`, `Margins`, los paneles de listas y fotos, y los íconos del catálogo y las listas en `Administration.tsx`) | Cada grupo de ajustes de la aplicación trae su panel de la vista: `adminPanels: Record<group, LazyComponent>`. Los íconos llegan por el punto «Los íconos» |
| Los grupos y los tipos de Quién hizo qué | `shared/audit-log/index.ts` (junta `priceLists` y `products`), `views/basic/audit-log/AuditLog.tsx` | `auditTypes: Record<string, Entry>` y `auditGroups`, con la forma de hoy (`kinds.ts`). Los `type` no cambian |
| Los tipos de anomalía y lo que resuelve cada una | `app/modules/anomalies/{rows,summary}.ts`, que importan las listas de precios | `anomalyKinds: Record<kind, { summary(view): Texts; rows?(view): Row[]; resolve?: Action[] }>`. El servidor ya recibe las anomalías por la fachada |
| Los códigos de error | `shared/contracts/errors.ts`, con los del catálogo | Zócalo tiene los de la plataforma y los de sus módulos. Los de cada módulo de la aplicación van en su contrato |
| El número del contrato | `contractVersion = 3` en `server-header.ts`, uno para toda la API | Son dos números (3.6). El de Zócalo sigue en `X-App-Version`; lo sube Zócalo y arranca en 3, el de hoy. El de la aplicación es un punto (`contractVersion`), va en `X-App-Contract` y arranca en 0. Sin la cabecera nueva vale 0, así una pestaña abierta de antes sigue andando. El servidor rechaza si cualquiera de los dos es menor que su mínimo (00 · R5.5) |
| El menú y sus números | `app/modules/frame/menu.ts` (Vender, Catálogo, Depósito, Negocio) y `counts.ts` | `menu: { parts: Option[]; more: Option[] }`, con la forma `Option` de hoy, y `counts: Record<optionId, Store<number>>`. Zócalo suma las opciones de Más que son suyas, y cada extensión instalada, las de ella |
| Las pantallas de cada opción | `views/basic/index.tsx` (`screens`) | `screens: Record<optionId, LazyComponent>`, por vista |
| Lo que va encima del marco | `views/basic/index.tsx` (`UploadsSlot`) | `overlays: Component[]`, que el marco dibuja con sesión y sin el manual abierto |
| Al arrancar | `app/main.ts` (`watchUploads`, `watchAnomalies`) | `watch: (() => void)[]`, que corren antes de dibujar |
| Los íconos | `platform/view/icon-name.ts` y `ui/icon/*-shapes.tsx` | `icons: Record<string, Shape>`, sumados a los de Zócalo. Los nombres van en `Register` |
| La entrada | La escena y los textos de `views/basic/sign-in/Entrance/` | `entrance: { texts; scene: Component }`, como dice Zócalo 01 · R7.1 |
| El manual | `tools/cli.ts` y `vite.config.ts` (la carpeta y `manualIcons`) | `manual: { dir: string; icons: Record<string, Shape> }`, en la configuración que leen el preset de Vite y los controles |
| Los módulos del servidor | `server/modules.ts` | `serverModules(zocalo): ServerModule[]`: la aplicación recibe las fachadas de Zócalo (los nombres de las personas, los ajustes, las anomalías) y devuelve sus módulos. `ServerModule` suma `extension?: string` (7.2) |
| Los tipos de las tablas | `server/table-types.ts` (los `overrides` de `price_lists`) | `overrides` en la configuración de la aplicación |
| Las extensiones | No existe: hoy todo está en el núcleo | `Extension` (7.2): cada extensión instalada suma su parte a los puntos de esta tabla |
| Los atajos de arranque | los `modules/*/shortcuts/keys.ts` (las teclas de cada módulo) y el `import.meta.glob` de `modules/*/shortcuts/` | Es un punto de la extensión «Atajos de teclado», no del núcleo: `keymap`, con la forma de hoy, y `shortcuts: ScreenShortcuts[]`, en lo que la aplicación le pone a esa extensión (7.6) |

Los puntos que ya están en el índice de capítulos de Zócalo («La marca», «Los formatos», «Los permisos»,
«Los ajustes para todos», «El menú», «Los atajos de arranque», «La entrada» y los demás) toman el
contrato de esta tabla. Los que son solo del código se documentan en la arquitectura de Zócalo, «Los
puntos del código», antes de usarlos:

- las pantallas;
- lo que va encima;
- al arrancar;
- los íconos;
- el manual;
- los módulos del servidor;
- el número del contrato;
- los tipos de las tablas;
- las extensiones.

### 2.4. Quién importa a quién

**De Ferrebress a lo genérico.** Estos `import` quedan, con el nombre del paquete:

- **Los módulos del catálogo y de las listas usan:**
  - la plataforma del servidor (`guards`, `events`, `files`, `workers`, `images`, `permissions`,
    `realtime`);
  - las fachadas de Administración, Personas y Anomalías;
  - la plataforma de la aplicación (`store`, `server/api`, `lazy`, `scanner`, `photo-request`, `images`,
    `view/`);
  - los contratos de `shared/`.
- **Las vistas de Ferrebress** usan solo `platform/view/` y las piezas de `views/basic/ui/`, como hoy.

**De lo genérico a Ferrebress.** No debe quedar ninguno. Lo que hoy existe, y cómo se corta:

| Archivo genérico | Importa o nombra de Ferrebress | Se corta con |
|---|---|---|
| `server/modules.ts` | `catalog`, `price-lists` | Los módulos del servidor |
| `server/modules/administration/recalculator.ts` y `routes.ts` | El redondeo y los precios | Los ajustes para todos, `confirm` |
| Ver la lista de abajo | `contracts/product` o el nombre escrito | La marca |
| Los textos de `app/modules/{sign-in,users,device-link,device-settings,manual}` y de `frame/{no-permission-texts,menu,scanner/texts,photo-request/texts}.ts` | «Ferrebress» escrito | La marca (`name`) |
| `views/basic/frame/Side/Side.tsx`, `sign-in/Entrance/qr/QrBlock.tsx`, `sign-in/Entrance/entering/Entering.tsx`, `device-link/Code/Code.tsx`, `users/Card/Card.tsx` | `styles/brand/isotype.svg`, `alt="Ferrebress"` | La marca (`logo`, `name`) |
| `server/testing/sign-in/sign-in-server.ts` | `PriceListsOptions` | El servidor de prueba recibe los módulos de la aplicación |
| `server/testing/config.ts` | El dominio de pruebas y la IP de Ferrebress | Valores de documentación (`example.com`, `192.0.2.x`) |
| `server/table-types.ts` | `createModules`, `price_lists` | Los tipos de las tablas |
| `shared/contracts/permissions.ts` | El grupo y los permisos del catálogo | Los permisos |
| `shared/contracts/administration.ts` | Los ajustes de precios, listas y fotos | Los ajustes para todos |
| `shared/audit-log/administration.ts` | `money/money.ts`, la tabla `shown` de cada ajuste, «precios» | Los ajustes para todos (`audit`, `confirm.counted`) |
| `shared/contracts/errors.ts` | Los códigos del catálogo y `confirm-prices` | Los códigos de error; `confirm.code` |
| `shared/contracts/header/server-header.ts` | `contractVersion`, que subió por el redondeo | El número del contrato |
| `shared/audit-log/index.ts` | `products`, `price-lists` | Los tipos de Quién hizo qué |
| `app/main.ts` | `watchUploads` | Al arrancar |
| `app/modules/administration/{panel-lines,logic}.ts` | `money`, `pricing` | Las pantallas que suma a Administración |
| `app/modules/anomalies/{rows,summary}.ts` | `price-lists` | Los tipos de anomalía |
| `app/modules/sign-in/may.ts`, `app/modules/frame/permission-icons.ts` | Los permisos del catálogo | Los permisos (`hideOnSignOut`, `icon`) |
| `app/modules/frame/menu.ts` | Las partes de la ferretería | El menú |
| `app/keyboard/shortcuts/{index,keymap}.ts` | Las teclas y los atajos del catálogo | Los atajos de arranque, en la extensión |
| `app/views/basic/index.tsx` | `CatalogSlot`, `UploadsSlot` | Las pantallas; lo que va encima |
| `app/views/basic/{audit-log/AuditLog,administration/Administration}.tsx`, `ui/icon/Icon.tsx` | Los íconos del catálogo y de las listas | Los íconos |
| `app/testing/menu.ts` | Catálogo | Se queda en Ferrebress |
| `app/vite.config.ts`, `tools/cli.ts` | `docs/manual`, `manualIcons`, «Ferrebress pruebas» | El manual; la marca en el preset de Vite |

Los archivos que nombran la marca a mano (la fila «Ver la lista de abajo» de la tabla):

- `server/modules/sign-in/passkeys/webauthn.ts`
- `shared/contracts/header/server-header.ts`
- `app/platform/device/{device,proof-key}.ts`
- `app/platform/offline/worker.ts`
- `app/modules/frame/notices/update/update.ts`
- `app/modules/device-link/tabs.ts` (`lockName`)
- `server/platform/storage/files.ts` y `server/testing/pglite-template.ts` (los temporales)

## 3. La forma de Zócalo

### 3.1. Un paquete del espacio de trabajo, en el submódulo

El repositorio de Zócalo entero es **un solo paquete**, `@carlos-illobre/zocalo`, con subrutas. Ferrebress
lo tiene en `zocalo/` como submódulo de git y lo suma a su espacio de trabajo. Todos sus `import` lo nombran
por el nombre del paquete (`@carlos-illobre/zocalo/server/platform/guards`), nunca por una ruta a la
carpeta. Así, el día que haga falta publicarlo en npm, cambia solo cómo se declara la dependencia (6.7).

| Opción | A favor | En contra |
|---|---|---|
| **Un paquete, con subrutas** | Una sola versión para el código, el kit y las extensiones de Zócalo: el tren del ADR-021 sale solo | El servidor instala también las dependencias que usa solo la aplicación (`@zxing/library`, `qrcode-generator`, `html-to-image`). Son unos cientos de KB en la imagen, que se miden en la tarea 15 |
| Un paquete por lado (servidor, aplicación, kit) | Cada imagen instala solo lo suyo | Tres `package.json` y una regla más para que vayan juntos. Si algún día pesa, se parte sin tocar los `import`, porque las subrutas ya separan las capas |

### 3.2. Sus dependencias, lo que exporta y su configuración

**Las dependencias:**

| Dónde, en `package.json` de Zócalo | Qué |
|---|---|
| `dependencies`, con versión exacta | Lo que corre: `hono`, `@hono/node-server`, `kysely`, `pg`, `sharp`, `zod`, `@simplewebauthn/server`, `jose`, `@zxing/library`, `qrcode-generator`, `html-to-image` |
| `peerDependencies`, y en `devDependencies` con la misma versión | `preact`, porque con dos copias los hooks se rompen |
| `devDependencies`, con versión exacta | Las herramientas de los controles, de las pruebas y del armado: `typescript`, `@biomejs/biome`, `dependency-cruiser`, `jscpd`, `secretlint`, `vitest`, `@vitest/coverage-v8`, `@playwright/test`, `vite`, `@preact/preset-vite`, `kysely-codegen`, `@electric-sql/pglite`, `kysely-pglite-dialect` |

Cómo las ve Ferrebress:

- **Las herramientas son una sola copia, la de Zócalo.** En el espacio de trabajo, pnpm instala las
  `devDependencies` de cada paquete. Ferrebress las corre por `zocalo check <control>` y deja de
  declararlas, salvo las que usa en su propio código de pruebas.
- **La imagen del servidor no las instala**, porque arma con `--prod` (6.5).
- **Hay un solo lockfile, el de Ferrebress**, y resuelve también las dependencias de Zócalo. `pnpm audit`
  de Ferrebress las ve directo. El lockfile de Zócalo sirve solo para el repositorio de Zócalo solo
  (sección 5).
- **Ninguna dependencia de los dos repositorios lleva rango.** Hoy `fake-indexeddb: ^6.2.6` sí lleva, y
  se fija.

**Lo que exporta.** Exporta solo lo que la aplicación usa, así un cambio adentro de un módulo de Zócalo no
rompe nada de afuera y nadie se salta una fachada. Las subrutas apuntan al fuente (`./src/...ts`):

| Subruta | Qué tiene |
|---|---|
| `./server/platform/*`, `./app/platform/*` | La plataforma, por archivo |
| `./server/modules/*`, `./app/modules/*` | Solo la fachada de cada módulo (`modules/<módulo>/index`) |
| `./app/views/basic/ui/*` | Las piezas de la vista |
| `./shared/*` | Los contratos y lo compartido |
| `./server/testing/*`, `./app/testing/*` | Lo que usan las pruebas de la aplicación |
| `./extensions/<id>` | La fachada de cada extensión de Zócalo, para lo que la aplicación le pone (7.2) |
| `./vite` | El preset de Vite, `zocaloVite(config)`. Junta lo que hoy está en `vite.config.ts`: el service worker en `/sw.js` (con el `id` de la marca inyectado), la página del botón de Google, el manual, los dos manifiestos con `installedName`, una entrada por extensión (7.3) y el reparto en `manual/` y `assets/` |
| `./config/*` | La base de `tsconfig`, Biome, dependency-cruiser, Vitest, Playwright y el Caddyfile |
| `bin: zocalo` | `zocalo check <control>`, `zocalo db-types`, `zocalo kit`, `zocalo extensions` (7.3) |

**Quién controla los `import`:**

- **Node y TypeScript** ya cortan si alguien importa algo que no está en `exports`: no hace falta otra
  regla para eso.
- **Qué capa de Ferrebress puede importar qué subruta** lo sigue controlando dependency-cruiser en
  Ferrebress, con las reglas de hoy: las vistas, solo `platform/view/*` y `ui/*`; `rules.ts`, nada con
  tecnología.
- **En Zócalo, nada fuera de `testing/` importa `testing/`.**

**El código fuente, sin compilar.** Node le saca los tipos a cada archivo de Zócalo, como hoy a los de
Ferrebress. pnpm enlaza el paquete del espacio de trabajo, y Node lo carga por su ruta real (`zocalo/src/…`),
que no pasa por `node_modules`. Lo mismo pasa con Vite y Vitest: tratan a Zócalo como código propio. Por
eso no hace falta:

- un `dist/`;
- `publishConfig`;
- cambiar los `import.meta.glob`;
- las rutas `new URL('./process.ts', import.meta.url)` de `platform/images` y de la auditoría;
- `optimizeDeps.exclude` ni `server.deps.inline`.

Lo que se prueba es exactamente lo que se despliega. El control de tipos de Ferrebress revisa también
el fuente de Zócalo que importa. Por eso Ferrebress extiende la base de `tsconfig` de Zócalo (`config/`):
los dos compilan con las mismas opciones.

**Una sola configuración de la aplicación:** `zocalo.config.ts`, en la raíz de Ferrebress. Dice:

- sus carpetas y la de sus extensiones;
- el manual (`dir` e `icons`);
- los `overrides` de los tipos de las tablas;
- las listas de pendientes de los controles.

La leen `zocalo check`, `zocalo db-types`, `zocalo kit`, `zocalo extensions` y el preset. No hay
entradas de pocas líneas para las herramientas.

### 3.3. Las versiones

- **SemVer, empezando en `0.1.0`.** Mientras Ferrebress sea la única aplicación y sigan las etapas 3 y 4,
  la versión menor puede romper (`0.x`). La `1.0.0` sale cuando Carlos lo diga.
- **Una versión es una etiqueta anotada `v0.x.y` sobre un commit de `main` de Zócalo**, cuyo `pnpm check`
  pasó en GitHub y que se probó contra Ferrebress. El `version` de `package.json` de Zócalo dice lo
  mismo. Una etiqueta no se mueve ni se borra: una mala versión se arregla con la siguiente. Lo aseguran
  las reglas de GitHub (C1).
- **Ferrebress fija la versión con el commit al que apunta el submódulo.** Pasar de versión es mover el
  submódulo a otra etiqueta (6.3). El control `zocalo` controla en cada subida que ese commit sea el de
  una etiqueta y que esté en `main` (8.1).
- **Las extensiones de Zócalo llevan la versión de Zócalo** (ADR-021): viven en el mismo repositorio
  (sección 7). Las de Ferrebress llevan la versión de Ferrebress.
- **Cada versión de Ferrebress dice con qué versión de Zócalo anda:** la etiqueta del submódulo. Cada
  paquete de extensión lo anota (7.3).

### 3.4. El nombre

`@carlos-illobre/zocalo`, como lo nombró Carlos.

### 3.5. Las migraciones y los esquemas

- **Cada módulo sigue con su esquema y sus migraciones** (`ModuleSchema`). `createServer` migra primero
  los de Zócalo, después los de la aplicación y al final los de las extensiones instaladas, en el orden en
  que se registran.
- **Los esquemas de Zócalo tienen nombres reservados:** `sign_in`, `users`, `device_link`,
  `administration` y `anomalies`. `createServer` corta si un módulo de la aplicación o de una extensión
  usa uno que no es suyo. La aplicación no puede sumar migraciones a un esquema de Zócalo: no hay SQL de
  la aplicación en tablas de Zócalo.
- **Las migraciones 002 y 003 de `administration` se borran.** En una base nueva no hacen nada, porque
  cambian o borran filas de ajustes que todavía no existen. Solo importaban en la base de pruebas, donde
  ya corrieron. Zócalo se queda con la 001.
- **En la base de pruebas, una sola vez,** Ferrebress borra antes de migrar las dos filas de
  `administration.kysely_migration` (`002-step-cents` y `003-photo-sizes`), para que Kysely no corte por
  migraciones que faltan. Es un paso de `main.ts` de Ferrebress que se saca en la versión siguiente. No se
  pierde ningún dato.
- **Los tipos de las tablas** los genera cada repositorio para sus módulos con `zocalo db-types`: Zócalo,
  los suyos y los de sus extensiones; Ferrebress, los de `catalog`, `price-lists` y sus extensiones.
  `pnpm check` controla en cada uno que estén al día.

### 3.6. El número del contrato

Hoy hay uno solo (`contractVersion = 3`) para toda la API, y subió por el redondeo, que es de Ferrebress.
Pasan a ser dos (2.3):

- Zócalo sube el suyo cuando cambia un contrato de Zócalo, también el de una extensión de Zócalo.
- Ferrebress sube el suyo cuando cambia uno de Ferrebress.

La cabecera de hoy sigue igual, y la nueva vale 0 si no viene: nada que ya esté abierto deja de andar.

## 4. El kit visual

### 4.1. Qué tiene

Va en `kit/` de Zócalo, con la misma forma que hoy tiene `docs/design/mockups/v15/`, así ningún camino
relativo de las maquetas cambia:

| En el kit | De dónde sale hoy |
|---|---|
| `common/`: ver la lista de abajo | `v15/common/` |
| `desktop/` y `phone/`: las maquetas de las pantallas de Zócalo, sin sus capturas (las pantallas, abajo) | `v15/desktop/` y `v15/phone/` |
| `palettes/`, el muestrario de las paletas, y `design-notes.md`, lo genérico, sin el enlace a `logo/` | `v15/` |
| `app.js` y `example/`: **lo que pone la aplicación en la maqueta, con valores de ejemplo**, marcado así en su primer comentario | Hoy está adentro de `frame.js` y `phone-frame.js`, en `brand/`, en `ready.js` y en `extensions-data.js` |

Lo que va en `common/`:

- `palette.css`, `palettes/` y `fonts/` (Kanit y Manrope, **con su licencia OFL**);
- `theme.js`, `theme-dark.css`, `v15.css`, `phone.css` y `block.css`;
- `icons.js` e `icons-more.js` (los íconos de este son de Administración, Quién hizo qué, Mejoras y
  errores y Procesos);
- `frame.js` y `phone-frame.js`;
- `index.html` y `phone.html`, los muestrarios;
- las piezas de las pantallas de Zócalo (`ai-*`, `extension-store.js`).

Las pantallas de Zócalo que van a `desktop/` y `phone/`:

- entrar: `sign-in` y `sign-in-landing`;
- personas: `users` y `roles`;
- Quién hizo qué: `audit-log` y `audit-tape`;
- `device-settings`, `administration` y `anomalies`;
- la tienda: `extension-store`;
- la IA: `ai-settings`, `ai-authorize` y `ai-connections`;
- Mejoras y errores: `tickets`, `ticket`, `all-tickets` y `unreported-errors`;
- los procesos: `processes`, `process` y `process-editor`;
- `keyboard-shortcuts`, `manual` y `soon`.

**`app.js` es el punto de la maqueta.** Tiene:

- la marca: el nombre y las rutas del logo, que `frame.js` y las entradas dejan de pedir en
  `../../common/brand/`;
- el menú, con sus partes, sus pestañas y sus permisos;
- las pantallas listas, lo que hoy es `ready.js`: Zócalo trae la lista de las suyas y `app.js` suma las de
  la aplicación;
- los colores con significado;
- las extensiones de la aplicación;
- los datos de ejemplo del celular que son del rubro (la parte de rubro de `phone-data.js`);
- los guiones de la aplicación que el marco carga si los pide (`scripts`; en Ferrebress, `stock-adjust.js`
  y `whatsapp.js`).

Las pantallas de Zócalo dejan de cargar esos guiones por su cuenta. Las del celular de Mejoras y errores y
de Procesos dejan de cargar `../price-lists/lists.css`: lo que usan de ahí pasa a una hoja del kit.

**Los datos de las maquetas de Zócalo no nombran a nadie real.** Sus correos pasan a `example.com`. Hoy
hay `gmail.com` en `users`, `sign-in` y `audit-log`, en los dos dispositivos.

Las capturas no viajan en el kit: quedan en `docs/design/` de Zócalo. Qué pantalla es de Zócalo lo dice el
índice de capítulos de Zócalo. Si T147 encuentra otra pantalla que mezcla, la parte como el código, con un
punto en `app.js`.

### 4.2. Cómo lo toman las maquetas de Ferrebress

**Ferrebress tiene en `docs/design/mockups/v15/` solo lo suyo:** sus pantallas, su `app.js` y un `common/`
propio. Ese `common/` tiene `brand/`, `photos/`, la parte de rubro de `phone-data.js`, `stock-adjust.js` y
`whatsapp.js`.

**`pnpm kit` (`zocalo kit`) copia el kit del submódulo (`zocalo/kit/`) adentro de
`docs/design/mockups/v15/`**, salvo `app.js` y `example/`. Así las pantallas de Zócalo y las de
Ferrebress quedan en las mismas carpetas, `desktop/` y `phone/`. Se enlazan entre sí con los caminos de
hoy, y las de Zócalo se ven con la marca y el menú de Ferrebress.

- **Si una ruta copiada choca con un archivo de Ferrebress, corta.** Una aplicación no tapa una maqueta
  de Zócalo: la cambia en Zócalo o pide un punto.
- **Lo copiado no entra en un commit.** `pnpm kit` lo anota en `v15/.zocalo-kit` y lo agrega, entre dos
  marcas, a `.git/info/exclude`. Ningún archivo del repositorio cambia con cada versión.
  `pnpm kit --clean` borra lo copiado.
- **Copia solo archivos de `zocalo/kit/`**, comparando rutas reales, y solo adentro de `v15/`.
- **Es un guion de Node sin dependencias.** Para mirar las maquetas alcanza con el submódulo bajado
  (`git submodule update --init`) y `pnpm kit`, sin instalar nada.
- **No corre en `postinstall`.** Se corre a mano para mirar las maquetas, y en `mockups.yml`.

**Los capítulos de Ferrebress no enlazan las pantallas de Zócalo.** Hoy hay 37 enlaces a ellas en los
`screens.md`. Pasan a nombrar el capítulo de Zócalo, como manda el ADR-025. Así `pnpm links` no depende
de la copia, y un cambio solo de `.md` se sigue controlando con `pnpm links && pnpm secrets`.

**En el visor publicado** (6.5), `mockups.yml` baja el submódulo, corre `pnpm kit` y publica
`docs/design`, como hoy. El kit es siempre el de la versión fijada. Las pantallas de Zócalo de
`mockups/index.json` siguen con sus rutas.

### 4.3. Cómo comparten la paleta y las piezas la aplicación y la maqueta

- **Hay un solo archivo para la paleta, otro para la letra y una carpeta para las paletas:**
  `kit/common/palette.css`, `kit/common/fonts/` y `kit/common/palettes/`. La vista básica de Zócalo los
  importa desde el kit, así un cambio de color llega a la maqueta y a la aplicación con la misma versión.
  Los nombres de las variables ya son los mismos: la 1.5 usa los de la versión 1.
- **Cuándo los usa la aplicación.** Hoy la aplicación dibuja con la paleta «Mostrador», que no es la de
  la 1.5. Pasarla a la del kit cambia cómo se ve, y la mudanza no cambia nada: se hace con la interfaz
  1.5 (T135). La mudanza deja el archivo en su lugar y el camino abierto.
- **Los íconos y las piezas** van a tener los mismos nombres y valores en la maqueta y en la aplicación.
  Lo controla una prueba que se escribe con T135: hasta entonces no hay nada que comparar.

### 4.4. Dónde quedan el logo y los colores de ejemplo

- **De ejemplo, en Zócalo:** `kit/example/`, con un logo neutro y sus variantes clara y oscura, y
  `kit/app.js`, con el nombre «Ejemplo» y un color con significado de muestra. Los usa la aplicación de
  ejemplo (sección 5), en el código y en la maqueta.
- **De Ferrebress, en Ferrebress:**
  - el logo (`v15/common/brand/` y `src/app/views/basic/styles/brand/`, que pasa a la vista de
    Ferrebress);
  - la escena de la entrada;
  - los colores de los medios de pago;
  - las propuestas de logo (`v15/logo/`), que quedan de consulta.
- **La letra del botón de Google** (`google-sans-latin.woff2`) no va al kit hasta que se compruebe que su
  licencia lo permite (tarea 18). Mientras, la pone la aplicación con su marca.

## 5. La aplicación de ejemplo de Zócalo

Sirve para probar Zócalo solo, sin Ferrebress. Vive en `example/` del repositorio de Zócalo. Ferrebress la
deja fuera de su espacio de trabajo (`!zocalo/example`), así no la instala.

- **Nace temprano, como esqueleto** (tarea 14): la marca «Ejemplo», un menú con una parte y los mínimos
  de cada punto. Cada tarea que muda código le suma los valores de los puntos que muda, así Zócalo tiene
  contra qué correr sus pruebas desde la primera mudanza.
- **Al final es mínima pero completa** (tarea 19). Tiene un módulo, `notes` (escribir una nota y verlas),
  con su esquema, su ruta y su pantalla en la computadora y en el celular, y una extensión de ejemplo,
  `note-colors`. Es lo justo para que **cada punto con nombre tenga un valor**, así cada camino de Zócalo
  que lee un punto se ejercita una vez:
  - la marca, su entrada y su logo de ejemplo;
  - el menú con su parte, un número del menú y una pantalla que suma a Administración;
  - un grupo de permisos con dos permisos (uno con `hideOnSignOut`), un rol fijo, un permiso del
    Superadministrador y un `amend`;
  - un ajuste para todos con confirmación (cuántas notas cambian), con su panel y su texto en Quién hizo
    qué, y otro que se ve solo con «Administración completa»;
  - un tipo de Quién hizo qué, un tipo de anomalía con lo que la resuelve, un ícono propio, lo que va
    encima del marco, algo que corre al arrancar y su número del contrato;
  - lo que le pone a las extensiones de Zócalo: una tecla de arranque y un atajo de pantalla;
  - el lector y la foto, que la pantalla de notas pide para adjuntar;
  - lo que se hace sin conexión y la copia, cuando exista 08 b.
- **Lo que no tiene:** reglas de un rubro, datos de muestra que parezcan de un negocio ni despliegue. No
  es un producto: es el banco de pruebas.
- **Con qué se prueba**, en el `check.yml` de Zócalo:
  - sus pruebas unitarias y las de captura de las pantallas de Zócalo, con la marca de ejemplo;
  - el núcleo solo, el núcleo con todas las extensiones y cada extensión sola sobre el núcleo (ADR-021);
  - las e2e de Zócalo, con **el mismo armado que tienen hoy las de Ferrebress**: el servidor corre con
    Node y PGlite en memoria (`DATABASE_URL: memory://`), la aplicación se arma con Vite y la sirve un
    Caddy con la imagen de siempre y el Caddyfile base de `config/`, más un Google de prueba.
- **La maqueta del ejemplo** es el `kit/app.js`: el visor de Zócalo muestra las pantallas de Zócalo con el
  menú de ejemplo.

## 6. El submódulo, las versiones y el despliegue

### 6.1. Cómo queda Ferrebress

- **El submódulo vive en `zocalo/`, en la raíz de Ferrebress.** Lo declara `.gitmodules` con la dirección
  pública, `https://github.com/carlos-illobre/zocalo.git`, que no necesita token para bajarse.
- **`pnpm-workspace.yaml` suma `zocalo` y deja afuera `zocalo/example`.** Los paquetes de Ferrebress
  dependen de `"@carlos-illobre/zocalo": "workspace:*"`.
- **pnpm se corre solo desde la raíz de Ferrebress.** Si se corre adentro de `zocalo/`, pnpm toma el
  espacio de trabajo de Zócalo y arma otro `node_modules` con otras copias. El control `zocalo` lo
  detecta, porque controla que haya una sola copia de `preact` (8.1).
- **Clonar y bajar cambios:** `git clone --recurse-submodules`. En cada copia se configura
  `git config submodule.recurse true`, así `git pull` y `git switch` ponen el submódulo en el commit
  fijado. Si quedó en otro, el control `zocalo` lo dice.

### 6.2. Un cambio que toca los dos repositorios

1. **El cambio de Zócalo se hace adentro del submódulo,** en una rama local que sale de `main` de Zócalo
   (`git -C zocalo switch -c <trabajo> origin/main`). El submódulo es un repositorio de git como
   cualquiera.
2. **Se prueba ahí mismo,** con todo Ferrebress: `pnpm check` y las e2e de Ferrebress corren contra el
   Zócalo cambiado, porque es el mismo código fuente que se va a desplegar.
3. **Se sube Zócalo** (`git -C zocalo push origin HEAD:main`) y se espera su `check.yml` en verde.
4. **El agente crea la etiqueta** `v0.x.y` sobre ese commit, con el `version` de `package.json` al día, y
   la sube (`git -C zocalo push origin v0.x.y`).
5. **Ferrebress pasa a esa versión** con `pnpm zocalo:use v0.x.y` (6.3) y se sube. `main` de Ferrebress
   nunca apunta a un commit de Zócalo sin etiqueta: el control `zocalo` corta antes.

Para un cambio solo de Zócalo, que no necesita Ferrebress, alcanzan los pasos 3 y 4 desde el repositorio
de Zócalo. Ferrebress lo toma cuando le hace falta.

### 6.3. Cómo pasa Ferrebress de versión

`pnpm zocalo:use <etiqueta>` es una herramienta de Ferrebress (`tools/zocalo-use.ts`). Hace esto:

1. Baja las etiquetas y `main` de Zócalo (`git -C zocalo fetch origin main --tags`).
2. Controla que la etiqueta sea `v*`, que exista en el repositorio de Zócalo y que su commit esté en
   `main` (`git merge-base --is-ancestor`).
3. Controla que el `version` de `zocalo/package.json` en ese commit sea el de la etiqueta.
4. Pone el submódulo en ese commit, corre `pnpm install` y deja el cambio listo para el commit.
5. Después se corren `pnpm check` y las e2e, y se sube con un commit que dice qué trae la versión y qué
   cambió en Ferrebress por ella.

**El control `zocalo` repite los pasos 2 y 3 en cada `pnpm check`** (8.1). Así no pasa un commit que movió
el submódulo a mano a un commit sin etiqueta o fuera de `main`. En GitHub, el `fetch` es público y no
necesita token.

### 6.4. GitHub Actions

- **Todos los flujos de Ferrebress bajan el submódulo** (`check.yml`, `deploy.yml` y `mockups.yml`):
  `actions/checkout` con `submodules: true` y `persist-credentials: false`. Zócalo es público: no hace
  falta ningún token ni permiso nuevo.
- **El control `zocalo` corre en `check.yml`**, con `pnpm check`, y lee `main` y las etiquetas de Zócalo
  por `git fetch`.
- **`check.yml` y `deploy.yml` también corren cuando el único cambio es el del submódulo.** Mover el
  submódulo es un cambio del archivo `zocalo` (su commit), y los `paths` de los flujos lo incluyen.
- **Zócalo tiene su propio `check.yml`:** `pnpm check`, el núcleo solo, con todas y con cada extensión, y
  las e2e de la aplicación de ejemplo, en cada subida a `main`. No publica nada: la etiqueta la crea el
  agente (6.2).

### 6.5. Las imágenes, el despliegue y los visores

El despliegue sigue como hoy (ADR-014): Actions arma las imágenes, las publica en GHCR y la máquina las
baja. Cambia esto:

- **`deploy/server.Dockerfile`:**
  - copia `zocalo/package.json`, `zocalo/src/server` y `zocalo/src/shared`, además de lo suyo;
  - instala con `pnpm install --frozen-lockfile --prod --filter @ferrebress/server...`, que trae las
    dependencias de Zócalo que corren y ninguna herramienta;
  - **no copia** `zocalo/src/app`, `zocalo/kit`, `zocalo/example`, `zocalo/tools`, `zocalo/extensions`,
    ninguna carpeta `testing/` ni el `extensions/` de Ferrebress (sección 7).
- **`deploy/web.Dockerfile`:**
  - copia lo que la aplicación necesita para armarse: `zocalo/src/{app,shared}`, el kit que importa la
    vista (la paleta y las letras), `zocalo/tools/manual` y las carpetas de las extensiones;
  - la imagen final lleva **solo la salida del núcleo** (7.3).
- **El contenedor `images`** arranca con una entrada de Ferrebress de pocas líneas (`src/server/images.ts`)
  que llama al servicio de Zócalo. **Cambia la línea `command` de `deploy/compose.yml`.** La máquina la toma
  sola, porque `deploy/oracle/deploy.sh` baja el compose de cada commit: no hace falta volver a correr
  `install.sh`. `first-administrator.ts` queda en la misma ruta.
- **Las extensiones instaladas** llegan aparte de las imágenes (7.5).
- **La vuelta atrás** se hace con `deploy.sh <sha>`, que usa las imágenes ya armadas en GHCR. Volver a
  armar un commit viejo necesita su commit de Zócalo, que sigue en `main` porque `main` no se fuerza (C1).
- **Los visores:**
  - Zócalo no despliega nada: su aplicación de ejemplo corre solo en sus pruebas. Su visor de maquetas y
    las pruebas de campo (`tests/field/`) se publican en el GitHub Pages de Zócalo.
  - El visor de Ferrebress deja de armar las pruebas de campo. Su dirección cambia, y se le avisa a
    Carlos.
  - Los dos visores quedan en el mismo origen (`carlos-illobre.github.io`) y comparten lo que guarda el
    navegador y el permiso de la cámara. Por eso **los visores y las pruebas de campo no guardan nada de
    valor**, como hoy.
  - `mockups.yml` corre `pnpm kit` **sin instalar dependencias**: no corre código de terceros al lado del
    permiso de publicar.
  - `mockups.yml` corre también cuando se mueve el submódulo, así el visor toma el kit de cada versión.

### 6.6. Las sesiones en la nube

- **Ferrebress se baja con su submódulo.** La preparación de la sesión corre
  `git submodule update --init` y `git config submodule.recurse true`. La tarea 1 comprueba que ande con el
  proxy de la nube.
- **Para subir un cambio de Zócalo desde el submódulo,** la sesión necesita poder subir al repositorio de
  Zócalo. Carlos lo suma a los repositorios del entorno de la nube (C3).
- **No hace falta ningún dominio nuevo ni ningún token:** todo es `github.com`.

### 6.7. Lo que se pierde con el submódulo, y cómo se suma npm después

**Lo que se pierde:**

- **Nadie más puede instalar Zócalo como un paquete común** (`npm install`). Una aplicación nueva lo suma
  como submódulo, igual que Ferrebress.
- **El repositorio de Zócalo solo prueba con su propio lockfile.** Las versiones de las dependencias de
  sus dependencias pueden no ser las de Ferrebress. Lo que vale para Ferrebress es el `pnpm check` de
  Ferrebress, que corre con su lockfile.
- **Hay un paso más al clonar y al bajar cambios** (6.1), y un submódulo fuera de lugar es un error común.
  El control `zocalo` lo encuentra.

**Sumar npm después no cambia el resto.** Los `import` ya usan el nombre del paquete. Hace falta:

- armar `dist/`;
- `publishConfig.exports`;
- un flujo que publique;
- en Ferrebress, cambiar `workspace:*` por la versión publicada y sacar el submódulo.

Ni el código, ni los puntos, ni las extensiones, ni los controles cambian.

## 7. Las extensiones

### 7.1. La regla

Al servidor de una instalación va **solo el núcleo**, el de Zócalo y el de la aplicación. El código de
una extensión (sus rutas, sus pantallas y sus migraciones) llega recién cuando se instala (ADR-021,
ADR-024). Una extensión que no está instalada no existe en el servidor, ni en la imagen del servidor ni en
la de la aplicación. Esta sección dice lo que deja listo la separación. La tienda (Zócalo 07, Ferrebress
18) suma después la firma, el catálogo y la pantalla que instala.

### 7.2. Dónde vive cada una

**Cada extensión tiene su carpeta, fuera del núcleo**, con la misma forma por dentro:

| Repositorio | Núcleo | Extensiones |
|---|---|---|
| Zócalo | `src/` | `extensions/<id>/`, con `extension.ts` y, según lo que tenga, `server/`, `app/`, `views/basic/` y `shared/` |
| Ferrebress | `src/` | `extensions/<id>/`, con la misma forma. Es un paquete del espacio de trabajo (`@ferrebress/extensions`) que depende de los del núcleo |

- **Los `id` son en inglés y no cambian.** Las de Zócalo que hoy tienen código son seis:
  - `full-users`, «Usuarios completo»;
  - `full-device-settings`, «Configuración completa»;
  - `full-administration`, «Administración completa»;
  - `mirror`, «Espejo»;
  - `offline`, «Sin conexión»;
  - `keyboard-shortcuts`, «Atajos de teclado».

  Las demás (`feedback`, `ai`, `ai-connections` y `processes`) nacen ahí cuando se programen. De
  Ferrebress no hay ninguna programada: la primera va a ser `duplicates-and-history` (07 c).
- **Lo que una aplicación le pone a una extensión de Zócalo vive en la carpeta de la aplicación con el
  mismo `id`.** Por ejemplo, `extensions/keyboard-shortcuts/` de Ferrebress tiene las teclas y los atajos
  del catálogo y de las listas. `extensions/full-administration/` tiene los paneles de los ajustes de
  Ferrebress que no son del núcleo. El paquete de esa extensión junta las dos carpetas (7.3).
- **El contrato, `extension.ts`:** `{ id; needs: string[]; scope: 'personal' | 'businessWide'; server?;
  app? }`.
  - `server` devuelve sus módulos del servidor, cada uno con `extension: id`, con su esquema y sus
    migraciones.
  - `app` es la entrada perezosa de su parte de la aplicación. Le suma a los puntos (2.3) lo suyo: el
    menú, las pantallas, los permisos, los ajustes, los tipos de Quién hizo qué y de anomalía, y los
    íconos.
  - El nombre, el detalle y lo demás que muestra la tienda son de la tienda.
- **Quién importa a quién**, controlado por dependency-cruiser en los dos repositorios:
  - el núcleo (`src/`) no importa nada de `extensions/`;
  - una extensión importa el núcleo por las mismas subrutas que la aplicación, y otra extensión solo si
    la nombra en `needs`;
  - una extensión de Zócalo no importa nada de la aplicación;
  - lo que la aplicación le pone a una extensión de Zócalo importa la fachada de esa extensión
    (`@carlos-illobre/zocalo/extensions/<id>`).
- **Donde el núcleo tiene una versión simplificada de lo que hace una extensión**, el núcleo hace lo que
  dicen las reglas «El núcleo y las extensiones» de su capítulo, y la extensión lo cambia por un punto.
  Por ejemplo, el valor con nombre del espejo es local en el núcleo y la extensión «Espejo» lo espeja; la
  configuración del dispositivo usa los valores de Zócalo 04 · R12.2 y «Configuración completa» los deja
  elegir. Lo que hace cada una está en 7.6.

### 7.3. Cómo se arman las imágenes y los paquetes

- **La imagen del servidor** se arma con el `src/` de Zócalo y el de Ferrebress, y nada de ningún
  `extensions/` (6.5).
- **La aplicación se arma una sola vez por versión, con Vite,** con una entrada para el núcleo
  (`main.ts`) y una por extensión (su `app`). El preset reparte los archivos por carpeta (`manualChunks`):
  el código de una extensión cae solo en los trozos de esa extensión. Lo que una extensión comparte con el
  núcleo es código del núcleo y queda en los trozos del núcleo.
  - La imagen de la aplicación lleva solo la salida del núcleo.
  - La salida de cada extensión va a su paquete.
  - Como todo sale del mismo armado, los trozos de una extensión nombran a los del núcleo con los mismos
    nombres que tiene la imagen. Por eso las extensiones van en tren con su versión: un paquete sirve
    solo con la imagen de su misma versión.
- **`zocalo extensions pack`** arma, en `deploy.yml` y con el mismo commit que las imágenes, **un paquete
  por extensión** (`<id>-<versión>.tgz`). Junta la carpeta de Zócalo y la de la aplicación con ese `id`.
  Adentro tiene:
  - `extension.json`: el `id`, la versión de Zócalo, la versión de la aplicación, `needs`, `scope` y la
    suma `sha256` de cada archivo;
  - `server/`: su fuente, que corre como el núcleo;
  - `app/`: sus trozos armados.
- **Lo que hace la tienda después** (Zócalo 07 y Ferrebress 18): firmar cada paquete con la clave de
  Ferrebress y subirlo al catálogo de Ferrebress, junto con los de Ferrebress (ADR-024). Esta separación
  arma los paquetes sin firmar, y el formato deja lugar para la firma.

### 7.4. Cómo se cargan las instaladas

- **Cada instalación tiene la carpeta de sus extensiones instaladas,** un volumen de Docker,
  `extensions`. El servidor lo monta de solo lectura en `/repo/src/server/extensions/`.
  - Desde ahí, un `import` de una extensión encuentra el núcleo en `src/server/node_modules`, como en el
    repositorio.
  - Node le saca los tipos, porque no está dentro de `node_modules`.
  - Una extensión usa solo dependencias que ya tiene el núcleo. Si algún día una necesita otra, se suma
    al núcleo o se diseña con esa extensión.
- **Al arrancar, `startServer`:**
  1. lee esa carpeta;
  2. controla en cada paquete que su versión de Zócalo y su versión de la aplicación sean las del núcleo,
     que cada archivo tenga su suma y que esté cada extensión que nombra en `needs`; uno que no pasa no se
     carga, queda anotado y el núcleo arranca igual;
  3. importa sus módulos del servidor;
  4. corre sus migraciones;
  5. cierra los registros.

  Sin la carpeta, arranca solo el núcleo.
- **El servidor contesta qué extensiones están instaladas** con su versión, en la respuesta del arranque
  de la aplicación. No pide sesión, porque la entrada sin conexión es de una extensión; dice solo los
  `id`.
- **La parte de la aplicación de cada extensión** la sirve el Caddy de la instalación en
  `/extensions/<id>/`, desde otro volumen, `extensions-app`, que tiene solo las carpetas `app/`. Así
  **el fuente del servidor de una extensión nunca se sirve**.
- **`startApp` importa la entrada de cada extensión instalada antes de dibujar** y después cierra los
  registros. El service worker guarda esos archivos como guarda los del núcleo, así siguen andando sin
  conexión.

### 7.5. Hasta que exista la tienda

**Hoy la instalación de pruebas y la de producción tienen las seis extensiones de Zócalo andando**, porque
están en el núcleo. Para que Carlos no vea diferencias, quedan instaladas:

- **Qué está instalado lo dice `deploy/extensions.json`,** igual para pruebas y producción: los seis `id`
  de 7.2. Es la decisión de una persona, como pide Zócalo 07 · R7.8. Sumar o sacar una extensión, hasta la
  tienda, es un commit que cambia esa lista.
- **`deploy.yml` arma una tercera imagen, `extensions`,** que tiene solo los paquetes de esa lista, y la
  publica en GHCR. `deploy.sh` la fija por su huella, como a las otras dos.
- **Un servicio de una sola vez del compose, `extensions-install`,** la corre antes que el servidor y la
  aplicación. Desarma los paquetes en los volúmenes `extensions` y `extensions-app` y termina. Es el
  único que escribe en esos volúmenes.
- **Una extensión que no está en la lista no está en la imagen `extensions` ni llega a la máquina.** El
  código de una extensión no instalada no llega nunca.
- **Cuando exista la tienda,** la tienda llena los mismos volúmenes con los paquetes firmados del
  catálogo, y la imagen `extensions` y `deploy/extensions.json` desaparecen. La carga (7.4) no cambia.

### 7.6. Cómo se parte el código de hoy que mezcla una extensión con el núcleo

**Seis extensiones de Zócalo tienen hoy su código adentro del núcleo**, en Ferrebress. Se parten dentro de
Ferrebress, antes de la mudanza (tareas 11 a 13), donde todo sigue andando. Mientras tanto se cargan las
seis siempre, desde una lista armada (`extensions/installed.ts`). Así la mudanza ya mueve cada archivo a
su carpeta final.

| Extensión | Lo que sale del núcleo | Lo que el núcleo hace sin ella | Tarea |
|---|---|---|---|
| «Atajos de teclado» (`keyboard-shortcuts`) | El motor (`packages/keyboard/`), `app/keyboard/` (la navegación y los atajos), los `shortcuts/` de cada módulo (22 carpetas; las de Ferrebress van a su `extensions/keyboard-shortcuts/`) y la pantalla del mapa de atajos | El teclado hace solo lo del navegador (Zócalo 00 · R12.7) | 11 |
| «Configuración completa» (`full-device-settings`) | Los colores, las animaciones, el formato de la hora, el nombre del dispositivo, «Así la tenés», «Volver a como viene» y el recibo de lo cortado (`device-settings/preferences` y sus pantallas) | Lavanda, las animaciones según el sistema, 24 horas y el nombre que arma el sistema (Zócalo 04 · R12.2) | 11 |
| «Espejo» (`mirror`) | `app/platform/mirror/` (hoy lo usan 24 archivos), el espejo del vínculo (`device-link/runtime`, `tabs.ts`) y su parte del servidor en `device-link` | Los valores con nombre son locales; el vínculo sirve para leer códigos y sacar fotos (Zócalo 03 · R11.2). El gancho `useMirrored` queda en el núcleo, con su valor local | 12 |
| «Sin conexión» (`offline`) | La entrada sin conexión (`app/platform/offline/`, su parte de `sign-in` en los dos lados, `offline-app`), la opción «Trabajar sin conexión» y su permiso | No se entra sin conexión y no se guarda nada del negocio (Zócalo 00 · R12.5). El service worker queda en el núcleo y guarda solo el código | 12 |
| «Usuarios completo» (`full-users`) | La pestaña Roles (`users/roles/` y sus pantallas, y las rutas de los roles), el filtro por rol, las sesiones y las huellas en la tarjeta, «Sin permiso» completo y el permiso «Cortar sesiones y huellas» | Los roles fijos se dan y se quitan; «Sin permiso» simplificado (Zócalo 02 · R8) | 13 |
| «Administración completa» (`full-administration`) | Los ajustes con `core: false` y sus paneles (los de Ferrebress van a su `extensions/full-administration/`), y los filtros, las revisadas, las cerradas y «Volver a abrir» de las anomalías | Los ajustes del núcleo y las anomalías abiertas (Zócalo 06 · R23.1 a R23.3). Los demás ajustes valen con su valor, sin verse | 13 |

- **Cada tarea controla lo mismo.** Primero hace un inventario con el control de los `import` (el núcleo no
  importa la carpeta de la extensión) y después lo vacía. Las pruebas de hoy de lo que se mudó pasan a la
  carpeta de la extensión. Se suma una prueba del núcleo solo, con lo que dice la columna «sin ella».
- **El comportamiento «sin ella» es nuevo en el código, pero no en las reglas.** Ya lo dicen los capítulos
  de Zócalo, aprobados. Con las seis instaladas, Ferrebress hace lo mismo que hoy, y lo controlan sus e2e.
- **Lo que no se sabe hasta hacer el inventario:** qué parte del servidor de `users`, `sign-in` y
  `device-link` es de cada extensión. Si una tarea encuentra algo que no se puede partir sin cambiar una
  regla, vuelve a Carlos.

## 8. Los controles

### 8.1. `pnpm check` en cada repositorio

Los controles son de Zócalo (`zocalo check <control>`). Cada repositorio los corre sobre lo suyo, con la
misma lista que hoy:

| Control | Zócalo | Ferrebress |
|---|---|---|
| `db:types:check`, `types`, `lint` (Biome y los controles de la vista, del HTML, del estado local y de las horas), `repeated`, `secrets`, `vulnerable`, `sizes`, `headers`, `links` | Sobre `src/`, `extensions/`, `tools/`, `kit/` y `example/` | Sobre su `src/`, `extensions/`, `tools/` y `docs/`. `types` revisa también el fuente de Zócalo que importa |
| `imports` (dependency-cruiser) | La base de reglas de hoy, y además: <ul><li>nada de `src/` importa `example/`;</li><li>nada fuera de `testing/` importa `testing/`;</li><li>las reglas de las extensiones (7.2)</li></ul> | La base de Zócalo, sus reglas por módulo y las de las extensiones |
| `test`, con cobertura del 100 % | `src/`, `extensions/` y `tools/`. La aplicación de ejemplo queda fuera de la cobertura | Su `src/`, `extensions/` y `tools/` |
| `boot` (el peso del arranque, con el manual aparte) | La aplicación de ejemplo armada | Ferrebress armada: el núcleo más las entradas de las extensiones instaladas, con el mismo tope de hoy |
| `screens` (de captura) | Las pantallas de Zócalo, con la marca de ejemplo | Las suyas, la entrada y el marco |
| `core-only` (nuevo) | Ver abajo | Lo mismo, con los Dockerfile de Ferrebress |
| `zocalo` (nuevo) | — | Ver abajo |

**Qué hace el control `core-only`:**

- Arma la aplicación con el preset y lee el mapa de trozos que deja el armado
  (`dist/.zocalo/chunks.json`: qué archivos del fuente tiene cada trozo). Falla si un trozo del núcleo
  tiene un archivo de una carpeta `extensions/`.
- Falla si un Dockerfile copia una carpeta `extensions/`.

**Qué controla el control `zocalo`:**

- Que el submódulo esté en el commit que fija Ferrebress y sin cambios sin subir.
- Que ese commit sea el de una etiqueta `v*` que está en `main` de Zócalo, y que `zocalo/package.json`
  diga esa versión (6.3).
- Que `.gitmodules` tenga la dirección de Zócalo.
- Que haya **una sola copia** de Zócalo y de `preact`. Dos copias duplican los registros.
- Que ninguna dependencia lleve rango.
- Desde la tarea 18, las palabras del rubro (abajo).

**En `deploy.yml`, sobre las imágenes armadas,** el mismo control mira las dos imágenes: falla si alguna
tiene un archivo de una carpeta `extensions/` o un trozo que no sea del núcleo. Lo hace desde la tarea 15,
cuando las extensiones salen de las imágenes.

**El control de que Zócalo no conozca la ferretería vive en Ferrebress**, a propósito: la lista de las
palabras del rubro nombraría el rubro si estuviera en Zócalo. Corre sobre el submódulo (`zocalo/`, sin
`node_modules`). Desde la tarea 4, también corre sobre las carpetas de Ferrebress que van a Zócalo, con su
lista de pendientes.

- **Qué mira:** los textos y los comentarios en castellano, y los nombres en inglés.
- **Qué busca:** palabras compuestas o propias del rubro, no sueltas. Así no da falsos positivos con lo que
  Zócalo dice con razón: el precio de una extensión en 07, el «proveedor de identidad», el `margin` de
  cada CSS. La lista:
  - en castellano: «ferretería», «Ferrebress», «lista de precios», «listas de precios», «código de
    barras», «costo», «redondeo», «margen rápido», «proveedor de la lista», «producto»;
  - en inglés: `price-list`, `priceList`, `price_lists`, `catalog`, `product`, `supplier`, `rounding`.
- **Lo permitido** va en una lista de Ferrebress, con el porqué de cada caso. Por ejemplo, el lector de
  códigos de Zócalo 03 · R9 nombra los formatos de código de barras de `BarcodeDetector`.
- **Las importaciones no hace falta controlarlas desde Zócalo:** Zócalo no depende de Ferrebress, así que
  no puede importarlo.

GitHub corre `pnpm check` entero en cada subida a `main` de los dos repositorios.

### 8.2. Las pruebas

| Pruebas | Dónde viven | Sobre qué corren |
|---|---|---|
| Unitarias de lo genérico | Zócalo, al lado de su código, también en cada extensión | La plataforma, los módulos y las extensiones de Zócalo, con la aplicación de prueba de Zócalo. Las que hoy prueban el redondeo o los márgenes en Administración pasan a Ferrebress |
| Unitarias de lo de Ferrebress | Ferrebress, como hoy | Sus módulos, sus puntos y lo que les pone a las extensiones, con `server/testing` y `app/testing` de Zócalo. Ver la lista de abajo |
| El núcleo y las extensiones | Zócalo, con la aplicación de ejemplo; Ferrebress, el arranque | Zócalo: el núcleo solo, con todas y cada una sola (ADR-021). Ferrebress: que arranca sin ninguna extensión y con las seis |
| Los permisos de cada ruta | Zócalo exporta su tabla en `server/testing`; Ferrebress le suma la suya en `routes-permissions.test.ts` | Cada repositorio, todas las rutas que arma, también las de las extensiones |
| De captura | Zócalo: sus pantallas, con la marca de ejemplo. Ferrebress: las suyas, la entrada y el marco | Cada repositorio, sus referencias |
| E2E | Hasta la tarea 19, en Ferrebress tal cual. Después, en Zócalo (`tests/e2e/`), sobre la aplicación de ejemplo | Zócalo, sobre el ejemplo; Ferrebress, las mismas sobre sí misma (abajo) |
| De campo (`tests/field/`) | Zócalo | Su GitHub Pages |
| De rendimiento (`pnpm perf`) | Con el código que miden | Cada repositorio |

Las pruebas de Ferrebress fijan lo que no puede cambiar con la mudanza:

- que «Ver costos» y «Cambiar márgenes» siguen con `hideOnSignOut`;
- que «Ver quién hizo qué» sigue incluyendo «Ver costos».

**Las e2e de Ferrebress:**

- Corre las de Zócalo desde la carpeta del submódulo (`zocalo/tests/e2e/`), sin copiar ninguna, con la
  base de Playwright de Zócalo (`config/`). El Caddyfile, la entrada del servidor y el `.env` de Ferrebress
  van como parámetros.
- Suma una propia: cerrar la sesión con «Ver costos» en pantalla y controlar que no queda a la vista. Es
  lo que prueba que Ferrebress llenó bien los puntos: su Caddy, su cabecera, sus permisos y lo que se
  esconde.
- Corren con las extensiones de `deploy/extensions.json` instaladas, como en pruebas.

Las e2e corren antes de cerrar cada tarea de la sección 11.

## 9. Seguridad

**Qué datos toca:** ninguno nuevo. La base, la auditoría, los archivos y lo guardado en el dispositivo
quedan igual, con los mismos nombres (sección 1). Mover código no cambia qué se guarda ni dónde. Los datos
de una extensión quedan en su esquema, como hoy. Los ajustes para todos siguen sin guardar secretos y los
lee cualquiera con sesión (2.3).

**Quién puede hacer cada cosa:** igual que hoy. Los permisos se mudan con sus mismos nombres y lo que
incluyen. Lo que podría agrandarlos sin querer se cierra en el contrato:

- `amend.includes` acepta solo permisos de la aplicación: un permiso de Zócalo no puede pasar a incluir
  otro de Zócalo.
- `hideOnSignOut` es obligatorio en cada permiso, así ninguno nuevo queda visible debajo de la entrada por
  olvido.

Las dos cosas tienen su prueba en Zócalo, y Ferrebress fija las suyas (8.2). Una extensión suma sus
permisos por el mismo contrato. Sin la extensión instalada, sus rutas no existen.

**Qué entra de afuera, y cómo se valida.** Lo nuevo es **el código de Zócalo**, que corre con todos los
permisos del servidor y de la aplicación. La cadena:

- **Qué código es.** Lo fija el commit del submódulo, guardado en el historial de Ferrebress. No hay nada
  publicado que se pueda cambiar después ni un registro donde confundir nombres: lo que se prueba es
  exactamente lo que se despliega.
- **De dónde sale.** De `main` de Zócalo, en una etiqueta `v*`. Las reglas de Zócalo restringen quién
  crea una etiqueta `v*` y prohíben borrarla o moverla, y `main` no se fuerza ni se borra (C1).
  `zocalo:use` y el control `zocalo` lo comprueban en cada subida (6.3). Ferrebress protege igual su
  `main` (C2).
- **Quién lo cambia.** Quien puede subir a `main` de Zócalo, que son las mismas personas que suben a
  Ferrebress. Lo cubren la revisión del código de cada versión que Ferrebress toma, y que producción sale
  solo cuando Carlos lo pide.
- **Sus dependencias.** Están en el lockfile de Ferrebress, con versión exacta y su suma. `pnpm audit` de
  Ferrebress las ve directo. Las herramientas no llegan a producción: la imagen instala con `--prod`, así
  `pnpm audit --prod` sigue mirando solo lo que corre.
- **Ningún código corre al instalar** más allá de los que hoy permite `onlyBuiltDependencies`.
- **Los puntos con nombre** son código de la aplicación, que se importa al armarla. La marca se valida al
  llenarse (2.3), así un nombre no puede armar una cabecera inválida ni una clave que pise otra.
- **El kit en la maqueta:** `pnpm kit` copia solo archivos de `zocalo/kit/`, comparando rutas reales, y
  solo adentro de `docs/design/mockups/v15/` (4.2).

**Las extensiones.** Su código llega aparte de las imágenes (sección 7):

- **Hasta la tienda, sale por la misma cadena que las imágenes:** se arma en `deploy.yml` con el mismo
  commit, va en la imagen `extensions` de GHCR y `deploy.sh` la fija por su huella.
- **Al cargar, el servidor controla en cada archivo su suma y que la versión sea la del núcleo.** Eso
  encuentra un paquete dañado o de otra versión, no a alguien que puede escribir en el volumen. Por eso:
  - solo `extensions-install` escribe en los volúmenes;
  - el servidor los monta de solo lectura;
  - Caddy sirve solo las carpetas `app/`, nunca el fuente del servidor de una extensión.
- **Con la tienda**, cada paquete llega firmado con la clave de Ferrebress, y el servidor verifica la firma
  antes de instalar (ADR-021).
- **La lista de las extensiones instaladas se contesta sin sesión.** Dice solo los `id`, que no tienen
  nada del negocio.

**Qué secretos usa:** ninguno nuevo. El submódulo se baja sin token, porque Zócalo es público. Subir a
Zócalo usa las mismas credenciales que subir a Ferrebress.

**Qué no debe estar en el repositorio de Zócalo**, que es público como Ferrebress:

- `.env` con valores;
- datos de prueba que nombren a alguien real;
- dominios, IP o correos reales: las pruebas usan `example.com` y `192.0.2.x`;
- archivos de otra aplicación;
- cualquier palabra o archivo de Ferrebress.

Lo controlan `secrets` en Zócalo y el control de las palabras en Ferrebress. Cada cosa de terceros que
está en el kit va con su licencia: Kanit y Manrope, OFL; los íconos, ISC.

**Qué queda en la auditoría:** lo mismo que hoy, con los mismos tipos. Sacar una versión y pasar de
versión quedan en los commits y en las etiquetas.

## 10. Metas de performance

| Qué | Meta | Cómo se mide |
|---|---|---|
| El arranque de la aplicación | El mismo tope de hoy, sumando el núcleo y las entradas de las extensiones instaladas | `pnpm boot` en Ferrebress |
| El arranque del servidor con las seis extensiones | Hasta 1 s más que hoy | El arranque de las e2e, en la tarea 15 |
| La imagen del servidor | Hasta 5 MB más que hoy. Las dependencias de la aplicación entran, y el código de las extensiones sale | `docker image inspect` en las tareas 15 y 16 |
| `pnpm check` de Ferrebress | No más lento que hoy, sin contar las e2e de Zócalo, que suman sus minutos | Lo que tarda en Actions antes y después |
| Pasar de versión (`zocalo:use`) | Hasta 1 min, sin contar `pnpm check` | A mano, en la tarea 3 |
| Respuestas de la API, consultas por pedido | Iguales: el código es el mismo | Las pruebas de rendimiento de hoy |

## 11. Tareas

Van en orden, y cada una deja **`pnpm check` y las e2e verdes en los repositorios que toca**, y Ferrebress
desplegado en pruebas sin cambios visibles. El orden:

1. el camino del submódulo, con lo que menos riesgo tiene: el kit;
2. separar **adentro de Ferrebress**, donde cada punto y cada extensión se prueban con todo andando;
3. mudar el código, de abajo hacia arriba, así lo que se muda nunca necesita algo que todavía no se mudó;
4. sacar las extensiones de las imágenes.

En Zócalo, cada tarea dice lo que todavía no se puede controlar.

**Lo que hace Carlos en GitHub** (el agente le dice dónde está cada cosa):

| # | Qué | Antes de |
|---|---|---|
| C1 `[carlos]` | En Zócalo, dos conjuntos de reglas:<ul><li>para `main`: sin forzar y sin borrar;</li><li>para las etiquetas `v*`: las crea solo él (con la identidad con la que sube el agente), y nadie las borra ni las mueve, sin excepciones.</li></ul> | Tarea 1 |
| C2 `[carlos]` | En Ferrebress, un conjunto de reglas para `main`: sin forzar y sin borrar | Tarea 1 |
| C3 `[carlos]` | Sumar Zócalo a los repositorios del entorno de la nube de Ferrebress, con permiso de subir, así una sesión baja el submódulo y sube a Zócalo desde ahí | Tarea 1 |

**Las tareas del agente:**

| # | Repositorio | Qué | Depende de | Tarea del plan |
|---|---|---|---|---|
| 1 | Los dos | Ver abajo | La aprobación de este diseño; C1, C2 y C3 | T149 / T004 |
| 2 | Zócalo | Ver abajo | 1 | T147 / T002 |
| 3 | Ferrebress | Ver abajo | 2 | T147 |
| 4 | Ferrebress | El límite, controlado: una regla de dependency-cruiser que impide que las carpetas que van a Zócalo (2.2) importen las de Ferrebress, y el control de las palabras del rubro (8.1) sobre esas carpetas. Los dos tienen su lista de pendientes, que es lo de 2.4 | 3 | T149 |
| 5 | Ferrebress | La forma de los puntos (`Register`, llenar una vez, cortar si se lee antes) y la marca entera: el contrato con su validación, los textos, el logo en las vistas, `lockName`, los temporales, los manifiestos y el `id` del service worker por `define`. Además, `fake-indexeddb` sin rango | 4 | T149 |
| 6 | Ferrebress | Los permisos (`hideOnSignOut`, `icon`, `amend` solo con permisos de la aplicación), los roles fijos y sus pruebas | 5 | T149 |
| 7 | Ferrebress | Ver abajo | 6 | T149 |
| 8 | Ferrebress | Los tipos de Quién hizo qué, los íconos y los tipos de anomalía | 6 | T149 |
| 9 | Ferrebress | El menú y sus números, las pantallas, lo que va encima del marco, al arrancar y la entrada: `startApp(app)` y el `main.ts` de Ferrebress. `app/testing/menu.ts` queda de Ferrebress | 7, 8 | T149 |
| 10 | Ferrebress | Ver abajo | 9 | T149 |
| 11 | Ferrebress | Las extensiones adentro de Ferrebress (7.2): el contrato `Extension`, la carpeta `extensions/`, la lista de las instaladas (`extensions/installed.ts`, con las seis) y las reglas de los `import`. Se parten «Atajos de teclado» y «Configuración completa» (7.6), con la prueba del núcleo solo | 10 | T149 |
| 12 | Ferrebress | Se parten «Espejo» y «Sin conexión» (7.6) | 11 | T149 |
| 13 | Ferrebress | Se parten «Usuarios completo» y «Administración completa» (7.6). La lista de pendientes de la tarea 4 queda vacía | 12 | T149 |
| 14 | Los dos | Ver abajo | 13 | T149 / T004 |
| 15 | Los dos | Ver abajo | 14 | T149 / T004 |
| 16 | Los dos | Ver abajo | 15 | T149 / T004 |
| 17 | Ferrebress | Las extensiones fuera de las imágenes (7.3 a 7.5): ver abajo | 16 | T149 |
| 18 | Ferrebress | El control de las palabras sobre el submódulo, con la lista de pendientes vacía. Se comprueba la licencia de la letra de Google y se decide si va al kit | 16 | T149 |
| 19 | Zócalo | La aplicación de ejemplo completa (`notes` y `note-colors`), las pruebas del núcleo solo, con todas y con cada extensión, y las e2e y las de campo con su armado. El visor de Zócalo con las pruebas de campo. Etiqueta `v0.6.0` | 17 | T149 / T004 |
| 20 | Ferrebress | Las e2e de Zócalo desde el submódulo y la nueva de «Ver costos» (8.2). Se borran las que se mudaron, y el visor deja de armar las pruebas de campo. Pasa a `v0.6.0` | 19 | T149 |
| 21 | Los dos | Ver abajo | 20 | T149 / T004 |

Lo que hacen las tareas que en la tabla dicen «Ver abajo»:

- **1. El submódulo.**
  - **En Zócalo:**
    - el `package.json` del paquete: el nombre, `0.1.0`, `exports` al fuente, las dependencias exactas
      y sin licencia;
    - `pnpm check` con `links` y `secrets`;
    - `check.yml`;
    - la etiqueta `v0.1.0`.
  - **En Ferrebress:**
    - el submódulo en `zocalo/`;
    - `zocalo` en el espacio de trabajo, sin `zocalo/example`;
    - `submodules: true` en los tres flujos;
    - los Dockerfile copian `zocalo/package.json`;
    - `zocalo.config.ts`;
    - `pnpm zocalo:use` y el control `zocalo`, sin las palabras;
    - `submodule.recurse` en la preparación de la nube.
  - **Se comprueba** que una sesión en la nube baja el submódulo y sube a Zócalo.
- **2. El kit en Zócalo (sección 4):**
  - `kit/common/` genérico, con las licencias de las letras;
  - las maquetas de las pantallas de Zócalo, sin los guiones ni los estilos de la ferretería y con
    correos de `example.com`;
  - el muestrario de paletas, `app.js` y `example/`;
  - `frame.js` y `phone-frame.js` leen de `app.js` la marca, el menú, las pantallas listas y los guiones;
  - el visor de Zócalo en su GitHub Pages;
  - `zocalo kit`;
  - la etiqueta `v0.2.0`.
- **3. Ferrebress toma el kit del submódulo:**
  - pasa a `v0.2.0` con `zocalo:use`;
  - el `app.js` de Ferrebress y su `common/` propio;
  - `pnpm kit` en `mockups.yml`, sin instalar dependencias;
  - los 37 enlaces de los capítulos a pantallas de Zócalo pasan a nombrar su capítulo;
  - se borran el kit genérico y las maquetas de Zócalo de `v15/`.

  Carlos ve el visor publicado igual que antes.
- **7. Los ajustes:**
  - los ajustes para todos, con `core`, `audit` y `confirm`;
  - las pantallas que suman a Administración;
  - «Los formatos»;
  - los códigos de error por módulo;
  - el número del contrato partido en dos;
  - se borran las migraciones 002 y 003, con el paso de una vez en la base de pruebas.
- **10. El servidor:**
  - `createZocaloModules`, `startServer(app)` y `extension?` en `ServerModule`;
  - los ayudantes de prueba con los módulos como parámetro;
  - la tabla de permisos de las rutas, partida;
  - los tipos de las tablas, con `overrides`;
  - los controles leen `zocalo.config.ts`;
  - `zocaloVite`;
  - el Caddyfile, partido en la base y lo de Ferrebress;
  - se saca el paso de una vez de la tarea 7.
- **14. Se muda lo compartido.**
  - **Se muda:** `src/shared/` genérico y la base de configuración (`config/`) y de los controles. Nace el
    esqueleto de la aplicación de ejemplo (sección 5), con los puntos de lo que se muda.
  - **Desde acá, Zócalo corre:** `types`, `lint`, `imports` y `test` sobre lo que tiene. Todavía no corre
    `boot`, `screens` ni las e2e, porque no hay aplicación que armar.
  - **Al final:** la etiqueta `v0.3.0`, y Ferrebress pasa a usarla.
- **15. Se muda el servidor.**
  - **Se muda:** la plataforma, los módulos de Zócalo, sus migraciones, `server/testing`, la parte del
    servidor de las seis extensiones (a `zocalo/extensions/`) y las herramientas de la base. El ejemplo
    suma sus puntos del servidor.
  - **En Ferrebress:** la entrada de `images`, el `command` del compose y los Dockerfile con lo que copian
    de Zócalo.
  - **Al final:** la etiqueta `v0.4.0`. Ferrebress se despliega en pruebas, se mide la imagen y Carlos no
    ve diferencias.
- **16. Se muda la aplicación.**
  - **Se muda:** la plataforma, el shell, los módulos, la vista básica, `sw.ts`, la página del botón de
    Google, el preset de Vite, `app/testing` y la parte de la aplicación de las seis extensiones. El
    ejemplo suma sus puntos de la aplicación.
  - **En Zócalo:** se prende `boot` y `screens`.
  - **Al final:** la etiqueta `v0.5.0`.
- **17. Las extensiones fuera de las imágenes.**
  - **En Zócalo:** las entradas por extensión y el reparto de trozos del preset, `zocalo extensions pack`,
    la carga desde la carpeta en `startServer` y `startApp`, y el control `core-only`. Etiqueta `v0.5.1`.
  - **En Ferrebress:**
    - `deploy/extensions.json`;
    - la imagen `extensions`;
    - el servicio `extensions-install` y los dos volúmenes;
    - Caddy sirve `/extensions/`;
    - el control sobre las imágenes en `deploy.yml`;
    - se borra `extensions/installed.ts`.
  - **Al final:** se despliega en pruebas y Carlos no ve diferencias.
- **21. Los documentos y las revisiones.**
  - **Los documentos:**
    - las arquitecturas;
    - la sección «Los puntos del código» de Zócalo y los puntos nuevos en su índice de capítulos;
    - los ADR de la sección 12;
    - los planes, con T147, T149, T002 y T004 cerradas;
    - la entrega de la tienda, que suma la firma, el catálogo y la pantalla sobre lo de la sección 7.
  - **Las revisiones:** las de código y de seguridad de la entrega.

**Del 4 al 13 no sale ninguna versión de Zócalo:** es Ferrebress ordenándose adentro, y cada paso se prueba
entero. **Del 14 al 17**, cada paso es un par de commits (Zócalo, con su etiqueta, y Ferrebress, que mueve
el submódulo), probados antes juntos en el submódulo (6.2). **El código se copia, sin su historia:** el
commit de la mudanza en Zócalo nombra el commit de Ferrebress de donde viene.

**Queda para la entrega de la tienda** (Zócalo 07, Ferrebress 18):

- firmar los paquetes con la clave de Ferrebress;
- el catálogo de Ferrebress;
- instalar y desinstalar desde la pantalla, reiniciando el servidor;
- «Para vos» por persona;
- la licencia.

La tienda llena los mismos volúmenes que hoy llena `extensions-install` (7.5).

## 12. Los ADR que hacen falta

| Repositorio | ADR | Decisión propuesta |
|---|---|---|
| Zócalo | Nuevo: la forma del paquete y el submódulo | <ul><li>Un solo paquete del espacio de trabajo, con subrutas que exportan solo lo que la aplicación usa y apuntan al fuente.</li><li>Dependencias que corren, Preact como par y las herramientas como `devDependencies`.</li><li>Cada aplicación lo tiene como submódulo, fijado en una etiqueta anotada `v0.x.y` de `main`, y lo prueba ahí mismo.</li><li>Las etiquetas no se mueven ni se borran.</li><li>Cómo se suma npm después.</li></ul> |
| Zócalo | Nuevo: los puntos con nombre en el código | <ul><li>Registros que la aplicación y las extensiones instaladas llenan una vez al arrancar (`startServer`, `startApp` y lo compartido), tipados con la interfaz `Register`.</li><li>Cortan si se leen antes de llenarse o se llenan dos veces.</li><li>De dónde saca sus puntos cada entrada.</li><li>La lista de los puntos del código.</li><li>La marca validada, `amend` y `hideOnSignOut`.</li></ul> |
| Zócalo | Nuevo: las extensiones en el código | <ul><li>Una carpeta por extensión, fuera del núcleo, con su contrato, y la carpeta con el mismo `id` en la aplicación.</li><li>Quién importa a quién.</li><li>El armado de un solo Vite con un reparto por extensión.</li><li>El paquete de cada extensión y su `extension.json`.</li><li>La carga desde la carpeta de la instalación, y Caddy que sirve solo `app/`.</li><li>El control `core-only`.</li><li>Lo que suma la tienda.</li></ul>Completa el ADR-021 |
| Zócalo | Nuevo: el kit y la aplicación de ejemplo | <ul><li>El kit con la forma de la maqueta.</li><li>`app.js` como el punto de la maqueta.</li><li>`pnpm kit`, que copia desde el submódulo sin tapar y sin entrar en los commits.</li><li>La aplicación de ejemplo, que nace como esqueleto, llena cada punto y prueba el núcleo solo, con todas y con cada extensión.</li></ul> |
| Zócalo | Cambia el ADR-020 | La parte general de una capa vive en `src/<capa>/` del paquete, no en `packages/`. El teclado es de la extensión «Atajos de teclado» |
| Zócalo | Cambia el ADR-016 | Los controles son del paquete y leen la configuración de la aplicación. Se suma `core-only` |
| Ferrebress | Nuevo, ADR-026: cómo toma Ferrebress a Zócalo | <ul><li>El submódulo en `zocalo/`, con `submodule.recurse`.</li><li>`zocalo:use` y el control `zocalo` en cada `pnpm check`.</li><li>Un cambio que toca los dos, probado en el submódulo y con la etiqueta antes de mover.</li><li>Un solo lockfile.</li><li>Las e2e de Zócalo desde el submódulo.</li><li>El control de las palabras del rubro.</li></ul> |
| Ferrebress | Cambia el ADR-024 | <ul><li>Lo de Ferrebress para cada extensión de Zócalo, en `extensions/<id>/`.</li><li>Hasta la tienda, `deploy/extensions.json`, la imagen `extensions` y el servicio que la instala.</li></ul> |
| Ferrebress | Cambian el ADR-014, el ADR-016 y el ADR-020 | <ul><li>Las imágenes, solo con el núcleo, y los volúmenes de las extensiones.</li><li>La vuelta atrás con `deploy.sh <sha>`.</li><li>Los controles, que vienen de Zócalo.</li><li>El teclado y las capas, en Zócalo.</li></ul> |

## 13. Lo que se tomó de las revisiones y lo que no

**Se tomó todo** lo bloqueante, lo importante, lo alto y lo medio, y casi todas las mejoras y los bajos.
Con el submódulo, varios hallazgos dejaron de aplicar, porque ya no hay paquete publicado: la tabla lo
dice en cada uno.

| Revisión | Hallazgo | Dónde quedó |
|---|---|---|
| Diseño | B1, las herramientas en la imagen | 3.2: son `devDependencies` de Zócalo, y la imagen instala con `--prod` |
| Diseño | B2, el espacio de trabajo y lo publicado | Ya no hay dos formas: se prueba y se despliega el mismo fuente (3.2) |
| Diseño | B3, las tareas | El esqueleto del ejemplo en la tarea 14; lo que Zócalo no controla en cada tarea; `mockups.yml` corre al mover el submódulo |
| Diseño | B4, las palabras del rubro | 8.1 |
| Diseño | I1, la marca, e I2, las entradas | 2.3 y 2.4 |
| Diseño | I3, el número del contrato | 2.3 y 3.6 |
| Diseño | I4, los cortes que faltaban | 2.2, 2.3 y 2.4 |
| Diseño | I5, las migraciones | 3.5 |
| Diseño | I6, el kit, e I7, `pnpm kit` | 4.1 y 4.2 |
| Diseño | I8, el espacio de trabajo | 6.1 y 6.2, y el control `zocalo` desde la tarea 1 |
| Diseño | I9, el acceso al registro | Dejó de aplicar: no hay registro ni token (6.4) |
| Diseño | I10, las e2e | 5 y 8.2 |
| Diseño | I11, la extensión de cada módulo | La sección 7 entera |
| Diseño | Mejoras 1 a 12 | 3.2, 8.1 (sin `neutral`), 10, 2.3 (`hideOnSignOut`), 4.1, 9, 8.2, 6.3, 6.5 y 2.4 |
| Seguridad | 1, el trabajo que publica, y 10, los permisos de la atestación | Dejaron de aplicar: no se publica nada. El código lo fija el commit del submódulo (9) |
| Seguridad | 2, verificar antes y siempre | `zocalo:use` y el control `zocalo` en cada `pnpm check` (6.3), sin `postinstall` (4.2) |
| Seguridad | 3, las etiquetas y `main` | C1, C2 y 6.3 |
| Seguridad | 4, el token en el armado; 7, el nombre en npmjs; y 8, los tokens de lectura | Dejaron de aplicar: no hay token ni registro |
| Seguridad | 5, las migraciones | 3.5 |
| Seguridad | 6, `amend` y lo privado | 2.3 y 9 |
| Seguridad | 9, lo que no sale en el paquete | Pasa a ser lo que no está en el repositorio público de Zócalo (9) y lo que no está en las imágenes (6.5 y 7.3) |
| Seguridad | 11, la marca, y 12, los ajustes sin secretos | 2.3 |
| Seguridad | 13, los visores en el mismo origen, y 14, la vuelta atrás | 6.5 |
| Seguridad | 15, los rangos y los enlaces | 3.2, 4.2 y el control `zocalo` |

**Lo que no se tomó, o se tomó de otra forma:**

- **El `.gitignore` con una línea fija** (diseño, I7). En su lugar, `pnpm kit` anota lo copiado en
  `.git/info/exclude`. Una línea fija tendría que ignorar carpetas que se mezclan con las de Ferrebress; el
  archivo local no cambia nada del repositorio y sirve igual.
- **Un segundo paquete de herramientas** (diseño, B1). Con el submódulo no hace falta: las herramientas
  son `devDependencies` de Zócalo y no llegan a la imagen.
- **Correr `pnpm kit` en `check.yml` antes de `links`** (diseño, I7). No hace falta, porque los capítulos
  dejan de enlazar las pantallas de Zócalo.
- **La red cerrada para correr las herramientas** (seguridad, 1). Ya no hay un trabajo que publique al
  lado de las herramientas.

## Preguntas para Carlos

Nada.
