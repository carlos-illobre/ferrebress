# Diseño técnico · El armado (`src/*/assembly/`)

La forma de los archivos donde la ferretería junta lo que registra cada módulo: el catálogo de
permisos, los roles fijos, las letras de la cabecera, los módulos del servidor con sus puertos y
registros, el menú y lo que vende la entrada. Cumple lo que fijan la arquitectura («Los registros»,
«Lo que cruza entre módulos») y [ADR-028](../adr/ADR-028-module-contract.md); la decisión de cómo se
juntan está en [ADR-042](../adr/ADR-042-explicit-assembly-lists.md). **Qué registra cada módulo** lo
dice el diseño de cada uno, en su «Lo que ofrezco»; este diseño fija solo la forma.

**Lo que ya existe y se conserva:** `src/server/modules.ts` (`createModules`, que conecta los módulos a
mano) pasa a `src/server/assembly/modules.ts` sin cambiar cómo se conecta; las capas enchufables
(`src/app/keyboard/*`, ADR-020) siguen encontrándose solas con un glob.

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
| `permissions.ts` | `catalog` | `createPermissionCatalog(defs, { groupOrder, extends })` sobre `PermissionDef` (arquitectura) | Cada módulo, su `src/shared/contracts/permissions/<module>.ts`; el orden de los grupos es de la ferretería (users.md § 25.3) |
| `roles.ts` | `fixedRoles`, `soleSuperadminNote` | `{ key, name, description, permissions: PermissionId[] }[]` y un `Text` | La ferretería: Vendedor (02 · R8.2) y el texto del único Superadministrador (02 · R7.4). `superadmin` y `admin` los pone `users` |
| `settings.ts` | `settings` | `SettingDef[]` (arquitectura) | Cada módulo, su `src/shared/contracts/settings/<module>.ts` (G2 fija el resto) |
| `anomalies.ts` | `anomalyTypes` | `AnomalyTypeDef[]` (arquitectura) | Cada módulo, su `src/shared/contracts/anomalies/<module>.ts` (G2) |
| `header-fields.ts` | `headerFields` | `{ letter, owner, need }[]`: las letras de la cabecera de la ferretería (frame.md § 5) | La ferretería; las genéricas (`v`, `t`, `e`, `p`, `a`, `h`, `l`, `k`, `n`, `m`, `w`, ADR-033) en `src/shared/contracts/header/header-fields.ts` |

Cada archivo es **una lista escrita a mano** de lo que importa (ADR-042): el orden de la lista es el
orden en que se muestra (los grupos de permisos, los roles al autorizar).

```ts
// src/shared/assembly/permissions.ts (de la ferretería)
import { createPermissionCatalog } from '../contracts/permissions/catalog.ts';
import { users } from '../contracts/permissions/users.ts';
import { sales } from '../contracts/permissions/sales.ts';
// … un import por módulo, en el orden de los grupos de 02 · E66
export const catalog = createPermissionCatalog([...users, ...sales /* … */], {
  groupOrder: ['users', 'sales', 'catalog', 'stock', 'purchases', 'customers', 'cash',
    'business', 'tickets', 'processes', 'offline', 'administration', 'settings', 'mcp'],
});
```

### 3.2. `src/server/assembly/`

| Archivo | Qué exporta | Qué hace |
|---|---|---|
| `modules.ts` | `createModules(platform)` | Crea los módulos en el orden de la arquitectura (1 `users` … 12, después los de la ferretería), le pasa a cada uno las fachadas de los anteriores, llena los puertos hacia adelante y llama a `register` de cada uno |
| `boot.ts` | `boot(modules)` | Lo que corre al arrancar, en orden: las migraciones, el arranque de los roles fijos (users.md § 25.3) con `catalog` y `fixedRoles`, y el control de los registros (§ 4) |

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

## 4. El control al arrancar

Una sola función por lado, `checkRegistries(...)`, que corre en el arranque y en una prueba:

- **Permisos:** lo de ADR-027 (identificadores repetidos, inclusiones que no existen, ciclos, un
  permiso sin `superadmin` que incluye uno con `superadmin`), y que todo `need` de cualquier registro
  nombre un permiso del catálogo.
- **Roles fijos:** cada permiso que nombran existe; ninguno es `superadmin` (salvo el Superadministrador,
  que los tiene todos).
- **Cabecera:** ninguna letra repetida entre las genéricas y las de la ferretería; ninguna reservada
  (`v`, `t`, `e`, `p`) usada por un módulo.
- **Menú:** lo de frame.md § 7.1 (identificadores y direcciones únicos, `pinnedBeside` que existe).
- **Lugares:** ninguno registrado en un lugar que nadie ofrece (frame.md § 7.12).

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
  ferretería, y que algo que no sea un `main.ts` o una prueba importe `assembly/`.

## 7. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «El marco, el arranque y los atajos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- El armado y el control, en menos de 50 ms al arrancar el servidor con 300 permisos y 30 módulos.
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
