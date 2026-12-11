# Diseño técnico · El armado (`src/*/assembly/`)

La forma de los archivos donde la ferretería junta lo que registra cada módulo: el catálogo de
permisos, los roles fijos, las letras de la cabecera, los módulos del servidor con sus puertos y
registros, el menú y lo que vende la entrada. Cumple lo que fijan la arquitectura («Los registros»,
«Lo que cruza entre módulos») y [ADR-028](../adr/ADR-028-module-contract.md); la decisión de cómo se
juntan está en [ADR-042](../adr/ADR-042-explicit-assembly-lists.md). **Qué registra cada módulo** lo
dice el diseño de cada uno, en su «Lo que ofrezco»; este diseño fija solo la forma.

**Lo que se conserva:** `createModules`, que conecta los módulos a mano, está en
`src/server/assembly/modules.ts`; las capas enchufables (`src/app/keyboard/*`, ADR-020) siguen
encontrándose solas con un glob.

## 1. Qué resuelve

- **Que lo genérico no nombre a la ferretería** (ADR-025, T152): los módulos genéricos declaran lo suyo y
  ofrecen dónde registrar; solo `assembly/` y los `main.ts` conocen la lista de módulos.
- **Que todo registro se controle al arrancar,** con una prueba que lo arranca: identificadores
  repetidos, permisos que no existen, letras de la cabecera repetidas, lugares que nadie ofrece.
- **Ningún escenario propio:** cada registro lo prueba su dueño. Lo que este diseño cubre lo prueban las
  pruebas del armado (§ 7).

## 2. Entidades

Ninguna. Son archivos de TypeScript, sin estado.

## 3. Los tres `assembly/`

### 3.1. `src/shared/assembly/` (lo usan los dos `main.ts`)

| Archivo | Qué exporta | Forma | Quién aporta |
|---|---|---|---|
| `permissions.ts` | `catalog`, `PermissionId` | `createPermissionCatalog(defs, { groups, extends })` sobre `PermissionDef` (arquitectura) y `PermissionGroupDef { id, name, detail? }` | Cada módulo, su `src/shared/contracts/permissions/<module>.ts`, con los grupos de los que es dueño; el orden de los grupos es de la ferretería (users.md § 25.3) |
| `roles.ts` | `fixedRoles`, `soleSuperadminNote` | `{ key, name, description, permissions: PermissionId[] }[]` y un `Text` | La ferretería: Vendedor (02 · R8.2) y el texto del único Superadministrador (02 · R7.4). `superadmin` y `admin` los pone `users` |
| `settings.ts` | `settings` | `SettingDef[]` (arquitectura) | Cada módulo, su `src/shared/contracts/settings/<module>.ts` (G2 fija el resto) |
| `anomalies.ts` | `anomalyTypes` | `AnomalyTypeDef[]` (arquitectura) | Cada módulo, su `src/shared/contracts/anomalies/<module>.ts` (G2) |
| `header-fields.ts` | `headerFields` | `{ letter, owner, need }[]`: las letras de la cabecera de la ferretería (frame.md § 5) | La ferretería; las genéricas (`v`, `t`, `e`, `p`, `a`, `h`, `l`, `k`, `n`, `m`, `w`, ADR-033) en `src/shared/contracts/header/header-fields.ts` |

Cada archivo es **una lista escrita a mano** de lo que importa (ADR-042): el orden de la lista es el
orden en que se muestra (los grupos de permisos, los roles al autorizar).

```ts
// src/shared/assembly/permissions.ts (de la ferretería)
import { createPermissionCatalog } from '../contracts/permissions/permission-catalog/create-permission-catalog.ts';
import { usersGroup, usersPermissions } from '../contracts/permissions/users.ts';
import { salesGroup, salesPermissions } from '../contracts/permissions/sales.ts';
// … un import por módulo
export const catalog = createPermissionCatalog([...usersPermissions, ...salesPermissions /* … */], {
  groups: [usersGroup, salesGroup /* … en el orden de 02 · E66 */],
  order: { catalog: ['price-lists.costs', /* … */], administration: ['settings.change', /* … */] },
  extends: { 'audit-log.view': ['price-lists.costs'] }, // hasta E1a.23
});
```

- **Los grupos** los declara, con su nombre, el módulo que es su dueño, en su archivo de permisos
  (`usersGroup`): Caja y Negocio, `business-overview`; Catálogo, `catalog`; Depósito, `stock`;
  Configuración, `device-settings`. Un módulo suma permisos al grupo de otro con solo nombrarlo (las
  listas, los conteos, la IA, el certificado de ARCA). `detail` es la línea que acompaña al grupo en la
  pantalla del rol, con el texto de la maqueta (`people.js`); la de Configuración y la de Conectar una IA,
  que la maqueta no tiene, la dice `02-users/screens.md`.
- **El orden dentro de cada grupo** es el de 02 · R7.1 y la maqueta: el de la lista de permisos, salvo en
  los grupos a los que suman varios módulos (Catálogo y Administración), cuyo orden da `order`, que nombra
  una vez a cada permiso del grupo (si no, falla al arrancar).
- **`createPermissionCatalog`** está en `permissions/permission-catalog/`, aparte de los archivos de cada
  módulo (`permissions/catalog.ts` es el del módulo `catalog`). Devuelve los grupos, los permisos ya
  cerrados (`includes`, directo y encadenado), `isPermission`, `permissionOf` y `withIncluded`.
- **`extends`** suma una inclusión a un permiso de otro módulo. Hoy hay una sola, que es transitoria:
  `audit-log.view` sigue incluyendo `price-lists.costs` hasta que E1a.23 ponga `shownWith` en Quién hizo
  qué.

**Cómo le llega a lo genérico** (E1a.41, T152): ningún módulo importa `src/shared/assembly/`. Lo genérico
lee el catálogo de `contracts/permissions/permission-catalog/provided-catalog.ts` (`catalog`,
`PermissionId`), los ajustes de `contracts/settings/setting-registry/provided-settings.ts` (`settings`,
`SettingKey`) y, en la aplicación, Usuarios lee el texto del único Superadministrador de su
`fixed-roles.ts`; cada uno es un `provided()` (`src/shared/provided/`) que falla con su nombre si se lee
antes de que llegue. `src/shared/assembly/provide.ts` da los dos primeros y `src/app/assembly/provide.ts`
le suma el texto; el `main.ts` de cada lado importa el suyo primero, sin nombres: así corre antes que
cualquier módulo, también los que los leen al cargarse (los contratos de los roles y de los ajustes). Las
pruebas lo importan desde su `testing/setup.ts`. Los tipos llegan igual: los
identificadores de los permisos y los ajustes los suma `provide.ts` con `declare module` a
`ProvidedPermissions` y `ProvidedSettings`; sin el armado, son cualquier texto.

### 3.2. `src/server/assembly/`

| Archivo | Qué exporta | Qué hace |
|---|---|---|
| `modules.ts` | `createModules(options)` | Crea los módulos en el orden de la arquitectura (1 `users` … 12, después los de la ferretería), le pasa a cada uno las fachadas de los anteriores y llena los puertos hacia adelante cuando ya existe quien los llena. Devuelve los módulos en ese orden, los puertos, lo que junta lo compartido (`registries`: `catalog`, `fixedRoles`, `headerFields`) y las fachadas que usan las pruebas |
| `ports.ts` | `createPorts()` | Cada puerto hacia adelante, con su nombre, el módulo que lo pide y el que lo llena; `unfilled()` dice los que quedaron sin llenar |
| `check.ts` | `checkRegistries(...)` | El control del servidor (§ 4) |
| `table-types.ts`, `db-types.ts` | `writeTableTypes`, `findStaleTableTypes` | Los tipos de las tablas desde las migraciones de todos los módulos (ADR-018): están acá porque recorren la lista de `createModules`; `db-types.ts` es su entrada (`pnpm db:types`) y, como un `main.ts`, importa primero `provide.ts` |
| `boot.ts` | `boot(config, assembled, options)` | Lo que corre al arrancar, en orden: el control de los registros (§ 4), **antes de tocar la base**, así un registro mal escrito no llega a escribir nada; las migraciones y el `register` de cada módulo, en el orden de la lista (`createServer` de `app.ts`); el arranque de los roles fijos (users.md § 25.3) con `catalog` y `fixedRoles`; y, con `E2E_FIRST_ADMIN_EMAIL`, la primera persona de las pruebas de punta a punta. Lo usan `main.ts` y el servidor de las pruebas |

**Cada módulo del servidor exporta, desde su `index.ts`:**

```ts
export const create = (ctx: UsersContext) => facade;          // la fachada, hacia atrás
export const register = (r: ServerRegistries, facade) => {    // lo que pone en los genéricos
  r.header.contribute('a', { need: 'anomalies.review', value: … });
  r.documents.register(…); r.ai.uses.register(…); r.mcp.register(…); r.realtime.topic(…);
};
```

`ServerRegistries` es la unión de los puntos de registro de los genéricos ya creados; un módulo solo
registra en los que existen antes que él o en los de la plataforma.

**Hoy** cada `index.ts` exporta `create(dependencias)`, que devuelve el módulo de la plataforma
(`ServerModule`, con su esquema y su `register(platform)`) y la fachada. Los únicos puntos de registro que
existen son los de la plataforma (la cabecera, el tiempo real, `/api/start`, los permisos, las sesiones),
y cada módulo registra en ellos desde ese `register(platform)`. El `register(r, facade)` aparte llega con
el primer genérico que ofrece un registro a los demás (`documents`, `ai`, `mcp`).

**Los puertos de hoy:** `accessCounts` (lo pide `users`, lo llena `sign-in`), `SettingConfirmations.roundingStep`
e `images` (los pide `administration`, los llena `catalog`) y `costSourceOf` (lo pide `catalog`, lo llena
`price-lists`). Quien pide recibe una función que lee el puerto cuando la usa; el armado lo llena después
de crear al otro.

### 3.3. `src/app/assembly/`

| Archivo | Qué exporta | Forma |
|---|---|---|
| `menu.ts` | `parts` | `MenuPart[]` con sus `MenuTab` (frame.md § 7.1): las seis partes de la ferretería, con Caja `pinnedBeside: 'sell'`. Más lo arma el marco con las opciones de los genéricos |
| `landing.ts` | `landing` | Lo que vende la entrada (sign-in.md § 18.2): `{ promise, features, technical, scene, phoneSubtitle, showcase }` |
| `index.ts` | `assembleApp()` | Junta lo de arriba y lo de `src/shared/assembly/` para `main.ts`: `frame.provideMenu(parts)`, `signIn.provideLanding(landing)`, el catálogo y los roles para `can()` y las pantallas de Usuarios |

- **Las pantallas de cada pestaña** se nombran en `menu.ts` por su `lazy` (un `import()` de la vista del
  módulo), así se bajan al abrirlas.
- **Los lugares con nombre** (`registerSlot`) los registra la vista de cada módulo en su
  `views/v15/<module>/index.ts`, que importa la composición de la vista (`views/v15/index.tsx`): no pasan
  por `assembly/` porque son de la vista (ADR-026).
- **Las capas enchufables** (el teclado, y lo que venga) siguen con su glob en `main.ts` (ADR-020), y
  cada una recibe su `enabled()` (keyboard-shortcuts.md § 7.1; device-link.md § 23.2).

**Lo que el código precisó** (E1a.35):

- **`assembleApp({ checkSlots })`** llama a `assemble({ parts, more, checkSlots, check })`: da el menú con
  `frame.provideMenu` y, con `check` (de arranque, `import.meta.env.DEV`: en desarrollo y en las pruebas),
  corre `checkRegistries` de lo compartido, `checkMenu` con los identificadores del catálogo y el control de
  los lugares de la vista montada (`checkOfferedSlots` de `views/v15/index.tsx`; la vista de hoy no tiene
  lugares). `provideLanding` todavía no existe: `landing.ts` tiene los textos de la maqueta (la promesa, las
  tres funcionalidades y las tres características, cada una con su «?») y E1b.02 le suma la foto y la
  muestra y lo conecta.
- **Más va en `more.ts`,** con todas sus pestañas. Las que todavía no tienen pantalla en la 1.5 van sin
  dirección, con su `need` y su `lazy` que falla si alguien la llama (Usuarios y Roles hasta E1a.39,
  Configuración hasta E1b); al pasar a la 1.5, la pestaña recibe su `path` y su `import()` de la vista.
  Hoy tienen pantalla Quién hizo qué y Administración (`/administration`).
- **La vista que se monta** (`view.ts`, ADR-026): `chooseView(location.search)` guarda `?view=v15` en el
  dispositivo y `?view=basic` lo borra; `viewFor(conSesión)` da la 1.5 solo con sesión, con la elección y
  con el ambiente que guardó el último arranque distinto de producción (sin ninguno guardado, como
  producción). Sin sesión va la de hoy, porque la entrada de la 1.5 llega con E1b; `main.ts` recarga la
  página cuando entrar o salir cambia la vista que va.
- **`main.ts` baja cada vista aparte** (`import()`): las dos hojas definen las mismas variables y no se
  pueden cargar juntas. Con la 1.5, `bootTheme()` corre antes de bajarla. Por eso `pnpm boot` arma con
  `--manifest` y mide la página más lo que baja cada vista al arrancar, con su hoja.
- **`worksOffline`** lo da `useWorksOffline(persona)` de `sign-in` (la opción «Trabajar sin conexión»
  prendida y suya), y `testing`, el ambiente de `useApp()`.

## 4. El control al arrancar

Una sola función por lado, `checkRegistries(...)`, que corre en el arranque y en una prueba. La de lo
compartido (`src/shared/assembly/check.ts`) recibe `{ catalog, fixedRoles, headerFields }` y falla con un
error que nombra el registro y el módulo; la de cada lado le suma lo suyo:

- **Permisos:** lo de ADR-027 (identificadores repetidos, inclusiones que no existen, ciclos, un
  permiso sin `superadmin` que incluye uno con `superadmin`), y que todo `need` de cualquier registro
  nombre un permiso del catálogo.
- **Roles fijos:** cada permiso que nombran existe; ninguno es `superadmin` (salvo el Superadministrador,
  que los tiene todos).
- **Cabecera:** ninguna letra repetida entre las genéricas y las de la ferretería; ninguna reservada
  (`v`, `t`, `e`, `p`) usada por un módulo.
- **Menú:** lo de frame.md § 7.1 (identificadores y direcciones únicos, `pinnedBeside` que existe).
- **Lugares:** ninguno registrado en un lugar que nadie ofrece (frame.md § 7.12).
- **Puertos (solo en el servidor):** ninguno sin llenar; el error dice el puerto, el módulo que lo pide y
  el que lo llena (ADR-028).

En el servidor, un fallo detiene el arranque con el registro y el módulo; en la aplicación, solo en
desarrollo y en las pruebas (en producción ya pasó por la prueba).

## 5. Conexiones, sin conexión y eventos

No aplican: el armado corre una vez, al arrancar, sin red.

## 6. Seguridad

- **El armado no da permisos:** solo junta declaraciones. Lo que una ruta, un tema, un documento o una
  función para una IA conectada pide (su `need`) lo controla quien los saca, como dice la arquitectura.
- **El control de § 4** impide que un registro quede con un `need` que no existe, que el servidor
  tomaría como «sin permiso»: arrancar falla antes.
- **T152:** `pnpm imports` rechaza que un módulo genérico importe `assembly/` o un módulo de la
  ferretería, y que algo que no sea un `main.ts` o una prueba importe `assembly/`. Hoy rige la regla
  `el-armado-solo-desde-main`: nada fuera de `assembly/`, los `main.ts` y `testing/` importa `assembly/`
  (cubre también a lo genérico). La de lo genérico contra los módulos de la ferretería espera a que
  se arregle lo que hoy la rompe (T152, en el plan del proyecto).

## 7. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «El marco, el arranque y los atajos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- El armado y el control, en menos de 50 ms al arrancar el servidor con 300 permisos y 30 módulos. Lo mide
  `assembly/assembly.perf.ts` con `pnpm perf` (mide tiempos de la máquina): los módulos de hoy, y los 30 los
  simulan 30 grupos de permisos con un puerto cada uno.
- En la aplicación, `assembleApp()` no baja ninguna pantalla: solo sus `import()`.

## 8. Lo que ofrezco

- La forma de los tres `assembly/` y de `create` y `register` en cada módulo del servidor.
- `checkRegistries` en cada lado.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **La arquitectura nombra** `boot.ts`, `header-fields.ts`, `landing.ts` e `index.ts` en el árbol, y T152 suma
  las reglas de § 6 ([la arquitectura](../architecture.md), «El código» y «Controles en `pnpm check`»).
- **La forma final de `settings.ts` y `anomalies.ts`** es la de [la arquitectura](../architecture.md), «Los registros», con lo que sumaron
  [administration.md](administration.md), § 13.8 y [anomalies.md](anomalies.md), § 10.
- **Las letras de la cabecera:** las genéricas y las de la ferretería, en [ADR-033](../adr/ADR-033-shared-platform-pieces.md).

## 9. Lo que pido a otros módulos

- **A cada grupo:** qué deja en cada archivo de § 3: resuelto en el «Lo que ofrezco» de cada diseño.
- **A la base:** `boot.ts`, `header-fields.ts`, `landing.ts`, `index.ts` y las reglas de T152: resuelto en
  [la arquitectura](../architecture.md), «El código» y «Controles en `pnpm check`».
- **A `administration` y `anomalies`:** la forma de `settings.ts` y `anomalies.ts`: resuelto en
  [la arquitectura](../architecture.md), «Los registros».

## 10. Tareas

1. **`src/shared/assembly/`** (`permissions.ts` con el orden de los grupos, `roles.ts`, `header-fields.ts`)
   y `checkRegistries` de lo compartido. Depende del catálogo con `Need` (E1a). Código común.
2. **`src/server/assembly/`:** mover `src/server/modules.ts` a `modules.ts`, `create` y `register` en cada
   módulo, `boot.ts` con el arranque de los roles fijos y el control. Depende de 1 y de users.md § 25.11,
   tarea 13.
3. **`src/app/assembly/`** (`menu.ts` con las seis partes, `landing.ts`, `index.ts`) y `main.ts` usándolo.
   Depende de 1 y de frame.md, tarea 2.
4. **Las reglas de T152 en `pnpm imports`** (§ 6). Depende de 2 y 3.
