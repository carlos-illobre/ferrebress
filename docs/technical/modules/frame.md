# Diseño técnico · 00 · El marco de la 1.5 (`frame`)

Cómo se construye el marco de la versión 1.5: el menú y sus pestañas, «Más», los números, el ojo, la
tarjeta de la conexión, «Sin permiso» y «Ya no tenés permiso», los avisos del marco, el sol y la luna,
la cinta del ambiente de pruebas, los formatos y lo privado de la captura; y los lugares con nombre
(`slots/`) donde un módulo pone algo en la pantalla de otro. Implementa el
[capítulo 00 de Ferrebress](../../chapters/00-app/rules.md) sobre el
[capítulo 00](../../chapters/00-app/rules.md),
con la maqueta 1.5 (el kit, `docs/design/mockups/v15/common/`, y `desktop/soon/` y `phone/soon/`).
Además tiene las tareas del código común de la base que no son de ningún módulo (§ 12, tareas 14 a 16): las
piezas comunes del servidor del [ADR-033](../adr/ADR-033-shared-platform-pieces.md), los estilos de la 1.5 y
las piezas del kit.

Lo que este diseño **no** cubre, y dónde está: el teclado (las dos capas, el mapa y los atajos de
arranque del marco) en [keyboard-shortcuts.md](keyboard-shortcuts.md); el manual en
[manual.md](manual.md); las paletas y lo que elige la persona en [device-settings.md](device-settings.md);
lo pendiente sin conexión en `offline.md` (G7); el indicador del vínculo en
[device-link.md](device-link.md); los archivos que juntan los registros en [assembly.md](assembly.md).

**Lo que ya existe y se conserva:** la lógica del marco de hoy (`src/app/modules/frame/`: la versión
nueva, «Algo salió mal», el trabajo a medio hacer, «Sin permiso», el lector y la foto para la
computadora) sigue igual; cambia de dónde salen las partes (de un registro, no de `menu.ts`), suma lo
de la 1.5 y se dibuja en `views/v15/frame/` ([ADR-026](../adr/ADR-026-view-v15.md)).

## 1. Qué resuelve

| Reglas | Escenarios | Dónde |
|---|---|---|
| 00 · R1.1 a R1.8, R1.11, R12.1 | 00 · E01, E01b, E57, E61, E63, E91, E92, E133, E01d, E02, E02b, E03, E03b, E04, E58 | § 7.1, § 7.2 |
| 00 · R1.9, R4.3 | 00 · E01c, E59 | § 5, § 7.3 |
| 00 · R1.12 | 00 · E60 | § 7.6 (la pieza); la pantalla la prueba su dueño (§ 11) |
| 00 · R1.13 a R1.16 | 00 · E128 a E131, E99 a E101, E103, E104 | § 7.4 |
| 00 · R1.10 | 00 · E01d | § 7.2 (el menú de la persona) |
| 00 · R2.14, R2.15 | 00 · E12g, E64, E65, E89 | § 7.6 (`dots/`) |
| 00 · R3 | 00 · E18, E19, E62, E67, E78, E79 | § 7.6 (`help/`, `stat-pill/`) |
| 00 · R4.1 a R4.6 | 00 · E20 a E26, E68, E80 | § 7.5 |
| 00 · R5, R7, R9, R10 | 00 · E27 a E31, E40 a E44, E49 a E52, E54, E56, E76 | Ya construidos; § 7.7 dice qué cambia con la 1.5 |
| 00 · R8 | 00 · E88, E90, E132, E45 a E48, E66, E87 | § 7.8 |
| 00 · R9.4 | 00 · E121 a E124, E54 | § 7.9 |
| 00 · R11.10, R11 | 00 · E69 a E75, E77, E83 a E86 | § 7.10 (el sol y la luna y el contraste del kit); la paleta, en device-settings.md |
| 00 · R12, R12.1, R12.2 | 00 · E91, E92 | § 7.1 |
| 00 · R13 | 00 · E125 a E127 | § 7.11 |

**El ojo está siempre para quien entró** (00 · R1.15, E102, E131; arquitectura, «Cuándo se ve el
ojo»): todos ven algún importe sensible (13 · R1.3).

## 2. Entidades

**Ninguna en PostgreSQL.** El marco no tiene servidor propio: lee la persona de `/api/start` y los
campos de la cabecera que suma cada módulo.

En el dispositivo, en `localStorage` con `platform/device/storage.ts` (lo que no es del negocio ni
secreto; arquitectura, «Los datos»), validado al leer con `platform/schema.ts`:

| Clave | Qué guarda | De quién |
|---|---|---|
| `eye` | `{ order: userId[], hidden: userId[] }`: las personas que dejaron el ojo cerrado en este dispositivo, la última primero; como mucho 20 (las demás salen) | De cada persona en ese dispositivo (00 · R1.14) |

- **El menú minimizado no se guarda** (00 · R1.6): vive en memoria y arranca agrandado.
- **El modo y la paleta** son del dispositivo y los guarda `platform/appearance/theme.ts` y `platform/appearance/palette.ts`
  (device-settings.md); el marco solo pone el sol y la luna.
- **Nada de esto va al servidor, a la auditoría ni al espejo.**

## 3. API

Ninguna ruta nueva. El marco usa:

- **`/api/start`**, como hoy: la persona (sus roles y sus permisos ya cerrados, ADR-027), la versión y
  el ambiente.
- **La cabecera `X-Ferrebress`:** `p=` (la huella de los permisos, diseño de 02, § 20) y un campo por
  número del menú (§ 5), que suma el módulo dueño de cada número, siempre en el mismo orden; la hora va
  aparte, en `X-Ferrebress-Time` (ADR-033).

## 4. Eventos

No publica ni escucha eventos del servidor. En la aplicación reacciona a:

| Qué | De dónde | Qué hace |
|---|---|---|
| La huella `p=` cambió | `platform/server/fields.ts` | Vuelve a pedir `/api/start` (como hoy, diseño de 02, § 20), arma el menú de nuevo y, si la pantalla abierta ya no se puede usar, «Ya no tenés permiso» (02 · R7.8) |
| Un campo de un número cambió | `onField(letra)` | Pone el número en su pestaña y en su parte (§ 5) |
| La conexión cambió | `platform/offline`, `platform/server/api` | La luz y la tarjeta (§ 7.5) |

## 5. Conexiones

Todo por `piggyback`: **ningún pedido propio** (00 · R1.9, R4.3). Cada número del menú es un
campo de la cabecera que suma el dueño del dato en su `realtime.ts`, con su `need`: el servidor no
calcula el campo para quien no lo tiene (arquitectura, «Los números del menú»). Las letras están en un
solo lugar por lado (`src/shared/contracts/header/header-fields.ts` las genéricas, `src/shared/assembly/
header-fields.ts` las de la ferretería), y el arranque del servidor falla si dos módulos suman la misma
(una prueba lo controla). Las genéricas son `headerLetters`, por lo que cuentan (`headerLetters.anomalies`
es `a`); `joinLetters(generic, ferreteria)` junta las dos listas y falla con una repetida, y
`createHeaderFields().contribute` falla con una letra de la cabecera misma (`v`, `t`, `e`, `p`) o una ya
sumada. La `t` no se le da a ningún módulo aunque la hora vaya en `X-Ferrebress-Time`: es la de la hora para
el lector viejo. Una aplicación abierta desde antes de la hora aparte (manda en `X-App-Version` una
versión menor que `timeApartSince`) recibe además `t=` con la hora en `X-Ferrebress`, porque su lector la
pedía y sin ella descartaba toda la cabecera; las demás no, y su cabecera queda igual mientras no
cambia nada (ADR-033, la transición). Los campos se escriben ordenados por su letra, así la cabecera es igual mientras no cambia
nada, sumen los módulos en el orden que sea:

| Letra | Número | Dueño | `need` | Dónde se ve | Suma a la parte |
|---|---|---|---|---|---|
| `a` | Anomalías abiertas (ya existe) | `anomalies` | `anomalies.review` | Más y Administración | Sí: es el único de Más (00 · R1.9) |
| `n` | Lo nuevo en Mejoras y errores | `tickets` | `tickets.handle` (lo propio, con sesión) | Más → Mejoras y errores | No (00 · R1.9) |
| `d` | Sugerencias de duplicados pendientes | `catalog` | `catalog.merge` ([catalog-c.md](catalog-c.md), § 6) | Catálogo → Duplicados | Sí |
| `s` | Productos con stock bajo | `stock` | `'session'` ([stock.md](stock.md), § 5) | Depósito → Stock | Sí |
| `o` | Facturas vencidas de proveedores | `purchases` | `purchases.debt` | Negocio → Proveedores | Sí |
| `m` | Lo que pide una IA conectada | `mcp` | `mcp.connect` | Más → Administración | Lo que fije `mcp.md` |
| `k` | La huella de los atajos elegidos (no es un número) | `keyboard-shortcuts` | `keyboard-shortcuts.use` ([keyboard-shortcuts.md](keyboard-shortcuts.md), § 3) | No se ve | No |
| `w` | La copia sin conexión, los avisos y lo que está en revisión | `offline` | `offline.work`, o quien tiene avisos sin ver ([offline-b.md](offline-b.md), § 6) | La luz de conexión | No |

La lista completa, con las que ya usan otros módulos (`v`, `t`, `e`, `p`, `h`, `l`), está en el
[ADR-033](../adr/ADR-033-shared-platform-pieces.md); el `need` y lo que cuenta cada una los fija el diseño
de su dueño.

**Sin temas del canal:** el marco no abre nada (`temporary`). Lo de la conexión directa es del vínculo.

## 6. Sin conexión

- **El marco va entero en el arranque:** abre sin red (como hoy).
- **No encola nada:** no tiene comandos.
- **Lo que anda sin conexión lo dice el registro** (00 · R4.4, R4.5): cada pestaña y cada opción
  de Más declara si anda sin conexión (`offline: 'works' | 'needs-internet'`); sin conexión, las que
  la necesitan se ven grises con «Sin conexión», se leen y no se tocan. Dentro de una pantalla, lo que
  anda sin conexión lo dice su modelo (cada acción con nombre lleva `offline`), y la pieza lo deja
  encendido (ADR-026). Con la conexión de vuelta, vuelve solo, sin recargar (R4.6).
- **Lo pendiente** (qué falta mandar, de cuándo y de quién; la luz en rojo, el tope de horas) lo da el
  módulo `offline` (G7) por su fachada de la aplicación; el marco lo muestra en la tarjeta.

## 7. Pantallas

### 7.1. El registro del menú y qué ve cada persona

**El marco no nombra ninguna parte de la ferretería** (ADR-026, ADR-028). La ferretería registra las
partes con sus pestañas en `src/app/assembly/menu.ts` ([assembly.md](assembly.md)), y `main.ts` se las
da al marco con `frame.provideMenu(parts, more)`. La forma, en `src/app/modules/frame/registry.ts`
(genérico):

```ts
type MenuTab = {
  id: string;                 // único en toda la aplicación: la usan el menú, la dirección y los atajos
  name: Text;                 // la forma corta y la larga (00 · R3.1)
  path?: string;              // sin dirección, «Pronto» (00 · R1.3)
  need?: Need;                // sin need, alcanza la sesión
  count?: { field: string; toPart?: boolean };   // el número (§ 5); toPart: false no suma a la parte
  offline: 'works' | 'needs-internet';
  lazy: () => Promise<Screen>;                   // la pantalla, que se baja al abrirla (platform/lazy.ts)
};
type MenuPart = { id: string; name: Text; icon: IconName; pinnedBeside?: string; letter?: string; tabs: MenuTab[] };
type MoreOption = MenuPart & { detail: Text; tone: 'urgent' | 'neutral'; over?: boolean };
```

- **El orden es el del registro**, en el celular y en la computadora (00 · R1.2): la ferretería lo
  escribe una vez. **Más** lo arma el marco con las opciones que le registran los módulos genéricos, en
  el orden fijo de 00 · R1.2 sin Extensiones (Procesos · Mejoras y errores · Usuarios ·
  Configuración · Administración · Manual): el marco tiene esa lista de identificadores y cada módulo
  genérico exporta su `moreOption` desde su `index.ts`. Una opción de Más puede tener pestañas
  (Usuarios: Usuarios · Roles · Quién hizo qué).
- **La letra de cada parte** (`letter`, 21 · R2.7): la letra sola con que se abre desde el menú con el
  teclado, la de la maqueta (Vender V, Caja J, Catálogo C, Depósito D, Negocio N). Sin ella, el marco la
  saca del nombre (keyboard-shortcuts.md § 7.2).
- **Qué ve cada persona** (`menu.ts`, reglas puras, con `can(person, need)` de
  `src/shared/contracts/can.ts`):
  1. Una pestaña sin el permiso no está, sin hueco ni «Pronto» (00 · R1.8, R12.1,
     E91, E92).
  2. Una pestaña sin dirección, con el permiso, dice «Pronto» y no se abre (R1.3, E02, E02b).
  3. Una parte se ve si tiene alguna pestaña visible; una opción de Más, igual.
  4. **La primera opción** (R1.4, E01, E03): la primera pestaña con dirección de la primera parte
     visible, después las de Más, sin las `over` (el manual). Sin ninguna, Configuración, que no pide
     permiso. No se recuerda la última usada.
- **El arranque controla el registro** y falla en las pruebas si un `id` se repite, si una dirección
  está en dos pestañas, si `pinnedBeside` nombra una parte que no existe o si un `need` nombra un
  permiso que no está en el catálogo. La prueba del catálogo (arquitectura, «Cómo se pregunta») recorre
  también el menú: toda pestaña con dirección declara su `need` o dice que alcanza la sesión.

**La pestaña fija** (00 · R1.1): una parte con `pinnedBeside: 'sell'` (Caja) es una
parte en la computadora; en el celular no es una parte: su primera pestaña va en la tira de la parte
que nombra, justo después de la primera, y nunca va a «Más». Sus otras pestañas (Cierres) no van a la
tira del celular: se abren desde su pantalla, que es de su dueño (G6). La regla es una función pura,
`phoneParts(parts)`, con su prueba (E01, E61).

**Lo que el código precisó** (E1a.11):

- **Dónde vive:** en `src/app/modules/frame/registry/`, una carpeta propia y genérica: la forma
  (`types.ts`, que `registry.ts` reexporta), `provideMenu` y `registeredMenu` (`registry.ts`), el orden de
  Más (`more-order.ts`), el control (`check.ts`), qué ve cada persona (`visible.ts`: `menuFor`, `isSoon`,
  `firstTab` y `tabAt`, que da la pestaña más larga que contiene la dirección: `/users/roles` es de Roles), `phoneParts` (`phone.ts`) y `fitTabs` (`fit-tabs.ts`). El `menu.ts` de hoy queda
  para la vista `basic` hasta que se borre con ella (ADR-026).
- **`need` es obligatorio** en cada pestaña: un permiso, una condición o `'session'`.
- **El control** es `checkMenu(menu, catalog?)`: `provideMenu` lo corre sin el catálogo (los `id` de las
  partes y de las pestañas, las direcciones, `pinnedBeside` y que cada opción de Más sea una de las
  genéricas) y no guarda un menú roto; con el catálogo (un `Set` de identificadores) mira además cada
  permiso de los `need`, también dentro de `all` y `any`. Lo llama con el catálogo el armado (E1a.35).
- **La primera opción y Configuración:** Configuración (`deviceSettings`) es solo el último recurso, si
  ni ella tiene dirección; si la tiene, ya la encuentra la búsqueda en Más.
- **La fija sin su parte** (00 · R1.1, E133): si la persona no ve la parte que nombra `pinnedBeside`, la
  fijada sigue siendo una parte en el celular, en el lugar de esa (Caja en el de Vender), así no se pierde.
- **`fitTabs(tabs, { widths, room }, open?)`** recibe las pestañas (las de `phoneParts` llevan `pinned`)
  y lo que mide `useFit`: un ancho por pestaña y, al final, el de «Más», que la tira dibuja siempre
  para medirlo. Devuelve `{ shown, more, openInMore }`: las que se ven, las de «Más» y la abierta si
  está en «Más», para que la tira la diga ahí. Se ven las primeras que entran enteras, sin saltear
  ninguna, dejando lugar a la fija y a «Más».

### 7.2. El marco en la computadora y en el celular

`views/v15/frame/`, desde el kit (`common/frame.js` y `common/phone-frame.js`, que se pasan a
componentes; ADR-026). Cada pieza dibuja lo que le da el modelo del marco (`useFrame()`):

| Pieza | Dónde | Qué recibe |
|---|---|---|
| `Side/` | La computadora: el menú de 232 px, con la marca, el sol y la luna, las partes con su número y, abajo, la persona y la luz | `parts`, `open`, `minimized` y `minimize()`; minimizado, de 72 px como la maqueta, cada ícono dice su nombre al pasar el mouse o con Tab (R1.6, E03b). Minimizar no se anima: la maqueta anima el ancho de la grilla, y solo se anima transformar y la transparencia (constitución, XII) |
| `BottomBar/` | El celular: las cinco partes, con Más al final | `phoneParts` |
| `Header/` | Arriba de cada pantalla: el título, la tira, los botones de la pantalla, el ojo y el «…»; en el celular, el sol y la luna y, debajo, el indicador del vínculo y la luz | Lo de la pantalla abierta (`Screen`) y `eye`; los botones de la pantalla llegan por `ScreenActions` (`Header/ScreenActions.tsx`): la pantalla los dibuja ahí, el marco los lleva a su lugar después del ojo con un portal (`HeaderSpot`) y se van con ella |
| `TabStrip/` | La tira de pestañas segmentadas con la píldora | `tabs` (con su número y su nombre con la marca, `label`); mide cuántas entran con `useFit(changes)` (`platform/view/space/fit.ts`: el lugar `room` del elemento y el ancho `widths` de cada hijo, al día con el ancho y con `changes`) y le pide al modelo `strip(tabs, medida)` (`layout/strip.ts`, con `fitTabs`), que devuelve las que se ven, las de «Más», la pestaña «Más» con la suma de sus números y, si la abierta es de las suyas, su nombre («Más · Cierres»), cuál va marcada, y nada con una sola pestaña (00 · R1.11, E57, E58, E61); la pestaña fija nunca va a «Más» |
| `More/` | Más: menú flotante (`Popover`) al costado del botón en la computadora; hoja en el celular, con el menú de la persona («Avisar» y «Salir», R1.10) | `more` con sus números; la persona y sus roles |
| `PersonMenu/` | La computadora: el menú de la persona, flotante al costado de su nombre | La persona, sus roles, «Avisar» (sin permiso, E01d) y «Salir» |
| `Scanner/OpenScanner`, `phone/OpenPhotoAsk` | El lector de códigos (en la computadora, el diálogo; en el celular, la cámara) y, en el celular, «La computadora quiere una foto»: uno de cada uno, montados en el marco (03 · R9, R10) | `useScanner()` y `usePhotoRequest()`; la cámara lee con `scan` de la plataforma |
| `ConnectionCard/`, `PhoneStatus/` | § 7.5 | `connection` y el vínculo |
| `NoPermission/`, `NoLongerAllowed/` | En el lugar de la pantalla | § 7.7 |
| `Notices/` | La versión nueva, «Hay que actualizar», «Algo salió mal» | Los modelos de hoy (`notices-model.ts`) |
| `TestFrame/` | La cinta y el cartel del ambiente de pruebas | `environment` (R10) |
| `ThemeToggle/`, `Eye/` | El sol y la luna; el ojo | § 7.10; § 7.4 |

- **Las vistas de una parte** (00 · R1.2, E63) son pestañas en la 1.5. Si otro diseño las pone
  como cajones, cambia solo `TabStrip/`: el modelo da lo mismo (nombre, número, orden, la elegida y
  `pick(id)`).
- **«Pronto»** (`desktop/soon/`, `phone/soon/`): una pestaña sin dirección muestra su nombre con la
  marca y no hace nada al tocarla; por la dirección, el marco abre la pantalla «Próximamente» con el
  menú y las pestañas de su parte.

- **El modelo de la vista** está en `modules/frame/layout/` y sale por `model.ts`: `useFrame({ person,
  worksOffline, onSignOut })` arma, sobre el menú que ve la persona, las partes, las de la barra de abajo
  y las opciones de Más con su número y sus marcas (`soon`: todas sus pestañas están pronto; `off`: sin
  conexión, ninguna de las que existen anda), con la marca ya elegida (`mark`: «Pronto» gana a «Sin
  conexión», y «Sin conexión» al número) y lo que no se abre (`closed`); la marca de Más (`moreMark`) y si
  va marcado (`moreActive`, en el menú y en la barra de abajo), la pestaña abierta, lo que va en el área y
  el título de la cabecera (`area(sinPermiso)`, `layout/area.ts`: «Sin permiso», la pantalla o
  «Próximamente», y si va gris), las dos partes adonde ir desde
  «Próximamente» (las dos primeras que abren algo, sin la abierta), la tira (`tabs`, `partName`, `strip`),
  `go(tab)` (no hace nada con una pestaña pronto o gris, y cierra Más), Más abierto, el menú minimizado,
  «Avisar» y «Salir». `worksOffline` dice si el dispositivo tiene «Trabajar sin conexión»: con él, sin red,
  sigue lo que declara `offline: 'works'`; sin él, todo se pone gris (E24, E25). Lo pasa el armado.
- **`Frame/`** arma las piezas: en la computadora, el menú a la izquierda y, a la derecha, la cabecera y
  el área de trabajo; en el celular, la cabecera, el área y la barra de abajo. Con la pestaña abierta
  gris, el área queda inerte (se lee, no se toca) con el aviso «Sin conexión» arriba, a la vista sin
  tocar nada (E67). **`Soon/`** es «Próximamente»: también cuando una pantalla no se puede bajar sin red.
- **«Avisar»**, en el menú de la persona, llama a lo que pone `tickets` con `provideReport(run)`
  (`index.ts`); sin él, un aviso dice «Avisar · pronto.». Elegir «Avisar» o «Salir» cierra el menú.

**Lo que se espeja** (architecture.md, «Lo que se ve vive en valores con nombre»): la dirección (como
hoy) y Más abierto (`frame.more`, un valor con nombre: es lo abierto encima). **Queda local**, con su
comentario: el menú minimizado, la tarjeta de la conexión, el ojo (de la persona en ese dispositivo,
R1.14) y la medida de la tira (sale del ancho de cada dispositivo, 03 · R6.2).

### 7.3. Los números

- `counts.ts` (existe) pasa a leer los campos que declara el registro: por cada pestaña con `count`,
  `onField(field)` guarda el número; la pestaña lo muestra si es mayor que cero; la parte suma las de
  sus pestañas visibles con `toPart` (Más: solo las anomalías, E59). Una pestaña que la persona no ve
  no suma: el servidor no le manda el campo, y el marco no lo suma aunque llegue.
- Una respuesta sin la cabecera (sin conexión, un error) deja el número como estaba. Con la cabecera,
  un campo que falta (el servidor no manda un campo en 0), vacío, en `0` o que no es un entero lo saca.
  Llegan con los pedidos que ya se hacen (R4.3): ningún temporizador.

**Lo que el código precisó** (E1a.15):

- **Dónde vive:** en `src/app/modules/frame/registry/counts.ts`. `provideMenu` escucha con `onField` los
  campos que declara el menú registrado (y deja de escuchar los del anterior); `countsFor(menu, valores)`
  arma los números sobre el menú de `menuFor`, y `useMenuCounts(menu)` es lo que lee la vista: `{ tabs,
  groups, more }`, por `id` de pestaña y de parte u opción de Más, sin las que no tienen nada. El
  `counts.ts` de hoy (`setMenuCount`) queda para la vista `basic` hasta que se borre con ella.
- **«Sin el campo»** es una respuesta sin la cabecera (sin conexión, un error): ahí no se lee nada y el
  número queda como estaba. Con la cabecera y sin el campo, el servidor no tenía nada que contar (lo
  omite en 0, `header-fields.ts`): el número se saca. Un valor que no es un entero también lo saca.
- **`toPart` en Más:** una opción de Más es una entrada de Más, que hace de parte. La opción muestra lo de
  todas sus pestañas visibles; Más suma solo las pestañas con `toPart` (Mejoras y errores lleva
  `toPart: false`: su número está en su opción y no en Más, E59).

### 7.4. El ojo (00 · R1.13 a R1.16)

- **El estado** vive en `modules/frame/eye.ts`: `hidden` de la persona que entró, leído de `eye` (§ 2) al
  entrar y al cambiar de persona; tocarlo lo da vuelta y lo guarda (R1.14, E100, E101). Sin sesión no
  hay ojo. `watchEye(person)` sigue a quien entró (lo engancha la vista del marco: `frame` no importa
  `sign-in`) y `toggleEye()` lo da vuelta; lo cerrado se marca con `data-eye="hidden"` en `<html>`, que
  lee `amount.css` solo en la pantalla (`@media screen`): lo impreso sale completo.
- **Está siempre para quien entró** (00 · E131): no depende de los permisos (arquitectura, «Cuándo se
  ve el ojo»).
- **Qué tapa lo marca el modelo de cada pantalla:** cada importe llega como `{ cents, sensitive }`
  (`src/shared/contracts/amount.ts`; `cents` es `bigint`, como toda la plata y como lo reciben los
  formatos de § 7.8; un costo, que se guarda en millonésimos, llega llevado al centavo con `centsOf`,
  que redondea igual que `formatCost`), y lo dibuja `ui/amount/`, que lee `eye.hidden` y pone «$ ••••»
  en la misma letra, sin mover nada. La lista de lo sensible es la de 00 · R1.13 (los costos, los
  márgenes, la ganancia, la caja y sus cierres, las ventas del día, la deuda con proveedores, las
  cuentas corrientes y «Cómo va el negocio»); los precios de venta y el total de la venta en curso, con
  su cobro, van siempre con `sensitive: false` (E129). Cada dueño marca los suyos (§ 11).
- **Lo que el permiso no deja ver no se manda** (R1.15, E103): el ojo solo tapa lo que ya llegó.
- **Lo que se manda o se imprime sale completo** (E104): `documents` y las planillas no leen el ojo.
- **Su nombre** dice qué hace: «Ocultar los importes» o «Mostrar los importes».
- **Con «Atajos de teclado»,** Alt + Mayús + O (keyboard-shortcuts.md).

### 7.5. La luz y la tarjeta de la conexión (00 · R4)

Como hoy (`frame/screens/Side`, `Phone`, `Pending`), en la 1.5:

- **En la computadora,** en el menú solo la luz, con el color de su estado; la tarjeta (el estado en
  palabras, el indicador del vínculo y lo que gasta) se abre al tocarla y sola mientras hay algo
  pendiente o el vínculo se cayó después de usarse (`wantsCard` del vínculo, device-link.md § 13);
  cerrada a mano, queda cerrada hasta que cambie el estado (E20, E68, E80). La regla, en
  `connection-card.ts`, pura: `cardOpen(prev, light, link, closedAt)`.
- **En el celular,** en la cabecera, debajo del título: el indicador del vínculo y, solo si no está
  todo en línea, la luz (E20).
- **En la 1.5** la regla y su estado están en `modules/frame/layout/connection.ts`: `cardOpen(prev, light,
  link, closedAt)`, donde `prev` es si la abrió la persona y `closedAt` el estado en que la cerró a mano
  (se olvida al cambiar el estado), y `useConnection(wantsCard)` da la luz (`online`, `sending` u
  `offline`), su texto corto y largo («En línea · todo enviado», «Enviando…», «Sin conexión · N por
  enviar»), su color y la tarjeta. Cuánto hay por enviar lo da `offline` con `providePending(store)`
  (`index.ts`); hasta entonces, 0. El indicador del vínculo de la 1.5 lo pone el armado en el `link` del
  marco (`{ wantsCard, desk, phone }`).
- **Lo pendiente** (qué es, de cuándo, quién; la luz en rojo pasadas las horas de Administración, E22,
  E22b) lo da `offline` (§ 6). Cada persona ve solo lo suyo (R4.2).
- **Sin conexión,** lo que no anda se pone gris (§ 6; E21, E24 a E26). Sin «Trabajar sin conexión»,
  nada se guarda (00 · R12.5; offline.md).

### 7.6. Las piezas del kit que reglan el marco

Las piezas son de `views/v15/ui/` (arquitectura, «El kit, en piezas»); este diseño fija las reglas que
llevan adentro, para que todas las pantallas las cumplan igual:

- **`help/`** (00 · R3.2, E18, E19): recibe la forma larga del texto ya resuelta por el modelo
  (con o sin teclas, keyboard-shortcuts.md § 7.4); globo en la computadora, hoja con «Entendido» en el
  celular. Sin forma larga, no hay «?» (R3.4, E62).
- **`stat-pill/`** (R3.7, E79): el modelo da los filtros que se ven, con su número: los elige con
  `shownFilters` del marco (los que están en 0 no, salvo el elegido), y la pieza dibuja los que recibe. Un
  selector (`tabs/` con números) los dibuja todos.
- **Lista vacía** (R3.6, E78): `ui/empty/` con el título, la acción y el porqué en «?».
- **`dots/`** (R2.14, R2.15, E12g, E64, E65, E89): recibe las acciones con nombre del modelo, ya en grupos
  («Filtros», «Acciones») con `groupActions` del marco, con las mismas reglas que su botón (su permiso, si anda sin conexión, si
  confirma); se cierra tocando afuera. Una acción con `alsoShown` se ve además como botón, menos
  destacado; un filtro de un toque con `alsoShown`, como interruptor. Una ficha con `flip` muestra su
  dorso.
- **La acción principal** (R1.12, E60): `ui/button` con `primary`; en una lista con una acción por
  renglón, `ui/row-action/` la destaca solo en el primer renglón (`index === 0`). Una prueba de la pieza
  lo comprueba; la pantalla (Para comprar, de G6) tiene su prueba de captura.

### 7.7. «Sin permiso», «Ya no tenés permiso» y los avisos

- **«Sin permiso»** (02 · R7.7, R9.2, E86) sigue siendo del marco
  (`modules/frame/permission.ts`), sobre el registro: si la dirección es de una pestaña que la persona
  no ve, en su lugar va `NoPermission/`. Nombra el primero de `all` que falta o, si están todos, el
  primero de `any` (arquitectura, «Un permiso, o una condición»). **El desplegable con quién lo tiene y
  quién lo da** se arma solo para quien tiene «Ver las personas» (02 · R9.2: es el «Sin permiso»
  completo); sin él, a la vista solo qué falta, «Ir a <primera opción>» y «Copiar el pedido» (E86;
  users.md § 25).
  En la 1.5 el desplegable va cerrado debajo de las dos salidas: el resumen dice quién lo da («Te lo da
  Ana, Luis o Marta», o «Te lo da quien tiene «Administrar roles»» si no hay nadie) y adentro van «Lo
  tienen» (cada rol con sus personas), «Te lo puede dar» y «Tus roles». Al pasar a otra pestaña sin
  permiso no se muestra lo del permiso anterior mientras llega el nuevo; si el pedido falla, no hay
  desplegable.
- **«Ya no tenés permiso»** (R7.8): como hoy, con la cuenta de 5 segundos que se detiene con el mouse o
  el dedo encima.
- **La versión nueva, «Hay que actualizar» y «Algo salió mal»** (R5, R9): los modelos de hoy, en la
  1.5 (los textos cortos a la vista, el porqué en «?», como dice la maqueta, «Lo de muestra del
  marco»).
- **En la 1.5** «Sin permiso» y «Ya no tenés permiso» son de `modules/frame/layout/access.ts`, sobre el
  registro (`useNoPermissionHere`, `useNoLongerAllowed`): la dirección de una pestaña que la persona no
  ve da «Sin permiso» con el título de esa pantalla, y quitarle la pestaña abierta da el diálogo con la
  cuenta, que se detiene mientras el mouse o el dedo están sobre el aviso (02 · E77). `Notices/`
  dibuja la espera, la versión nueva (con la cruz «Ahora no»), el bloqueo, «Algo salió mal» (lo que se
  manda, en su «?») y las tostadas, y exporta `OfflineStep`, el aviso de «Sin conexión» que pone cada
  paso de lo que se abre encima (14 · E148). El marco pone `TestFrame/` con `testing`.

### 7.8. Los formatos (00 · R8)

Una sola vez, en `src/shared/money/format.ts` (lo de la ferretería, porque depende del paso de
redondeo; las funciones que ya existen se conservan), puras y con su prueba:

| Función | Para | Decimales |
|---|---|---|
| `formatPrice(cents, step)` | Un precio de venta | Los del paso de redondeo (06 · R3.6): «$ 45.500», o «$ 45.500,00» sin redondeo (E45) |
| `formatCost(micros)` | Un costo, un importe de comprobante de compra, la cuenta de «Así se calcula» | Siempre centavos (E88); un costo nunca se redondea |
| `formatDebt(cents, step)` | Las deudas y los totales | Pesos enteros con paso de $ 1 o más; si no, los del paso (E90). Hoy es la misma regla que `formatPrice` (la llama), con nombre propio porque R8.2 son dos clases de importe |
| `formatExact(cents)` | El total que se cobra y la deuda con proveedores | Los centavos que tenga (E88, E90) |
| `formatTableTotal(cents)` | Las tablas de totales (14, «Para el contador») en pantalla | Pesos enteros; la planilla lleva centavos |
| `formatQuantity(qty, unit)` | Una cantidad con su unidad | «3 un.», «1,5 kg», «2 m», «0,5 L» (E46); la lista de unidades y sus abreviaturas es de `catalog` |

**Lo que sobra de decimales se redondea, nunca se corta** (00 · R8.2, E132): un precio o una deuda que
tiene más decimales de los que se muestran va la mitad para arriba (lejos del cero si es negativo),
igual que `formatTableTotal` y que `centsOf`: $ 45.500,70 con pesos enteros se ve «$ 45.501». Lo hace
`priceText` de `money.ts`, que usan las tres.

Las fechas y la hora son de `platform/time.ts` (diseño de 04, § 4), en la zona del negocio: en las
listas, `listDateOf` («hoy», «ayer», dd/mm y dd/mm/aa de otro año, con `dateOf`); en fichas, planillas e
impresos, `fullDateOf` (dd/mm/aaaa) (00 · E47, E66, E87).

### 7.9. Lo privado en la captura (00 · R9.4)

- La captura de «Algo salió mal» y la de «Avisar» tapan lo que lleva `privateProps()` (ya existe,
  `platform/view/private.ts`), antes de guardarla (00 · E54).
- **Qué se marca privado,** con una sola regla para todos los modelos: los datos personales de 13 ·
  R12.3 (también la razón social) y **todo lo que pide un permiso para verse**, tenga o no el permiso
  quien manda (00 · R9.4). Para los importes, `ui/amount/` recibe además `private` y lo marca solo;
  para lo demás (un proveedor, un nombre de cliente), el modelo lo marca. `private` marca la pieza
  entera, con su «$ ••••»: la captura no muestra ni el importe ni que estaba tapado por el ojo.
- **La prueba de cada escenario** (E121 a E124) saca la captura de la pantalla de verdad con datos de
  muestra y comprueba que cada valor de la lista quedó tapado: E121 con la ficha del producto (G3),
  E122 con la ficha del cliente (G5), E123 con Negocio → Resumen y E124 con un cierre de caja (G6). La
  prueba es del marco (`modules/frame/notices/crash/private.test.tsx`) y se suma cuando llega cada
  pantalla (§ 12).

### 7.10. El sol y la luna, y el contraste del kit

- **El sol y la luna** (00 · R11.2, E71): en el menú (también minimizado), en la cabecera del
  celular y en un rincón de la entrada. Llama a `platform/appearance/theme.ts` (tarea 15), genérico y sin negocio, con el
  fundido y en el acto sin animaciones (R11.5, E70, E74). Su nombre dice a qué modo lleva.
- **El contraste** (00 · R11.10, E75, E85, R11.11): una prueba de captura del kit
  arma una página con los cuatro medios de pago (`ui/payment-method/`), las señales (bien, aviso,
  mal), la acción principal y textos sobre cada fondo, y la mide en las cuatro paletas y los dos modos:
  todo texto 4,5:1 o más, cada medio de pago a una distancia de color mínima de los otros y de la
  acción. Lo impreso, neutro (E83, E86).
  Lo que precisó el código: la página es `src/app/kit.html` con `views/v15/kit/`, y solo la arma el
  servidor de las capturas (`KIT_PAGE`; en el servidor de desarrollo, la misma dirección es la página de
  muestra de la biblioteca, [v15-components.md](../v15-components.md) § 8); se abre con `palette`, `theme`, `eye`, `motion` y `layer` en la
  dirección (`tests/screens/kit.spec.ts`). Cada texto se mide contra lo que se pinta debajo de él, también un
  hermano (la píldora de la pestaña elegida), en reposo (`motion=off`). La distancia entre dos colores con
  significado, y con la acción, es el ΔE de 1976 y pide 20 o más (00 · R11.12). La medida
  obligó a oscurecer `--error` en las cuatro paletas y los dos modos (la letra blanca del botón de borrar no
  llegaba a 4,5:1), el `--urgent-text` de Lavanda claro (4,46:1 sobre lo hundido) y a sacarle el fondo
  blanco translúcido al número de la pestaña elegida.

### 7.11. La marca (00 · R13)

- El nombre sale de `src/shared/contracts/product.ts` (existe); el manifiesto del ambiente de pruebas
  dice «Ferrebress pruebas» (E125, E126).
- **El logo** del menú son las formas del SVG de `docs/design/mockups/v15/common/brand/`, en
  `views/v15/frame/brand/shapes.ts`, dibujadas en línea: la F con el nombre y el isotipo, cada uno para
  fondo claro y oscuro, elegidos por el modo con CSS; cambia solo el color de la F y del nombre. Los
  colores son los de la marca, fijos, no variables de la paleta (E127).
- **Los íconos de la aplicación instalada** (`src/app/public/icons/`, que nombran el manifiesto y
  `index.html`) son el isotipo sobre crema (`#FBF8F2`), como el ícono de 512 de la maqueta (E125).

### 7.12. Los lugares con nombre (`slots/`)

Lo que un módulo pone en la pantalla de otro (ADR-026; arquitectura, «Los lugares con nombre»):

- **El registro** es del marco, en la aplicación (`modules/frame/slots.ts`, genérico): `registerSlot({
  slot, need, card })`, donde `card` es el componente de la vista del módulo que pone algo. Lo llama el
  `index.ts` de la carpeta del módulo en la vista (`views/v15/<module>/index.ts`).
- **El lugar** es una pieza de la vista, `views/v15/slots/Slot.tsx`: `<Slot name="catalog.product-sheet"
  props={{ productId }} />` dibuja, en el orden en que se registraron, las tarjetas cuyo `need` cumple la
  persona (`useSlotCards(name)`, del modelo del marco). Quien ofrece el lugar no sabe quién pone algo.
- **Las tarjetas se bajan con su módulo** (`lazy`) y traen lo suyo con su propia ruta y su permiso: el
  lugar no pasa datos, solo el identificador de lo que se ve (el producto, el proveedor, el cliente).
- **Las pantallas de Administración y de Configuración** son un lugar más, con las formas de la
  arquitectura («Los registros»): `{ id, need, title, screen, jump?, count? }` en `administration.screens`,
  `{ id, group, need, panel }` en `administration.panels` y `{ id, need, title, section, group,
  desktopOnly?, offline? }` en `device-settings.sections`.
- **El arranque falla** si un módulo registra en un lugar que nadie ofrece (la lista de lugares es la
  de la arquitectura, en `slots/names.ts`) o con un `need` que nombra un permiso que no está en el
  catálogo (assembly.md § 4; el catálogo se lo pasa el armado). **El control ve lo registrado hasta
  ese momento:** lo que registra una vista que se baja al abrirse se registra después y el arranque no
  lo controla; lo cubre la prueba de su módulo, que registra y llama a `checkOfferedSlots`.

**Lo que el código precisó** (E1a.16):

- **Dónde vive:** el registro, en `src/app/modules/frame/slots/registry.ts`: `registerSlot(entry)` (lo
  exporta `index.ts`), `slotEntries(slot, person)` (lo de un lugar que la persona puede ver, en el orden
  del registro) y `checkSlots(offered, catalog)`. El `need` se mira con `meets(person, need)` de
  `registry/visible.ts`, el mismo del menú. `useSlotCards(name)` (`slots/use-slot-cards.ts`, lo exporta
  `model.ts`) lee la persona por la fachada de `sign-in` y llama a `slotEntries`; `<Slot>` solo lo llama
  y dibuja lo que recibe, porque la vista no lee la sesión.
- **Las formas** son las de la arquitectura («Los registros»): `CardEntry` (`{ slot, need, card }`),
  `AdministrationScreen` (`count` es `{ field }`, como en el menú), `AdministrationPanel` y
  `SettingsSection`, todas con `slot` y `need`.
- **La vista:** `views/v15/slots/names.ts` tiene `slotNames` (una prueba lo compara con la tabla de la
  arquitectura) y `checkOfferedSlots(catalog)`, que llama el armado al arrancar, después de que cada módulo
  registró lo suyo (tarea 10). `<Slot name props>` recibe solo identificadores (`Record<string, string>`).

## 8. Seguridad

- **Qué datos toca:** ninguno del negocio. Lee la persona (nombre, roles y permisos) y números de la
  cabecera que el servidor ya filtró por permiso.
- **Quién puede hacer cada cosa:** el marco solo esconde: lo que no aparece igual lo rechaza el servidor
  (02 · R7.6). Un campo de un número no llega a quien no tiene su `need`; si llegara, el marco no
  lo suma a una pestaña que no se ve.
- **Lo que entra de afuera:** lo guardado en `eye` se valida (UUID, tope de 20, `Object.hasOwn`); lo
  roto vale como «ojo abierto». Un campo de la cabecera se acepta solo con la forma de
  `server-header.ts`. La dirección se resuelve contra el registro: una dirección que no está abre la
  primera opción, nunca algo armado con ella.
- **El ojo no es un control** (R1.15): tapa la pantalla; lo que se esconde de verdad no se manda.
- **Lo privado de la captura:** § 7.9; nada sale sin tapar.
- **Secretos:** ninguno. **Auditoría:** nada (el marco no cambia nada).
- **La paleta antes de dibujar** lee del dispositivo si la última persona tenía «Configuración
  completa»: es estética (ADR-027; device-settings.md § 13).

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «El marco, el arranque y los atajos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- **Cero pedidos propios** del marco: los números y la luz viajan en las respuestas que ya existen.
- **El arranque** (marco, entrada, kit y las hojas de las paletas) bajo el tope de `pnpm boot`
  (256 KB comprimido); las pantallas de cada pestaña se bajan al abrirlas.
- **Armar el menú** (filtrar por permiso con el catálogo cerrado) en menos de 1 ms con 60 pestañas;
  `fitTabs` en menos de 1 ms por cambio de ancho; la píldora se mueve solo con `transform`.
- **El ojo** cambia en un cuadro: es un atributo que leen las piezas `amount`, sin volver a pedir nada.
- Las metas finales las fija la revisión de performance (3b), y este diseño las copia.

## 10. Lo que ofrezco

- **Al armado de la aplicación:** `frame.provideMenu(parts, more)` y los tipos `MenuPart`, `MenuTab` y
  `MoreOption` (§ 7.1).
- **A los módulos genéricos:** el lugar de su opción en Más (`moreOption` en su `index.ts`).
- **A todas las pantallas:** `useScreen` (el título, las acciones con nombre, lo que va al «…»), el
  contrato `{ cents, sensitive, private }` de los importes, `registerWork` (existe) y «Sin permiso».
- **Los lugares con nombre:** `registerSlot` y `<Slot>` (§ 7.12), con la lista de la arquitectura.
- **Las funciones de formato** de § 7.8.
- **Lo que registra en los genéricos:** nada; el marco no tiene permisos propios ni ajustes.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`MenuTab`** con `name`, `screens`, `count { field, toPart }`, `offline` y `lazy`, `MoreOption`, y
  `need: 'session'` para una pestaña que solo pide la sesión (Negocio → Proveedores) ([la arquitectura](../architecture.md), «Los registros»).
- **Las letras de la cabecera**, una lista por lado y el arranque que falla con una repetida, con `k` y `w`
  (§ 5 y [ADR-033](../adr/ADR-033-shared-platform-pieces.md)).
- **`src/shared/contracts/amount.ts`** (`{ cents, sensitive, private? }`), en la lista de contratos
  compartidos de la arquitectura.
- **El aviso de «Sin conexión» en cada paso** de un recorrido abierto encima (00 · R3.5, 14 · E148): lo
  usa el cierre de caja.
- **La pieza de espera con avance** (`ui/progress-wait/`, 00 · R7.3), para lo que tarda.
- **El lugar `frame.pinned-dialogs`** para los diálogos que no se cierran solos (el aviso de `offline`,
  R10.4).
- **La tarjeta de la luz** con `useOfflineStatus` de `offline`, que también cuenta los avisos de
  `tickets` sin mandar.
- **«Avisar» en el menú de la persona, Mejoras y errores en Más con su número `n`**, y «Algo salió mal» que
  llama a `tickets` y deja de guardar `crash-report`.
- **La fachada de lo pendiente sin conexión** (la luz en rojo, el tope de horas) pasa a `offline`, que la
  ofrece en [offline-b.md](offline-b.md), § 12.
- **El gráfico de la historia** no entra al kit: vive en `views/v15/catalog/`.

## 11. Lo que pido a otros módulos

- **A la base:** `MenuTab` y `MoreOption`, una lista de letras por lado y `amount.ts`: resuelto en
  [la arquitectura](../architecture.md), «Los registros», el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) y [frame.md](frame.md), § 10.
- **A cada dueño de un número:** su campo con su letra y su `need`: resuelto en § 5 (`d` en
  [catalog-c.md](catalog-c.md), § 6; `s` en [stock.md](stock.md), § 5; `o` en [purchases.md](purchases.md);
  `n` en [tickets.md](tickets.md); `m` en [mcp.md](mcp.md); `w` en [offline-b.md](offline-b.md), § 6; `k` en
  [keyboard-shortcuts.md](keyboard-shortcuts.md), § 3).
- **A `administration`:** el `need` de la opción Administración de Más: resuelto en [administration.md](administration.md), § 13.8.
- **A `offline`:** la fachada de lo pendiente y nada en `mobile-data.md`: resuelto en [offline-b.md](offline-b.md), § 12.
- **A cada módulo con importes:** `sensitive` y `private` con sus pruebas: resuelto en la tarea de cada uno
  (lo controla la prueba de captura, ADR-051).
- **A cada módulo con pantallas:** su pestaña y sus acciones con nombre: resuelto en
  [assembly.md](assembly.md), § 3 y [la arquitectura](../architecture.md), «Los registros».
- **A `catalog`:** la lista de unidades: resuelto en [catalog-c.md](catalog-c.md), § 10.

## 12. Tareas

En orden; cada una empieza por sus pruebas, que nombran los escenarios de § 1.

1. **Código común** (tarea propia): `Need` y `can(person, need)` en `src/shared/contracts/can.ts` (lo
   pide la base, E1a); `amount.ts`; las letras de la cabecera en un lugar con el control de repetidas;
   `platform/view/space/fit.ts`. Sin dependencias.
2. **El registro y qué ve cada persona** (`registry.ts`, `menu.ts`, `phoneParts`, `fitTabs`, la primera
   opción, «Pronto», el control del registro). Pruebas: 00 · E01, E01b, E57, E61, E91, E92; 00 ·
   E01, E01b, E02, E02b, E03, E04, E57, E58, E61, E63, E91. Depende de 1.
3. **Los números** (`counts.ts` desde el registro, `toPart`). Pruebas: 00 · E01c, E59. Depende de 2.
4. **El ojo** (`eye.ts`, lo guardado, `ui/amount/`). Pruebas: 00 · E99 a E101, E103, E104;
   00 · E131. Depende de 1.
5. **Los formatos** (`format.ts`). Pruebas: 00 · E45, E46, E88, E90, E132, E46. Sin
   dependencias.
6. **Los lugares con nombre** (`slots.ts`, `Slot.tsx`, `names.ts`, el control). Depende de 2.
7. **La vista del marco 1.5** (`views/v15/frame/`: `Side`, `BottomBar`, `Header`, `TabStrip`, `More`,
   `PersonMenu`, `ConnectionCard`, `PhoneStatus`, `NoPermission`, `NoLongerAllowed`, `Notices`,
   `TestFrame`, `ThemeToggle`, `Eye`, el logo), con sus pruebas de captura en claro y oscuro, en el
   celular y la computadora, y tocando en el navegador de verdad lo que se muestra encima (Más, la
   tarjeta, el «…»). Pruebas: 00 · E01d, E03b, E12g, E18, E19, E20, E62, E64, E65, E67, E68,
   E71, E78, E79, E80, E89; 00 · E127. Depende de 2, 3, 4, 15 y 16.
8. **«Sin permiso» completo solo con «Ver las personas»** (con users.md § 25). Prueba: 02 · E86.
   Depende de 7.
9. **El contraste del kit** en las cuatro paletas y los dos modos. Pruebas: 00 · E75, E85; 00 ·
   E75, E85, E86. Depende de 7 y de las hojas de las paletas (tarea 15; [device-settings.md](device-settings.md),
   § 12).
10. **El armado de la aplicación** con el menú de la ferretería (assembly.md, tarea 3) y `main.ts`
    montando la 1.5 con `?view=v15` (ADR-026). Depende de 7.
11. **Lo privado de la captura y el ojo en cada pantalla**, cuando llega cada una: 00 · E121 y E128
    (con la ficha del producto, E1b), E122 y E130 (el cliente, E4), E123, E124 y E130 (Resumen, la caja,
    E6), E129 (Vender, E5). Depende de esas pantallas.
12. **Las pruebas de punta a punta** del marco: una, en la computadora y en el celular, con dos
    personas (una con todo y una con solo Vendedor): las partes, la pestaña fija, «Más» de la tira y
    «Sin permiso» por la dirección. Se le justifica a Carlos antes de escribirla (CLAUDE.md).

**Tarea 13, lo que piden los demás diseños** (entrega: E1a; va después de las tareas de arriba que toca): `MenuTab` con sus campos, `need: 'session'`, las letras `k` y `w`, `amount.ts`, el aviso de «Sin conexión» en cada paso, `ui/progress-wait/`, `frame.pinned-dialogs`, la luz con `useOfflineStatus` y los avisos de `tickets`, «Avisar» y «Algo salió mal» (§ 10). Pruebas: E148 de 00; el arranque falla con una letra repetida.

**Tareas 14 a 16, el código común de la base** (entrega: E1a; cada una es una tarea propia de código común,
constitución, «Trabajo en paralelo»; la 14 y la 15 no dependen de nada):

14. **Las piezas comunes del servidor** ([ADR-033](../adr/ADR-033-shared-platform-pieces.md),
    [ADR-030](../adr/ADR-030-business-secrets.md)), en `src/server/platform/`, una sola vez para todos:
    - `clock.onBusinessDay(fn)` en `clock.ts`, sobre `every`, sin un temporizador propio;
    - `secrets.ts` entero: `derive(purpose, ...parts)` (cada parte con su largo delante y la versión en
      `purpose`), `seal`, `open` y `last4`, con `SECRETS_KEY` nueva y obligatoria en el `.env` y
      `SECRETS_KEY_OLD` para cambiarla (ADR-030);
    - `realtime.listeners(topic)` y `realtime.sendTo(deviceId, topic, data)` en `realtime/`;
    - `isUuidV7(id)` en `ids.ts`, sin ventana de hora.

    Lo que el código precisó:
    - `onBusinessDay(platform, fn, { lastDay })` es una función de `clock.ts` que recibe el `clock` y el
      `every` de la plataforma (el `Clock` sigue siendo solo `now`). Mira cada minuto
      (`platformSettings.businessDayCheckMs`). El servidor no guarda el último día: lo guarda el módulo
      en su tabla (como `price_lists.daily.done_on`, ADR-065) y lo da en `lastDay`; al arrancar, si ese día
      es anterior al de hoy o no hay, llama a `fn` una vez y la promesa termina después, así el módulo la
      puede esperar antes de atender. Sin `lastDay` no corre al arrancar. Si `fn` falla, se vuelve a probar
      en la vuelta siguiente, también si falla al arrancar: el fallo se anota, la promesa termina igual
      (el servidor arranca) y la vuelta siguiente lo vuelve a llamar con el mismo día.
    - Los secretos se arman con `createSecrets(platform.config)`, que da `seal`, `open`, `derive` y
      `reseal`; `last4` va suelta. `reseal(sellado, dueño)` es lo que el módulo dueño corre al arrancar
      por cada secreto: devuelve el sellado con la llave nueva si se abrió con `SECRETS_KEY_OLD`, o
      `null`. El sellado lleva los primeros 8 bytes de la huella SHA-256 de la llave como su número. El
      `purpose` de `derive` tiene la forma `modulo.nombre:vN` o falla.
    - `realtime.listeners(topic)` da `{ deviceId, name, deviceLabel }` de cada dispositivo con sesión que
      espera el tema, una vez por dispositivo (`name` es el que le puso la persona, o `null`); con clave,
      `listeners(topic, key)` sigue contando cuántas pestañas la escuchan. Un tema que no está declarado en
      el canal falla, como al publicar. `sendTo` devuelve a cuántas pestañas llegó.
    - `isUuidV7` acepta solo minúsculas, como las escribe `newId`.

    `Actor` con `via` y `offline` (`actor.ts`) va en la tarea 3 de [audit-log.md](audit-log.md), § 14.10,
    que lo lleva a Quién hizo qué. Los diseños que los usan (la caja, presupuestos y pedidos, conteos,
    ofertas, compras, `ai`, `tickets`, la factura, «Pasar a la caja» y sin conexión) no los vuelven a hacer.
    Pruebas: con el reloj de mentira, la medianoche en la zona del negocio, el cambio de mes y el arranque
    después de un día apagado; `derive` da claves distintas para partes que concatenadas son iguales;
    `open(seal(x))` devuelve `x` y un sellado tocado no abre; `listeners` solo de temas `temporary`; un id
    que no es v7 no vale.
15. **Los estilos de la 1.5 y el modo** (arquitectura, «El kit, en piezas», los tokens, y «Las paletas, el
    modo oscuro y los «Para vos»»; ADR-026): `views/v15/styles/` con la letra local, el modo oscuro, las hojas
    de Arcilla, Acero y Bosque ([device-settings.md](device-settings.md), § 12, solo las hojas), los colores
    de los medios de pago y lo impreso en neutro; y `platform/appearance/theme.ts`, nuevo y genérico, con el guion de
    antes de dibujar. Elegir la paleta (`platform/appearance/palette.ts`) es de `device-settings`. Pruebas: 00 ·
    E69, E70, E72 a E74 y E77; cada hoja de paleta solo redefine variables de color; el arranque bajo el
    tope de `pnpm boot`. En el código: `styles/index.css` junta, en este orden, la copia de la maqueta
    en `mockup/common/` (`palette.css`: Lavanda clara, la letra, las formas y los medios de pago;
    `theme-dark.css`; `v15.css` desde 900 px y `phone.css` por debajo; las tres paletas) y `print.css` (ADR-034);
    el modo es `platform/appearance/theme.ts` (`bootTheme`, `setMode`, `toggleMode`, `followDevice`,
    `nextMode` y el `Store` `mode`), que vive en una carpeta porque `platform/` ya tiene 20 archivos y
    ahí va también `palette.ts`. Llamar a `bootTheme()` antes de montar, y en la página antes del primer
    dibujo, lo cablea el armado (E1a.35): la política de seguridad no deja un guion en la página.
16. **Las piezas del kit** (arquitectura, «El kit, en piezas»): cada una en `views/v15/ui/<pieza>/`, sin
    lógica, con su prueba de captura en claro y oscuro; los escenarios de § 7.6 los prueba la tarea 7, con el
    marco. Depende de 15.

    Lo que el código precisó:
    - De la plataforma, las piezas usan solo el contrato de las vistas (`platform/view/`: `device`, `page`,
      `notify`, `words`, `icon-name`, `private`). Lo abierto encima (`sheet/`, `dialog/`) lo anuncia el
      modelo con `useScreen` (`platform/screens.ts`), que la vista no puede importar; los dos dejan inerte
      lo de atrás (`useModal`) y se dibujan arriba de todo (`pageTop()`), no adentro de quien los abre.
    - `help/`: `Help({ label, text, ok })` no dibuja nada sin `text`; `Said({ words, ok })` muestra la forma
      corta y pone la larga en su «?» solo si es distinta. El «Entendido» de la hoja lo da el modelo.
    - `dots/`: el modelo da `NamedAction` (`id`, `label`, `run`, `group`, `disabled`, `danger`, `alsoShown`
      y, en un filtro de un toque, `on`), ya agrupadas (`groups`): con más de un grupo y más de tres opciones
      van por grupo, en el orden en que aparecen, lo que decide `groupActions` de `frame/kit/`, como
      `shownFilters` decide qué pastillas se ven; la pieza dibuja lo que recibe. `DotsShown` dibuja lo que tiene `alsoShown` (un botón suave o un interruptor)
      y `FlipCard`, la ficha cuyo «…» es su dorso. Esc y las flechas son de la capa del teclado.
    - `icon/` es una copia de la de `basic/` (una vista no importa otra), fuera de `pnpm repeated` hasta
      que se borre `basic/`.
    - Lo que se mueve, se queda quieto con `html[data-motion="off"]` (que también pone el sistema).
    - `button/`: `primary` es la acción principal (el color de la acción y `data-primary`); los demás
      aspectos van en `look`. La espera de 300 ms es la de `platform/view/waiting.ts`; lo que se dice a
      partir del segundo es `progress-wait/` (`doing`, `measured` con lo hecho, el total y su texto, y
      `done` con «Listo»). `row-action/` es un `Button` con `primary` solo si `index === 0`.
    - `key-hint/` lee la tecla de `shortcut-hints` y se ve solo con `.show-keys`, que pone la capa del
      teclado; el botón la recibe como `shortcut: { screen, command }`.
    - `payment-method/` recibe el nombre del medio y toma `--<medio>` y `--<medio>-soft` con variables en
      línea; apagado, `off: { short, long }`. `palette-pick/` son radios de verdad, con los colores de cada
      paleta escritos en su CSS por el id (`lavender`, `clay`, `steel`, `forest`).
    - Los textos de las piezas (el «Entendido» de la ayuda, los de `offline-pill/`, el de `empty/`) los
      da el modelo.
