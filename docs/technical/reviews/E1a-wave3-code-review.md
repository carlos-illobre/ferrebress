# Revisión del código · E1a, ola 3 (E1a.13 a E1a.20)

Lo que se revisó: cada paquete contra su «Leer», «Entrega», «Terminado cuando», «Código común» y «Ojo» de
[E1a.md](../../project/work-plan/E1a.md), las reglas que nombra (de Ferrebress y de Zócalo, en
`/home/user/zocalo`), el diseño, la maqueta donde hacía falta y «Lo que revisa cada paquete» del
[plan](../../project/work-plan/README.md). Cada paquete se miró con `git show` de su commit.

Lo que se corrió: la suite unitaria entera con cobertura (447 archivos y 2.649 pruebas pasan, pero **la
cobertura de ramas queda en 99,98 %**: ver E1a.17), `pnpm types`, `pnpm repeated` (sin clones), `pnpm
sizes`, `pnpm headers`, `pnpm boot`, `pnpm plan`, `pnpm links` y `pnpm db:types:check` (pasan),
`pnpm lint` (**falla**: ver E1a.20; los 17 avisos de Biome son de antes de esta ola) y `pnpm imports`
(**falla**: ver E1a.16), y la prueba de rendimiento de los atajos (`vitest.perf.config.ts`, pasa). No se
corrieron `pnpm secrets`, `pnpm vulnerable`, `pnpm screens`, la de tiempo de Quién hizo qué con
`AUDIT_PERF=1` ni las de punta a punta; no se armó la imagen del servidor (no hay Docker en esta sesión) y
no se miró nada en un navegador.

Gravedad: **Bloquea** (el paquete no está terminado o rompe algo), **Corregir** (un defecto o una
diferencia con la documentación que hay que arreglar, sin frenar la ola siguiente) y **Mejora**.

Los commits: E1a.13 `4cfa1ab`; E1a.14 `c84d3dc`; E1a.15 `55cce4c`; E1a.16 `75f11ce`; E1a.17 `6894837`;
E1a.18 `6ab52e6`; E1a.19 `c37ba96`; E1a.20 `c3db748`.

**Estado de las correcciones:** todos los hallazgos están corregidos, cada uno con su commit, y los tres de
«Lo que decide Carlos» también, con la opción recomendada. El nombre y la ayuda de los ajustes (E1a.14,
punto 1) se corrigen en E1a.32, como dice su «Terminado cuando».

**`pnpm check` estaba en rojo en `main`** por tres cosas de esta ola, las tres chicas: `pnpm imports`
(E1a.16), `pnpm lint` (E1a.20) y la cobertura de ramas (la bajó E1a.17, no E1a.13 ni E1a.14: ver E1a.17,
punto 1).

---

## E1a.13 · El código usa el catálogo; se borra la lista única (medio)

Bien hecho: la lista única no está más y todo pregunta al catálogo armado; `permissions.require(need)`
acepta un permiso o `{ all, any }` y contesta 403 con el primero que falta (`permissions.test.ts`). La
prueba de rutas ahora lee el `need` de cada paso registrado (`needOf`) y lo compara con su tabla: una ruta
que no lo declara, o que pide otra cosa, no pasa, que es mejor que lo de antes. La meta de `users.md` § 22
tiene su prueba (`users/queries.test.ts`: cero consultas con la persona en memoria, una si no). Las tres
pruebas que cambiaron lo hicieron solo en su dato. Ningún identificador cambió.

Lo que informó el desarrollador y **no es un hallazgo**:
- **Las dos rutas de vincular la huella piden la sesión adentro** (`routes-permissions.test.ts:138`,
  `sessionInside`): ya era así y está escrito en `users.md:824`; su 401 lo sigue probando «sin la sesión,
  401» del mismo archivo.
- **«Administrar roles» puede tildar los dos permisos del Superadministrador hasta E1a.30.** En el ambiente
  de pruebas el riesgo es nulo hoy: ninguna ruta pide todavía `ai.key` ni `sales.arca-certificate` (llegan
  con E10.03 y E7.06, que son de entregas que van después de E1a), así que tildarlos solo los deja
  escritos en el rol. El arranque ya no se los da al Administrador (`access.ts:55`). Lo que hay que cuidar
  es que E1a.30 se cierre antes que cualquier paquete que los use, y eso lo asegura el orden de las
  entregas.

1. **Corregido en `43243a7`.** **Corregir · La «Entrega» dice «nada visible», y Roles cambió a la vista.** Con el catálogo entero, la
   pestaña Roles de la vista de hoy (`role-lines.ts`, `RolePermissions.tsx`) lista los 77 permisos en 14
   grupos, la mayoría de partes que todavía no existen («Vender», «Encargar compras», «Cerrar la caja»), y
   el arranque le suma al Administrador del ambiente de pruebas los 75 que no son del Superadministrador.
   Ninguna regla dice qué muestra Roles mientras faltan módulos: el código lo decidió. **Qué hacer:** lo
   que decida Carlos («Lo que decide Carlos», punto 1), escrito en `users.md` § 25.
2. **Corregido en `43243a7`.** **Corregir · Los íconos de los permisos no son los de la maqueta elegida.** `frame/permission-icons.ts`
   dice que toma los de la maqueta «cuando la vista ya sabe dibujarlos»; la maqueta 1.5
   (`docs/design/mockups/v15/desktop/users/people.js:21-82`) tiene otro en unos 25 permisos y 2 grupos:
   `users.manage` `user-cog` (maqueta `user-check`), `users.cut` `scissors` (`fingerprint`), `roles.manage`
   `shield` (`shield-check`), `audit-log.view` `file-text` (`history`), `price-lists.costs` `tag` (`coins`),
   `price-lists.suppliers` `store` (`truck`), `price-lists.load` `package` (`file-down`), `catalog.margins`
   `badge-percent` (`sliders-horizontal`), `catalog.products` `ruler` (`pencil`), `catalog.merge` `link`
   (`layers`), `price-lists.ai-chat` `sparkles` (`message-circle`), `stock.adjust` (`scale`),
   `purchases.pay` (`hand-coins`), `purchases.debt` (`landmark`), `customers.collect` (`wallet`),
   `customers.refund-credit` (`piggy-bank`), `settings.change` (`settings`), `anomalies.review`
   (`shield-alert`), y los grupos Compras (`truck`) y Caja (`banknote`), entre otros. El ícono es lo que se
   ve: lo informó el desarrollador y es un hallazgo. **Qué hacer:** tomar los de `people.js` (sumando al
   juego de íconos los que falten) y anotarlo en el «Terminado cuando» de E1a.39; elegir solo los que la
   maqueta no tiene.
3. **Corregido en `43243a7`.** **Corregir · El plan de E1a.41 no alcanza para lo que dejó E1a.13.** Lo informado (los módulos,
   `can.ts`, `roles.ts`, `sign-in.ts`, `audit-log/platform.ts` y, desde E1a.14, `contracts/administration.ts`
   importan `src/shared/assembly/`) choca con ADR-025 y T152, y está anotado en el «Ojo» de E1a.41
   (`E1a.md:1159-1163`). Pero el mismo paquete dice «Código común: ninguno (cambia la configuración de
   `pnpm imports` en `tools/`)» y esfuerzo `medio`: arreglarlo es mover el catálogo y el registro de los
   ajustes a cada `main.ts` en unos 35 archivos, contratos compartidos incluidos. **Qué hacer:** que E1a.41
   tome `src/shared/contracts/` y los archivos que nombra su «Ojo», o partirlo en un paquete que haga ese
   cambio antes que el control.
4. **Corregido en `43243a7`.** **Mejora · El mismo filtro, dos veces y con un nombre que no lo dice.** `users/roles/access.ts:55`
   llama `permissionIds` a «los que no son del Superadministrador», y
   `src/server/testing/users/administrator.ts:5-8` copia el filtro. **Qué hacer:** un solo
   `adminPermissionIds` exportado, que use la prueba.

## E1a.14 · El registro de los ajustes (medio)

Bien hecho: cada dueño declara sus ajustes en `contracts/settings/<module>.ts` con grupo, edición, `see`,
`change`, `confirm` y `reauth`; el registro es genérico y no deja arrancar con una clave o un grupo
repetidos, un grupo que no existe, un valor de arranque inválido o un objeto que acepta claves de más; las
claves de hoy no cambiaron; los grupos van en el orden de 06 · R1.3, con la tecla de la maqueta
(`administration.js:20-121`), y el de la IA no se lista. E67 se prueba en lo que es del registro.

Lo que informó el desarrollador y **no es un hallazgo** en el código: **los datos del negocio quedaron sin
declarar (T173).** 06 · R16.2 no fija el largo de la razón social, del domicilio ni del teléfono, qué
condiciones frente al IVA se ofrecen ni la forma del logo; sin eso, el agente tenía que inventarlos. Está
en el plan del proyecto con `[carlos]`; la pregunta va en «Lo que decide Carlos», punto 2.

1. **Corregido en `3bab778`: anotado en el «Terminado cuando» de E1a.32.** **Corregir · El nombre y la ayuda de cada ajuste son los de la vista de hoy, no los de la maqueta.**
   `administration.md` § 13.2 dice que el `name` y el `help` del registro son los que muestra la pantalla,
   así que la 1.5 (E1a.32) va a mostrar estos. Los de la maqueta elegida (`administration.js:22-112`) son
   otros: «Tiempo sin uso» (código «Sin uso», `settings/sign-in.ts:18`), «Tope desde que se entró» («Tope de
   la sesión»), «Tamaño máximo de una foto» («Tamaño de una foto», `settings/catalog.ts:45`), «Horas para
   entrar y trabajar sin conexión» («Horas sin conexión»), «Intentos por minuto con Google» («Intentos con
   Google»), y las ayudas de casi todos. **Qué hacer:** copiar los de la maqueta al registro (y que la vista
   de hoy los tome igual), o anotar en el «Terminado cuando» de E1a.32 que se cambian ahí.
2. **Corregido en `3bab778`.** **Mejora · «Un `schema` de objetos es estricto» se mira solo en el primer nivel.**
   `create-setting-registry.ts:42-45` ve un objeto suelto, pero no uno dentro de una lista (las cuotas de
   Crédito con su recargo, que nombra § 13.2) ni uno dentro de otro. **Qué hacer:** recorrer los elementos
   de las listas y las formas de los objetos.
3. **Corregido en `3bab778`.** **Mejora · Los textos cortos del celular siguen en una lista aparte, por clave.**
   `administration/what.ts:11-28`: un ajuste nuevo es una línea en su módulo y otra en la aplicación (el
   tipo obliga a escribirla). **Qué hacer:** si no se quiere un `short` en `SettingDef`, decir en § 13.2
   que el texto corto vive en la aplicación.

## E1a.15 · Los números del menú, desde el registro (medio)

Bien hecho: cada pestaña declara su campo y `provideMenu` lo escucha (y deja de escuchar el del menú
anterior); los números se arman sobre el menú que ve la persona, así una pestaña sin permiso no suma aunque
el campo llegue; Más suma solo lo que va a la parte (las anomalías). Las pruebas nombran y comprueban
00 · E01c, E59, sus pares de Zócalo y las dos metas de frame.md § 9 (cero pedidos propios, menos de 1 ms
con 60 pestañas). Ningún temporizador.

1. **Corregido en `9de6178`.** **Corregir · frame.md § 7.3 se contradice.** El primer punto (`frame.md:240`) sigue diciendo «Sin el
   campo en la respuesta, el número queda como estaba», y lo que el código precisó, unas líneas abajo, dice
   que con la cabecera y sin el campo el número se saca (porque el servidor no manda un campo en 0). El
   código hace lo segundo y está bien. **Qué hacer:** reescribir el primer punto con la regla que quedó.

## E1a.16 · Los lugares con nombre (medio)

Bien hecho: el registro es genérico, da lo de un lugar que la persona puede ver en el orden en que se
registró, con la misma regla del menú (`meets`), y falla con un lugar que nadie ofrece nombrando cada uno;
`<Slot>` pasa solo identificadores; una prueba mantiene `slotNames` igual a la tabla de la arquitectura. Las
pruebas cubren el «Terminado cuando».

1. **Corregido en `3e0052d`.** **Bloquea · `pnpm imports` falla.** `src/app/views/v15/slots/Slot.tsx:6` importa
   `src/app/platform/store.ts` para leer la persona de la sesión (`useStore(person)`), y la vista solo puede
   usar el contrato. El diseño ya lo resolvía: `frame.md` § 7.12 pide `useSlotCards(name)` del modelo del
   marco; el código lo cambió por «la vista lee la persona y llama a `slotEntries`», y con eso la vista
   arma lo que tendría que darle el modelo. **Qué hacer:** `useSlotCards(name)` en el modelo (que lea la
   persona por la fachada de `sign-in`, o la reciba), y que `Slot.tsx` solo lo llame; corregir lo que
   anotó § 7.12.
2. **Corregido en `3e0052d`.** **Corregir · `checkOfferedSlots()` no lo llama nadie, y no está en el plan.** Lo informó el
   desarrollador como «queda para el armado, E1a.35», pero el «Terminado cuando» de E1a.35
   (`E1a.md:1027-1033`) no lo nombra. Hasta que se llame, «el arranque falla con un lugar que nadie ofrece»
   no pasa en la aplicación. **Qué hacer:** sumarlo al «Terminado cuando» de E1a.35, con una prueba del
   armado.
3. **Corregido en `3e0052d`.** **Corregir · Las formas de los lugares no son las mismas en cada documento.** Lo informó el
   desarrollador y es un hallazgo: `administration.md:424` (§ 13.5) dice `administration.panels` `{ slot,
   group, need, card }` y `:459` (§ 13.8), `{ id, group, need, panel }`; `device-settings.md:415` (§ 13.4)
   dice `{ id, need, title, screen, desktopOnly?, offline }`, sin `group` y con `screen`, y la arquitectura
   (`architecture.md:735`), `{ id, need, title, section, group, desktopOnly?, offline? }`; `frame.md` § 7.12
   da `{ id, need, title, screen }` para las dos. El código sigue a la arquitectura, que es lo correcto.
   **Qué hacer:** corregir § 13.5, device-settings.md § 13.4 y frame.md § 7.12 con las formas de la
   arquitectura.

## E1a.17 · La puerta del teclado y los atajos de arranque de cada módulo (medio)

Bien hecho: una sola puerta (`keyboardOn`) con la persona, el permiso y la computadora; cada capa la mira
y recién con la puerta abierta baja su código (una prueba mira que no se baja); se prende y se apaga al
cambiar la persona sin recargar; la entrada ya no declara atajos (Zócalo 13 · R1.5, E49). Cada módulo
tiene su `keys.ts`, las teclas de toda la aplicación son las de R3.5, y `keys.test.ts` controla el tope de 8,
los choques, las reservadas y la forma de `normalizeCombo`.

Lo que informó el desarrollador y **no es un hallazgo**: **mover cinco teclas, y que la entrada de
Administración pierda la suya, aunque el «Ojo» decía «no cambia ninguna tecla».** Las teclas de hoy no
cumplían Zócalo 13 · R3.1 (Alt O, que vale en toda la aplicación, no la usa ninguna pantalla) y R3.5
(Alt E es escanear en toda la aplicación); ningún capítulo fijaba las teclas movidas, así que no es un
cambio de regla. La maqueta elegida ya había movido las mismas (`design-notes.md:94-96`, `:605-607`) y
coincide en «Nuevo rol» (N) y «Volver a como viene» (V). Lo que sí falta está en los puntos 2 y 3.

1. **Corregido en `a7e502a`.** **Bloquea · La cobertura de ramas baja a 99,98 %, y la bajó este paquete.** Borró los atajos de la
   entrada (`sign-in/shortcuts/sign-in.ts`) y sus pruebas, pero
   `views/basic/sign-in/Entrance/google/GoogleButton.tsx:40` y `…/Entrance/scene/Scene.tsx:85` siguen
   leyendo `useShortcutHints('sign-in')` y dibujando la tecla en un `<kbd>`: es código muerto, y su rama no
   la cubre nadie. **Qué hacer:** sacar `useShortcutHints` y la tecla de las dos piezas (en la entrada no
   hay atajos, Zócalo 13 · R1.5).
2. **Corregido en `a7e502a`.** **Corregir · La foto quedó en Alt F; la maqueta elegida la puso en Alt H.** `catalog/shortcuts/keys.ts:17`;
   la maqueta resolvió el mismo choque con H (`products/products.js:233`, `design-notes.md:94-96`), y la
   maqueta manda sobre el código. **Qué hacer:** Alt H.
3. **Corregido en `a7e502a`.** **Corregir · Quedaron textos con las teclas de antes.** El manual: `docs/manual/roles.md:25` («Nuevo
   rol… También con Alt O») y `docs/manual/device-settings.md:14` («Volver a como viene… o Alt O»). Los
   comentarios: `catalog/photos/photo.ts:16`, `views/basic/catalog/Photo.tsx:3, 33 y 36`,
   `views/basic/device-link/Code/Code.tsx:3` y `catalog/photos/photo-ways.test.tsx:2` dicen Alt + O.
   El «Ojo» de E1a.17 (`E1a.md:575-576`) sigue diciendo «no cambia ninguna tecla», y
   `keyboard-shortcuts.md:142` nombra `platform/gated.ts`, que está en `platform/layers/gated.ts`.
   **Qué hacer:** corregirlos.
4. **Corregido en `a7e502a`.** **Mejora · `keys.test.ts` dice que controla R3.1 y deja pasar una tecla de función.** R3.1 dice «sin
   teclas de función», y `catalog/shortcuts/keys.ts:15` tiene F1 para «Así se calcula». La tecla es de antes
   (como las letras fijas de la unidad, el IVA, el código y la foto, que 07 · pantalla 2 pone en «Otras
   cosas»), pero la prueba nueva no la ve. **Qué hacer:** que la prueba rechace las teclas de función, y
   anotar en el plan de catálogo de la 1.5 llevar esas acciones a «Otras cosas».
5. **Corregido en `a7e502a`.** **Mejora · E47 se prueba cambiando la persona a mano, no con la huella `p`.** `keyboard/gate.test.ts:114-139`
   usa `person.set`; el «Ojo» pide que la puerta se vuelva a mirar con la huella `p`, y «E47: las demás
   personas siguen sin él» prueba otra persona en la misma computadora, no lo que dice E47. **Qué hacer:**
   una prueba que llegue por una respuesta con la `p` nueva.
6. **Corregido en `a7e502a`.** **Mejora · La maqueta de la entrada contradice a la regla.** `docs/design/mockups/v15/desktop/sign-in/sign-in.js:301`
   y `design-notes.md:101` dan Alt O en la entrada; Zócalo 13 · R1.5 y E49 dicen que ahí no hay atajos. El
   código sigue a la regla, que manda. **Qué hacer:** anotarlo en las notas de la maqueta, para que E1b no lo
   copie.

## E1a.18 · El servidor de los atajos elegidos (medio)

Bien hecho: las dos rutas actúan sobre la persona de la sesión, piden «Atajos de teclado» y el esquema
estricto rechaza un `userId` (E51, con su prueba); no van a Quién hizo qué (E43); sacar el permiso no borra
filas (E48); el `PUT` reemplaza todo en una sola sentencia, sin tocar la hora de lo que no cambió; la huella
`k` vive en memoria y la cabecera no consulta la base. Las metas se miden y pasan (`GET` con una consulta,
menos de 20 ms y de 3 KB; `PUT` con una, menos de 50 ms). La capa de datos, al 100 %.

Lo que informó el desarrollador y **no es un hallazgo**: **el servidor depende de `packages/keyboard`**
(`package.json`, `tsconfig.json`, el Dockerfile y el lockfile), fuera de «Código común: ninguno». Lo pedía
el «Reutiliza» del paquete (`reserved.ts` y `combo.ts`), y está escrito en `keyboard-shortcuts.md` § 3. Que
la imagen del servidor se arme con ese cambio **no lo pude comprobar** (no hay Docker en esta sesión).

1. **Corregido en `9de6178`.** **Mejora · `GET` y `PUT` ordenan distinto.** `data.ts:21` ordena en la base (con su intercalación) y
   `routes.ts:51` en JavaScript (`<`); con una intercalación de idioma, `-` y `.` pueden quedar en otro
   orden, y la prueba «ordenada… como la de GET» pasa porque PGlite compara como `C`. **Qué hacer:**
   ordenar igual en los dos (`collate "C"`, o los dos en JavaScript).
2. **Corregido en `9de6178`.** **Mejora · El servidor carga todo el paquete del teclado por dos funciones.** `rules.ts:5` importa
   `@ferrebress/keyboard`, cuyo índice trae también la navegación y el motor del navegador. **Qué hacer:**
   una entrada aparte del paquete con `combo.ts` y `reserved.ts`.
3. **Corregido en `9de6178`.** **Mejora · Un `PUT` frenado se anota sin decir dónde.** El tema `keyboard-shortcuts` no está en
   `topics` de `src/shared/audit-log/platform.ts:6-10`: Quién hizo qué dice «Llegó al límite de intentos»
   a secas. **Qué hacer:** sumar « en los atajos de teclado».

## E1a.19 · El autor con «vía IA» y «Hecho sin conexión» (alto)

Bien hecho: el `Actor` sellado sale de la sesión; `viaAi` y `doneOffline` lo marcan, y una prueba falla si
alguien fuera de `mcp` o de `offline` los llama; `guards.record` toma del actor la persona, la dirección,
el dispositivo, «vía IA» y las horas, y ninguna hora sale del cuerpo (lo intenta una prueba,
`guards-actor.test.ts:92`). La columna `via` y su índice parcial, con el plan mirado por una prueba; los
archivos de años anteriores suman la columna al abrir. La conexión de la IA no viaja a la pantalla. Las
pruebas del servidor usan un registro de mentira como el de `mcp`, como pedía el «Ojo».

Lo que informó el desarrollador y **no es un hallazgo**: **tocó `modules/audit-log` y `sign-in-server.ts`
(`testRoutes`).** La «Entrega» pide la marca y el filtro en Quién hizo qué, que viven en ese módulo, y
`testRoutes` lo nombra el «Leer» (punto 8). Que E1a.18 tocara el mismo archivo de prueba en la misma ola va
en «Para toda la ola».

1. **Corregido en `94ce4d5`.** **Corregir · El filtro «vía IA» lo ve todo el mundo, y no donde lo pone la maqueta.** Zócalo 05 · R7.4
   lo da «con la extensión “Conectar una IA” instalada», y 02 · R9.2 dice que esa extensión es el permiso
   «Conectar una IA», «con el filtro “vía IA” de Quién hizo qué». El código lo pone siempre, como una opción
   más de «Tipo» (`audit-log/filter-options.ts:87`), y `audit-log.md:824` lo escribió así; la maqueta
   elegida lo pone como un botón aparte, «Vía IA» con Alt I, solo si la extensión está
   (`docs/design/mockups/v15/desktop/audit-log/audit-log.js:253`). Lo informó el desarrollador; es un
   hallazgo. **Qué hacer:** quién lo ve, lo que decida Carlos («Lo que decide Carlos», punto 3); dónde va,
   el de la maqueta, y corregir `audit-log.md:824`.
2. **Corregido en `94ce4d5`.** **Corregir · No se midió la meta de `GET /api/audit-log` con el filtro.** El «Terminado cuando» pide
   «dentro de la meta», y `audit-log.md` § 9 la mide «en el peor caso que se prueba (todos los filtros)» con
   `query-perf.test.ts` y `AUDIT_PERF=1`; esa prueba no tiene `via`. Mirar el plan prueba que usa el índice,
   no el tiempo. **Qué hacer:** sumar `via=ai` al peor caso de `query-perf.test.ts` y correrla antes del
   cierre (E1a.43), o en E1a.29.
3. **Corregido en `41904c0`.** **Corregir · Lo hecho sin conexión con la hora no confirmada pierde «Hecho sin conexión».** Zócalo
   05 · R2.2: lo hecho sin conexión lleva la marca «Hecho sin conexión» y, si la hora no se sabe, además
   «hora no confirmada». `audit-log/row-lines.ts:36` muestra una o la otra (con `deviceTime`, solo la de
   la hora), y `detail-lines.ts:24-25`, igual. **Qué hacer:** las dos marcas cuando están las dos, con su
   prueba (Zócalo 05 · E59).
4. **Corregido en `94ce4d5`.** **Mejora · Pruebas que nombran otro escenario.** `audit-log/author.test.tsx`: «Zócalo 05 · E66, E67:
   «Vía IA» en «Tipo»…» prueba el filtro, que es R7.4; ninguna prueba nombra Zócalo 08 · E48, que el
   «Terminado cuando» pide (como «05 · E48», el error que informó el desarrollador y que el «Leer» ya
   aclara): la parte de Quién hizo qué la cubre la de E57 de `author.test.ts`. **Qué hacer:** nombrar E48
   en esa prueba y corregir el «Terminado cuando» de E1a.19.
5. **Corregido en `94ce4d5`.** **Mejora · El control de quién llama a `viaAi` busca el texto.** `platform/actor.test.ts:66-77` busca
   `viaAi(` en los archivos: un import con otro nombre lo esquiva; y «nadie lo arma a mano» (`:45-49`) no
   comprueba nada al correr (lo que vale es el `@ts-expect-error`). **Qué hacer:** `viaAi` y
   `doneOffline` en archivos propios y una regla de `pnpm imports` que solo deje importarlos desde
   `modules/mcp/` y `modules/offline/`.

## E1a.20 · Lo privado en la captura (medio)

Bien hecho: `ui/amount/` recibe `private` y marca la pieza entera, también su «$ ••••»; la prueba arma una
pantalla de muestra con un costo, un proveedor y un cliente, la saca con el mismo filtro que usa la
captura, y mira que no quedan, que los pasos no nombran lo privado y que el aviso no lleva la sesión
(Zócalo 00 · E54). Se marca privado aunque quien mira tenga el permiso, como pide el «Ojo».

Lo que informó el desarrollador y **no es un hallazgo**: **la captura sigue sacando lo privado con el
`filter` de `crash.ts`, y el bloque gris de ADR-051 queda para E3.** La captura única con el bloque gris
es de E3.01 (`capture.ts`), que ya la tiene en su paquete.

1. **Corregido en `696c3a6`.** **Bloquea · `pnpm lint` falla.** La segunda prueba de `modules/frame/notices/crash/private.test.tsx:70-82`
   busca `.amount` y `data-private` en el HTML; las pruebas de un módulo usan el kit de la vista
   (ADR-019). **Qué hacer:** sacarla (la primera ya prueba lo mismo a través de la captura) o mirar lo
   mismo con el kit.
2. **Corregido en `696c3a6`.** **Mejora · E3.01 no dice qué pasa con esta prueba.** Cuando la captura pase a `platform/view/capture.ts`
   con el bloque gris, `private.test.tsx` sigue mirando `crash.ts`. **Qué hacer:** sumar al «Terminado
   cuando» de E3.01 que esta prueba pase a la captura nueva y mire el bloque gris.

## Para toda la ola

1. **Corregido en `c3568c6`.** **Mejora · Cinco archivos los tocaron dos paquetes de la ola, de agentes distintos, sin que ningún
   «Código común» los nombrara:** `src/app/modules/frame/index.ts` (E1a.13 y E1a.15/16),
   `src/server/routes-permissions.test.ts` (E1a.13 y E1a.18), `src/app/modules/users/users-roles-keys.test.tsx`
   (E1a.13 y E1a.17), `src/app/modules/audit-log/detail-lines.ts` (E1a.13 y E1a.19) y
   `src/server/testing/sign-in/sign-in-server.ts` (E1a.18 y E1a.19). No se rompió nada, pero el plan dice
   que dos paquetes de la misma ola nunca nombran el mismo archivo. **Qué hacer:** que el plan de las olas
   que siguen nombre el índice de cada módulo y los kits de prueba como código común, o que los reparta.

---

## Lo que decide Carlos

1. **Carlos eligió la recomendada; corregido en `43243a7`.** **Qué permisos se ven en Roles mientras faltan partes de la aplicación.** Hoy, en el ambiente de
   pruebas, la pestaña Roles muestra todos los permisos que va a tener Ferrebress (77), también los de
   partes que todavía no existen, como «Vender» o «Cerrar la caja», y el Administrador los tiene todos.
   **Recomiendo** dejarlo así: es la lista final, y los roles que se arman ahora ya quedan listos para cuando
   llegue cada parte. **La desventaja:** se pueden tildar permisos que todavía no hacen nada, y eso puede
   confundir al probar. La alternativa, mostrar solo los de las partes que ya existen, obliga a llevar la
   cuenta de qué parte existe y a sacarla después.
2. **Carlos eligió la recomendada; corregido en `3bab778`.** **Los datos del negocio que van en la factura** (razón social, domicilio, teléfono, condición frente al
   IVA, logo). La regla no dice cuánto puede medir cada texto, qué condiciones se ofrecen ni cómo es el
   logo, y sin eso no se pueden cargar. **Recomiendo:** razón social y domicilio de hasta 120 letras,
   teléfono de hasta 30; las condiciones que puede tener quien factura: Responsable inscripto,
   Monotributista y Exento; el logo en PNG o JPG de hasta 1 MB, que el sistema achica para la factura.
   **La desventaja:** un domicilio o una razón social muy largos tendrían que abreviarse, y si un día el
   negocio cambia a una condición que no está en la lista, hay que sumarla.
3. **Carlos eligió la recomendada; corregido en `94ce4d5`.** **Quién ve el filtro «vía IA» en Quién hizo qué.** La regla lo ata a «Conectar una IA»: lo vería solo
   quien tiene ese permiso. El código lo muestra a todos. **Recomiendo** mostrarlo a todos los que ven Quién
   hizo qué, pero recién cuando la aplicación tenga la parte de conectar una IA: quien revisa lo que pasó
   necesita ver lo que hicieron las IA de los demás aunque él no conecte ninguna. **La desventaja:** se
   aparta de la regla tal como está escrita, y alguien que nunca usa IA ve un botón más. La alternativa, la
   regla tal cual, deja a quien revisa sin ese filtro si no tiene el permiso.

---

## Lo que informaron los desarrolladores

| Paquete | Lo informado | ¿Hallazgo? |
|---|---|---|
| E1a.13/14 | Los módulos y `administration.ts` importan `assembly/` (choca con T152, en E1a.41) | Sí, Corregir (E1a.13, 3): E1a.41 no tiene el alcance ni el código común para arreglarlo |
| E1a.14 | Los datos del negocio sin declarar (T173) | No en el código; Carlos 2 |
| E1a.13 | «Administrar roles» puede tildar permisos del Superadministrador hasta E1a.30 | No: ninguna ruta los pide todavía |
| E1a.13 | El agente eligió los íconos de los permisos nuevos | Sí, Corregir (E1a.13, 2): la maqueta tiene otros |
| E1a.13 | Las dos rutas de vincular la huella piden la sesión adentro | No: ya era así y está en `users.md` |
| E1a.15/16 | Nadie llama a `checkOfferedSlots()` | Sí, Corregir (E1a.16, 2): E1a.35 no lo nombra |
| E1a.15/16 | Las formas de los lugares no coinciden entre documentos | Sí, Corregir (E1a.16, 3) |
| E1a.17 | Cinco teclas movidas y la entrada de Administración sin letra | No: lo piden R3.1 y R3.5; sí la foto (E1a.17, 2) y los textos viejos (E1a.17, 3) |
| E1a.18 | El servidor depende de `packages/keyboard` | No: lo pedía el «Reutiliza»; la imagen no se pudo comprobar |
| E1a.19 | El filtro «vía IA» visible para todos | Sí, Corregir (E1a.19, 1) y Carlos 3 |
| E1a.19 | «05 · E48» es Zócalo 08 · E48 | Mejora (E1a.19, 4): falta nombrarlo en la prueba y en el «Terminado cuando» |
| E1a.19 | La meta de 150 ms con 730.000 acciones no se midió | Sí, Corregir (E1a.19, 2) |
| E1a.19 | Tocó `audit-log` y `sign-in-server.ts` | No: lo pedían la «Entrega» y el «Leer» |
| E1a.20 | La captura sigue con el `filter` de `crash.ts`; el bloque gris, en E3 | No: es de E3.01; Mejora (E1a.20, 2) |

---

## Resumen

| Paquete | Esfuerzo | Bloquea | Corregir | Mejora |
|---|---|---|---|---|
| E1a.13 · El código usa el catálogo | medio | 0 | 3 | 1 |
| E1a.14 · El registro de los ajustes | medio | 0 | 1 | 2 |
| E1a.15 · Los números del menú | medio | 0 | 1 | 0 |
| E1a.16 · Los lugares con nombre | medio | 1 | 2 | 0 |
| E1a.17 · La puerta del teclado | medio | 1 | 2 | 3 |
| E1a.18 · El servidor de los atajos | medio | 0 | 0 | 3 |
| E1a.19 · El autor | alto | 0 | 3 | 2 |
| E1a.20 · Lo privado en la captura | medio | 1 | 0 | 1 |
| Para toda la ola | | 0 | 0 | 1 |
| **Total** | | **3** | **12** | **13** |

**Para la calibración.** Otra vez los que bloquean son mecánicos (un import de la vista, una prueba que mira
el HTML, código muerto que dejó un borrado) y salen de `pnpm check` entero, que el agente no corre: quien
coordina lo tiene que correr antes de dar la ola por hecha. Lo que importa para el producto es, como en la
ola 2, de fuente: los íconos, los nombres de los ajustes, la tecla de la foto y el filtro «vía IA» salieron
de la vista de hoy o del criterio del agente y no de la maqueta elegida. Y queda documentación que se
contradice entre diseños (las formas de los lugares) o con el código (el manual con Alt O). Con `medio` las
pruebas intentan lo que dicen; el único paquete `alto` (E1a.19) es el más sólido en seguridad.
