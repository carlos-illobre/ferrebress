# E1a · La base de la 1.5

**Qué deja:** con `?view=v15`, el ambiente de pruebas abre la aplicación nueva: el menú de la 1.5 en la
computadora y la barra de abajo en el celular, «Más», el ojo que tapa los importes, el sol y la luna, la
tarjeta de la conexión y «Sin permiso». Adentro ya andan, con la cara nueva, Usuarios (con Roles y Quién
hizo qué), Administración y los atajos de teclado que cada persona elige. Los roles fijos
(Superadministrador, Administrador y Vendedor) se arman solos, y quien mira Quién hizo qué sin «Ver
costos» ve «$ •••» en lugar del costo. Por dentro queda lo que usan todas las entregas que siguen: el
catálogo de permisos, los registros, el armado, el kit de piezas y las piezas comunes de la plataforma.

**Depende de:** ninguna entrega.

**Hito:** H1 · La base nueva (lo cierra E1a; ver [los hitos](README.md#los-hitos)).

**Antes de empezar:**

- **Las tareas 1 a 11 de `users.md` (§ 24) ya están hechas** (la etapa b de 02, cerrada en el
  [plan](../roadmap.md)): de «`users` 1 a 17» esta entrega hace las 12 a 17 (§ 25.11).
- **El código común se toma por archivo o por carpeta**, como dice «Código común» de cada paquete: dos
  paquetes de la misma ola nunca nombran el mismo archivo ni la misma carpeta. Lo que no nombra, no lo
  toca; si lo necesita, para y lo anota.
- **El kit de la vista** (`src/app/views/v15/styles/` y cada carpeta de `src/app/views/v15/ui/`) es
  código común como `views/basic/ui/` y `views/basic/styles/` (constitución, «Trabajo en paralelo»):
  cada pieza es su propia carpeta y tiene un dueño por vez.

| Paquete | Qué hace | Ola | Depende de | Estado | Esfuerzo |
|---|---|---|---|---|---|
| E1a.01 | `Need`, `can`, los importes y las letras de la cabecera | 1 | — | Hecho | alto |
| E1a.02 | Los formatos de precios, costos, deudas y cantidades | 1 | — | Hecho | medio |
| E1a.03 | Las piezas comunes del servidor: el día del negocio, las claves derivadas y a quién mandarle | 1 | — | Hecho | alto |
| E1a.04 | Los estilos de la 1.5, las cuatro paletas y el modo claro u oscuro | 1 | — | Hecho | medio |
| E1a.05 | Las teclas reservadas y `resolveKeymap` | 1 | — | Hecho | medio |
| E1a.06 | Las sesiones cortadas, `isActive` y «Salir» que avisa | 1 | — | Hecho | alto |
| E1a.07 | El catálogo de permisos con `Need` | 2 | E1a.01 | Hecho | alto |
| E1a.08 | Las piezas del kit, primera parte (ayuda, pestañas, «…», hojas) | 2 | E1a.04 | Hecho | medio |
| E1a.09 | Las piezas del kit, segunda parte (filas, botones, medios de pago, espera) | 2 | E1a.04 | Hecho | medio |
| E1a.10 | El tapado por permiso y lo personal en Quién hizo qué | 2 | E1a.01, E1a.04 | Hecho | alto |
| E1a.11 | El registro del menú y qué ve cada persona | 2 | E1a.01 | Hecho | medio |
| E1a.12 | El ojo y la pieza del importe | 2 | E1a.01, E1a.04 | Hecho | medio |
| E1a.13 | El código usa el catálogo; se borra la lista única | 3 | E1a.07 | Hecho | medio |
| E1a.14 | El registro de los ajustes | 3 | E1a.07 | Hecho | medio |
| E1a.15 | Los números del menú, desde el registro | 3 | E1a.11 | Hecho | medio |
| E1a.16 | Los lugares con nombre | 3 | E1a.11 | Hecho | medio |
| E1a.17 | La puerta del teclado y los atajos de arranque de cada módulo | 3 | E1a.05, E1a.07, E1a.11 | Hecho | medio |
| E1a.18 | El servidor de los atajos elegidos | 3 | E1a.01, E1a.07 | Hecho | medio |
| E1a.19 | El autor con «vía IA» y «Hecho sin conexión» | 3 | E1a.03, E1a.10, E1a.42 | Hecho | alto |
| E1a.20 | Lo privado en la captura | 3 | E1a.12 | Hecho | medio |
| E1a.21 | Los roles fijos y el armado compartido | 4 | E1a.01, E1a.07, E1a.13 | Hecho | alto |
| E1a.22 | Los permisos nuevos de las rutas de Usuarios y el filtro por rol | 4 | E1a.13 | Hecho | medio |
| E1a.23 | «Ver quién hizo qué» sin «Ver costos», y los grupos | 4 | E1a.07, E1a.10, E1a.13 | Hecho | alto |
| E1a.24 | El servidor de los ajustes de todos | 4 | E1a.14, E1a.42 | Hecho | medio |
| E1a.25 | La vista del marco: el menú, la cabecera y Más | 4 | E1a.04, E1a.08, E1a.09, E1a.11, E1a.12, E1a.15 | Hecho | medio |
| E1a.26 | La vista del marco: la conexión, los avisos y «Sin permiso» | 4 | E1a.08, E1a.09, E1a.11, E1a.16 | Hecho | medio |
| E1a.27 | Los atajos elegidos, en la aplicación | 4 | E1a.05, E1a.17, E1a.18 | Hecho | medio |
| E1a.28 | La historia de un dato y «lo que había» | 4 | E1a.19 | Hecho | medio |
| E1a.29 | Quién hizo qué y la cinta en la 1.5 | 4 | E1a.08 a E1a.10, E1a.19 | Hecho | medio |
| E1a.30 | Lo cerrado y el Superadministrador | 5 | E1a.21 | Hecho | alto |
| E1a.31 | El armado del servidor | 5 | E1a.18, E1a.21, E1a.22, E1a.24 | Hecho | alto |
| E1a.32 | Administración en la 1.5 | 5 | E1a.08, E1a.09, E1a.11, E1a.16, E1a.24 | Hecho | medio |
| E1a.33 | «Sin permiso» completo, solo con «Ver las personas» | 5 | E1a.22, E1a.26 | Hecho | medio |
| E1a.34 | El contraste del kit en las cuatro paletas | 5 | E1a.09, E1a.25, E1a.26 | Hecho | medio |
| E1a.35 | El armado de la aplicación y `?view=v15` | 5 | E1a.11, E1a.21, E1a.25, E1a.26 | Hecho | medio |
| E1a.36 | Las reglas y el modelo de Configuración → Atajos | 5 | E1a.27 | Hecho | medio |
| E1a.37 | Las flechas y «Otras cosas» en la 1.5 | 6 | E1a.08, E1a.17, E1a.25 | Hecho | medio |
| E1a.38 | Las teclas en los textos | 5 | E1a.27 | Hecho | medio |
| E1a.39 | Usuarios y Roles en la 1.5: las pestañas y la lista de roles | 6 | E1a.22, E1a.25, E1a.29, E1a.30 | Hecho | alto |
| E1a.40 | Configuración → Atajos de teclado en la 1.5 | 6 | E1a.08, E1a.09, E1a.16, E1a.36 | Hecho | medio |
| E1a.41 | Lo genérico no importa el armado (T152) | 6 | E1a.31, E1a.35 | Hecho | alto |
| E1a.42 | El paso de ruta `reauth` | 1 | — | Hecho | alto |
| E1a.43 | Cierre de la entrega | 17 | Todos los anteriores | Libre | alto |
| E1a.44 | Las capturas del marco, de Usuarios, Roles y Quién hizo qué en la 1.5 | 16 | E1a.32, E1a.34, E1a.35, E1a.39, E1a.47 a E1a.49, E1a.54 a E1a.58 | Libre | medio |
| E1a.45 | Administración de la 1.5 con lo que miran sus pruebas de hoy (T189) | 6 | E1a.32, E1a.35 | Hecho | medio |
| E1a.46 | Quién hizo qué: «Otras N» y las fechas en botones (T182) | 6 | E1a.29 | Hecho | medio |
| E1a.47 | Usuarios en la 1.5: la lista y la tarjeta | 13 | E1a.39, E1a.62, E1a.63, E1a.66 | En curso | alto |
| E1a.48 | Usuarios en la 1.5: lo que se abre encima | 12 | E1a.39, E1a.61, E1a.64, E1a.65 | En curso | alto |
| E1a.49 | Roles en la 1.5: la pantalla de un rol | 12 | E1a.39, E1a.62, E1a.63, E1a.65 | En curso | alto |
| E1a.50 | La base: el kit común de la maqueta, copiado y cargado en la 1.5 | 7 | E1a.34, E1a.35 | Hecho | medio |
| E1a.51 | El catálogo de los componentes de la 1.5 | 7 | E1a.35 | Hecho (69d2c63) | alto |
| E1a.54 | El marco y Más, armados con la biblioteca | 12 | E1a.37, E1a.62, E1a.63 | Hecho | alto |
| E1a.55 | Quién hizo qué y la cinta, armados con la biblioteca | 14 | E1a.46, E1a.62, E1a.63, E1a.67 | En curso | alto |
| E1a.56 | Administración, armada con la biblioteca | 14 | E1a.45, E1a.62, E1a.63, E1a.67 | Hecho | medio |
| E1a.57 | Configuración → Atajos de teclado, armada con la biblioteca | 12 | E1a.40, E1a.62, E1a.64, E1a.65 | Hecho | medio |
| E1a.58 | «Sin permiso», el vacío y «Algo salió mal», armados con la biblioteca | 15 | E1a.33, E1a.54, E1a.55, E1a.65 | Libre | medio |
| E1a.59 | La biblioteca C0: la página de muestra | 8 | E1a.50, E1a.51 | Hecho | alto |
| E1a.60 | La biblioteca C1: la base | 9 | E1a.59 | Hecho | alto |
| E1a.61 | La biblioteca C2: las capas | 10 | E1a.60 | Hecho | alto |
| E1a.62 | La biblioteca C3: el marco de la computadora | 11 | E1a.60, E1a.61 | Hecho | alto |
| E1a.63 | La biblioteca C4: el marco del celular | 11 | E1a.60, E1a.61 | Hecho | alto |
| E1a.64 | La biblioteca C5: los campos y los filtros | 10 | E1a.60 | Hecho | alto |
| E1a.65 | La biblioteca C6: tarjetas, listas y avisos | 11 | E1a.60, E1a.64 | Hecho | alto |
| E1a.66 | La biblioteca C7: los números | 12 | E1a.65 | Hecho | alto |
| E1a.67 | La biblioteca C8: cómo se arma una lista | 13 | E1a.64, E1a.65, E1a.66 | Hecho | alto |
| E1a.68 | La biblioteca C9a: las familias del depósito y del negocio | 14 | E1a.65, E1a.66, E1a.67 | Hecho | alto |
| E1a.69 | La biblioteca C9b: las familias de ventas, cobrar, listas y mejoras | 14 | E1a.65, E1a.66, E1a.67 | Hecho | alto |

La ruta más larga dentro de la entrega (16 pasos, en 17 olas): E1a.01 → E1a.11 → E1a.15 → E1a.25 → E1a.34 → E1a.50 → E1a.59 → E1a.60 → E1a.64 → E1a.65 → E1a.66 → E1a.67 → E1a.55 → E1a.58 → E1a.44 → E1a.43.

**Lo que se mudó:** E1a.42 (el paso `reauth`) llegó de E7.04; el cierre es E1a.43.

**La 1.5 se arma con componentes tomados de la maqueta** (ADR-034). La maqueta no se toca: su HTML y su CSS se
copian una vez a `src/app/views/v15/` y esa copia es el código. En este orden: la base copiada (E1a.50) y el
catálogo de lo común (E1a.51, `docs/technical/v15-components.md`); la biblioteca de componentes, que dibuja el
HTML de la maqueta, en los paquetes C0 a C9b del catálogo (§ 7): la página de muestra (E1a.59), la base
(E1a.60), las capas (E1a.61), el marco de la computadora (E1a.62) y el del celular (E1a.63), los campos y los
filtros (E1a.64), tarjetas, listas y avisos (E1a.65), los números (E1a.66), cómo se arma una lista (E1a.67) y
las familias (E1a.68 y E1a.69); y las pantallas armadas con ella y conectadas al modelo, cada una cuando están
los paquetes que usa: lo ya programado se rehace así (el marco y Más, E1a.54; Quién hizo qué, E1a.55;
Administración, E1a.56; Atajos, E1a.57; «Sin permiso», el vacío y «Algo salió mal», E1a.58), y Usuarios y
Roles (E1a.47 a E1a.49) nacen así.

---

## Ola 1

### E1a.01 · `Need`, `can`, los importes y las letras de la cabecera

- **Diseño:** `frame.md`, tarea 1; de la tarea 13, las letras `k` y `w` y `amount.ts`.
- **Depende de:** nada.
- **Ola:** 1 (va a la vez que E1a.02 a E1a.06 y E1a.42).
- **Código común:** toma `src/shared/contracts/can.ts`, `src/shared/contracts/amount.ts`,
  `src/shared/contracts/header/header-fields.ts`, `src/shared/contracts/header/server-header.ts`,
  `src/server/platform/header-fields.ts` y `src/app/platform/view/space/fit.ts`; nadie más los toca mientras
  dure. Para no pasar de 20 archivos por carpeta, la cabecera se agrupó en `src/shared/contracts/header/` y
  `fit.ts` va con `narrow.ts` en `src/app/platform/view/space/` (se actualizaron quienes los importan); la
  hora aparte tocó además el sello de `src/server/platform/http.ts`, el lector de
  `src/app/platform/server/api.ts` y las cabeceras de mentira de las pruebas.
- **Esfuerzo:** alto: contratos base que usa toda la aplicación (`can`, los importes, la cabecera).
- **Leer:**
  1. `docs/chapters/00-app/summary.md`; `rules.md` R1 (los números del menú).
  2. `docs/technical/modules/frame.md` § 3, § 5 y § 7.4 (el contrato del importe).
  3. `docs/technical/architecture.md`, «Un permiso, o una condición» y «Los números del menú».
  4. ADR-027 (`Need`) y ADR-033 (las letras en una lista por lado, la hora aparte).
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `can` y `permissionsHash` de `src/shared/contracts/can.ts`; `fieldLetter` y `ownLetters`
     de `header/header-fields.ts`; `createHeaderFields().contribute` de `src/server/platform/header-fields.ts`, que
     ya rechaza una letra repetida.
- **Entrega:** nada visible: `can(person, need)` entiende `{ all, any }`; la lista de letras genéricas
  (`v`, `t`, `e`, `p`, `a`, `h`, `l`, `k`, `n`, `m`, `w`) y la hora en `X-Ferrebress-Time`; el contrato
  `{ cents, sensitive, private? }`; `useFit` para medir cuántas pestañas entran.
- **Terminado cuando:** las pruebas de `can` con `all`, `any` y los dos juntos, y de «qué falta» (el
  primero de `all`, si no el primero de `any`); el arranque falla con una letra repetida (frame.md,
  tarea 13); la cabecera sin cambios queda igual entre dos respuestas y pesa menos de 150 bytes (meta
  «La cabecera `X-Ferrebress`» de «El marco, el arranque y los atajos»); `pnpm check`.
- **Ojo:** la hora sale de `X-Ferrebress` y va en `X-Ferrebress-Time` (M1 de la revisión de performance):
  la aplicación de hoy la lee de la cabecera vieja (`src/app/platform/server/clock.ts`), y hay que
  cambiar el lector en el mismo paquete. Las letras de la ferretería (`d`, `s`, `o`) no van acá: son de
  `src/shared/assembly/header-fields.ts` (E1a.21).
- **Lo que deja:** `Need`, `can` y `missingPermission` en `can.ts`; `Amount` en `amount.ts`;
  `headerLetters`, `ownLetters` y `joinLetters` en `header/header-fields.ts` (E1a.21 junta su lista con
  `joinLetters`); `X-Ferrebress-Time` con `formatServerTime` y `parseServerTime`; `useFit(changes)` en
  `view/space/fit.ts`. El lector de la aplicación es `readServerHeader` de
  `src/app/platform/server/api.ts` (`clock.ts` solo guarda la hora).

### E1a.02 · Los formatos de precios, costos, deudas y cantidades

- **Diseño:** `frame.md`, tarea 5.
- **Depende de:** nada.
- **Ola:** 1 (va a la vez que E1a.01, E1a.03 a E1a.06 y E1a.42).
- **Código común:** toma `src/shared/money/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/summary.md`; `rules.md` R8 y sus escenarios «Los formatos».
  2. `docs/technical/modules/frame.md` § 7.8.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: `src/shared/money/money.ts` (las funciones que ya existen se conservan),
     `src/shared/pricing/rounding.ts` (el paso), `src/app/platform/time.ts` para las fechas.
- **Entrega:** `formatPrice`, `formatCost`, `formatDebt`, `formatExact`, `formatTableTotal` y
  `formatQuantity`, puras, en `src/shared/money/format.ts`.
- **Terminado cuando:** 00 · E45, E46, E88, E90, E132, y las fechas de
  `platform/time.ts`: 00 · E47, E66 y E87, cada una con lo que dice su escenario; `pnpm check`.
- **Ojo:** un costo nunca se redondea (`formatCost` en millonésimos, siempre con centavos). La lista de
  unidades y sus abreviaturas es de `catalog` (`src/shared/contracts/units.ts`): si todavía no existe,
  `formatQuantity` recibe la abreviatura, no la inventa.

### E1a.03 · Las piezas comunes del servidor: el día del negocio, las claves derivadas y a quién mandarle

- **Diseño:** `frame.md` § 12, tarea 14 (ADR-033 y ADR-030), en `src/server/platform/`: `clock.onBusinessDay`,
  `secrets.ts` entero (`derive`, `seal`, `open` y `last4`, con `SECRETS_KEY` nueva y obligatoria y
  `SECRETS_KEY_OLD` para cambiarla), `realtime.listeners` y `realtime.sendTo`, e `isUuidV7` en `ids.ts`. Son
  las piezas que usan después `tickets`, la caja, los pedidos, Vender, la factura, la IA y lo hecho sin
  conexión: ninguno las vuelve a escribir.
- **Depende de:** nada.
- **Ola:** 1 (va a la vez que E1a.01, E1a.02, E1a.04 a E1a.06 y E1a.42).
- **Código común:** toma `src/server/platform/clock.ts`, `src/server/platform/secrets.ts` (nuevo),
  `src/server/platform/ids.ts`, `src/server/platform/realtime/` y `src/server/platform/config.ts`; además,
  una línea de `src/server/platform/settings.ts` (`businessDayCheckMs`), pasarle `devices` a
  `createRealtime` en `src/server/app.ts`, y `src/server/testing/realtime.ts` (un dispositivo por sesión).
- **Esfuerzo:** alto: piezas comunes del servidor, con las claves derivadas (`secrets`).
- **Leer:**
  1. ADR-033 entero; ADR-030 (`SECRETS_KEY`, en el `.env`); ADR-083 («Pasar a la caja», quien usa `sendTo`).
  2. `docs/technical/architecture.md`, «Escala» (lo de `onBusinessDay` con varias copias) y «Los números del
     menú».
  3. `docs/technical/security-review.md`, hallazgo 18 (`derive`).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `Clock` y `systemClock` de `clock.ts`; `every` de `src/server/platform/modules.ts`;
     `businessTimeZone()` de `src/shared/time/business.ts`; el `hub.ts` y `topics.ts` de
     `src/server/platform/realtime/`; `src/server/platform/device-names.ts` (el nombre del dispositivo en
     `listeners`); `deploy/oracle/install.sh` («La configuración»: genera `SECRETS_KEY`).
- **Entrega:** nada visible: el aviso al empezar cada día del negocio (y una vez al arrancar si cambió con el
  servidor apagado), las claves derivadas de `SECRETS_KEY`, guardar un secreto cifrado y abrirlo (`seal`,
  `open`, `last4`), reconocer un `id` UUID v7 y mandarle un tema a un solo dispositivo.
- **Terminado cuando:** las pruebas con el reloj de mentira (la medianoche en la zona del negocio, el cambio
  de mes, el arranque después de un día apagado); `derive` da claves distintas para partes que concatenadas
  son iguales; `listeners` solo de temas `temporary`; `open` de algo alterado o con otra llave falla y `last4`
  no devuelve más que los últimos cuatro; `isUuidV7` rechaza un `id` que no es v7, sin mirar su hora; `pnpm
  check`.
- **Ojo:** en `derive`, cada parte va con su largo delante (hallazgo 18) y `purpose` lleva su versión
  (`tickets.pending:v1`). `SECRETS_KEY` es una variable nueva y obligatoria del `.env`: va en `.env.example`,
  en `src/server/testing/config.ts` y en `tests/e2e/stack/start.ts`, y antes de subir se le avisa a Carlos
  para cargarla en el servidor de pruebas (si falta, el servidor no arranca).  Nada de un temporizador propio:
  `onBusinessDay` se apoya en `every`.

### E1a.04 · Los estilos de la 1.5, las cuatro paletas y el modo claro u oscuro

- **Diseño:** `frame.md` § 12, tarea 15 (los estilos de la 1.5, el modo y `platform/appearance/theme.ts`): arquitectura,
  «El kit, en piezas» (los tokens) y «Las paletas, el modo oscuro y los «Para vos»»; ADR-026
  (`views/v15/styles/`); `frame.md` § 7.10 (el modo); de `device-settings.md` § 12 (tarea 7), solo las hojas
  de `styles/palettes/` y la impresión neutra.
- **Depende de:** nada.
- **Ola:** 1 (va a la vez que E1a.01 a E1a.03, E1a.05, E1a.06 y E1a.42).
- **Código común:** toma `src/app/views/v15/styles/` y `src/app/platform/appearance/theme.ts` (nuevo).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/design/mockups/v15/design-notes.md`, «Paleta», «Letra», «Forma», «El modo oscuro», «Las paletas:
     Lavanda, Arcilla, Acero y Bosque» y «Movimiento».
  2. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  3. Maqueta: `docs/design/mockups/v15/common/palette.css`, `theme-dark.css`, `palettes/`, `theme.js`,
     `v15.css` y `fonts/`.
  4. `docs/technical/modules/device-settings.md` § 12; `frame.md` § 7.10.
  5. ADR-026, ADR-013 (CSS sin herramientas).
  6. Reutiliza: `src/app/views/basic/styles/fonts/` (Manrope), `src/app/platform/motion.ts` (sin animaciones
     con `motionOff`), `src/app/platform/device/storage.ts` y `schema.ts` para leer lo guardado.
- **Entrega:** la hoja de tokens de la 1.5 con la letra local (Kanit y Manrope), el modo oscuro, las
  hojas de Arcilla, Acero y Bosque, los colores de los medios de pago en `styles/payment-methods.css`, lo
  impreso en neutro, y el guion de antes de dibujar que pone la marca del modo (el sol y la luna los
  dibuja E1a.25).
- **Terminado cuando:** 00 · E69, E70, E72 a E74 y E77 (el modo, el fundido y en el acto sin
  animaciones); una prueba que mira que cada hoja de paleta solo redefine variables de color con los
  nombres de los tokens; el peso del arranque con las tres hojas bajo los 256 KB de `pnpm boot` (meta
  «El arranque la primera vez»); `pnpm check`.
- **Ojo:** `frame.md` dice que `platform/appearance/theme.ts` ya existe y no existe: se escribe acá, genérico y sin
  negocio. `platform/appearance/palette.ts` (elegir la paleta y quién puede, con «Configuración completa») es de
  `device-settings` en E1b: acá la paleta se prueba poniendo `data-palette` a mano. Ninguna pieza
  genérica nombra `payment-methods.css`. Movimiento solo con `transform` y `opacity`.

### E1a.05 · Las teclas reservadas y `resolveKeymap`

- **Diseño:** `keyboard-shortcuts.md`, tarea 2.
- **Depende de:** nada.
- **Ola:** 1 (va a la vez que E1a.01 a E1a.04, E1a.06 y E1a.42).
- **Código común:** toma `packages/keyboard/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `keyboard-shortcuts.md` § 3 (lo reservado), § 7.5 (la última fila de la tabla) y § 9.
  2. 21 · R3.4, R5.2, R5.5 y R5.9.
  3. ADR-040.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `combo.ts` y `define.ts` de `packages/keyboard/src/shortcuts/`.
- **Entrega:** la lista única de teclas reservadas (`reserved.ts`), que usarán el servidor y la
  aplicación, y lo resuelto: las de arranque con lo elegido encima, «Sin tecla» cuando choca.
- **Terminado cuando:** E26, E34, E35, E41 y E42 de 21; `resolveKeymap` con 1.000 acciones en
  menos de 2 ms (meta de `GET /api/me/shortcuts`); `pnpm check`.
- **Ojo:** el paquete es genérico: nada de nombres de pantallas de la ferretería.

### E1a.06 · Las sesiones cortadas, `isActive` y «Salir» que avisa

- **Diseño:** `users.md`, tarea 17: `user.sessions-cut` al «Cerrar todas» y al «Se perdió un
  celular», `isActive` en la fachada y «Salir» que avisa a la aplicación antes de borrar la sesión.
- **Depende de:** nada.
- **Ola:** 1 (va a la vez que E1a.01 a E1a.05 y E1a.42).
- **Código común:** ninguno.
- **Esfuerzo:** alto: seguridad: cortar las sesiones de una persona.
- **Leer:**
  1. `docs/chapters/02-users/summary.md`; `rules.md` R5 (R5.4).
  2. `users.md` § 25.9.
  3. ADR-052 (por qué «Salir» avisa: la clave de la pestaña de los avisos sin mandar) y ADR-029 (`isActive`,
     para no abrir los enlaces de una persona dada de baja).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `ServerEvents` de `src/server/platform/events.ts` (cada módulo lo amplía en su `index.ts`,
     como ya hace `users`), las rutas de cortar sesiones de Usuarios, que están en
     `src/server/modules/sign-in/access/` (`cutting.ts` y `users-routes.ts`), la memoria con contador de
     `src/server/platform/memory.ts`, y «Salir» en `src/app/modules/sign-in/session.ts`.
- **Entrega:** nada visible: el evento al cortar sesiones y la pregunta «¿sigue activa?» para quien la
  necesite después.
- **Terminado cuando:** el evento sale una vez, después de confirmar, en los dos casos; `isActive` sin
  consultas con la persona en memoria; «Salir» avisa antes de borrar; `pnpm check`. La prueba de 02 ·
  E102 la cierra `mcp`, con su oyente, después de E9.
- **Ojo:** el evento se publica dentro de la transacción del corte (`src/server/platform/events.ts`); lo
  que tiene que pasar después de confirmar, quien escucha lo devuelve como `AfterCommit`. Cortar sesiones
  corta también las IA conectadas (02 · R5.4, E102): el evento lo escucha `mcp`, que llega después de E9.

### E1a.42 · El paso de ruta `reauth`

- **Diseño:** `sign-in.md`, tarea 14, solo el paso `reauth` (§ 18.4); lo demás de la tarea 14 va en E13.03. Va
  en esta entrega porque lo usan los ajustes de Administración que piden reautenticarse (`SettingDef` con
  `reauth`, E1a.24), y después el certificado de ARCA (E7.06) y la clave de la IA (E10.03).
- **Depende de:** nada.
- **Ola:** 1 (va a la vez que E1a.01 a E1a.06).
- **Código común:** toma `src/server/platform/guards.ts` (suma el paso `reauth` a los pasos de una ruta), y
  nadie más lo toca mientras dure; muda el tope de R3.8 de `users/settings.ts` a `platform/settings.ts` y
  `confirmed` de `users/guards.ts` llama a la regla de la plataforma.
- **Esfuerzo:** alto: el paso `reauth` de la plataforma, para Usuarios, Administración y ARCA.
- **Leer:**
  1. `docs/technical/modules/sign-in.md` § 6 (la sesión) y § 18.4 («El paso de ruta `reauth`»).
  2. `docs/technical/modules/administration.md` § 13.8 (la reautenticación en una ruta que no es un ajuste).
  3. ADR-015.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `confirmed` de `src/server/modules/users/guards.ts` (la confirmación reciente de la sesión)
     y la forma de los pasos de `src/server/platform/guards.ts`; cómo anota un rechazo Usuarios (`rejected` de
     `src/server/modules/users/routes.ts`: `users.rejected` con el motivo, una vez por ventana).
- **Entrega:** un paso que cualquier ruta declara antes de lo suyo y que pide haberse identificado hace poco,
  igual que Usuarios.
- **Terminado cuando:** una ruta de prueba con `reauth` sin la confirmación reciente se rechaza con el motivo
  de Usuarios y queda anotado; con la confirmación, pasa; `pnpm check`.
- **Ojo:** una sola regla para Usuarios, Administración y ARCA: no copiar la de `users`, moverla o
  llamarla.

## Ola 2

### E1a.07 · El catálogo de permisos con `Need`

- **Diseño:** `users.md` § 25.11, tarea 12, que declara el catálogo entero de una vez (el archivo de `users`,
  el orden de los grupos; borrar la lista única va en E1a.13); el catálogo de la base de ADR-027; de
  `users.md` tarea 17, `tickets.handle` y `ai.key`; de `keyboard-shortcuts.md` tarea 1, el archivo
  `permissions/keyboard-shortcuts.ts`.
- **Depende de:** E1a.01.
- **Ola:** 2 (va a la vez que E1a.08 a E1a.12).
- **Código común:** toma `src/shared/contracts/permissions/` (nueva) y
  `src/shared/assembly/permissions.ts` (nuevo).
- **Esfuerzo:** alto: el catálogo de permisos, que usan todos los módulos.
- **Leer:**
  1. `docs/chapters/02-users/summary.md`; `rules.md` R7, R8 y R9.
  2. `docs/technical/architecture.md`, «El catálogo» (la tabla entera) y «Cómo se pregunta».
  3. `users.md` § 25.1 y § 25.3; `assembly.md` § 3.1 (la forma de `permissions.ts`).
  4. ADR-027 y ADR-025.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `src/shared/contracts/permissions.ts` de hoy (los identificadores, nombres y explicaciones
     que se conservan) y su prueba.
  7. Las explicaciones de los permisos nuevos, de la tabla «Qué deja hacer» del capítulo que define cada
     uno: 10 · R1.2 y `rules-invoicing.md` R10.13; 08 · R1.2, R10.14 y R17.2; 07 · R4.3, R16.1 y R17.2;
     09 · R1.3; 16 · R1.2 y R10.1; 11 · R1.2; 13 · R1.2; 14 · R1.2, R9.2 y R18.3; 05 · R3.5;
     06 · R1.4, R9.3, R13.2, R13.20 y R23.4; 12 · R1.3; 17 · R1.2; 19 · R2.1; 04 · R12.3; 03 · R6.1 y
     R11.2; 21 · R1.1. `keyboard-shortcuts.md` § 10 (el permiso, grupo Configuración, `personal`).
- **Entrega:** nada visible: un archivo de permisos por módulo con todos los de la tabla de la
  arquitectura (también los de los módulos que llegan después), `createPermissionCatalog` que cierra
  las inclusiones y falla al arrancar si algo no cierra, y el orden de los grupos de 02 · E66.
- **Terminado cuando:** 02 · E66, E70, E71 y E94; las pruebas de lo que no cierra (repetido, inclusión
  que no existe, ciclo, uno sin `superadmin` que incluye uno con `superadmin`); la prueba que fija el
  catálogo cerrado entero contra la tabla; `pnpm check`.
- **Ojo:** los identificadores de hoy no cambian (los roles guardados siguen valiendo). **`audit-log.view`
  sigue incluyendo `price-lists.costs` hasta E1a.23**, que lo saca junto con `shownWith`: si se saca
  antes, un costo se ve sin el permiso. «Vender sobre el límite» y «Ajustar la caja» no los incluye
  nadie (02 · E66). Son unos 20 archivos chicos, solo declaraciones.

### E1a.08 · Las piezas del kit, primera parte (ayuda, pestañas, «…», hojas)

- **Diseño:** `frame.md` § 12, tarea 16, la primera parte de las piezas; arquitectura, «El kit, en piezas»;
  ADR-026; `frame.md` § 7.6 y, de la tarea 7, la parte que prueba estas piezas.
- **Depende de:** E1a.04.
- **Ola:** 2 (va a la vez que E1a.07 y E1a.09 a E1a.12).
- **Código común:** toma, en `src/app/views/v15/ui/`, las carpetas `help/`, `disclosure/`, `tabs/`,
  `stat-pill/`, `search-top/`, `dots/`, `split/`, `sheet/`, `dialog/`, `toast/` e `icon/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. 00 · R2.14, R2.15, R3.2, R3.4 y R3.7.
  2. `frame.md` § 7.6; arquitectura, «El kit, en piezas» y «Cómo usa una pantalla el kit sin tocar su
     lógica».
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/common/index.html` y `phone.html`; `design-notes.md`, «Piezas» y
     «Movimiento».
  5. ADR-026 y ADR-019 (sin `fetch`, sin temporizadores, sin `document`).
  6. Reutiliza: `src/app/platform/view/icon-name.ts`, `src/app/platform/screens.ts` (lo abierto encima),
     `src/app/views/basic/ui/` como referencia de cómo se prueba una pieza (no se importa);
     `src/app/platform/view/page.ts` (`useOutside`, `useModal`) y `device.ts` (`isPhone`): de la plataforma,
     la vista solo importa `platform/view/` (`.dependency-cruiser.cjs`).
- **Entrega:** las piezas que usan todas las pantallas, cada una con su CSS al lado, sin lógica: reciben
  datos y avisan lo que se toca.
- **Terminado cuando:** 00 · E12g, E18, E19, E62, E64, E65, E79 y E89, con la prueba de cada pieza
  (las capturas de las piezas, en claro y oscuro, en la computadora y el celular, las saca E1a.34, cuando
  la 1.5 ya se monta); la píldora de `tabs/` se mueve solo con `transform`; `pnpm check`.
- **Ojo:** «Sin forma larga, no hay «?»» (R3.4). `dots/` recibe las acciones con nombre del modelo con
  las mismas reglas que su botón (permiso, sin conexión, si confirma): la pieza no decide nada. Ninguna
  pieza importa de `platform/` más que `platform/view/`, ni reglas.

### E1a.09 · Las piezas del kit, segunda parte (filas, botones, medios de pago, espera)

- **Diseño:** `frame.md` § 12, tarea 16, la segunda parte de las piezas; arquitectura, «El kit, en piezas»;
  ADR-026; `frame.md` § 7.6 (la acción principal y la lista vacía) y, de la tarea 7, la parte que prueba estas
  piezas; de la tarea 13, `ui/progress-wait/`.
- **Depende de:** E1a.04.
- **Ola:** 2 (va a la vez que E1a.07, E1a.08 y E1a.10 a E1a.12).
- **Código común:** toma, en `src/app/views/v15/ui/`, las carpetas `button/`, `row-action/`, `empty/`,
  `setting-row/`, `go-row/`, `hero/`, `group-head/`, `offline-pill/`, `palette-pick/`,
  `payment-method/`, `progress-wait/`, `key/` y `key-hint/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R11 (los colores con significado); 00 · R1.12, R3.6 y R7.3.
  2. `frame.md` § 7.6; arquitectura, «El kit, en piezas»; `keyboard-shortcuts.md` § 7.3 (lo que pinta
     `key-hint/`).
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/common/index.html` y `phone.html`; `design-notes.md`, «Piezas».
  5. ADR-026.
  6. Reutiliza: `src/app/platform/view/shortcut-hints.ts` (las teclas a la vista), `waiting.ts` (la espera
     del botón) y las piezas de E1a.08 (`help/` para cada «?»).
- **Entrega:** las filas de ajustes y de ir a otra pantalla, el número grande, el encabezado de grupo, la
  lista vacía, el botón principal, el medio de pago con su color, las marcas de lo hecho sin conexión, la
  muestra de colores, la espera con avance y las teclas.
- **Terminado cuando:** 00 · E60 (la acción principal solo en el primer renglón, con
  la prueba de `row-action/`) y 00 · E78 (la lista vacía), cada pieza con su prueba (las capturas,
  en E1a.34); `pnpm check`.
- **Ojo:** `payment-method/` lee el color de `styles/payment-methods.css` por el nombre del medio que le
  da el modelo; la pieza no conoce los medios. Apagado, muestra el motivo corto y la ayuda larga.

### E1a.10 · El tapado por permiso y lo personal en Quién hizo qué

- **Diseño:** `audit-log.md`, tarea 14.10-1.
- **Depende de:** E1a.01 y E1a.04.
- **Ola:** 2 (va a la vez que E1a.07 a E1a.09, E1a.11 y E1a.12).
- **Código común:** toma `src/shared/visibility/` (nueva), `src/shared/audit-log/index.ts` y
  `kinds.ts`, `src/shared/contracts/audit-log.ts` (`Change`, con el «cambió» sin valores),
  `src/server/platform/storage/audit/`, `src/server/modules/audit-log/index.ts` (donde se le da a la
  plataforma cómo sacar lo personal) y `src/app/views/v15/ui/hidden/`.
- **Esfuerzo:** alto: lo tapado por permiso y lo personal en la auditoría de la plataforma.
- **Leer:**
  1. `docs/chapters/05-audit-log/summary.md`; `rules.md` R2.5, R3.1 y R3.2; `13-customers/rules.md` R12.3
     (la lista de los datos personales).
  2. `audit-log.md` § 2.2, § 14.3, § 14.4, § 14.6 y § 14.7.
  3. ADR-033 (`hideFields`) y ADR-004.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `src/server/platform/storage/audit/write.ts` (donde se sacan los campos al anotar),
     `provideTone` como modelo de `providePrivateFields`, `src/server/audit-catalog.test.ts` (la prueba del
     catálogo).
- **Entrega:** nada visible todavía: `hideFields(value, shownWith, can)` con la marca `{ hidden: true }`,
  `shownWith` y `privateFields` en la forma del catálogo, los datos personales que se guardan como «cambió»
  sin valores, y la pieza `Hidden` («$ •••»).
- **Terminado cuando:** 05 · E60 y E68, 05 · E60 (la prueba anota el cambio de teléfono y
  domicilio de un tipo de prueba y mira el archivo SQLite, no solo la respuesta); la prueba del catálogo
  suma «todo campo con importe declara su `shownWith`»; tapar una página de 20 en menos de 1 ms (§ 14.7);
  `pnpm check`.
- **Ojo:** lo personal se saca **al anotar**, no al leer (si no, borrar un cliente a pedido deja copias).
  La plataforma no importa el catálogo: `audit-log` le da al arrancar cómo se sacan.

### E1a.11 · El registro del menú y qué ve cada persona

- **Diseño:** `frame.md`, tarea 2; de la tarea 13, `MenuTab` con sus campos (`name`, `screens`, `count`,
  `offline`, `lazy`), `MoreOption` y `need: 'session'`.
- **Depende de:** E1a.01.
- **Ola:** 2 (va a la vez que E1a.07 a E1a.10 y E1a.12).
- **Código común:** ninguno (usa `fit.ts`, que es de E1a.01).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/summary.md`; `rules.md` R1, R12 y sus escenarios «El menú» y «Lo que ve cada
     rol»; 00 · R1.1 a R1.8, R1.11 y R12.1.
  2. `frame.md` § 6 (lo que anda sin conexión), § 7.1 y § 9.
  3. Arquitectura, «Los registros» (la fila del menú).
  4. ADR-026 y ADR-028.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `src/app/modules/frame/menu.ts` y `permission.ts` de hoy (las reglas que se conservan),
     `src/app/platform/lazy.ts`, `useFit` (`src/app/platform/view/space/fit.ts`).
  7. `keyboard-shortcuts.md` § 7.3 (qué es `screens` en cada pestaña) y la revisión de performance, tabla
     «El marco, el arranque y los atajos» (la meta del menú y `fitTabs`).
- **Entrega:** nada visible: el marco recibe las partes con `provideMenu(parts, more)` en lugar de
  tenerlas escritas, y decide qué pestañas ve cada persona, la primera opción, «Pronto», la pestaña fija
  del celular (`phoneParts`) y qué pestañas entran en la tira (`fitTabs`).
- **Terminado cuando:** 00 · E01, E01b, E57, E61, E63, E91, E92, E02, E02b, E03,
  E04, E57, E58, E61, E63 y E91; el control del registro falla con un `id` repetido, una dirección en dos
  pestañas, un `pinnedBeside` que no existe o un `need` fuera del catálogo (con un catálogo de prueba);
  armar el menú con 60 pestañas y `fitTabs` en menos de 1 ms (meta «El menú y `fitTabs`»); `pnpm check`.
- **Ojo:** el marco es genérico: ni una parte de la ferretería en `modules/frame/` (las registra
  E1a.35). La pestaña fija nunca va a «Más». Una dirección que no está en el registro abre la primera
  opción, nunca algo armado con ella.

### E1a.12 · El ojo y la pieza del importe

- **Diseño:** `frame.md`, tarea 4.
- **Depende de:** E1a.01 y E1a.04.
- **Ola:** 2 (va a la vez que E1a.07 a E1a.11).
- **Código común:** toma `src/app/views/v15/ui/amount/`, `src/app/modules/frame/eye.ts` (nuevo) y
  `src/app/modules/frame/settings.ts` (el tope de personas del ojo).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R1.13 y los escenarios «El ojo»; 00 · R1.13 a R1.16.
  2. `frame.md` § 2, § 7.4 y § 8 (lo guardado en `eye`).
  3. Arquitectura, «Cuándo se ve el ojo».
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `src/app/platform/device/storage.ts` y `src/app/platform/schema.ts`.
- **Entrega:** el estado del ojo por persona en el dispositivo y `ui/amount/`, que pone «$ ••••» en la
  misma letra sin mover nada.
- **Terminado cuando:** 00 · E99 a E101 y E103 (E104, la planilla y el PDF, va en E1b.24, que arma
  los documentos); 00 · E131; el ojo cambia en un cuadro, sin
  pedidos (frame.md § 9); `pnpm check`.
- **Ojo:** lo guardado en `eye` se valida (UUID, tope de 20, `Object.hasOwn`) y lo roto vale como «ojo
  abierto». El ojo no es un control: lo que el permiso no deja ver no llega. Lo que se manda o se
  imprime no lee el ojo.

## Ola 3

### E1a.13 · El código usa el catálogo; se borra la lista única

- **Diseño:** `users.md`, tarea 12 (lo que queda: borrar la lista única de `permissions.ts` con
  `permissionGroups` y pasar el código al catálogo); arquitectura, «Cómo se pregunta»
  (`permissions.require(need)`).
- **Depende de:** E1a.07.
- **Ola:** 3 (va a la vez que E1a.14 a E1a.20).
- **Código común:** toma `src/shared/contracts/permissions.ts` (se borra),
  `src/server/platform/permissions.ts`
  y `src/shared/audit-log/platform.ts`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `users.md` § 25.3 y § 25.4 (primera parte).
  2. Arquitectura, «Cómo se pregunta» y «Controles en `pnpm check`».
  3. ADR-027.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `src/server/routes-permissions.test.ts` (la prueba de cerrado por defecto, que pasa a mirar
     el `need`), `permissions.require` de hoy.
- **Entrega:** nada visible: todo el código pregunta con `Need` y el catálogo; ya no hay lista a mano.
- **Terminado cuando:** las pruebas de hoy de permisos siguen verdes; la prueba de rutas falla si una no
  declara su `need`; `permissions.require({ all, any })`; el paso de permisos sigue con cero consultas con
  la persona en memoria (users.md § 22); `pnpm check`.
- **Ojo:** son unos 28 archivos que cambian solo la línea que importa la lista: es un cambio mecánico,
  no se reescribe lógica. No se toca ningún identificador.

### E1a.14 · El registro de los ajustes

- **Diseño:** `administration.md`, tareas 13.10-1 y 13.10-4 (la parte de los dueños que ya existen:
  `catalog`, `sign-in`, `device-link`, `price-lists`); de la tarea 5, `SettingDef` con `confirm`,
  `reauth` e `initial` opcional y los ajustes de los datos del negocio.
- **Depende de:** E1a.07.
- **Ola:** 3 (va a la vez que E1a.13 y E1a.15 a E1a.20).
- **Código común:** toma `src/shared/contracts/settings/` (nueva), `src/shared/contracts/administration.ts`
  y `src/shared/assembly/settings.ts` (nuevo).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/summary.md`; `rules.md` R1.3, R1.4, R2.1 y R23.
  2. `administration.md` § 2 («Los ajustes») y § 13.2.
  3. Arquitectura, «Los registros» (la fila de los ajustes).
  4. ADR-028 y ADR-042 (listas escritas a mano).
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `src/shared/contracts/administration.ts` (las formas de hoy),
     `src/server/modules/administration/memory.ts` y su validación al arrancar.
- **Entrega:** nada visible: cada módulo declara sus ajustes en su archivo, con su grupo, quién lo ve y
  quién lo cambia; los grupos de la ferretería antes de los genéricos.
- **Terminado cuando:** una clave repetida, un grupo que no existe o un valor guardado inválido no dejan
  arrancar; los valores guardados de hoy siguen; 06 · E67 (un ajuste sin `initial` lee `undefined`);
  `pnpm check`.
- **Ojo:** las claves de hoy no cambian de nombre (lo guardado tiene que seguir valiendo). El grupo `ai`
  no se lista en la pantalla general. Un `schema` de objetos es estricto.

### E1a.15 · Los números del menú, desde el registro

- **Diseño:** `frame.md`, tarea 3.
- **Depende de:** E1a.11.
- **Ola:** 3 (va a la vez que E1a.13, E1a.14 y E1a.16 a E1a.20).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R1 (los números) y 00 · R1.9 y R4.3.
  2. `frame.md` § 4, § 5 y § 7.3.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: `src/app/modules/frame/counts.ts`, `onField` de `src/app/platform/server/fields.ts`.
- **Entrega:** cada pestaña muestra su número y la parte suma los de sus pestañas visibles; Más suma solo
  las anomalías.
- **Terminado cuando:** 00 · E01 (en parte)c y E59; 00 · E01 (en parte)c y E59; cero pedidos propios
  del marco (frame.md § 9); `pnpm check`.
- **Ojo:** una pestaña que la persona no ve no suma aunque el campo llegue. Ningún temporizador: los
  números llegan con los pedidos de siempre.

### E1a.16 · Los lugares con nombre

- **Diseño:** `frame.md`, tarea 6.
- **Depende de:** E1a.11.
- **Ola:** 3 (va a la vez que E1a.13 a E1a.15 y E1a.17 a E1a.20).
- **Código común:** toma `src/app/views/v15/slots/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `frame.md` § 7.12.
  2. Arquitectura, «Los lugares con nombre» (la lista entera, que va a `slots/names.ts`).
  3. ADR-026.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
- **Entrega:** nada visible: `registerSlot({ slot, need, card })`, `<Slot>` que dibuja en orden las
  tarjetas que la persona puede ver, y la forma de las pantallas de Administración y de Configuración.
- **Terminado cuando:** las pruebas del registro: el orden, el `need`, el arranque que falla con un lugar
  que nadie ofrece; `pnpm check`.
- **Ojo:** el lugar no pasa datos, solo el identificador de lo que se ve; cada tarjeta trae lo suyo con
  su ruta y su permiso, y se baja con su módulo.

### E1a.17 · La puerta del teclado y los atajos de arranque de cada módulo

- **Diseño:** `keyboard-shortcuts.md`, tareas 1 (la puerta y las capas con `enabled`; el archivo del
  permiso está en E1a.07), 3 y 11 (`name` en `defineShortcuts`, «Parte · Pantalla» con `screens`,
  `arrows: 'screen'` y Alt + Mayús + A con `'session'`).
- **Depende de:** E1a.05, E1a.07 y E1a.11.
- **Ola:** 3 (va a la vez que E1a.13 a E1a.16 y E1a.18 a E1a.20).
- **Código común:** toma `packages/keyboard/` y `src/app/keyboard/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. 21 · R1, R3 y R4; `docs/chapters/02-users/rules.md` R9.2 y R9.5;
     `00-app/rules.md` R12.2.
  2. `keyboard-shortcuts.md` § 7.1, § 7.3 y § 10.
  3. ADR-040, ADR-041 y ADR-020.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `src/app/keyboard/shortcuts/keymap.ts` (las teclas de hoy, que se reparten),
     `defineShortcuts` y `startShortcuts` de `packages/keyboard`, los `shortcuts/` que ya tiene cada módulo.
- **Entrega:** sin «Atajos de teclado», el teclado hace solo lo del navegador; con el permiso, en la
  computadora, las mismas teclas de hoy, ahora declaradas por cada módulo con el nombre de su acción.
- **Terminado cuando:** 21 · E01 a E04, E22 a E25, E27 a E29 y E47 a E49 (darle o sacarle el
  permiso a un rol de la persona, sin recargar); `keys.test.ts` reemplaza a `keymap.test.ts` (como mucho 8
  letras con Alt por pantalla, y cada tecla de arranque ya escrita como la deja `normalizeCombo`, porque
  `resolveKeymap` compara las teclas tal como llegan); con la puerta cerrada la capa no se baja; `pnpm check`.
- **Ojo:** toca el `shortcuts/` de cada módulo de la aplicación (unos 10 archivos chicos). Mueve solo las
  teclas que no cumplen 21 · R3.1 y R3.5 (Alt O y Alt E son de toda la aplicación), a las de la
  maqueta elegida (`design-notes.md`); las demás no cambian, solo dónde están. La puerta se vuelve a mirar con la huella `p`. En la entrada no hay
  atajos.

### E1a.18 · El servidor de los atajos elegidos

- **Diseño:** `keyboard-shortcuts.md`, tarea 4.
- **Depende de:** E1a.01 (la letra `k`) y E1a.07.
- **Ola:** 3 (va a la vez que E1a.13 a E1a.17, E1a.19 y E1a.20).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. 21 · R5 y R7.4.
  2. `keyboard-shortcuts.md` § 2, § 3, § 4, § 8 y § 9.
  3. ADR-040.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `reserved.ts` y `combo.ts` de `packages/keyboard`, `permissionsHash` (el FNV-1a de la
     huella), `createHeaderFields().contribute`, el límite de pedidos por sesión de
     `src/server/platform/limits/rate-limit.ts`.
- **Entrega:** nada visible: `GET` y `PUT /api/me/shortcuts` sobre la persona de la sesión, la tabla
  `keyboard_shortcuts.choices` y la huella en el campo `k`.
- **Terminado cuando:** 21 · E39, E43, E50 y E51; la capa de datos al 100 %; `GET` con 1 consulta,
  menos de 20 ms y 3 KB con 500 filas, y `PUT` con 2 consultas y menos de 50 ms (metas de los atajos);
  `pnpm check`.
- **Ojo:** las rutas no reciben un identificador de persona: un `userId` en el cuerpo lo rechaza el
  esquema (E51). No va a Quién hizo qué. Sacar el permiso no borra filas.

### E1a.19 · El autor con «vía IA» y «Hecho sin conexión»

- **Diseño:** `audit-log.md`, tarea 14.10-3 y, de la tarea 6, el filtro «vía IA» y la marca «Hecho sin
  conexión»; `Actor` con `via` y `offline` de ADR-033.
- **Depende de:** E1a.03 y E1a.10; E1a.42 (los dos tocan `src/server/platform/guards.ts`: primero el paso
  `reauth`).
- **Ola:** 3 (va a la vez que E1a.13 a E1a.18 y E1a.20).
- **Código común:** toma `src/server/platform/actor.ts` (nuevo), `src/server/platform/guards.ts`,
  `src/server/platform/storage/audit/` y `src/shared/contracts/audit-log.ts`.
- **Esfuerzo:** alto: el autor de cada acción en la plataforma (`guards`), que no se puede falsear.
- **Leer:**
  1. `docs/chapters/05-audit-log/rules.md` R2 y sus escenarios; E66, E67 y E70.
  2. `audit-log.md` § 2.1, § 14.2, § 14.5 y § 14.8.
  3. ADR-033 (`Actor`).
  4. `docs/technical/security-review.md`, hallazgo 3 (la hora en el cuerpo).
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `guards.record` y `proven` (el mismo camino para un parámetro que solo arma un módulo).
     Dónde están: `src/server/platform/guards.ts` (`guards.record`, `proven`).
  7. 05 · R2.2, R7.3, R7.4, E57 y E59; 15 · R12.1 y E48 (la marca sin conexión es del
     capítulo 08); `docs/chapters/05-audit-log/rules.md` R7.4 y E69.
  8. Para las rutas de prueba de `mcp` y `offline`: `testRoutes` de `src/server/testing/sign-in/sign-in-server.ts`.
- **Entrega:** el autor que reciben las fachadas que escriben; en Quién hizo qué, la marca «vía IA» con
  el nombre de la IA, el filtro «Vía IA» como un botón aparte (Alt I) que aparece solo cuando `mcp` lo
  ofrece con `offerViaAiFilter()`, y «Hecho sin conexión» con las dos horas y, si la hora es la del
  celular, también esa marca.
- **Terminado cuando:** 05 · E66, E67 y E70, con una función de prueba registrada como
  lo hará `mcp`; 05 · R7.4 y E69, con el filtro ofrecido como lo hará `mcp`; 05 · E59; 15 · E48 (la marca sin conexión); el filtro usa el índice parcial (se mira el plan) y `via=ai` está en
  el peor caso de `query-perf.test.ts`, que pasa con `AUDIT_PERF=1`; `pnpm check`.
- **Ojo:** `via` no lo puede poner un módulo ni el dispositivo: solo el parámetro que arma `mcp`. La hora
  de lo hecho sin conexión llega solo por `Actor.offline`; una ruta con conexión nunca acepta una hora en
  el cuerpo. El registro de `mcp` llega después de E9: acá se prueba con uno de mentira.

### E1a.20 · Lo privado en la captura

- **Diseño:** `frame.md`, tarea 11 (la parte del marco: la regla de qué se marca privado, `private` en
  `ui/amount/` y la prueba armada; cada escenario se suma con su pantalla, abajo).
- **Depende de:** E1a.12.
- **Ola:** 3 (va a la vez que E1a.13 a E1a.19).
- **Código común:** toma `src/app/views/v15/ui/amount/` y `src/app/platform/view/private.ts`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R9 y los escenarios «Lo privado en la captura de un aviso»; 00 ·
     R9.4.
  2. `frame.md` § 7.9.
  3. ADR-051.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `privateProps()` de `src/app/platform/view/private.ts`,
     `src/app/modules/frame/notices/crash/crash.ts`.
- **Entrega:** nada visible: `ui/amount/` marca privado lo que pide un permiso, y la prueba
  `modules/frame/notices/crash/private.test.tsx` con una pantalla de muestra.
- **Terminado cuando:** 00 · E54 con la pantalla de muestra; `pnpm check`.
- **Ojo:** los escenarios de las pantallas de verdad no se pueden probar acá: 00 · E121 y E128 llegan con
  la ficha del producto (E1b), E122 y E130 con el cliente (E4), E129 con Vender (E5), E123, E124 y E130
  con Resumen y la caja (E6); cada una suma su caso a esta prueba. Se marca privado todo lo que pide un
  permiso, **tenga o no el permiso quien manda**.

## Ola 4

### E1a.21 · Los roles fijos y el armado compartido

- **Diseño:** `users.md`, tarea 13; `assembly.md`, tarea 1; de `users.md` tarea 17, los identificadores
  de Vendedor en `roles.ts`.
- **Depende de:** E1a.01, E1a.07 y E1a.13.
- **Ola:** 4 (va a la vez que E1a.22 a E1a.29).
- **Código común:** toma `src/shared/assembly/roles.ts`, `src/shared/assembly/header-fields.ts` y
  `src/shared/assembly/check.ts` (nuevos).
- **Esfuerzo:** alto: los roles fijos y el armado compartido.
- **Leer:**
  1. `docs/chapters/02-users/rules.md` R7.4, R8.2 y R8.3.
  2. `users.md` § 25.2, § 25.3 y § 25.10; `assembly.md` § 3.1 y § 4 (lo compartido).
  3. Arquitectura, «El arranque de cada rol».
  4. ADR-027 y ADR-042.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: la memoria de permisos y el bloqueo de `src/server/modules/users/roles/` (`lock.ts`),
     `src/server/modules/users/first.ts` (el primer Administrador), la línea del sistema en la auditoría.
  7. `frame.md` § 5 (las letras `d`, `s` y `o`, con su dueño y su `need`); `users.md` § 25.4 (los fijos no se
     borran); las descripciones de los roles fijos, en la maqueta `docs/design/mockups/v15/desktop/users/people.js`.
- **Entrega:** al arrancar, los tres roles fijos existen, buscados por su clave: el Superadministrador
  con todo, el Administrador sin lo `superadmin`, Vendedor con sus siete permisos. Las letras `d`, `s` y
  `o` de la ferretería y `checkRegistries` de lo compartido.
- **Terminado cuando:** 02 · E82, E84, E88 y E101; correr el arranque dos veces no cambia nada; el
  control falla con un permiso inexistente en un rol fijo, una letra repetida o una reservada usada por
  un módulo; `pnpm check`.
- **Ojo:** **lo que decidió Carlos** (§ 25.10): al pasar de la instalación de hoy, el Superadministrador
  va a quien quedó como primer Administrador y sigue activo; si no queda, a los Administradores activos
  que ya entraron. La migración `004-role-keys` borra la columna `system`: nada puede seguir leyéndola.
  Todo en una transacción, bajo el bloqueo de la fila de `superadmin`, y cada cambio anotado como hecho
  por el sistema.

### E1a.22 · Los permisos nuevos de las rutas de Usuarios y el filtro por rol

- **Diseño:** `users.md`, tarea 15.
- **Depende de:** E1a.13.
- **Ola:** 4 (va a la vez que E1a.21 y E1a.23 a E1a.29).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/02-users/rules.md` R9.2.
  2. `users.md` § 25.4 y § 25.8.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: las rutas de `src/server/modules/users/` (`holders`, `access`, la lista) y el modelo de
     `src/app/modules/users/`. La ruta `access` está en `src/server/modules/sign-in/access/users-routes.ts`.
- **Entrega:** «Quién tiene este permiso» pide «Ver las personas»; las sesiones y los celulares de otra
  persona, «Cortar sesiones y huellas»; el filtro por rol solo con «Administrar roles».
- **Terminado cuando:** 02 · E86, E87, E85; la lista no trae la cuenta de sesiones sin
  `users.cut`; la explicación de «Ver las personas» (`permissions/users.ts`) deja de nombrar las sesiones y
  los celulares con huella, que pasan a «Cortar sesiones y huellas» (users.md § 25.4); las consultas de cada
  ruta, contadas (users.md § 22); `pnpm check`.
- **Ojo:** lo que no se puede ver no viaja (no basta con esconderlo en la pantalla).

### E1a.23 · «Ver quién hizo qué» sin «Ver costos», y los grupos

- **Diseño:** `audit-log.md`, tareas 14.10-2 y 14.10-4; de la tarea 6, el grupo «Depósito»; de
  `users.md` tarea 17, `audit-log.view` sin `price-lists.costs` (es el mismo cambio).
- **Depende de:** E1a.07, E1a.10 y E1a.13.
- **Ola:** 4 (va a la vez que E1a.21, E1a.22 y E1a.24 a E1a.29).
- **Código común:** toma `src/shared/audit-log/` (sin `platform.ts`), el archivo de permisos que declara
  `audit-log.view` en `src/shared/contracts/permissions/` y `src/shared/assembly/permissions.ts` (la inclusión
  se saca de su `extends`; ningún otro paquete de la ola lo toma).
- **Esfuerzo:** alto: que un costo nunca se vea sin «Ver costos».
- **Leer:**
  1. `docs/chapters/05-audit-log/rules.md` R2.1, R3.1 y R3.2.
  2. `audit-log.md` § 14.3, § 14.4 y § 14.9.
  3. Arquitectura, «El catálogo» (el párrafo de «Ver quién hizo qué»).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `hideFields` de E1a.10, `src/shared/audit-log/products.ts` y `price-lists.ts`.
  6. 05 · R2.1, E61, E65 y E71; `docs/chapters/13-customers/rules.md` R12.3 (la lista de los datos
     personales); `audit-log.md` § 14.5 (el texto recibe la marca) y § 14.6 (la prueba del catálogo).
  7. Reutiliza: `src/server/modules/audit-log/answers.ts` y `routes.ts` (donde se arma cada acción),
     `permissionsOf` de `src/server/platform/permissions.ts`, y en la aplicación `detail-lines.ts` y la vista
     básica `views/basic/audit-log/Pieces.tsx` (donde se escribe cada trozo).
- **Entrega:** quien tiene «Ver quién hizo qué» y no «Ver costos» ve el cambio de un costo con «$ •••»; el
  filtro de grupos trae los de la ferretería.
- **Terminado cuando:** 05 · R3.1 (sin «Ver costos», un cambio de costo sale tapado, y la prueba busca el
  número en la respuesta, también en `/day`); 05 · E61, E65, E71 (un tipo de un
  grupo de un módulo que no se registró); la prueba del catálogo cerrado pasa a la tabla sin la
  excepción; en `src/server/audit-catalog.test.ts`, `pendingInE1a23` queda vacía (los márgenes, que la
  prueba no encuentra porque van en %, se declaran igual) y la prueba suma que ningún tipo de los grupos
  Clientes y Compras guarda en `data` un dato de 13 · R12.3 (`audit-log.md` § 14.6); `pnpm check`.
- **Ojo:** **sacar la inclusión y poner `shownWith` en `catalog` y `price-lists` van en el mismo commit**:
  nunca un momento en que un costo se vea sin el permiso.

### E1a.24 · El servidor de los ajustes de todos

- **Diseño:** `administration.md`, tarea 13.10-2; de la tarea 5, el evento `administration.setting-changed`
  y `business.get()`.
- **Depende de:** E1a.14 y E1a.42 (el paso `reauth` de los ajustes que lo piden).
- **Ola:** 4 (va a la vez que E1a.21 a E1a.23 y E1a.25 a E1a.29).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/rules.md` R1.2, R1.4, R2, R3 y R23.
  2. `administration.md` § 3, § 8, § 12, § 13.3, § 13.4, § 13.6 y § 13.7.
  3. Arquitectura, «Los puertos» (el valor de reemplazo «no se puede»).
  4. ADR-028.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `src/server/modules/administration/` (`memory.ts`, `data.ts`, `rules.ts`, `routes.ts`),
     `src/server/modules/catalog/recalculator.ts` (pasa a llenar `SettingConfirmations`), el volver a
     confirmar de Usuarios para `reauth`.
  7. `audit-log.md` § 14.3 (`shownWith`) y `sign-in.md` § 18.4 (el paso `reauth`, `guards.reauth`).
  8. Para el logo: `src/server/modules/catalog/routes/photo.ts` (recibir, mirar los primeros bytes y
     achicar), `src/server/platform/images/` y `src/server/platform/storage/` (`files.ts`, `receive.ts`).
- **Entrega:** cada persona recibe solo los ajustes que puede ver; los de «Administración completa» no
  viajan sin el permiso; cambiar el redondeo sigue pidiendo confirmar cuántos precios cambian.
- **Terminado cuando:** 06 · E100, E101, E107, E18 a E22, E41 con el
  puerto de mentira; un ajuste `full` pedido por quien no lo ve da `404` anotado (06 · E114); `reauth` sin
  confirmación, y
  `administration.rejected` en el catálogo de Quién hizo qué con el texto de `confirm-first`, como
  `users.rejected` (la prueba del catálogo lo pide en cuanto Administración usa `reauth`); un
  `settings.changed` se tapa con el `see` de su ajuste (`audit-log.md` § 14.3), con una prueba que lo
  anota con cada clave real y no encuentra el valor de un ajuste de «Administración completa» para quien
  no lo ve; el evento sale solo
  después de confirmar; `GET /api/administration` con 60 ajustes en 0 consultas, menos de 5 ms y unos
  3 KB (§ 13.7); la ruta del logo de los datos del negocio: un PNG o un JPG de hasta 1 MB (otro formato o
  uno más grande se rechaza, con su prueba), que el servidor achica con `platform/images/` al tamaño de la
  factura y guarda, y devuelve el identificador que guarda el ajuste `business` (06 · R16.2;
  administration.md, tarea 5); `pnpm check`.
- **Ojo:** un ajuste que la persona no ve da `404`, igual que uno que no existe, y el intento queda
  anotado como rechazado (06 · R23.4, E114); una clave inventada no se anota. Lo que no se ve vale
  igual (quien lo usa lo lee de la fachada sin mirar quién lo ve). Sin el dueño de un ajuste con
  `confirm`, no se puede cambiar. **Lo que decidió Carlos** (§ 12): sin precios, «Todavía no hay
  precios»; si cambió el número de precios, se vuelve a preguntar; sin prueba de punta a punta de E33.

### E1a.25 · La vista del marco: el menú, la cabecera y Más

- **Diseño:** `frame.md`, tarea 7 (primera parte: `Side`, `BottomBar`, `Header`, `TabStrip`, `More`,
  `PersonMenu`, `ThemeToggle`, `Eye` y el logo).
- **Depende de:** E1a.04, E1a.08, E1a.09, E1a.11, E1a.12 y E1a.15.
- **Ola:** 4 (va a la vez que E1a.21 a E1a.24 y E1a.26 a E1a.29).
- **Código común:** toma, en `src/app/views/v15/frame/`, las carpetas `Side/`, `BottomBar/`, `Header/`,
  `TabStrip/`, `More/`, `PersonMenu/`, `ThemeToggle/`, `Eye/` y `brand/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R1 y R13; 00 · R1, R4.4, R4.5 y R11.2.
  2. `frame.md` § 6, § 7.2, § 7.10 y § 7.11.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/common/frame.js`, `phone-frame.js` y `brand/`; `desktop/soon/` y
     `phone/soon/`; `design-notes.md`, «El marco» y «El logo: la F de cintas»; `screens.md`, «00 · La
     aplicación».
  5. ADR-026 y ADR-019.
  6. Reutiliza: las piezas `tabs/`, `dots/`, `sheet/`, `icon/`, `amount/` y `help/`; `useFrame()` y el
     modelo de E1a.11 y E1a.15; `src/app/platform/appearance/theme.ts` de E1a.04; `watchEye`, `eye` y
     `toggleEye` de `src/app/modules/frame/eye.ts` (E1a.12): `Eye/` engancha `watchEye(person)` de
     `sign-in` (frame.md § 7.4).
- **Entrega:** con `?view=v15`, el menú de la computadora (que se minimiza), la barra de abajo del
  celular con la pestaña fija, la cabecera con la tira, el ojo y el «…», Más, el menú de la persona, el
  sol y la luna, el logo y «Pronto».
- **Terminado cuando:** 00 · E01 (en parte)d, E03 (en parte)b, E21, E24 a E26 (lo que necesita
  internet, gris), E67 y E71; 00 · E125 a E127; las capturas en claro y oscuro, en la computadora y el
  celular, y tocando en el navegador de verdad Más y el «…»; cada pantalla nueva por debajo de 40 KB (meta
  «Abrir una pantalla»); `pnpm check`.
- **Ojo:** lo que se espeja es la dirección y Más abierto (`frame.more`); el menú minimizado, el ojo y la
  medida de la tira quedan locales. Los colores del logo son fijos, no de la paleta.

### E1a.26 · La vista del marco: la conexión, los avisos y «Sin permiso»

- **Diseño:** `frame.md`, tarea 7 (segunda parte: `ConnectionCard`, `PhoneStatus`, `NoPermission`,
  `NoLongerAllowed`, `Notices` y `TestRibbon`); de la tarea 13, el aviso de «Sin conexión» en cada paso,
  el lugar `frame.pinned-dialogs`, la luz que lee lo pendiente y «Avisar» y «Algo salió mal» con su
  punto para `tickets`.
- **Depende de:** E1a.08, E1a.09, E1a.11 y E1a.16.
- **Ola:** 4 (va a la vez que E1a.21 a E1a.25 y E1a.27 a E1a.29).
- **Código común:** toma, en `src/app/views/v15/frame/`, las carpetas `ConnectionCard/`, `PhoneStatus/`,
  `NoPermission/`, `NoLongerAllowed/`, `Notices/` y `TestRibbon/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. 00 · R3.5, R4, R5, R7, R9 y R10; 02 · R7.7 y R7.8.
  2. `frame.md` § 6, § 7.5 y § 7.7.
  3. `device-link.md` § 13 (`wantsCard`).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/common/frame.js` y `phone-frame.js`; `design-notes.md`, «Lo de
     muestra del marco (capítulo 00)».
  6. Reutiliza: `notices-model.ts`, `permission.ts`, `work.ts` y `screens/Pending` de
     `src/app/modules/frame/`; `src/app/platform/meter.ts`; las piezas `sheet/`, `dialog/`, `toast/` y
     `help/`.
- **Entrega:** la luz y la tarjeta de la conexión, lo del vínculo en el celular, «Sin permiso» (lo que
  falta, «Ir a…» y «Copiar el pedido»), «Ya no tenés permiso» con su cuenta, la versión nueva, «Hay que
  actualizar», «Algo salió mal» y la cinta del ambiente de pruebas.
- **Terminado cuando:** 00 · E20, E23, E68 y E80; 14 · E148; las de hoy de los avisos y la
  conexión (00 · E28 a E31, E42, E49 a E52, E56 y E76) pasan con los conductores de la 1.5; las
  capturas en claro y oscuro, en la computadora y el celular, y tocando la tarjeta en el navegador de
  verdad; `pnpm check`. Las demás de esa parte de 00 no son de la vista del marco: E27 (se actualiza
  sola al abrir) y E40 (sin espera) no dibujan nada y valen para las dos vistas (`notices/update/` y
  `platform/waiting.ts`); E41 es de la pieza `button/` de la 1.5 (E1a.09); E43 y E44, del buscador que
  pide mientras se escribe (`platform/view/typed-search.ts`, E4.14).
- **Ojo:** la regla de la tarjeta (`cardOpen`) es pura y va en el modelo. Lo pendiente sin conexión (la luz
  en roja, E22 y E22b) lo da la fachada de `offline` (offline-b.md § 12, después de E9), y los avisos sin
  mandar y «Algo salió mal» que llama a `tickets` llegan con E3: acá quedan los puntos con su valor de
  reemplazo, sin inventar la fachada. El desplegable completo de «Sin permiso» es de E1a.33.

### E1a.27 · Los atajos elegidos, en la aplicación

- **Diseño:** `keyboard-shortcuts.md`, tarea 5.
- **Depende de:** E1a.05, E1a.17 y E1a.18.
- **Ola:** 4 (va a la vez que E1a.21 a E1a.26, E1a.28 y E1a.29).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. 21 · R5.7 a R5.9.
  2. `keyboard-shortcuts.md` § 2 (lo guardado en el dispositivo), § 3 (el campo `k`) y § 6.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: `resolveKeymap`, `onField` de `src/app/platform/server/fields.ts`,
     `src/app/platform/device/storage.ts`, `lastReply` de `src/app/platform/server/api.ts` y la capa
     `src/app/keyboard/shortcuts/` (`whileOpen` de `src/app/platform/layers/gated.ts`).
- **Entrega:** lo que la persona eligió en una computadora vale en otra con su próximo pedido, y anda sin
  conexión.
- **Terminado cuando:** 21 · E39 (en parte) y E40; `pnpm check`.
- **Ojo:** la copia guardada (como mucho 20 personas) se valida al leer y lo roto se descarta. Se baja
  solo cuando cambia la huella `k`, nunca con un temporizador.

### E1a.28 · La historia de un dato y «lo que había»

- **Diseño:** `audit-log.md`, tarea 14.10-6: `history({ kind, ids }, …, can?)` con la tanda sin escribir
  y `latest({ module, action, subject })` (sin `stockMovements`, que va en E2).
- **Depende de:** E1a.19.
- **Ola:** 4 (va a la vez que E1a.21 a E1a.27 y E1a.29).
- **Código común:** toma `src/server/platform/storage/audit/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `audit-log.md` § 3 y § 14.8.
  2. ADR-061, ADR-073 y ADR-092 (quiénes lo usan y para qué).
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: `query.ts`, `reader.ts`, `source.ts` y la tanda de `write.ts` de
     `src/server/platform/storage/audit/`; `hideFields`.
- **Entrega:** nada visible: la historia de un dato, paginada, de la más nueva a la más vieja, armada con
  `shownWith` si se pasa `can`, y la última acción de un sujeto.
- **Terminado cuando:** la historia trae lo de la tanda pendiente; `latest` usa el índice por sujeto (se
  mira el plan); la escritura sigue siendo una transacción por segundo (audit-log.md § 10); `pnpm check`.
- **Ojo:** sin `can`, la historia sale sin tapar: es solo para lo que calcula el servidor, nunca para una
  respuesta.

### E1a.29 · Quién hizo qué y la cinta en la 1.5

- **Diseño:** `audit-log.md`, tarea 14.10-5.
- **Depende de:** E1a.08, E1a.09, E1a.10 y E1a.19.
- **Ola:** 4 (va a la vez que E1a.21 a E1a.28).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/05-audit-log/summary.md`; `rules.md` R4; `screens.md`.
  2. `audit-log.md` § 8 y § 14.5; arquitectura, «Pasar un módulo hecho a la 1.5».
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/desktop/audit-log/`, `phone/audit-log/`, `desktop/audit-tape/` y
     `phone/audit-tape/`; `screens.md`, «05 · Quién hizo qué».
  5. ADR-026.
  6. Reutiliza: el modelo de hoy de `src/app/modules/audit-log/` (`model.ts`, `live.ts`, `useTape.ts`), las
     piezas `stat-pill/`, `split/`, `hidden/`, `help/` y `dots/`.
- **Entrega:** con `?view=v15`, Quién hizo qué con el resumen, la tira, los filtros, el libro, el detalle y
  la cinta, con «$ •••» y «vía IA» donde corresponde.
- **Terminado cuando:** las pruebas de los escenarios de hoy pasan con los conductores de la 1.5; las
  capturas en claro y oscuro, en la computadora y el celular, con una acción tapada y una «vía IA»; la
  pantalla, la cinta y sus íconos se bajan al abrir la pestaña (audit-log.md § 10); `pnpm check`.
- **Ojo:** el modelo no cambia de reglas; si la maqueta muestra algo que el modelo no da, se para (es un
  cambio de diseño aparte). «Actualizar solo» sigue como hoy, con el medidor.

## Ola 5

### E1a.30 · Lo cerrado y el Superadministrador

- **Diseño:** `users.md`, tarea 14.
- **Depende de:** E1a.21.
- **Ola:** 5 (va a la vez que E1a.31 a E1a.38).
- **Código común:** toma `src/shared/audit-log/users.ts` (el texto de `last-superadmin` y
  `superadmin-permissions` en Quién hizo qué, `refusals`) y las pruebas de `src/server/modules/users/roles/`
  (`changes.test.ts`) y `src/server/modules/users/feature-permissions.test.ts`.
- **Esfuerzo:** alto: el Superadministrador y lo cerrado, controlados en la transacción.
- **Leer:**
  1. `docs/chapters/02-users/rules.md` R7.4 y los escenarios «El Superadministrador»; 02 · R7.11,
     R7.14 y R7.15.
  2. `users.md` § 19, § 25.5 y § 25.8; los escenarios 02 · E95 y E96 y 02 · E68, E72 a E75, E95 y
     E93.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: `src/server/modules/users/roles/rules.ts`, `lock.ts` y `holding.ts` (el conteo de § 19);
     `users/people.ts` (autorizar y la baja), y en la aplicación `modules/users/logic.ts` (`footOf`),
     `may.ts` y `role-picks.ts`.
- **Entrega:** un permiso de Superadministrador solo lo da quien lo tiene; el Superadministrador no se
  borra, no pierde lo suyo y siempre lo tiene alguien activo; el único ve en su tarjeta por qué no puede
  sacarse el rol.
- **Terminado cuando:** 02 · E83; las pruebas que nombran R7.15 y R7.11 (el único
  Superadministrador); los errores `last-superadmin` y `superadmin-permissions` con su texto; `pnpm check`.
- **Ojo:** el control es sobre lo **cerrado** (lo tildado más lo que incluye), en el servidor, en la misma
  transacción que guarda, contra la base. Duplicar el Superadministrador y dar un rol que lo incluye
  también pasan por acá.

### E1a.31 · El armado del servidor

- **Diseño:** `assembly.md`, tarea 2.
- **Depende de:** E1a.18, E1a.21, E1a.22 y E1a.24.
- **Ola:** 5 (va a la vez que E1a.30 y E1a.32 a E1a.38).
- **Código común:** toma `src/server/assembly/` (nueva) y `src/server/main.ts`.
- **Esfuerzo:** alto: el armado del servidor, que tocan todos los módulos.
- **Leer:**
  1. `assembly.md` § 3.2, § 4 y § 7.
  2. Arquitectura, «El orden y los dueños de los datos» y «Los registros».
  3. ADR-028 y ADR-042.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `createModules` de `src/server/modules.ts` (se muda sin cambiar cómo conecta).
- **Entrega:** nada visible: `src/server/assembly/modules.ts` crea los módulos en orden y junta lo que
  registran; `boot.ts` corre las migraciones, el arranque de los roles fijos y el control.
- **Terminado cuando:** un fallo del control detiene el arranque y dice el registro y el módulo; el
  armado y el control en menos de 50 ms con 300 permisos y 30 módulos (assembly.md § 7); cada puerto
  registrado está lleno (`pnpm test`); `pnpm check`.
- **Ojo:** toca el `index.ts` de cada módulo del servidor (`create` y `register`); E1a.30 toca a la vez
  las reglas de roles de `users`: traer `main` antes de subir y no cambiar nada más de `users`.

### E1a.32 · Administración en la 1.5

- **Diseño:** `administration.md`, tarea 13.10-3; de la tarea 5, `administration.screens` con `jump` y
  `count`, el lugar `administration.panels`, la opción de Más con `need: { any }` y `admin-jump`.
- **Depende de:** E1a.08, E1a.09, E1a.11, E1a.16 y E1a.24.
- **Ola:** 5 (va a la vez que E1a.30, E1a.31 y E1a.33 a E1a.38).
- **Código común:** toma `src/shared/contracts/settings/` (solo el `name` y el `help` de cada ajuste),
  `src/app/modules/administration/` (lo que la vista pida resuelto, para las dos vistas) y su kit,
  `src/app/views/basic/administration/kit.tsx`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/summary.md`; `rules.md` R1, R2.1 y R23; `screens.md`.
  2. `administration.md` § 7 y § 13.5.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/desktop/administration/` y `phone/administration/`; `screens.md`, «06
     · Administración».
  5. ADR-026.
  6. Reutiliza: el modelo de hoy de `src/app/modules/administration/` (`useAdministration.ts`, `model.ts`,
     `pages.ts`), las piezas `setting-row/`, `group-head/`, `go-row/`, `toast/` y `dialog/`, `<Slot>` de
     E1a.16.
  7. Lo que hizo falta además: el registro de los lugares (`src/app/modules/frame/slots/registry.ts`), la
     navegación del teclado (`packages/keyboard/src/navigation/navigation.ts`: `data-letters`, `data-key`,
     `data-commit`) y `src/app/testing/fake-request.ts` para la subida del logo.
- **Entrega:** con `?view=v15`, Administración simplificada y completa: los grupos con sus ajustes, el
  rango corto, Alt + G y la letra del grupo, en el celular una página por grupo con «‹ Atrás», y los
  accesos directos arriba, cada uno solo con su permiso.
- **Terminado cuando:** 06 · E91, E92, E95, E97, E103 a E105, E96, E106, con
  el servidor de mentira; las capturas en la computadora y el celular, claro y oscuro (con el panel de
  cada ajuste, la confirmación y sin permiso); la pantalla, unos 12 KB (administration.md § 9); el `name` y
  el `help` de cada ajuste del registro son los de la maqueta (`administration.js`: «Tiempo sin uso», «Tope
  desde que se entró», «Tamaño máximo de una foto» y los demás), con una prueba que los compara, y la vista
  de hoy los muestra igual (administration.md § 13.2), con sus pruebas al día; el panel de los datos del
  negocio, con la condición frente al IVA de la lista, «Elegir el logo» y «Falta cargarlo» mientras no
  están (06 · R16.2, E67); `pnpm check`.
- **Ojo:** el arranque rechaza una pantalla o un panel con un `need` que no existe (tarea 5). El acceso a
  Anomalías se ve solo con `anomalies.review`. Las pantallas que ponen los demás (IA, IA conectadas,
  Archivos de listas) llegan con su módulo: acá se prueban con una de muestra.

### E1a.33 · «Sin permiso» completo, solo con «Ver las personas»

- **Diseño:** `frame.md`, tarea 8 (con `users.md` § 25.6).
- **Depende de:** E1a.22 y E1a.26.
- **Ola:** 5 (va a la vez que E1a.30 a E1a.32 y E1a.34 a E1a.38).
- **Código común:** toma `src/app/views/v15/frame/NoPermission/`, el modelo de «Sin permiso»
  (`src/app/modules/frame/layout/access.ts` y `no-permission-texts.ts`) y el contrato de `holders`
  (`src/shared/contracts/roles.ts`).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/02-users/rules.md` R9.2.
  2. `frame.md` § 7.7; `users.md` § 25.6.
  3. Arquitectura, «Un permiso, o una condición».
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
- **Entrega:** quien tiene «Ver las personas» ve en «Sin permiso» para qué sirve el permiso, los roles
  que lo tienen y quién lo da; sin él, lo de antes.
- **Terminado cuando:** 02 · E86 (en parte); sin `users.view` no se pide `holders`; `pnpm check`.
- **Ojo:** la ruta lo controla igual (E1a.22): el modelo no pide `holders` sin el permiso, para no
  provocar un `403`.

### E1a.34 · El contraste del kit en las cuatro paletas

- **Diseño:** `frame.md`, tarea 9.
- **Depende de:** E1a.09, E1a.25 y E1a.26.
- **Ola:** 5 (va a la vez que E1a.30 a E1a.33 y E1a.35 a E1a.38).
- **Código común:** toma `src/app/views/v15/styles/` (por si una medida obliga a corregir un valor) y
  `src/app/views/v15/ui/tabs/tabs.css` (el número de la pestaña elegida no llegaba a 4,5:1).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R11; 00 · R11.8, R11.10 y R11.11.
  2. `frame.md` § 7.10.
  3. `docs/design/mockups/v15/design-notes.md`, «Contraste (WCAG)» y «Lo que no seguía la paleta y cómo se
     arregló».
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `ui/payment-method/`, `ui/button/` y las hojas de E1a.04.
- **Entrega:** una página de prueba del kit medida en las cuatro paletas y los dos modos, y las capturas
  de las piezas.
- **Terminado cuando:** 00 · E75, E85, E83, E86 (todo texto 4,5:1 o más, cada medio de
  pago y cada señal lejos de los otros y de la acción, lo impreso neutro), medidos en un navegador de verdad
  sobre la página de prueba del kit; la captura de cada pieza de E1a.08, E1a.09 y E1a.12 en claro y oscuro,
  en la computadora y el celular (T172), con el importe sensible con el ojo abierto y cerrado (00 ·
  E99, que la unitaria solo controla leyendo el CSS); `pnpm check`. 00 · E84 (elegir la paleta y que
  se recuerde) va con E1b.04, que arma `platform/appearance/palette.ts`. Las capturas del marco (T176) y de
  Quién hizo qué (T181) y los 40 KB de cada pantalla necesitan la 1.5 montada: van en E1a.44.
- **Ojo:** un valor que no da se corrige en la hoja de tokens, igual en el celular y la computadora; si
  cambia un color de la maqueta, se para y se le muestra a Carlos (es un cambio de interfaz). **No se
  cumplió:** el paquete oscureció `--error` en las cuatro paletas y los dos modos, `--urgent-text` de
  Lavanda claro y el número de la pestaña elegida sin mostrárselo. Carlos los aprobó después, con el umbral
  de ΔE 20 (00 · R11.12 y R11.13), y la maqueta tiene los mismos valores.

### E1a.35 · El armado de la aplicación y `?view=v15`

- **Diseño:** `frame.md`, tarea 10; `assembly.md`, tarea 3.
- **Depende de:** E1a.11, E1a.21, E1a.25 y E1a.26.
- **Ola:** 5 (va a la vez que E1a.30 a E1a.34 y E1a.36 a E1a.38).
- **Código común:** toma `src/app/assembly/` (nueva), `src/app/main.ts` y `src/app/views/v15/index.tsx`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R1.1 y R1.2.
  2. `assembly.md` § 3.3; `frame.md` § 7.1 (la pestaña fija); arquitectura, «El marco» (el ejemplo de
     `menu.ts`).
  3. ADR-026 (`?view=v15`, solo en el ambiente de pruebas) y ADR-042.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: `src/app/main.ts` de hoy, `src/app/views/index.ts`, `src/app/platform/lazy.ts`.
  6. El `need` de cada pestaña, en «El menú» del diseño de su dueño (`sales.md`, `business-overview-cash.md`,
     `catalog.md`, `stock.md`, `purchases.md`, `stock-counts.md`, `business-overview.md`, `customers.md`,
     `users.md` § 25.7) y lo que anda sin conexión, en `docs/chapters/what-needs-internet.md`; los nombres y
     los íconos, en la maqueta `common/frame.js`; `sign-in.md` § 18.2 para `landing.ts`.
- **Entrega:** en el ambiente de pruebas, abrir con `?view=v15` muestra la 1.5 con las seis partes de la
  ferretería (Caja como pestaña fija de Vender en el celular) y lo recuerda en el dispositivo;
  `?view=basic` vuelve. Producción sigue con la vista de hoy.
- **Terminado cuando:** las pruebas de 00 del registro del menú (`frame/registry/hardware-store.test.ts`,
  de E1a.11, que hoy usan un menú de prueba) corren contra el menú registrado, y `checkMenu` corre con el
  catálogo de permisos al armar; `checkOfferedSlots()` (`views/v15/slots/names.ts`) corre al armar, después
  de que cada módulo registró lo suyo, y una prueba del armado mira que un lugar que nadie ofrece hace
  fallar el arranque (frame.md § 7.12); `assembleApp()` no baja ninguna pantalla, solo sus `import()` (assembly.md § 7);
  el arranque bajo 256 KB (`pnpm boot`), ya con `views/v15/styles/index.css` cargada: es la medición de
  verdad de la meta de las hojas de E1a.04, que hasta acá solo tenían un control previo en
  `styles.test.ts`; la elección de vista no se lee en producción; `pnpm check`.
- **Ojo:** las pestañas de lo que todavía no existe van sin dirección («Pronto»), con su `need`. Lo que
  vende la entrada (`landing.ts`) tiene la forma de `sign-in.md` § 18.2, pero `provideLanding` llega con
  `sign-in` en E1b: acá queda el archivo y se conecta allá.

### E1a.36 · Las reglas y el modelo de Configuración → Atajos

- **Diseño:** `keyboard-shortcuts.md`, tarea 6.
- **Depende de:** E1a.27.
- **Ola:** 5 (va a la vez que E1a.30 a E1a.35 y E1a.38).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. 21 · R3.3, R5 y R6.1.
  2. `keyboard-shortcuts.md` § 7.5 (la tabla de reglas) y § 9.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: `resolveKeymap` y `reserved.ts` de `packages/keyboard`; la forma de 06 · R2.1 para lo que
     falla (como `src/app/modules/administration/saving.ts`).
- **Entrega:** nada visible: la lista en el orden del menú con su buscador, apretar la tecla nueva, lo que
  choca con «Cambiarlas de lugar», «Volver a como viene» con «Deshacer», y el `PUT` que vuelve atrás si
  falla.
- **Terminado cuando:** 21 · E30 a E38 y R5.8 (gris sin conexión); buscar en la lista en menos de
  5 ms por tecla; `pnpm check`.
- **Ojo:** de otra pantalla no choca. Sin «Guardar»: se aplica en el momento.

### E1a.38 · Las teclas en los textos

- **Diseño:** `keyboard-shortcuts.md`, tarea 9.
- **Depende de:** E1a.27.
- **Ola:** 5 (va a la vez que E1a.30 a E1a.36).
- **Código común:** toma `src/app/platform/view/keys-in-text.ts` (nuevo).
- **Esfuerzo:** medio.
- **Leer:**
  1. 21 · R6.2.
  2. `keyboard-shortcuts.md` § 7.4; `manual.md` § 12 (quién la usa).
  3. ADR-041.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
- **Entrega:** las ayudas escriben la tecla de cada acción con la marca `[[…]]` y eligen el texto con o
  sin teclado; el manual sin haber entrado usa las de arranque (`loadDefaultKeys()`).
- **Terminado cuando:** 21 · E44 a E46; `pnpm check`.
- **Ojo:** `keysInText` no evalúa nada y escapa lo que inserta. Sin la capa (sin el permiso, en el
  celular), siempre la forma «con el mouse».

## Ola 6

### E1a.37 · Las flechas y «Otras cosas» en la 1.5

- **Diseño:** `keyboard-shortcuts.md`, tarea 8.
- **Depende de:** E1a.08 y E1a.25; E1a.17 (`src/app/keyboard/navigation/` vive dentro de `src/app/keyboard/`).
- **Ola:** 6 (va a la vez que E1a.39 a E1a.41). Pasó de la 5 a la 6 porque necesita el marco de la 1.5, que la ola 5 terminó de armar.
- **Código común:** toma `src/app/keyboard/navigation/`, `packages/keyboard/src/navigation/` (Alt + . y las
  letras dentro de «Otras cosas», que todavía no existen), las marcas que recorren las flechas en
  `src/app/views/v15/frame/Side/`, `TabStrip/` y `Header/`, `src/app/views/v15/ui/dots/` (las opciones como
  capa: marcas, Esc y letras) y, de `src/app/modules/frame/`, `kit/actions.ts` (`groupActions` decide la
  letra de cada opción, R2.9) y lo que haga falta para leer el menú visible de la persona fuera de
  `useFrame`. No toma `src/app/keyboard/shortcuts/` (es de E1a.40): si la navegación necesita algo de la
  capa de los atajos, se avisa a quien coordina antes.
- **Esfuerzo:** medio.
- **Leer:**
  1. 21 · R2.
  2. `keyboard-shortcuts.md` § 7.2.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Reutiliza: `packages/keyboard/src/navigation/` y `src/app/keyboard/navigation/`, ya construidas;
     `ui/dots/`.
  5. `frame.md` § 7.6 (`dots/`) y, de la maqueta, `common/frame.js` («La marca del teclado» y «Qué abre
     Alt + .») y `common/v15.css` («La tecla», «La marca del teclado»).
- **Entrega:** en la 1.5, las flechas recorren las pestañas y el menú del registro del marco, y Alt + .
  abre el «…» del renglón, la ficha o la pantalla.
- **Terminado cuando:** 21 · E05 a E21 con los conductores de la 1.5; `pnpm check`.
- **Ojo:** la capa lee el modelo del marco, no la vista. `src/app/main.ts` es de E1a.35 en esta ola: lo
  que la capa necesita del marco llega por su `index.ts`, no por `main.ts`.

### E1a.39 · Usuarios y Roles en la 1.5: las pestañas y la lista de roles

- **Diseño:** `users.md`, tarea 16 (la parte de la lista de roles); de la tarea 17, la opción de Más de
  Usuarios (`moreOption`).
- **Depende de:** E1a.22, E1a.25, E1a.29 y E1a.30.
- **Ola:** 6 (va a la vez que E1a.37, E1a.40, E1a.41, E1a.45 y E1a.46).
- **Código común:** toma `src/app/assembly/more.ts` (la pestaña de Roles recibe su dirección y su
  `import()`), `src/app/modules/frame/registry/visible.ts` (la pestaña de una dirección es la más larga que
  la contiene: `/users/roles` es de Roles, no de Usuarios) y `src/app/vitest.v15.config.ts` (las pruebas
  propias de la 1.5 de Usuarios). Los ayudantes de prueba del servidor (`src/server/testing/`) y la
  configuración del armado (`vite.config.ts`, `vitest.config.ts`) no los toma: si hace falta tocarlos, se
  avisa a quien coordina antes.
- **Esfuerzo:** alto.
- **Leer:**
  1. `docs/chapters/02-users/summary.md`; `rules.md` R7.3, R7.12, R7.14 a R7.16, R9.2 y R9.3, y E81;
     `screens.md`.
  2. `users.md` § 20 (el teclado de hoy), § 25.5 y § 25.7.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/desktop/roles/` y `phone/roles/` (la lista), con
     `desktop/users/people.js` (los datos); `screens.md`, «02 · Personas».
  5. ADR-026 y la constitución, XV («Las pruebas de una pantalla miran lo que pide la regla»).
  6. Reutiliza: los modelos de `src/app/modules/users/` y `users/roles/` (`search.ts`, `lines.ts`); las
     piezas del kit; `shortcuts/keys.ts` de E1a.17.
- **Entrega:** con `?view=v15`, Más → Usuarios con la pestaña Roles (`roles.manage`) y su dirección, que se
  baja al abrirse; `/users/roles` y lo de adentro caen en Roles. La lista de roles igual a la maqueta, en la
  computadora (la tabla) y en el celular (las tarjetas con los dos números): el buscador, cuántos hay,
  «Nuevo rol», por qué coincidió lo buscado y, sin coincidencias, «Crear el rol «…»». Lo cerrado de la
  pantalla de un rol en la vista básica (T187) ya está hecho.
- **Terminado cuando:** 02 · E81 con el menú de la 1.5; las pruebas propias de la lista de roles de la 1.5
  (02 · R7.12: la lista, buscar por nombre, permiso y persona con el porqué, nada coincide y crear con lo
  buscado), con su conductor; la pestaña Roles se baja al abrirse (users.md § 22); capturas de la
  aplicación y de la maqueta lado a lado (computadora y celular, claro y oscuro) sin diferencias de forma;
  `pnpm check`.
- **Ojo:** las pruebas de hoy de Usuarios y Roles miran la forma de la vista básica y corren solo con ella
  (T193, constitución XV); la 1.5 lleva pruebas propias. Se partió al empezar: lo de Quién hizo qué que la
  maqueta muestra y el modelo no daba pasó a E1a.46; las capturas de referencia, a E1a.44; la lista y la
  tarjeta de Usuarios, a E1a.47; lo que se abre encima en Usuarios, a E1a.48; la pantalla de un rol, a
  E1a.49. Lo cerrado (T187) está hecho. El ícono propio de cada rol y la versión corta de su descripción no
  están en el modelo (T194, T195).

### E1a.46 · Quién hizo qué: «Otras N» y las fechas en botones (T182)

- **Diseño:** `audit-log.md` § 14.5 («Lo que no tiene la 1.5 todavía»), con su cambio.
- **Depende de:** E1a.29 (Quién hizo qué en la 1.5).
- **Ola:** 6 (va a la vez que E1a.37, E1a.39 a E1a.41 y E1a.45).
- **Código común:** toma `src/app/modules/audit-log/` (la cinta y los filtros de fecha), sus vistas
  (`src/app/views/v15/audit-log/` y `views/basic/audit-log/`) y sus conductores de pruebas. No toma
  `src/app/assembly/more.ts` (es de E1a.39).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/05-audit-log/rules.md` R4.5 (la fecha), R4.11 y E63; `screens.md`.
  2. `audit-log.md` § 8 y § 14.5.
  3. Maqueta: `docs/design/mockups/v15/desktop/audit-log/` (`segmented period`), `phone/audit-log/` y
     `phone/audit-tape/`.
  4. Reutiliza: el modelo de hoy (`filter-options.ts`, `useTape.ts`, `screen-props.ts`).
- **Entrega:** lo que la maqueta de Quién hizo qué muestra y el modelo no daba, con el cambio del diseño de
  05 (audit-log.md § 14.5): en el celular, la cinta con las seis personas con más acciones y «Otras N», que
  se abre y se vuelve a juntar (05 · R4.11, E63); y las fechas como botones juntos (Hoy, Ayer, Esta semana,
  Este mes y Elegir), en la computadora y en la hoja del celular, en las dos vistas.
- **Terminado cuando:** 05 · E63, con su prueba en las dos vistas, y los escenarios de los filtros de fecha
  con los botones (meta «Abrir una pantalla»); T182 marcada hecha; `pnpm check`.
- **Ojo:** salió de E1a.39, que no entraba en una sesión. Las pruebas de los escenarios no se cambian para
  que pase la vista; si una mira la lista que se abre (y no la regla), se le pregunta a Carlos.

### E1a.40 · Configuración → Atajos de teclado en la 1.5

- **Diseño:** `keyboard-shortcuts.md`, tarea 7.
- **Depende de:** E1a.08, E1a.09, E1a.16 y E1a.36.
- **Ola:** 6 (va a la vez que E1a.37, E1a.39 y E1a.41).
- **Código común:** toma `src/app/keyboard/shortcuts/` (la capa de los atajos, que le pasa al modelo la
  tecla que espera la lista) y `src/app/modules/keyboard-shortcuts/` si la vista pide algo que el modelo
  no da.
- **Esfuerzo:** medio.
- **Leer:**
  1. 21 · R5.1 y R6.1.
  2. `keyboard-shortcuts.md` § 7.5 (la vista y la sección).
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/desktop/keyboard-shortcuts/` (no tiene celular); `screens.md`,
     «21 · Atajos de teclado».
  5. Reutiliza: el modelo de E1a.36, las piezas `search-top/`, `group-head/`, `key/` y `help/`;
     `registerSlot` con `device-settings.sections`.
- **Entrega:** la sección «Atajos de teclado» de Configuración, solo en la computadora y con el permiso,
  según la maqueta.
- **Terminado cuando:** 21 · E46 (en parte); las capturas en claro y oscuro; `pnpm check`.
- **Ojo:** la pantalla de Configuración que muestra las secciones es de `device-settings` (E1b, su tarea 9):
  hasta entonces la sección queda registrada y se prueba sola. **Imprimir el mapa (R6.1) necesita
  `documents`:** el botón lo suma E1b.24, que hace `documents.sheet` para el mapa de teclas.

### E1a.41 · Lo genérico no importa el armado (T152)

- **Diseño:** `assembly.md`, tarea 4.
- **Depende de:** E1a.31 y E1a.35.
- **Ola:** 6 (va a la vez que E1a.37, E1a.39 y E1a.40).
- **Código común:** toma `src/shared/contracts/` (`can.ts`, `roles.ts`, `sign-in.ts` y
  `administration.ts` importan el armado), `src/shared/audit-log/platform.ts`, `src/shared/assembly/`, el
  `main.ts` de cada lado (`src/app/main.ts`, `src/server/main.ts`) y la configuración de `pnpm imports`.
- **Esfuerzo:** alto.
- **Leer:**
  1. `assembly.md` § 6.
  2. Arquitectura, «Lo genérico y lo de la ferretería» y «Controles en `pnpm check`».
  3. ADR-025.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: el control de importaciones de hoy en `tools/checks/`.
- **Entrega:** el catálogo de permisos y el registro de los ajustes les llegan a los módulos de los dos
  lados y a los contratos compartidos desde el `main.ts` de cada lado (unos 35 archivos), y `pnpm imports`
  rechaza que un módulo genérico importe `assembly/` o un módulo de la ferretería, y que algo que no sea un
  `main.ts` o una prueba importe `assembly/`.
- **Terminado cuando:** una prueba del control con un import prohibido de cada clase; `pnpm check` en
  verde sobre todo el código.
- **Ojo:** si algo de lo hecho rompe la regla, se arregla moviéndolo a su registro, no con una excepción.
  Desde E1a.13, los módulos de los dos lados (y `can.ts`, `roles.ts`, `sign-in.ts` y
  `audit-log/platform.ts`) importan el catálogo de `src/shared/assembly/permissions.ts`, y desde E1a.14
  `src/shared/contracts/administration.ts` importa el registro de `src/shared/assembly/settings.ts`: les
  tienen que llegar desde el `main.ts` de cada lado.

### E1a.45 · Administración de la 1.5 con lo que miran sus pruebas de hoy (T189)

- **Diseño:** `administration.md` § 7 y § 13.5; ADR-026 («las pruebas de los escenarios no cambian»).
- **Depende de:** E1a.32 (Administración en la 1.5) y E1a.35 (la 1.5 montada).
- **Ola:** 6 (va a la vez que E1a.37, E1a.39 a E1a.41 y E1a.46).
- **Código común:** toma `src/app/views/v15/administration/` y su conductor de pruebas (`kit.tsx`, con el
  mismo nombre y lugar que el básico) y lo que la vista pida resuelto en `src/app/modules/administration/`.
  No toma `views/v15/ui/` ni `views/v15/frame/`: si una pieza común necesita cambiar, se avisa a quien
  coordina antes (E1a.44 toca el marco).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/summary.md`; de `rules.md`, lo que dice qué hace cada opción de un
     ajuste, el redondeo y los días del vínculo; `screens.md`.
  2. `administration.md` § 7 y § 13.5; ADR-026.
  3. Maqueta: `docs/design/mockups/v15/desktop/administration/` y `phone/administration/` (el estilo de los
     paneles), `docs/design/mockups/v15/design-notes.md` (las piezas).
  4. Las pruebas de `src/app/modules/administration/*.test.tsx` y el conductor de la vista básica
     (`views/basic/administration/kit.tsx`): lo que miran es lo que la 1.5 tiene que tener.
  5. Reutiliza: los paneles de la vista básica (`Options.tsx`, `Rounding.tsx`, `Pairing.tsx`) como guía de
     qué muestra cada uno, y las piezas de la 1.5 (`setting-row/`, `dialog/`).
- **Entrega:** en la 1.5, igual a la maqueta (un grupo a la vez, el redondeo como lista desplegable), lo
  que piden las reglas y la maqueta no dibuja, plegado o detrás de «?» (constitución, principio XV): lo que
  haría cada opción de los tiempos al mirarla (el mouse encima, el dedo o el cursor), la tira del día del
  mostrador, el deslizador y el calendario de los días del vínculo, y cuántos precios cambian con cada paso
  del redondeo (`administration.md` § 13.5). Las pruebas de hoy que miran la forma de la vista básica (las
  pestañas por ajuste, Alt + M, Z, S, T, V y R, la clase `admin-option`, las direcciones
  `/administration/readers` y `/files`) quedan solo con la vista básica, sin cambiarlas.
- **Terminado cuando:** las pruebas nuevas de lo plegado, con el conductor de la 1.5, pasan; las de hoy de
  Administración y las de E1a.32 siguen pasando; las capturas de la aplicación y de la maqueta, lado a lado,
  en computadora y celular, coinciden en lo que toca el paquete (lo demás, T194); T189 marcada hecha;
  `pnpm check`.

## Ola 7

### E1a.50 · La base: el kit común de la maqueta, copiado y cargado en la 1.5

- **Diseño:** ADR-034 («La copia de la base»); arquitectura, «El código de la maqueta, tal cual».
- **Depende de:** E1a.34 (las hojas de la 1.5 medidas en las cuatro paletas) y E1a.35 (la 1.5 montada con
  `?view=v15`).
- **Ola:** 7 (va a la vez que E1a.51).
- **Código común:** toma `src/app/views/v15/styles/` y `src/app/views/v15/mockup/` (nueva), y los controles
  de forma (`biome.json`, `.jscpd.json`, `tools/source-code.ts`, `tools/checks/file-sizes.ts`).
- **Esfuerzo:** medio.
- **Leer:**
  1. ADR-034 entero.
  2. Maqueta: `docs/design/mockups/v15/common/v15.css`, `phone.css`, `palette.css`, `theme-dark.css` y
     `palettes/` (solo para copiarlos).
  3. Reutiliza: `src/app/views/v15/styles/index.css` y `styles.test.ts`.
- **Entrega:** el kit común de la maqueta copiado una vez a `views/v15/mockup/common/` (con la letra), sin la
  pastilla «Estados», y cargado por la hoja de arranque de la 1.5: `palette.css` y `theme-dark.css` para todos
  los anchos, `v15.css` desde 900 px, `phone.css` por debajo y las tres paletas. Se borran los tokens, la base,
  el modo oscuro, los medios de pago, las paletas y la letra reescritos de `styles/`, que la copia reemplaza
  con los mismos valores; queda lo impreso (`print.css`). `mockup/` queda fuera de los controles de forma
  mientras se vacía.
- **Terminado cuando:** la 1.5 carga la copia en la computadora y el celular; las pruebas de `styles/` (lo
  impreso neutro, la letra local, el peso de la hoja de arranque) miran la copia; la captura de Quién hizo
  qué antes y después; `pnpm check`.
- **Ojo:** la maqueta no se toca. El CSS propio de las piezas (`ui/`), del marco y de las pantallas **no se
  borra acá**, aunque defina las mismas clases que la copia: lo usan pantallas que se rehacen después, y lo
  borra el paquete que rehace cada una (E1a.54 a E1a.69).

### E1a.51 · El catálogo de los componentes de la 1.5

- **Diseño:** ADR-034 (paso 1, «El catálogo»).
- **Depende de:** E1a.35.
- **Ola:** 7 (va a la vez que E1a.50).
- **Código común:** ninguno: escribe `docs/technical/v15-components.md`.
- **Esfuerzo:** alto: de él salen la biblioteca y todas las pantallas.
- **Leer:**
  1. ADR-034 entero.
  2. Maqueta: todas las pantallas de `docs/design/mockups/v15/desktop/` y `phone/`, con `common/index.html`,
     `common/phone.html`, `frame.js`, `phone-frame.js` y `design-notes.md` («Piezas»).
  3. Arquitectura, «La vista 1.5».
- **Entrega:** el catálogo de lo que tienen en común las pantallas de la maqueta, en la computadora y en el
  celular: cada componente con su nombre, las pantallas que lo usan, su HTML (el que queda dibujado), sus
  clases, sus reglas en `v15.css` o `phone.css` y sus variantes; y cómo se reparte en los paquetes de la
  biblioteca (E1a.59 a E1a.69), para que cada uno entre en una sesión.
- **Terminado cuando:** cada pieza de `common/index.html` y `common/phone.html`, y cada HTML que se repite en
  dos pantallas o más, está en el catálogo o dicho por qué no; `pnpm links`.

## Ola 8

### E1a.59 · La biblioteca C0: la página de muestra

- **Diseño:** ADR-034 (paso 2, «La biblioteca»); `docs/technical/v15-components.md` § 7 (C0) y § 8.
- **Depende de:** E1a.50 (la copia de la base) y E1a.51 (el catálogo).
- **Ola:** 8.
- **Código común:** toma `src/app/views/v15/kit/` y la configuración de Vite (la maqueta de
  `docs/design/mockups/v15/`, solo en el servidor de desarrollo).
- **Esfuerzo:** alto: de ella cuelgan todos los paquetes de la biblioteca.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 7 y § 8.
  2. ADR-034 («La copia de la base» y «El kit de piezas que ya existe»).
  3. Maqueta: `docs/design/mockups/v15/common/index.html` y `common/phone.html` (la vitrina que va al lado).
  4. Reutiliza: la página del kit de hoy (`src/app/views/v15/kit/`, `/kit.html`) y la hoja de arranque
     (`views/v15/styles/index.css`).
  5. `docs/technical/modules/frame.md` § 7.10 («El contraste») y `tests/screens/kit.spec.ts`: la página del
     kit armada es la que miden las capturas, y tiene que seguir igual.
- **Entrega:** la página del kit rehecha como catálogo (§ 8): una sección por componente, vacía, con al lado
  el marco (`iframe`) de la maqueta al ancho del dispositivo (1366 o 390), el modo y la paleta cambiando en
  los dos lados a la vez, y el botón «Ver el HTML» que muestra el HTML del componente y el de la maqueta uno
  al lado del otro. La maqueta la sirve solo el servidor de desarrollo; la aplicación armada no la incluye.
- **Terminado cuando:** la página abre con la maqueta al lado en claro y en oscuro, en los dos anchos y con las
  cuatro paletas; «Ver el HTML» anda con una sección de ejemplo; la aplicación armada no tiene nada de
  `docs/`, con una prueba que lo mira; sus pruebas; `pnpm check`.
- **Ojo:** «Ver el HTML» no es una prueba y no corre en `pnpm check`. La página carga las hojas copiadas, no
  hojas propias (§ 8.3).

## Ola 9

### E1a.60 · La biblioteca C1: la base

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.1, § 5 (I10) y § 7 (C1).
- **Depende de:** E1a.59 (la página de muestra).
- **Ola:** 9.
- **Código común:** toma de `src/app/views/v15/ui/` las carpetas de sus componentes (`icon/`, `button/`,
  `key/`, `key-hint/`, `mark/`, `offline-pill/` y las nuevas), y las pantallas hechas donde los cambia
  (`administration/`, `audit-log/`, `keyboard-shortcuts/`). En la página de muestra solo suma sus secciones;
  de `views/v15/mockup/common/` solo saca las reglas que toma.
- **Esfuerzo:** alto: las piezas las usan todas las pantallas.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.1, § 5 (I10), § 6 (las filas de sus componentes) y § 8.
  2. ADR-034; ADR-019 (la vista sin lógica).
  3. Maqueta: `common/index.html` y `common/phone.html` (los botones, las pastillas, las figuras chicas,
     cargando), y las pantallas que da el catálogo para cada variante.
  4. Reutiliza: `useWaiting` y la tecla de `ui/button/`, `ui/key/`.
  5. Dónde pone la capa de los atajos `show-keys` (`packages/keyboard/src/shortcuts/shortcuts.ts`,
     `layers.ts`); `common/block.css` (`TypeIco`) y `desktop/keyboard-shortcuts/shortcuts.css` (`.kcap`).
- **Entrega:** `Icon`, `Key`, `Hint`, `Button`, `Pill`, `Pills`, `Count`, `Dot`, `Soon`, `Thumb`, `Avatar`,
  `Tile`, `TypeIco`, `Meter`, `Skeleton`, `Spinner`, `ProgressNote` y `Money`, cada uno dibujando el HTML de
  la maqueta con sus clases y sin hoja propia, en la computadora y en el celular. `ui/button`, `ui/icon` y
  `ui/key` se ajustan; `key-hint`, `mark` y `offline-pill` se borran. Lo de I10 que toca (`kbd.key`,
  `div.tile`, `i.dot`, `btn-block`) se unifica en la copia.
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe (§ 6), cambiado por ellos en las pantallas hechas; una prueba por
  componente de lo que recibe y avisa; las capturas de referencia que cambian, sacadas de nuevo con el porqué
  en el informe; `pnpm check`.
- **Ojo:** en el celular no hay teclas: el componente no las dibuja con `phone` (00 · R2).

## Ola 10

### E1a.61 · La biblioteca C2: las capas

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.2, § 4.3, § 5 (I10) y § 7 (C2).
- **Depende de:** E1a.60 (la base).
- **Ola:** 10 (va a la vez que E1a.64).
- **Código común:** toma de `src/app/views/v15/ui/` las carpetas de las capas (`dialog/`, `sheet/`, `toast/`,
  `dots/`, `help/` y las nuevas) y las pantallas hechas donde las cambia. En la página de muestra solo suma
  sus secciones; de `views/v15/mockup/common/` solo saca las reglas que toma (E1a.64 saca otras a la vez).
- **Esfuerzo:** alto: las capas las usan todas las pantallas, con el foco y el teclado.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.2, § 4.3, § 6 (las filas de las capas) y § 8.
  2. ADR-034; ADR-019; arquitectura, «El marco» (las capas).
  3. Maqueta: `common/index.html` y `common/phone.html` (diálogo, hoja, menú, tostada, ayuda) y las capas que
     da el catálogo en cada pantalla.
  4. Reutiliza: `ui/help/Said`, el comportamiento de `ui/dialog/`, `ui/sheet/`, `ui/toast/` y `ui/dots/`.
- **Entrega:** `LayerRoot`, `Dialog`, `Drawer`, `Popover`, `MenuList`, `DotsMenu`, `Toast`, `HelpQ` con su
  globo y su hoja, `Explain` y `Calc`, `Sheet`, `MenuSheet`, `PickFrom`, `Choose`, `AskQty` y `Page`, con el
  HTML de la maqueta y sin hoja propia; `span.help-q[role=button]` pasa a `button.help-q` en la copia (I10).
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe (§ 6), cambiado por ellos en las pantallas hechas; una prueba por
  componente de lo que recibe y avisa, con el foco y Esc; `pnpm check`.
- **Ojo:** `ui/dots/FlipCard` y `DotsShown` no los dibuja la maqueta: se le pregunta a Carlos antes de tocarlos
  (§ 6).

### E1a.64 · La biblioteca C5: los campos y los filtros

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.6, § 5 (I10) y § 7 (C5).
- **Depende de:** E1a.60 (la base).
- **Ola:** 10 (va a la vez que E1a.61).
- **Código común:** toma de `src/app/views/v15/ui/` las carpetas nuevas de sus componentes y las pantallas
  hechas donde los cambia. En la página de muestra solo suma sus secciones; de `views/v15/mockup/common/`
  solo saca las reglas que toma (E1a.61 saca otras a la vez).
- **Esfuerzo:** alto: los campos y el buscador los usan casi todas las pantallas.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.6, § 5 (I10), § 6 y § 8.
  2. ADR-034; ADR-019.
  3. Maqueta: `common/index.html` y `common/phone.html` (campos, buscador, chips, segmentado) y las pantallas
     que da el catálogo; `common/frame.js` (`decorate`: dónde pone la letra de un campo; buscar con una foto) y
     `common/phone-frame.js` (`chooseButton`).
- **Entrega:** `Field`, `Input`, `Select`, `Textarea`, `InputGroup`, `Check`, `Switch`, `Qty`, `Search`,
  `Chip`, `Chips`, `Segmented` y `PickButton`, con el HTML de la maqueta y sin hoja propia. Lo de I10 que toca
  (`label.search`, `button.clear`, el `input` del buscador de `keyboard-shortcuts`) se unifica en la copia.
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe, cambiado por ellos en las pantallas hechas; una prueba por componente de
  lo que recibe y avisa; `pnpm check`.
- **Ojo:** `PickButton` va a la vez que las capas: recibe como acción lo que abre «elegí» (`Choose`, de
  E1a.61), sin importarlo.

## Ola 11

### E1a.62 · La biblioteca C3: el marco de la computadora

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.4 y § 7 (C3); `frame.md` § 7.
- **Depende de:** E1a.60 (la base) y E1a.61 (las capas).
- **Ola:** 11 (va a la vez que E1a.63 y E1a.65).
- **Código común:** toma `src/app/views/v15/frame/`, menos lo del celular que toma E1a.63; en
  `frame/NoPermission/` dibuja la computadora y E1a.63 solo suma el celular. En la página de muestra solo suma
  sus secciones; de `views/v15/mockup/common/` solo saca las reglas que toma.
- **Esfuerzo:** alto: el marco lo usan todas las pantallas.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.4, § 6 (las filas de `frame/`) y § 8.
  2. ADR-034; ADR-019; arquitectura, «El marco»; `frame.md` § 7.
  3. Maqueta: `common/frame.js` (el HTML que dibuja), `desktop/soon/` y los estados del marco en
     `desktop/sale/` («Avisos del marco», «Conexión», «Quién entró»).
  4. Reutiliza: el modelo del marco (`src/app/modules/frame/`), sin cambiarlo.
- **Entrega:** `AppFrame`, `Sidebar`, `StatusCard`, `Header`, `Tabs`, `ScreenArea`, `OfflineBanner`,
  `TestFrame`, `Blocker`, `NoPermission`, `Soon` y el lector de códigos de la computadora, con el HTML de la
  maqueta y sin hoja propia.
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe en `frame/` (§ 6), cambiado por ellos; una prueba por componente de lo
  que recibe y avisa; `pnpm check`.
- **Ojo:** el marco de hoy lo arma E1a.54 con estos componentes: el CSS viejo que todavía usa no se borra acá.

### E1a.63 · La biblioteca C4: el marco del celular

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.5 y § 7 (C4); `frame.md` § 7.
- **Depende de:** E1a.60 (la base) y E1a.61 (las capas).
- **Ola:** 11 (va a la vez que E1a.62 y E1a.65).
- **Código común:** toma de `src/app/views/v15/frame/` lo del celular (`BottomBar/`, `PhoneStatus/` y las
  carpetas nuevas del marco del celular); en `frame/NoPermission/` solo suma el dibujo del celular, sin tocar
  lo de E1a.62. En la página de muestra solo suma sus secciones; de `views/v15/mockup/common/` solo saca las
  reglas que toma.
- **Esfuerzo:** alto: el marco lo usan todas las pantallas del celular.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.5, § 6 (las filas de `frame/`) y § 8.
  2. ADR-034; ADR-019; arquitectura, «El marco»; `frame.md` § 7.
  3. Maqueta: `common/phone-frame.js` (el HTML que dibuja), `phone/soon/` y los estados del marco en
     `phone/sale/`.
  4. Reutiliza: el modelo del marco (`src/app/modules/frame/`), sin cambiarlo.
- **Entrega:** `PhoneFrame`, `PhHead`, `PhCompact`, `PhTabs`, `ActionBar`, `BarRow`, `PhNav`, `NoPermission`
  del celular, la hoja del pedido de foto y la cámara, con el HTML de la maqueta y sin hoja propia.
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe en `frame/` (§ 6), cambiado por ellos; una prueba por componente de lo
  que recibe y avisa; `pnpm check`.
- **Ojo:** el marco de hoy lo arma E1a.54 con estos componentes: el CSS viejo que todavía usa no se borra acá.

### E1a.65 · La biblioteca C6: tarjetas, listas y avisos

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.7, § 4.8, § 5 (I5, I7, I8, I10 e I12) y
  § 7 (C6).
- **Depende de:** E1a.60 (la base) y E1a.64 (los campos).
- **Ola:** 11 (va a la vez que E1a.62 y E1a.63).
- **Código común:** toma de `src/app/views/v15/ui/` las carpetas de sus componentes (`disclosure/`,
  `empty/`, `group-head/` y las nuevas) y las pantallas hechas donde los cambia. En la página de muestra solo
  suma sus secciones; de `views/v15/mockup/common/` solo saca las reglas que toma.
- **Esfuerzo:** alto: las listas y las tarjetas las usan casi todas las pantallas.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.7, § 4.8, § 5 (I5, I7, I8, I10, I12), § 6 y § 8.
  2. ADR-034; ADR-019.
  3. Maqueta: `common/index.html` y `common/phone.html` (tarjeta, tabla, lista, vacío, avisos) y las
     pantallas que da el catálogo, también las de I5 e I12 que cambian.
- **Entrega:** `Card`, `SectionHead`, `Facts`, `Disclosure`, `Notice`, `Empty`, `Table`, `PhoneList`,
  `PhoneItem`, `ListFoot` y `Pager`, con el HTML de la maqueta y sin hoja propia; `group-head` pasa a
  `SectionHead`. En la copia: el vacío con una sola forma (I5, el ícono a 32 px), `SectionHead` con `look`
  (I7), `ListFoot` con `look` (I8), la columna de un número a la derecha con `r` (I12), el renglón con una
  segunda acción como `item-tap`, la flecha `chev` en todas y el ícono de un aviso sin envolver (I10).
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe, cambiado por ellos en las pantallas hechas; una prueba por componente de
  lo que recibe y avisa; `pnpm check`.
- **Ojo:** `ui/empty/` lo usa «Sin permiso» y el vacío que rehace E1a.58: el componente cambia acá y E1a.58
  lo conecta.

## Ola 12

### E1a.66 · La biblioteca C7: los números

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.9, § 5 (I2, I6 e I9) y § 7 (C7).
- **Depende de:** E1a.65 (tarjetas, listas y avisos).
- **Ola:** 12.
- **Código común:** toma de `src/app/views/v15/ui/` las carpetas nuevas de sus componentes y las pantallas
  hechas donde los cambia (`audit-log/`). En la página de muestra solo suma sus secciones; de
  `views/v15/mockup/common/` solo saca las reglas que toma.
- **Esfuerzo:** alto.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.9, § 5 (I2, I6, I9), § 6 y § 8.
  2. ADR-034; ADR-019.
  3. Maqueta: las pantallas que da el catálogo (`customers`, `price-lists`, `all-tickets`, las seis
     pestañas de Negocio, `close-register`, `ticket`, `today-sales`, `manual` y `receive-goods` del celular).
  4. Maqueta, el JS que arma los números: `common/phone-frame.js` (`FB.kpi`, `FB.compare`, `FB.periodBar`,
     `FB.steps`, `FB.track`) y `desktop/overview/business.js` (`B.kpi`, `B.cmp`).
- **Entrega:** `Stat` y `StatPill` (I2), `Kpis`, `Kpi` con un dibujo por dispositivo (I6), `PeriodBar`,
  `Steps` con la forma del kit en todas (I9: los números en círculo en `close-register`, `ticket` y
  `today-sales`) y `Track`, con el HTML de la maqueta y sin hoja propia.
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe, cambiado por ellos en las pantallas hechas; una prueba por componente de
  lo que recibe y avisa; `pnpm check`.

### E1a.48 · Usuarios en la 1.5: lo que se abre encima

- **Diseño:** `users.md`, tarea 16 (autorizar, «Se perdió un celular», los roles de una persona, cambiar el
  nombre, dar de baja y borrar) y § 25.5.
- **Depende de:** E1a.39; de la biblioteca de la 1.5, E1a.61 (las capas), E1a.64 (los campos) y E1a.65
  (tarjetas, listas y avisos).
- **Ola:** 12 (va a la vez que E1a.49, E1a.54, E1a.57 y E1a.66).
- **Código común:** ninguno fuera de `src/app/views/v15/users/`.
- **Esfuerzo:** alto.
- **Leer:**
  1. `docs/chapters/02-users/rules.md` R2, R5.4 a R5.7, R6, R7.5, R7.11, R7.14 y E82, E83; `screens.md`.
  2. `users.md` § 20 y § 25.5.
  3. Maqueta: `docs/design/mockups/v15/desktop/users/` y `phone/users/` (los diálogos y las hojas de
     `users.js`).
  4. ADR-026, ADR-034, `docs/technical/v15-components.md` y la constitución, XV.
  5. Reutiliza: `person-roles-model.ts`, `lost.ts`, `editable.ts`, `actions.ts`; `ui/dialog/` y
     `ui/sheet/`.
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de `desktop/users/` y `phone/users/`, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Con `?view=v15`, autorizar a alguien, «Se perdió un celular», «Cambiar los roles» con «Con
  este cambio» (lo que suma y lo que pierde), «Cambiar el nombre» con «Guardar» y «Cancelar», dar de baja,
  volver a dar de alta y borrar, iguales a la maqueta; el selector de roles apaga los cerrados (T187).
- **Terminado cuando:** 02 · E82 y E83 con la 1.5 y las pruebas propias de cada diálogo (02 · R2, R5.4,
  R5.7, R6, R7.5), con su conductor; `pnpm check`.

### E1a.49 · Roles en la 1.5: la pantalla de un rol

- **Diseño:** `users.md`, tarea 16 (el rol), § 25.5 y § 25.7.
- **Depende de:** E1a.39; de la biblioteca de la 1.5, E1a.62 y E1a.63 (los marcos) y E1a.65 (tarjetas,
  listas y avisos).
- **Ola:** 12 (va a la vez que E1a.48, E1a.54, E1a.57 y E1a.66).
- **Código común:** toma `src/app/views/v15/ui/icon/` (los íconos de los permisos). Necesita los botones de
  la pantalla en la cabecera («Guardar rol» y el «…» con Duplicar y Borrar, T184): si no están, los suma
  con lo mínimo, avisando a quien coordina.
- **Esfuerzo:** alto.
- **Leer:**
  1. `docs/chapters/02-users/rules.md` R7.1, R7.3, R7.13 a R7.16, y E87, E96, E104; `screens.md`.
  2. `users.md` § 20 y § 25.5.
  3. Maqueta: `docs/design/mockups/v15/desktop/roles/` y `phone/roles/` (el rol, `?role=<id>`).
  4. ADR-026, ADR-034, `docs/technical/v15-components.md` y la constitución, XV.
  5. Reutiliza: `roles/draft.ts`, `roles/give-search.ts`, `roles/gives.ts`, `roles/role-lines.ts`.
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de `desktop/roles/` y `phone/roles/`, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Con `?view=v15`, la pantalla de un rol igual a la maqueta: la información del rol, los
  permisos por grupo con su ícono, quiénes lo tienen y el resumen al costado; «Guardar rol» (o «Crear el
  rol») arriba y Duplicar y Borrar en el «…»; lo cerrado (02 · E96, R7.14 a R7.16).
- **Terminado cuando:** 02 · E87, E96 y E104 con la 1.5, y una prueba por cada caso de T187; cada permiso y
  cada grupo lleva el ícono de la maqueta (`people.js`; los de `frame/permission-icons.ts`), y Roles de la
  1.5 dibuja todos los de `permission-icons.ts`, también los que llegan solo con otras pantallas
  (`calculator`, `calendar`, `history` y los demás), con una prueba que lo mira; `pnpm check`.
- **Ojo:** la versión corta de la descripción (02 · R7.3) no está en el modelo (T194): sin ella, la pantalla
  no la ofrece.

### E1a.54 · El marco y Más, armados con la biblioteca

- **Diseño:** ADR-034 (paso 3, «Las pantallas»); `frame.md` § 7.
- **Depende de:** E1a.37 (las flechas y «Otras cosas» en la 1.5); de la biblioteca de la 1.5, E1a.62 (el marco
  de la computadora) y E1a.63 (el del celular).
- **Ola:** 12 (va a la vez que E1a.48, E1a.49, E1a.57 y E1a.66).
- **Código común:** toma `src/app/views/v15/frame/` y `src/app/views/v15/index.tsx`.
- **Esfuerzo:** alto: lo ven todas las pantallas.
- **Leer:**
  1. ADR-034; `docs/technical/v15-components.md`, el marco.
  2. Arquitectura, «El marco»; `frame.md` § 7.2, § 7.5 y § 7.7.
  3. Maqueta: `desktop/soon/` y `phone/soon/` (el marco y Más), `common/frame.js` y `common/phone-frame.js`.
  4. Reutiliza: el modelo del marco (`src/app/modules/frame/`) y los componentes de E1a.62 y E1a.63.
  5. `docs/chapters/03-device-link/rules.md` R9 (el lector) y R10 (la foto); la vista de hoy,
     `views/basic/frame/scanner/` y `views/basic/frame/photo-request/`; maqueta, `common/phone-frame.js`
     (`scanner`, `photoRequest`).
- **Entrega:** el marco de la 1.5 armado con los componentes de E1a.62 y E1a.63, en la computadora y en el celular,
  conectado al modelo del marco: las partes y sus números, la cabecera con los botones de la pantalla y el
  «…», Más, el menú de la persona, la tarjeta de la conexión, el sol y la luna y la cinta de obra; en el
  celular, la hoja de la foto que pide la computadora (`PhotoAsk`) y la cámara del lector (`Camera`), que
  E1a.63 dejó solo dibujadas, conectadas como en la vista de hoy (`frame/photo-request`, `frame/scanner`).
  Se borra el CSS viejo del marco y de las piezas que ya nadie usa.
- **Terminado cuando:** las pruebas del marco con la 1.5 siguen pasando; las capturas de referencia del marco
  se sacan de nuevo, con la de antes y la de después en el informe; `pnpm check`.
- **Ojo:** lo que la maqueta dibuja y una regla no deja (la parte «Pronto» que no se abre, 00 · R1.3;
  Extensiones en Más) se pregunta a Carlos, no se decide acá. El `actions`/`dots` de `Header` que dejó E1a.39
  se conserva con el HTML nuevo.

### E1a.57 · Configuración → Atajos de teclado, armada con la biblioteca

- **Diseño:** ADR-034 (paso 3); `keyboard-shortcuts.md` § 7.5.
- **Depende de:** E1a.40 (Atajos en la 1.5); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora),
  E1a.64 (el buscador) y E1a.65 (los títulos de grupo).
- **Ola:** 12 (va a la vez que E1a.48, E1a.49, E1a.54 y E1a.66).
- **Código común:** toma `src/app/views/v15/keyboard-shortcuts/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. ADR-034; `docs/technical/v15-components.md`.
  2. `keyboard-shortcuts.md` § 7.5.
  3. Maqueta: `desktop/keyboard-shortcuts/` (no tiene celular).
  4. Reutiliza: el modelo de `src/app/modules/keyboard-shortcuts/` y la biblioteca.
- **Entrega:** la sección Atajos de teclado armada con la biblioteca siguiendo el HTML de su maqueta, con lo
  que es solo suyo copiado de ella, y conectada al modelo. Se borra su CSS viejo.
- **Terminado cuando:** las pruebas de E1a.40 siguen pasando; las capturas de referencia se sacan de nuevo;
  `pnpm check`.

## Ola 13

### E1a.67 · La biblioteca C8: cómo se arma una lista

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.10, § 5 (I1, I3 e I4) y § 7 (C8).
- **Depende de:** E1a.64 (los campos), E1a.65 (tarjetas y listas) y E1a.66 (los números).
- **Ola:** 13.
- **Código común:** toma de `src/app/views/v15/ui/` `split/`, `setting-row/`, `stat-pill/`, `search-top/`,
  `go-row/`, `hero/` y las carpetas nuevas, y las pantallas hechas donde los cambia. En la página de muestra
  solo suma sus secciones; de `views/v15/mockup/common/` solo saca las reglas que toma.
- **Esfuerzo:** alto.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.10, § 5 (I1, I3, I4), § 6 y § 8.
  2. ADR-034; ADR-019.
  3. Maqueta: las pantallas que da el catálogo para cada forma (`customers`, `stock`, `price-lists`,
     `audit-log`, `anomalies`, `readers`, `administration`, `ai-settings`).
- **Entrega:** `ListTopBar` con `look` (I3), `Split` con `pane` y `card` (I4), `DetailPane`, `SettingRow` y
  `Settings`, con el HTML de la maqueta y sin hoja propia; se borran `StatPills`, `SearchTop`, `GoRow` y
  `Hero` (I1).
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta (§ 8); lo que ya existe, cambiado por ellos en las pantallas hechas; una prueba por componente de
  lo que recibe y avisa; `pnpm check`.

### E1a.47 · Usuarios en la 1.5: la lista y la tarjeta

- **Diseño:** `users.md`, tarea 16 (la pestaña Usuarios) y § 25.7.
- **Depende de:** E1a.39 (las pestañas de Usuarios en la 1.5 y la lista de roles); de la biblioteca de la 1.5,
  E1a.62 y E1a.63 (los marcos) y E1a.66 (los números).
- **Ola:** 13.
- **Código común:** toma `src/app/assembly/more.ts` (la pestaña Usuarios recibe su dirección y su
  `import()`). Si la cabecera del marco todavía no recibe los botones de la pantalla (T184), los suma con lo
  mínimo, avisando a quien coordina.
- **Esfuerzo:** alto.
- **Leer:**
  1. `docs/chapters/02-users/summary.md`; `rules.md` R3, R4, R5.1, R8.4, R9.2 y R9.3, y E85; `screens.md`.
  2. `users.md` § 20, § 25.6 y § 25.7.
  3. Maqueta: `docs/design/mockups/v15/desktop/users/` y `phone/users/` (la lista y la tarjeta, con
     `people.js`).
  4. ADR-026, ADR-034, `docs/technical/v15-components.md` y la constitución, XV («Las pruebas de una pantalla miran lo que pide la regla»).
  5. Reutiliza: los modelos de `src/app/modules/users/`; lo que dejó E1a.39 en `views/v15/users/`.
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de `desktop/users/` y `phone/users/`, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Con `?view=v15`, la pestaña Usuarios igual a la maqueta: el buscador, Todas · Activas · De
  baja y «Todos los roles» (solo con «Administrar roles»), la lista por grupos y la tarjeta al costado en la
  computadora y en su lugar en el celular; la tarjeta propia lleva a Configuración («Tus sesiones y
  celulares», 02 · R5.1); sesiones y celulares, solo con «Cortar sesiones y huellas» (E85). «Se perdió un
  celular» y «Autorizar a alguien», en la cabecera en la computadora y abajo en el celular.
- **Terminado cuando:** 02 · E85 y las pruebas propias de la 1.5 de la lista y la tarjeta (02 · R3, R4,
  R5.1), con su conductor; `pnpm check`.
- **Ojo:** lo que pide una regla y la maqueta no dibuja (las cuentas «Sin entrar aún», el filtro «Sin
  entrar») se suma plegado o detrás de «?» (constitución XV).

## Ola 14

### E1a.68 · La biblioteca C9a: las familias del depósito y del negocio

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.12, § 5 (I11) y § 7 (C9a).
- **Depende de:** E1a.65, E1a.66 y E1a.67.
- **Ola:** 14 (va a la vez que E1a.69).
- **Código común:** toma las carpetas nuevas de sus familias (`src/app/views/v15/depot/` y
  `views/v15/business/`) y la copia de sus hojas de familia. En la página de muestra solo suma sus secciones.
- **Esfuerzo:** alto.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.12 (Depósito y Negocio), § 5 (I11) y § 8.
  2. ADR-034; ADR-019.
  3. Maqueta: `desktop/stock/depot.css`, `phone/stock/depot-phone.css` y `overview/business.css` (en `desktop/`
     y `phone/`), con las pantallas de esas familias que da el catálogo.
  4. Los segmentos de `Track`, un botón por paso en todas las pantallas: `desktop/manual/manual.css` y
     `phone/manual/manual.css` («.track», «.seg»).
- **Entrega:** las piezas de `depot.css`, `depot-phone.css` y `business.css` como componentes al lado de su
  familia, con el HTML de la maqueta; sus hojas de familia, copiadas tal cual (I11).
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta, con la hoja de su familia (§ 8); lo que ya existe, cambiado por ellos (`Hero` pasa a
  `dp-hero-n`); una prueba por componente de lo que recibe y avisa; `pnpm check`.

### E1a.69 · La biblioteca C9b: las familias de ventas, cobrar, listas y mejoras

- **Diseño:** ADR-034 (paso 2); `docs/technical/v15-components.md` § 4.12, § 5 (I11) y § 7 (C9b).
- **Depende de:** E1a.65, E1a.66 y E1a.67.
- **Ola:** 14 (va a la vez que E1a.68).
- **Código común:** toma las carpetas nuevas de sus familias (`src/app/views/v15/customers/`, `charge/`,
  `price-lists/` y `tickets/`), `ui/payment-method/` y la copia de sus hojas de familia. En la página de
  muestra solo suma sus secciones.
- **Esfuerzo:** alto: los medios de pago y el cobro.
- **Leer:**
  1. `docs/technical/v15-components.md` § 2, § 4.12 (Ventas y Clientes, Cobrar, Listas, Mejoras), § 5 (I11),
     § 6 (`PaymentMethod`) y § 8.
  2. ADR-034; ADR-019.
  3. Maqueta: `desktop/customers/sales-customers.css`, `phone/customers/sc.css`, y `charge/charge.css`,
     `price-lists/lists.css` y `tickets/tickets.css` (en `desktop/` y `phone/`), con las pantallas de esas
     familias que da el catálogo.
- **Entrega:** las piezas de `sales-customers.css`, `sc.css`, `charge.css`, `lists.css` y `tickets.css` como
  componentes al lado de su familia, con el HTML de la maqueta; sus hojas de familia, copiadas tal cual (I11);
  `ui/payment-method` reemplazado por la pieza de Cobrar.
- **Terminado cuando:** sus componentes, con todas sus variantes y estados, en la página de muestra al lado de
  la maqueta, con la hoja de su familia (§ 8); lo que ya existe, cambiado por ellos; una prueba por componente
  de lo que recibe y avisa; `pnpm check`.
- **Ojo:** los colores de los medios de pago quedan en el `palette.css` copiado (ADR-034).

### E1a.55 · Quién hizo qué y la cinta, armados con la biblioteca

- **Diseño:** ADR-034 (paso 3); `audit-log.md` § 14.
- **Depende de:** E1a.46 (las fechas en botones y «Otras N»); de la biblioteca de la 1.5, E1a.62 y E1a.63
  (los marcos) y E1a.67 (cómo se arma una lista).
- **Ola:** 14 (va a la vez que E1a.56, E1a.68 y E1a.69).
- **Código común:** toma `src/app/views/v15/audit-log/` y su conductor de pruebas.
- **Esfuerzo:** alto.
- **Leer:**
  1. ADR-034; `docs/technical/v15-components.md`.
  2. `audit-log.md` § 14; `docs/chapters/05-audit-log/screens.md`.
  3. Maqueta: `desktop/audit-log/`, `phone/audit-log/`, `desktop/audit-tape/` y `phone/audit-tape/` (su HTML
     dibujado y sus hojas).
  4. Reutiliza: el modelo de `src/app/modules/audit-log/` y la biblioteca.
- **Entrega:** Quién hizo qué y la cinta armados con la biblioteca siguiendo el HTML de su maqueta, con lo que
  es solo suyo copiado de su HTML y su CSS (los selectores por id cambiados por clases en la copia), y
  conectados al modelo. Se borra el CSS viejo de `views/v15/audit-log/`.
- **Terminado cuando:** las pruebas de los escenarios de 05 con la 1.5 siguen pasando; las capturas de
  referencia se sacan de nuevo; `pnpm check`.
- **Ojo:** los ⚠ del inventario de la 1.5 (la fecha «Hoy» por defecto, la nota del navegador, el orden de la
  cinta) son de Carlos: se preguntan, no se deciden. El vacío lo hace E1a.58. Con la base cargada (E1a.50),
  la pantalla vieja se corre unos 8 px y su `.facts` de `audit-log/pieces.css` fija una columna para que no
  la pise la de la copia: ese renglón se va con la hoja vieja.

### E1a.56 · Administración, armada con la biblioteca

- **Diseño:** ADR-034 (paso 3); `administration.md` § 7 y § 13.5.
- **Depende de:** E1a.45 (lo que miran sus pruebas de hoy); de la biblioteca de la 1.5, E1a.62 y E1a.63 (los
  marcos) y E1a.67 (los ajustes).
- **Ola:** 14 (va a la vez que E1a.55, E1a.68 y E1a.69).
- **Código común:** toma `src/app/views/v15/administration/` y su conductor de pruebas.
- **Esfuerzo:** medio.
- **Leer:**
  1. ADR-034; `docs/technical/v15-components.md`.
  2. `administration.md` § 7 y § 13.5; `docs/chapters/06-administration/screens.md`.
  3. Maqueta: `desktop/administration/` y `phone/administration/`.
  4. Reutiliza: el modelo de `src/app/modules/administration/` y la biblioteca.
  5. `packages/keyboard/src/navigation/navigation.ts`, `lettersHere` (cuándo la letra sola toca el botón de
     una región con letras propias).
- **Entrega:** Administración armada con la biblioteca siguiendo el HTML de su maqueta, con lo que es solo
  suyo copiado de ella, y conectada al modelo; lo plegado que dejó E1a.45 queda en hojas propias que no pisan
  la maqueta. Se borra el CSS viejo de `views/v15/administration/`.
- **Terminado cuando:** las pruebas de E1a.32 y E1a.45 siguen pasando; las capturas de referencia se sacan de
  nuevo; `pnpm check`.
- **Ojo:** si la maqueta muestra todos los grupos en una página y la 1.5 uno por vez (Alt + G), se pregunta a
  Carlos. La lista de los grupos de la maqueta son botones (`Settings`, de E1a.67) y las pruebas de hoy la
  buscan como casillas (`radio`): antes de cambiar una prueba, se pregunta a Carlos.

## Ola 15

### E1a.58 · «Sin permiso», el vacío y «Algo salió mal», armados con la biblioteca

- **Diseño:** ADR-034 (paso 3); `frame.md` § 7.7; 02 · R7.7 y R7.8; 00 · R9.
- **Depende de:** E1a.33 («Sin permiso» completo), E1a.54 (el marco armado con la biblioteca), E1a.55 (Quién
  hizo qué, donde se ve el vacío) y E1a.65 (el vacío de la biblioteca).
- **Ola:** 15.
- **Código común:** toma `src/app/views/v15/frame/NoPermission/`, `frame/NoLongerAllowed/`, `frame/Notices/`
  y `ui/empty/`.
- **Esfuerzo:** medio.
- **Leer:**
  1. ADR-034; `docs/technical/v15-components.md`.
  2. `frame.md` § 7.7; `docs/chapters/02-users/rules.md` R7.7 y R7.8; `docs/chapters/00-app/rules.md` R9.
  3. Maqueta: `desktop/audit-log/` y `phone/audit-log/` con `persona=seller`, `log=empty` y
     `notice=something-wrong`.
  4. Reutiliza: los modelos del marco y de `audit-log`, y la biblioteca.
- **Entrega:** «Sin permiso», «Ya no tenés permiso», el vacío de una lista y «Algo salió mal» con los
  componentes de la biblioteca y el HTML de su maqueta, conectados a sus modelos, en la computadora y el
  celular. Se borra el CSS viejo de esas carpetas.
- **Terminado cuando:** las pruebas de E1a.26 y E1a.33 siguen pasando; las capturas de referencia se sacan
  de nuevo; `pnpm check`.
- **Ojo:** los ⚠ del inventario (el texto de «Algo salió mal», la letra del código, «Te lo da …» para quien no
  tiene «Ver las personas») son de Carlos: se preguntan.

## Ola 16

### E1a.44 · Las capturas del marco, de Usuarios, Roles y Quién hizo qué en la 1.5

- **Diseño:** `frame.md`, tarea 7 (las capturas tocando en el navegador de verdad lo que se muestra encima) y
  § 9; `audit-log.md` § 10.
- **Depende de:** E1a.34 (la medida y el servidor de las capturas con la 1.5), E1a.35 (la 1.5 montada con
  `?view=v15`), E1a.32 (Administración en la 1.5), E1a.39 y E1a.47 a E1a.49 (Usuarios y Roles en la 1.5), y
  E1a.54 a E1a.58 (lo programado, armado con la biblioteca).
- **Ola:** 16.
- **Código común:** las pruebas de `tests/screens/` y sus capturas.
- **Esfuerzo:** medio.
- **Leer:**
  1. `frame.md` § 7.2, § 7.5, § 7.7 y § 9 («Abrir una pantalla»).
  2. `audit-log.md` § 10; `administration.md` § 9 y § 13.5.
  3. Revisión de performance, «Las metas de cada pantalla».
  4. Reutiliza: `tests/screens/kit.spec.ts` y `tests/screens/kit-measure.ts` (abrir con paleta, modo y
     animaciones apagadas; medir el contraste), `tests/screens/serve.ts`.
- **Entrega:** lo que E1a.25, E1a.26, E1a.29, E1a.32, E1a.39 y E1a.47 a E1a.49 dejaron para un navegador de verdad, con la 1.5
  montada.
- **Terminado cuando:** las capturas del marco de la 1.5 en claro y oscuro, en la computadora y el celular,
  tocando Más, el «…» y la tarjeta de la conexión, con la cinta de obra del ambiente de pruebas (T176); las
  de Quién hizo qué y su cinta, con una acción tapada y una «vía IA» (T181); las de Administración en
  claro y oscuro, en la computadora y el celular, con el panel de cada ajuste, la confirmación del redondeo
  y sin permiso (T188); las de Usuarios y Roles en claro y oscuro, en la computadora y el celular (con la
  tarjeta, autorizar y un rol abierto); cada pantalla del marco y Quién hizo qué por debajo de 40 KB, y Administración por
  debajo de unos 12 KB (administration.md § 9), medidas (meta «Abrir una pantalla»); `pnpm check`.
- **Ojo:** salió de E1a.34, que no podía abrir la 1.5 porque E1a.35 iba en la misma ola. Lo que la revisión
  de la ola 5 vio en las capturas de E1a.35 (la letra con serifa, la fila de filtros que pisa el panel,
  «Pronto» encima de los íconos) lo resuelven E1a.54 y E1a.55 al armar el marco y Quién hizo qué con la
  biblioteca: si algo sigue distinto de la maqueta, no se arregla con CSS propio; vuelve a su paquete o se le
  pregunta a Carlos (ADR-034).

## Ola 17

### E1a.43 · Cierre de la entrega

- **Diseño:** `frame.md`, tarea 12; `keyboard-shortcuts.md`, tarea 10; constitución, etapas 4b y 4c.
- **Depende de:** todos los paquetes de E1a.
- **Ola:** 17.
- **Código común:** ninguno, salvo lo que pidan arreglar las revisiones (se toma lo que se toque).
- **Esfuerzo:** alto: el cierre de la entrega, con las revisiones 4b y lo que haya que arreglar.
- **Leer:**
  1. Constitución, «Las etapas del proyecto» (4b y 4c).
  2. `frame.md` § 12 (tarea 12); `keyboard-shortcuts.md` § 12 (tarea 10).
  3. ADR-026 (las de punta a punta, una vez, en claro).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
- **Entrega:** la entrega revisada y probada por Carlos en el ambiente de pruebas.
- **Terminado cuando:**
  1. **Las revisiones 4b:** `code-reviewer` (contra las reglas, la maqueta 1.5 y el diseño, y que las vistas
     no tengan lógica) y `security-reviewer` (que cada riesgo cubierto tenga una prueba que lo intente),
     en `docs/technical/reviews/E1a-code-review.md` y `E1a-security-review.md`; lo que encuentran,
     arreglado, y las mejoras, como tareas del plan.
  2. **Las pruebas de punta a punta que propone el diseño**, cada una justificada a Carlos antes de
     escribirla (qué prueba y por qué no alcanza con una unitaria o una de captura), y escrita solo si la
     aprueba: la del marco (en la computadora y en el celular, con una persona con todo y otra con solo
     Vendedor: las partes, la pestaña fija, «Más» de la tira y «Sin permiso» por la dirección) y la de los
     atajos (cambiar uno en una computadora y usarlo en otra, E39). Las de punta a punta que ya existen de
     Usuarios, Roles, Quién hizo qué y Administración corren una vez con `?view=v15`, en claro.
  3. **La prueba de Carlos (4c)** en el ambiente de pruebas con `?view=v15`; lo que no anda vuelve a su
     paquete.
  4. `pnpm check`.
- **Ojo:** no hay de punta a punta de E33 de Administración (lo decidió Carlos). Antes de pedirle la prueba
  a Carlos, `SECRETS_KEY` tiene que estar cargada en el servidor de pruebas (E1a.03).
