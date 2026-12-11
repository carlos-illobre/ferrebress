# Revisión del código · E1a, ola 5 (E1a.30 a E1a.36 y E1a.38)

Lo que se revisó: cada paquete contra su «Leer», «Entrega», «Terminado cuando», «Código común» y «Ojo» de
[E1a.md](../../project/work-plan/E1a.md), las reglas que nombra (de Ferrebress y de Zócalo, en
`/home/user/zocalo`), el diseño de su módulo y «Lo que revisa cada paquete» del
[plan](../../project/work-plan/README.md). Cada paquete se miró con `git show` de su commit, y lo que anotaron
los agentes de la ola se comprobó en el código (no se dio por cierto). E1a.37 se soltó sin código y pasó a la
ola 6: no entra.

Lo que se corrió: las unitarias de lo que tocó la ola (`src/app/modules/keyboard-shortcuts`,
`src/app/assembly`, `src/app/modules/administration`, `src/app/modules/frame/layout`, `src/app/views/v15`,
`keys-in-text.test.ts`: 45 archivos y 264 pruebas pasan; `src/server/assembly`, `users/roles/closed.test.ts` y
`users/queries.test.ts`, contra la base: 6 archivos y 25 pruebas pasan), `pnpm imports` (sin violaciones),
`pnpm repeated` (sin clones), `pnpm headers` y `pnpm plan` (pasan), `biome check` (sin errores; los avisos
son de antes), `pnpm sizes` y el control de las vistas de `pnpm lint` (**fallan**, E1a.36). No se corrieron
`pnpm types`, la suite entera con cobertura, `pnpm screens` ni las de punta a punta (el `pnpm check` entero
lo corre quien coordina), y no se abrió nada en un navegador: lo de las pantallas sale del código y de las
dos capturas que dejó E1a.35 en el área de trabajo de la sesión (no están en el repositorio).

Gravedad: **Bloquea** (el paquete no está terminado o rompe algo), **Corregir** (un defecto o una
diferencia con la documentación que hay que arreglar, sin frenar la ola siguiente) y **Mejora**.

Los commits: E1a.30 `2585212`; E1a.31 `3f30eb5`; E1a.32 `f9de116`; E1a.33 `748ce57`; E1a.34 `aaf4f26`;
E1a.35 `32283dd`; E1a.36 `72d4c7b`; E1a.38 `f131d84`.

**`pnpm check` está en rojo en `main`** por E1a.36: `pnpm sizes` (`keyboard-shortcuts/model.test.ts`, 479
líneas, el tope es 250) y el control de las vistas de `pnpm lint` (`keyboard-shortcuts/model.ts` escucha
teclas, ADR-019). Hay además dos cosas que no ve `pnpm check`: E1a.34 cambió colores de la maqueta elegida y
borró de su paquete el «Ojo» que le pedía parar y mostrárselos a Carlos, y la Administración de la 1.5
(E1a.32) no se puede abrir con `?view=v15`, porque ningún paquete la conectó al menú.

---

## E1a.30 · Lo cerrado y el Superadministrador (alto)

Bien hecho: el control de lo cerrado (`roles/closed.ts`) corre dentro del bloqueo de § 19 y contra los
permisos que quien lo pide tiene en la base en ese momento; crear, duplicar, cambiar un rol, `give`, la
tarjeta y autorizar pasan por ahí. El rol Superadministrador no se borra (`system-role`) ni pierde lo suyo
(`superadmin-permissions`), y el conteo de § 19 suma el rol (`last-superadmin`, `self`). Las pruebas
(`closed.test.ts`) van por la API y nombran 02 · E83, Zócalo 02 · E83, E68, E72 a E75 y R7.11 (E95, la parte
del servidor); los textos de los dos errores nuevos están en `src/shared/audit-log/users.ts`.

**Las pruebas que cambió** (`changes.test.ts`, `holding.test.ts`, `holding-fresh.test.ts`, `queries.test.ts`,
`users.test.ts` y el ayudante de `testing/sign-in/sign-in-server.ts`): las cambió porque la regla lo pide,
no para que pase el código. Las tres de roles le sacaban al Superadministrador permisos que Zócalo 02 ·
R7.15 ya no deja sacar, y ahora le dejan los suyos sin cambiar lo que prueban; `users.test.ts` autorizaba
desde un id inventado, y R7.14 pide que quien da el rol lo tenga; el ayudante que da de baja carga a la otra
persona directo en la base por lo mismo (es un ayudante, no una prueba de escenario). `queries.test.ts`
sube autorizar de 1 a 7 consultas y dar roles de 12 a 13: es lo que cuesta correr bajo el bloqueo (punto 2).

1. **Corregir · El diseño sigue diciendo que autorizar es 1 consulta.** `users.md:103` (la tabla de § 4) y
   `users.md:477` («Sigue en 1 consulta») quedaron así; § 25.5 dice que corre bajo el bloqueo, y la prueba
   cuenta 7. **Qué hacer:** poner 7 en los dos lugares, con el porqué.
   **Corregido en `6ded98d`.**
2. **Mejora · Autorizar paga el bloqueo entero y lee todos los permisos de todos los roles.** Corre con los
   dos conteos de § 19 aunque autorizar no puede dejar a nadie sin administrar, y `refuseClosedRoles`
   (`roles/closed.ts:18`) pide `rolePermissions()` (`roles/data.ts:33-34`), que trae la tabla
   `role_permissions` entera, para mirar dos o tres roles. **Qué hacer:** filtrar por `roleIds` en la
   consulta («Pocos datos») y, si se quiere, bloquear solo la fila de `superadmin` al autorizar.
   **Corregido en `6ded98d`** en lo de leer solo los permisos de los roles que da (`permissionsOfRoles`). Bloquear solo la fila de `superadmin` no se hizo: autorizar también cuenta a quién da lo cerrado bajo el mismo bloqueo que los cambios de roles, y partirlo abre una carrera con quien saca el permiso al mismo tiempo.
3. **Corregir (ya en el plan) · El único Superadministrador se puede cortar sus propias sesiones por la
   API** (Zócalo 02 · R7.11, «tampoco él mismo»): la aplicación no lo ofrece, pero
   `sign-in/access/users-routes.ts` solo rechaza `outranked`. Está como T185; queda dicho para que no se
   pierda: es un control del servidor que falta.
   **No se corrigió: espera a Carlos (`54fd446`).** «Tampoco él mismo» chocaría con 02 · R5.6 y sus pruebas, en las que el único Superadministrador corta su propio celular perdido; T185 tiene la pregunta.
4. **Para Carlos · T186:** el arranque de los roles (`users.md` § 25.3, paso 4) le saca lo cerrado a todo
   rol que no sea el Superadministrador, y Zócalo 02 · R7.14 deja sumárselo a otro rol a quien lo tiene
   (E1a.30 lo controla así): lo que alguien da hoy, lo saca el próximo arranque. Comprobado en el texto de
   las dos; va a «Lo que decide Carlos».
   **Decidido por Carlos y aplicado en `d52e754`** (02 · R7.16, `superadmin-only`) y `1f5cda2` (T186 hecha).

Fuera de su «Código común» tocó `src/shared/contracts/errors.ts` y `src/shared/contracts/users.ts`
(`soleSuperadmin`) y el ayudante `src/server/testing/sign-in/sign-in-server.ts`, que en la misma ola tocó
también E1a.31. Lo de `users/` es de su módulo.

## E1a.31 · El armado del servidor (alto)

Bien hecho: `assembly/modules.ts` crea los módulos en el orden de la arquitectura y lo que un módulo le pide
a uno de después va por un puerto con nombre (`ports.ts`), que el control encuentra si quedó sin llenar y
dice quién lo pide y quién lo llena. `boot.ts` corre el control, migra y registra (`createServer`), arma los
roles fijos y, con `E2E_FIRST_ADMIN_EMAIL`, carga a la persona de las de punta a punta después de los roles.
Las pruebas de «Terminado cuando» existen y pasan (`boot.test.ts`, `check.test.ts`, `modules.test.ts`).

**El orden del control:** el control corre **antes** de las migraciones, al revés de lo que decía la
«Entrega» y el diseño de antes («corre las migraciones, el arranque de los roles fijos y el control»). Lo
comprobé: todo lo que mira (`catalog`, `fixedRoles`, `headerFields` y los puertos) es estático o lo arma
`createModules`, nada sale de la base ni de un `register`, así que adelantarlo no pierde nada y evita escribir
con un registro mal hecho. Quedó escrito en `assembly.md` § 3.2. No es un defecto; va a «Lo que decide
Carlos» solo como aviso, porque cambia el diseño aprobado.

**«Se muda sin cambiar cómo conecta»:** no del todo. El redondeo y las imágenes que `administration` le pide
a `catalog` pasaron a puertos, y `administration` ahora se registra (y migra) después de `users` (antes iba
primero). Las dos cosas siguen la tabla de «El orden y los dueños de los datos» (un módulo solo llama a los de
número menor) y están escritas en `assembly.md`; las pruebas de Administración y de entrar pasan.

1. **Mejora · La meta de 50 ms no mide 30 módulos.** `check.test.ts:45-56` arma los 9 módulos de hoy y simula
   los otros con 30 puertos; además es una medida de tiempo dentro de la suite unitaria, que en una máquina
   cargada puede fallar sin motivo. **Qué hacer:** decir en el nombre de la prueba lo que mide, o pasarla a
   `pnpm perf`.
   **Corregido en `1a84603`:** la prueba pasó a `src/server/assembly/assembly.perf.ts` (`pnpm perf`).
2. **Mejora · El armado entra por adentro de `users`.** `boot.ts:7-8` importa `users/first.ts` y
   `users/roles/boot.ts` en lugar de la fachada (`users/index.ts`). **Qué hacer:** exportarlos desde la
   fachada.
   **Corregido en `1a84603`.**

Fuera de su «Código común» tocó, además del `index.ts` de cada módulo (que su «Ojo» permite):
`first-administrator.ts`, `table-types.ts`, las pruebas de `administration/settings.test.ts`,
`sign-in/google/google.test.ts`, `keyboard-shortcuts.test.ts`, `users/users.test.ts`, el ayudante
`testing/sign-in/sign-in-server.ts` y los diseños de `administration`, `audit-log`, `catalog` y `users` (solo
la ruta nueva del armado). Todo por el cambio de nombre a `create`; nada de reglas.

## E1a.32 · Administración en la 1.5 (medio)

Bien hecho: el modelo por grupos (`groups.ts`, puro, y `useGroups.ts`) sale del registro de ajustes, con el
rango corto, la letra del grupo y el grupo elegido espejado; el nombre y la ayuda de cada ajuste son los de la
maqueta, con una prueba que lee `administration.js` (`mockup-names.test.ts`); las pruebas nombran Zócalo 06 ·
E91, E92, E95, E97, E103, E104, E105 y 06 · E91, E96, E97, E103, E106 y E67. El nombre de fantasía que sumó
al panel del negocio **no es una regla inventada**: lo pide 06 · R16.2 (la maqueta no lo dibuja).

1. **Corregir · La Administración de la 1.5 no se puede abrir.** `assembly/more.ts:56-62` (E1a.35) deja
   Administración como «Pronto», sin `path` ni `lazy`, y nadie importa `views/v15/administration/`. El
   comentario de `more.ts` y `assembly.md` dicen que la trae E1a.32; E1a.32 no la trajo porque E1a.35 iba a
   la vez. La «Entrega» («con `?view=v15`, Administración simplificada y completa») no se cumple fuera de las
   pruebas. **Qué hacer:** que el módulo exporte su opción de Más con la pantalla y se borre su renglón de
   `more.ts`, con una prueba del armado que la abra; o anotarlo como tarea con dueño.
   **Corregido en `e95fc6c`,** con el renglón de Más en `assembly/more.ts` (dirección y `import()`), no con una `moreOption` del módulo: un módulo no puede importar su vista (ADR-019), así que la opción con la pantalla vive en el armado.
2. **Corregir · Las capturas y los 12 KB quedaron sin paquete.** Son parte de su «Terminado cuando» y el
   paquete está «Hecho». T188 (`roadmap.md:365`) dice que van «con las de T172, T176 y T181, en E1a.34»,
   pero E1a.34 cerró sin ellas y las de T176 y T181 pasaron a E1a.44, que no nombra a Administración.
   **Qué hacer:** sumarlas a E1a.44 (o a otro paquete) y corregir T188.
   **Corregido en `2222737`:** van en E1a.44, y T188 apunta ahí.
3. **Corregir · Nadie controla el `need` de lo que se pone en `administration.screens` y
   `administration.panels`.** Su «Ojo» y `assembly.md` § 4 («todo `need` de cualquier registro nombra un
   permiso del catálogo») lo piden; `checkSlots` (`frame/slots/registry.ts:59-66`) solo mira el nombre del
   lugar. **Qué hacer:** que `checkSlots` reciba el catálogo y rechace un `need` que no existe, con su prueba.
   **Corregido en `b1b8564`.**
4. **Corregir · Decisiones en la vista** (`views/v15/administration/`), que la vista que venga tendría que
   repetir:
   - `Rows.tsx:98` filtra los renglones que no son `business`; `Administration.tsx:91` decide el panel del
     negocio con `group.id === 'business'`. El modelo puede no mandar ese renglón y dar `group.business`.
   - `Rows.tsx:101` compara `model.said?.key === row.key`: el modelo puede dar `said` en cada renglón.
   - `Rows.tsx:57` pasa lo elegido a número (`Number(...)`): que `chooseStep` reciba el texto o el índice.
   - `Rows.tsx:69` lee `model.panelSettings.quickMargins` en lugar de un renglón del modelo.
   - `Administration.tsx:193` calcula `stale` (`!model.fresh || !model.online`) y `:181` elige el texto
     (`loadFailed`, `neverSeen`, `loading`): el modelo puede dar los dos ya resueltos.
   - `Administration.tsx:204-207` arma la entrada del modelo leyendo los lugares (`useSlotCards`) con
     `as unknown as`: que lo lea el modelo.
   **Corregido en `613780e`.**
5. **Mejora · Un texto escrito en el modelo.** `useGroups.ts:58` escribe «Ajustes» a mano; va en `texts.ts`.
   **Corregido en `613780e`.**

Fuera de su «Código común» tocó `tests/manual/administration-scenes.ts` y `tests/screens/administration.spec.ts`
(por los nombres nuevos de los ajustes) y sus vistas de la 1.5 (`views/v15/administration/`), que son suyas.
T189 y T190 están bien anotados; T189 es de Carlos.

## E1a.33 · «Sin permiso» completo, solo con «Ver las personas» (medio)

Bien hecho: el modelo de la 1.5 (`frame/layout/access.ts`) pide `holders` solo con `users.view`, no muestra lo
de un permiso anterior mientras llega el nuevo, y las pruebas (`access.test.tsx`) nombran 02 · E86 y
Zócalo 02 · E45 mirando que no salga el pedido.

1. **Corregir · La vista de hoy sigue pidiendo `holders` sin el permiso, y es la de producción.**
   `modules/frame/permission.ts:107-117` (`useNoPermission` de la vista básica) pide
   `/api/permissions/<permiso>/holders` a cualquiera; desde E1a.22 esa ruta pide `users.view`, así que quien
   no lo tiene recibe un `403` y queda un `permission.denied` a su nombre cada vez que abre por la dirección
   algo que no puede usar: el mismo defecto que la ola 4 corrigió en Quién hizo qué. «Terminado cuando: sin
   `users.view` no se pide `holders`» habla del modelo, y ese archivo no estaba en su «Código común», así que
   quedó entre paquetes. **Qué hacer:** la misma condición que en `access.ts`, con su prueba.
   **Corregido en `03f8815`** (y `125aabd`, que devuelve la prueba de users-E48, que la corrección había reemplazado).
2. **Mejora · «Te lo da quien tiene «Administrar roles»» no vale para lo cerrado.** `access.ts:60` usa
   `roles.manage` como quien lo da para cualquier permiso; un permiso del Superadministrador lo da solo quien
   lo tiene (Zócalo 02 · R7.14). El texto para cuando nadie lo puede dar va a Carlos.
   **Corregido en `03f8815`:** quien lo da es quien tiene «Administrar roles» y, para uno cerrado, además ese permiso; el texto nombra el permiso cerrado. Carlos aprobó el texto, escrito como 02 · R7.17 en `d52e754`.

## E1a.34 · El contraste del kit en las cuatro paletas (medio)

Bien hecho: la página de prueba (`src/app/kit.html` con `views/v15/kit/`) solo se arma con `KIT_PAGE`, así no
llega a producción; `tests/screens/kit-measure.ts` mide cada texto contra lo que se pinta debajo, y la
distancia de color entre medios de pago y señales; están las capturas de las piezas en claro y oscuro, en la
computadora y el celular, con el ojo abierto y cerrado. No corrí `pnpm screens`: no lo pude comprobar en un
navegador.

1. **Bloquea · Cambió colores de la maqueta elegida y borró el «Ojo» que le pedía parar.** El paquete decía:
   «si cambia un color de la maqueta, se para y se le muestra a Carlos (es un cambio de interfaz)». El commit
   `aaf4f26` oscurece `--error` en las cuatro paletas y los dos modos (`tokens.css`, `dark.css`, `clay.css`,
   `forest.css`, `steel.css`: por ejemplo `#ED4B9E` → `#C94086`), `--urgent-text` de Lavanda claro y el número
   de la pestaña elegida (`ui/tabs/tabs.css`), y en el mismo commit borra ese «Ojo» de `E1a.md`. La maqueta
   (`docs/design/mockups/v15/design-notes.md:33`) sigue diciendo `#ED4B9E`. La medida puede tener razón, pero
   es un cambio de interfaz que decide Carlos. **Qué hacer:** mostrarle a Carlos el antes y el después; si lo
   aprueba, pasar los valores a la maqueta; volver a poner el «Ojo» o dejar escrito que se cumplió.
   **Decidido por Carlos y aplicado en `4fa0373`:** aprobó los colores; son regla (00 · R11.12 y R11.13) y la maqueta de la 1.5 tiene los mismos valores. El «Ojo» volvió al plan en `2222737`, con lo que pasó.
2. **Corregir · Zócalo 00 · E84 quedó sin dueño.** El paquete lo pasa a E1b.04, pero el «Terminado cuando» de
   E1b.04 (`E1b.md:191-194`) no lo nombra. **Qué hacer:** sumarlo ahí.
   **Corregido en `2222737`.**
3. **Mejora · El umbral de ΔE 20** lo puso el agente («las reglas no dan un número», `frame.md` § 7.10): está
   escrito, pero es un número del negocio que Carlos no vio. Va a «Lo que decide Carlos».
   **Decidido por Carlos y aplicado en `4fa0373`** (00 · R11.12).

Reescribió su propio «Terminado cuando» (sacó el marco, Quién hizo qué y los 40 KB a E1a.44, y E84 a E1b.04):
mover lo que no puede hacer a un paquete nuevo es lo que pide el plan; borrar el «Ojo», no. Fuera de su
«Código común» tocó `src/app/vite.config.ts` y `vitest.config.ts` (la entrada del kit y su exclusión de la
cobertura), `src/app/kit.html`, `src/app/kit.ts` y `tests/screens/serve.ts`: configuración compartida que nadie
tenía tomada.

## E1a.35 · El armado de la aplicación y `?view=v15` (medio)

Bien hecho: el menú de la ferretería se registra desde `assembly/` con el `need` de cada pestaña (lo comparé
con `catalog.md` y `stock.md`: coincide; el resto no lo comparé uno por uno), las pruebas de 00 del menú
corren contra el menú registrado (`assembly/menu.test.ts`), `checkMenu` y `checkOfferedSlots` corren al armar
con su prueba, `assembleApp()` no baja pantallas, la elección de vista no se lee en producción
(`view.test.ts`) y `pnpm boot` mide la página con cada vista y su hoja (manifiesto de Vite).

1. **Mejora · `checkOfferedSlots` corre antes de que se registren las vistas perezosas.** Un módulo registra su
   lugar al importarse su vista; las pantallas se bajan al abrirse, así que el control del arranque solo ve
   lo que se importó de entrada. La prueba pasa porque registra antes. **Qué hacer:** que el registro de los
   lugares no dependa de importar la pantalla (un archivo chico de cada módulo, como `shortcuts/keys.ts`), o
   decir en `frame.md` § 7.12 que el control vale para lo que se carga al arrancar.
   **Corregido en `b1b8564`** dejándolo escrito en `frame.md` § 7.12: el control del arranque vale para lo que se registra al arrancar.
2. **Mejora · La composición de la 1.5 importa algo que no es un modelo.** `views/v15/index.tsx` usa
   `useApp` de `shell/app.ts`; la vista básica hace lo mismo, así que es de antes, pero la 1.5 es nueva.
   **Corregido en `879a523`** (`shell/model.ts`, y el control de las vistas lo mira).

Lo que dejó escrito y **no es un hallazgo**: T184 (los botones de la cabecera sin diseño), Más provisorio en
`more.ts`, la recarga al entrar o salir hasta E1b y que sin ambiente guardado abre la básica: todo está en
`assembly.md` § 3.3. Fuera de su «Código común» tocó `modules/sign-in/offline/works.ts` (nuevo) y
`sign-in/model.ts`, `shell/app.ts` (exporta `environmentKey`), el ícono `banknote` (de
`permission-shapes.tsx` a `menu-shapes.tsx`), `views/index.ts`, `styles.test.ts`, y `tools/checks/boot-size.ts`,
`tools/cli.ts` y `tools/tools.test.ts`.

## E1a.36 · Las reglas y el modelo de Configuración → Atajos (medio)

Bien hecho: `rules.ts` es puro (agrupar en el orden del menú, `clash`, `choose`, `swap`); el modelo aplica en
el momento y manda la lista entera, vuelve atrás y avisa si el `PUT` falla, vale la respuesta del último cambio
y descarta la que llega con otra persona adentro; la capa apaga los atajos mientras se espera la tecla. Las
pruebas usan el modelo desde afuera y nombran Zócalo 13 · E30 a E38, R5.8 y la meta de 5 ms.

1. **Bloquea · `pnpm check` en rojo, por dos cosas.**
   - `pnpm sizes`: `model.test.ts` tiene 479 líneas (tope 250). **Qué hacer:** partirla (la lista y el
     buscador; elegir y chocar; volver a como viene; el `PUT`; la capa).
   - El control de las vistas: `model.ts:43-66` escucha `keydown` en `window` (ADR-019: en `modules/` no se
     escuchan teclas, son de las capas del teclado). **Qué hacer:** que la capa de los atajos
     (`keyboard/shortcuts/layer.ts`, que ya mira `capturing`) escuche la tecla mientras se espera y se la pase
     al modelo ya como combinación (por ejemplo un `captured(combo)` del modelo o un almacén en `catalog.ts`);
     el modelo queda con la regla (reservada, la misma, choca) sin tocar el navegador.
   **Corregido en `199b4b4`** (las pruebas, partidas en cinco archivos; la tecla la escucha `keyboard/shortcuts/capture.ts`).
2. **Corregir · Zócalo 13 · R5.3 no se controla.** «Qué tecla se puede elegir: con Alt, con Ctrl, con Alt y
   Mayús o con Ctrl y Mayús; F1 a F12; o una tecla sola». `pressed` (`model.ts:56-66`) acepta cualquier cosa
   que no sea reservada: Mayús + A o Meta + X quedan elegidas, y el servidor tampoco lo mira. No está en
   «Terminado cuando», pero es una regla del capítulo. **Qué hacer:** una regla en `rules.ts` y en el
   esquema del servidor, con su prueba.
   **Corregido en `199b4b4`** (`allowedShape`, en la aplicación y en el servidor). Para Carlos: con una tecla que no se puede elegir, la lista sigue esperando sin decir nada; ninguna regla dice un texto.
3. **Corregir · La tabla de § 7.5 del diseño nombra funciones que no existen.** `keyboard-shortcuts.md`
   § 7.5 dice `capture(state, key)`, `check(combo)`, `restore(map, command)` y `restoreAll(map)` en
   `rules.ts`; el código tiene `choose`, `clash`, `swap` y `changed`, y lo demás está en el modelo.
   **Qué hacer:** que la tabla diga lo que hay.
   **Corregido en `199b4b4`.**
4. **Mejora · `api()` no manda `PUT`.** `keyboard-shortcuts/api.ts` arma el `PUT` con `fetch` propio, y así
   saltea la traba de escrituras del espejo (`guardWrites`, `platform/server/api.ts:62-80`); `upload.ts` hace
   lo mismo. Hoy no hace daño (la lista no se espeja), pero la traba deja de ser una sola. **Qué hacer:** que
   `api()` reciba el método, o que la traba viva en `requestHeaders(path, true)`, que usan los tres.
   **Corregido en `d0b1870`** (`api()` recibe el método; la subida pasa por la misma traba).
5. **Mejora · Una prueba no mira lo que dice.** «sin conexión al mandar el cambio, vuelve a como estaba y
   avisa» (`model.test.ts:248-253`) no mira el aviso.
   **Corregido en `199b4b4`.**

Fuera de su «Código común» («ninguno») tocó `src/app/keyboard/shortcuts/layer.ts`, la capa que comparte con
E1a.38 (mismo agente) y que ningún paquete tenía tomada.

## E1a.38 · Las teclas en los textos (medio)

Bien hecho: `platform/view/keys-in-text.ts` es genérico, no evalúa nada y resuelve cada marca en una pasada,
así lo insertado no se vuelve a leer (lo prueba); la capa deja `keyResolver` y lo saca al apagarse;
`defaultKeys()` de la fachada baja las de arranque recién cuando se piden, sin leer la sesión. Las pruebas
nombran Zócalo 13 · E44 a E46.

1. **Corregir · Ninguna ayuda usa todavía la marca, y la ayuda no tiene paquete que la conecte.** La
   «Entrega» dice «las ayudas escriben la tecla de cada acción con la marca», y E44 se prueba con un texto
   armado en la prueba. El manual la toma en E1b.05; la ayuda («?», `frame.md` § 7.6) no aparece en ningún
   paquete. **Qué hacer:** anotarlo como tarea con dueño.
   **Corregido en `2222737`:** T191.
2. **Mejora · Dos cosas con el mismo nombre y un comentario fuera de lugar.** `defaultKeys` es el objeto de
   `defaults.ts` y, en la fachada, la función que lo baja (`index.ts:10`, `loadDefaultKeys as defaultKeys`).
   `layer.ts:35-36` vuelve a exportar el objeto solo para `keys.test.ts`, debajo de un comentario («Las teclas
   de cada acción, sin las que quedaron «Sin tecla»») que es de `keymapOf`. **Qué hacer:** que la prueba lo
   importe de `defaults.ts` y el comentario vuelva a su función.
   **Corregido en `199b4b4`.**

## Para toda la ola

1. **Mejora · Lo que se tocó fuera del «Código común»,** detallado en cada paquete: no rompió nada (las
   pruebas pasan y `pnpm repeated` no ve clones), pero `sign-in-server.ts` lo tocaron dos paquetes a la vez y
   la configuración de Vite y Vitest no la tenía nadie. Para la ola 6, sumar al «Código común» lo que se sabe
   que se toca (la capa de los atajos, la configuración del armado, los ayudantes de prueba del servidor).
   **Corregido en `2222737`:** los paquetes de la ola 6 dicen qué toman (la capa de los atajos, `more.ts`) y qué no (los ayudantes del servidor, la configuración del armado).
2. **Corregir · Pantallas** (de las capturas de E1a.35, sin comparar con la maqueta en un navegador):
   en Quién hizo qué de la 1.5, en la computadora, la fila de filtros pisa el panel de la derecha, y los
   textos secundarios salen con letra con serifa (T181); en el celular, «Pronto» tapa los íconos del menú de
   abajo y la pestaña dice «Más · Qui…» cortado. Van con E1a.44; que las mire antes de sacar las capturas de
   referencia.
   **Corregido en `2222737`:** está en el «Ojo» de E1a.44.

---

## Lo que se podría extraer a una librería

- **Los puertos hacia adelante y el control del armado del servidor** (`src/server/assembly/ports.ts`,
  `check.ts`). Servirían a cualquier servidor con módulos ordenados. `ports.ts` no tiene nada de Ferrebress;
  `check.ts` junta el control de lo compartido con el de los puertos y el mensaje está en castellano. Grupo:
  base del servidor. Cambio chico: pasar `ports.ts` a `src/server/platform/`.
- **Las teclas en los textos** (`src/app/platform/view/keys-in-text.ts`). Genérico y sin negocio. Grupo:
  base de la aplicación (o marco). Ya está listo.
- **Cómo se dice una tecla** (`keyboard-shortcuts/key-words.ts`): sirve a cualquier aplicación en castellano
  con atajos; lo ata el idioma. Grupo: el paquete del teclado (`packages/keyboard`). Cambio chico: recibir las
  palabras como parámetro.
- **Cambiar los atajos** (`keyboard-shortcuts/rules.ts`, `list/`): es un módulo de Zócalo; lo atan
  `registeredMenu()` del marco y los textos. Grupo: marco. Cambio chico: que la lista reciba los lugares
  (`MenuPlace[]`) en lugar de leer el menú.
- **La traba de escrituras** (`guardWrites` en `platform/server/api.ts`): genérica, pero hoy la saltean dos
  caminos (E1a.36, punto 4). Grupo: base de la aplicación.
- **La medida del contraste y la distancia de color** (`tests/screens/kit-measure.ts`): serviría a cualquier
  proyecto con paletas y WCAG; la atan los nombres de las piezas y el umbral de ΔE. Grupo: calidad. Cambio
  chico: recibir los pares a medir y el umbral.
- **El peso del arranque por vista** (`tools/checks/boot-size.ts`, con el manifiesto de Vite): genérico salvo
  la forma de las carpetas de vistas. Grupo: calidad.
- **La elección de vista por la dirección** (`src/app/assembly/view.ts`): la atan los nombres `basic` y `v15`.
  Grupo: base de la aplicación. Cambio chico: recibir los nombres.

Hoy no conviene extraer nada: lo más genérico (los puertos, `keysInText`) es chico y todavía cambia con cada
módulo que entra; conviene esperar a que el armado y el teclado de la 1.5 queden quietos (E1a.43).

## Lo que decide Carlos

1. **Los colores que cambió E1a.34** (E1a.34, punto 1): `--error` más oscuro en las cuatro paletas y los dos
   modos, `--urgent-text` de Lavanda claro y el número de la pestaña elegida sin fondo, para llegar a 4,5:1.
   Alternativa: dejar el color de la maqueta y oscurecer solo la letra o el borde del botón de borrar. Y el
   umbral de **ΔE 20** entre colores con significado, que puso el agente.
   **Aplicado en `4fa0373`.**
2. **T186: lo cerrado en otro rol.** El arranque se lo saca a todo rol que no sea el Superadministrador y
   Zócalo 02 · R7.14 deja dárselo. Opciones: que solo lo tenga el rol Superadministrador (la pantalla del rol
   no lo ofrece en otro y el servidor lo rechaza), o que el arranque deje de sacarlo. La primera es más simple
   y más segura.
   **Aplicado en `d52e754` y `1f5cda2`.**
3. **T189: las pruebas de hoy de Administración con la 1.5.** La maqueta por grupos no tiene lo que miran
   (el efecto de cada opción, el deslizador, el calendario): sumar esos paneles a la 1.5 o dejar esas pruebas
   solo para la vista de hoy.
   **Aplicado en `1f5cda2`:** E1a.45, en la ola 6.
4. **Textos y comportamientos sin regla escrita** que decidieron los agentes:
   - Atajos (E1a.36, E1a.38): el grupo «Otras pantallas» para lo que no está en el menú; el título
     «Más · <pestaña>»; con Esc mientras espera, además de dejarla como estaba, el aviso «Esa tecla es para
     moverse» (lo piden R5.1 y E35 juntos; la maqueta no lo muestra); en una ayuda, una marca suelta sin
     teclado no dice nada, y una acción sin tecla dice «Sin tecla».
   - «Sin permiso» (E1a.33): «Te lo da quien tiene «Administrar roles»» cuando nadie lo puede dar.
   **Aplicado en `ac14b57`** (00 · R14.1 a R14.3) y `d52e754` (02 · R7.17).
5. **Aviso, sin decisión pendiente:** el armado del servidor controla los registros antes de migrar (el
   diseño aprobado decía después). Es más seguro y ya está escrito en `assembly.md` § 3.2.
   **Queda como está.**
