# Revisión del código · E1a, ola 2 (E1a.07 a E1a.12, y E1a.42)

Lo que se revisó: cada paquete contra su «Leer», «Entrega», «Terminado cuando», «Código común» y «Ojo» de
[E1a.md](../../project/work-plan/E1a.md), las reglas que nombra (de Ferrebress y de Zócalo, en
`/home/user/zocalo`), el diseño, la maqueta donde hacía falta y «Lo que revisa cada paquete» del
[plan](../../project/work-plan/README.md). Cada paquete se miró con `git show` de su commit.

Lo que se corrió: la suite unitaria entera con cobertura (431 archivos y 2.545 pruebas pasan, pero **la
cobertura no llega al 100 %**: ver E1a.11), `pnpm types`, `pnpm lint` (ningún aviso de esta ola),
`pnpm imports`, `pnpm sizes`, `pnpm headers`, `pnpm plan` y `pnpm links` (pasan) y `pnpm repeated`
(**falla**: ver E1a.07). No se corrieron `pnpm boot`, `pnpm screens`, `pnpm secrets`, `pnpm vulnerable`,
`pnpm db:types:check` ni las de punta a punta; no se miró nada en un navegador.

Gravedad: **Bloquea** (el paquete no está terminado o rompe algo), **Corregir** (un defecto o una
diferencia con la documentación que hay que arreglar, sin frenar la ola siguiente) y **Mejora**.

Los commits: E1a.42 `7a20cc2`; E1a.07 `31171eb`; E1a.08 `df981b9`; E1a.09 `2a9f53f`; E1a.10 `53fa272`;
E1a.11 `c686568`; E1a.12 `c293ccc`.

**`pnpm check` está en rojo en `main`** por dos cosas de esta ola (E1a.07 y E1a.11), las dos chicas.
Hasta que se arreglen, ningún paquete de la ola 3 puede cumplir su «`pnpm check`». **Corregido** en `d639dce`: `pnpm check` vuelve a pasar, salvo `pnpm screens`, que no se corrió (necesita Docker).

---

## E1a.42 · El paso de ruta `reauth` (alto)

Bien hecho: la regla de R3.8 está una sola vez (`confirmedRecently` en `src/server/platform/guards.ts:81`,
con el tope en `platformSettings.confirmWithinMs`), y `confirmed` de Usuarios la llama: se cumple el «Ojo»
(mover, no copiar). La clave con que se anota el rechazo (`<tema>:confirm-first:<persona>`) es la misma que
usa Usuarios (`users/routes.ts:48`), así que comparten la ventana. Las pruebas cubren el «Terminado
cuando»: sin confirmación da `403 confirm-first` anotado, con la de hace menos de 5 minutos pasa, a los 5
justos ya no, y quien insiste se anota una vez. `sign-in.md` § 18.4 dice lo que hace.

Los archivos fuera del «Código común» (`users/settings.ts`, `platform/settings.ts`, `users/guards.ts`)
**no son un hallazgo**: mudar la regla era lo que pedía el «Ojo», el paquete lo anotó en su «Código
común» en el mismo commit y ningún otro paquete de la ola los toca.

1. **Corregir · `administration.rejected` no está en el catálogo de Quién hizo qué, y la prueba del
   catálogo no lo puede ver.** `src/server/platform/guards.ts:122-129` anota `${topic}.rejected`, un
   texto armado; la prueba `src/server/audit-catalog.test.ts` busca los tipos con una expresión sobre
   literales, así que no lo encuentra. Con Usuarios da igual (`users.rejected` existe), pero el primer
   uso real del paso es Administración (tema `administration`, `administration/context.ts:28`), y
   `src/shared/audit-log/administration.ts` no tiene `administration.rejected`: se vería como «Otra
   acción» y sin el texto de «confirm-first». Lo mismo con ARCA (E7.06) y la clave de la IA (E10.03).
   **Qué hacer:** sumar al «Terminado cuando» de E1a.24 la entrada `administration.rejected` (con el
   texto de `confirm-first`, como `users.rejected`), y que la prueba del catálogo sume
   `<tema>.rejected` por cada tema de `createGuards` (o que `reauth` lea el tipo de una lista que la
   prueba recorra).
   **Corregido** en `2cf39a6` (la prueba del catálogo pide `<tema>.rejected` de cada módulo que usa `reauth`) y `d5ab822` (la entrada, en el «Terminado cuando» de E1a.24).
2. **Mejora · Dos caminos para el mismo rechazo en Usuarios.** `users/routes.ts:121` y `:182` siguen
   comprobando la confirmación adentro y anotan con `rejected` (con la persona como `target`); `reauth`
   anota sin `target`. No es una regla copiada (las dos llaman a `confirmedRecently`), pero son dos formas
   de anotar lo mismo. Adentro tiene sentido solo en el cambio de correo, que la pide según el cuerpo
   (`:107`). Además `confirmed` (`users/guards.ts:42`) es un envoltorio que no agrega nada. **Qué hacer:**
   o pasar `POST /api/users` y `/activate` a `guards.reauth` (perdiendo el `target`, o dejando que
   `reauth` reciba los campos), o escribir en `sign-in.md` § 18.4 por qué Usuarios lo sigue haciendo
   adentro; y exportar `confirmedRecently` directo.
   **Corregido** en `2cf39a6`: Usuarios sigue comprobando adentro, con el porqué en `sign-in.md` § 18.4, y llama a `confirmedRecently` directo.
3. **Mejora · `reauth` sin sesión da 500.** `guards.ts:81-83`: `sessionOf(c)` devuelve `undefined` si la
   ruta no puso `sessions.require` antes, y `.confirmedAt` lanza. El diseño dice «después de
   `sessions.require`», pero nada lo controla. **Qué hacer:** que sin sesión conteste como
   `sessions.require` (401) y sumar la prueba.
   **Corregido** en `2cf39a6`: sin sesión contesta `401 session-closed`, con su prueba.

## E1a.07 · El catálogo de permisos con `Need` (alto)

Bien hecho: un archivo por módulo, solo declaraciones; `createPermissionCatalog` genérico, aparte de los
archivos de cada módulo, que falla con el repetido, la inclusión que no existe (también por `extends`), el
ciclo encadenado, el que no es `superadmin` e incluye uno que sí (directo y encadenado) y el grupo que no
está. Las inclusiones cerradas coinciden una por una con la tabla de la arquitectura; los identificadores
de hoy no cambiaron; «Ver quién hizo qué» sigue incluyendo «Ver costos» por `extends`, como pide el «Ojo».
E66, E70 y E94 se prueban como dicen en la parte que es del catálogo. `assembly.md` § 3.1 dice lo que el
código precisó.

1. **Bloquea · `pnpm repeated` falla.** Dos clones entre `src/shared/contracts/permissions.ts` (la lista
   única de hoy, líneas 17-49 y 81-105) y `permissions/users.ts:13-45` y `permissions/price-lists.ts:6-30`.
   Lo informó el desarrollador; es un hallazgo: con eso `pnpm check` está en rojo y el «Terminado cuando»
   no se cumple. **Qué hacer:** que la lista de hoy tome los permisos de los archivos nuevos (los
   identificadores, nombres y explicaciones salen de un solo lugar hasta que E1a.13 la borre), en lugar
   de una excepción en `.jscpd.json`. Si se elige la excepción, anotarla en el «Terminado cuando» de
   E1a.13 para que la saque.
   **Corregido** en `d639dce`: la lista de hoy toma todo del catálogo; `pnpm repeated`, sin clones y sin excepción.
2. **Corregir · El orden dentro de Catálogo y de Administración no es el de la regla ni el de la maqueta.**
   `src/shared/assembly/permissions.ts:40-59` concatena por módulo, así que Catálogo queda Ver costos ·
   Administrar proveedores · Cargar listas · Chatear con la IA · Lectores · Otros formatos · Productos
   propios · Productos en dólares · Cambiar márgenes · Cambiar los datos · Unir productos · Duplicados. 02 ·
   R7.1, la tabla de la arquitectura y la maqueta (`docs/design/mockups/v15/desktop/users/people.js:41-47`)
   dicen Ver costos · Administrar proveedores · Cargar listas · Cambiar márgenes · Cambiar los datos de un
   producto · Unir productos · Chatear con la IA · Duplicados e historia · Lectores · Otros formatos ·
   Productos propios · Productos en dólares. En Administración, el código pone «Administración completa»
   antes de «Revisar las anomalías», al revés que la tabla y la maqueta. Es el orden en que se van a ver
   los permisos en la pantalla del rol (`assembly.md` § 3.1: «el orden de la lista es el orden en que se
   muestra»). La prueba no lo ve: `permissions.test.ts:93` compara objetos con `toEqual`, que no mira el
   orden de las claves. Lo informó el desarrollador para Catálogo; Administración no. **Qué hacer:** que el
   armado pueda dar el orden de cada grupo (por ejemplo, `order: PermissionId[]` que el catálogo controla
   completo y sin repetidos, o permisos sueltos en la lista del armado), y que la prueba compare listas
   ordenadas por grupo.
   **Corregido** en `1712cf5`: `order` por grupo en el catálogo (falla si no nombra una vez a cada permiso) y la prueba compara listas ordenadas.
3. **Corregir · `detail` en 4 grupos y con textos que no son los de la maqueta.** Los toma de la lista de
   hoy (`permissions/users.ts:10`, `catalog.ts:11`, `offline.ts:10`, `administration.ts:11`), y
   `assembly.md:58` lo deja escrito como decisión. La maqueta elegida pone una línea en cada grupo
   (`people.js:21-78`: «Quién entra, sus roles, sus sesiones y lo que hizo», «El mostrador, las ventas del
   día, los cambios y las devoluciones», «Los productos, los proveedores y sus listas», …) y la maqueta
   manda sobre el diseño. Lo informó el desarrollador; es un hallazgo. **Qué hacer:** los textos de la
   maqueta en los doce grupos que tiene, corregir `assembly.md:57-58`; para Configuración y Conectar una IA,
   que la maqueta no tiene, ver «Lo que decide Carlos», punto 3.
   **Corregido** en `1712cf5`: los doce textos de la maqueta y `assembly.md` corregido; Configuración y Conectar una IA, con lo que decidió Carlos.
4. **Corregir · Explicaciones que no dicen lo que dice la regla.** El «Leer» (punto 7) manda tomarlas de la
   tabla «Qué deja hacer» de cada capítulo.
   - `catalog.products` (`permissions/catalog.ts:27`): «Cambiar la unidad y el IVA de un producto.»; 07 ·
     R4.3 dice la unidad, el IVA, el código de barras, la foto, el mínimo, «Viene de a N» y armar combos
     (la maqueta, igual).
   - `catalog.margins` (`catalog.ts:19`): le falta «elegir el proveedor en uso» (07 · R4.3, R10.4; la
     maqueta lo dice).
   - `price-lists.load` (`permissions/price-lists.ts:26`): le faltan las ofertas de 08 · R1.2; ver «Lo que
     decide Carlos», punto 2.
   - `users.view` (`permissions/users.ts:18-19`) dice «con sus sesiones y sus celulares con huella», que
     deja de ser cierto con E1a.22 (pasan a «Cortar sesiones y huellas», `users.md` § 25.4).
   Lo informó el desarrollador para las dos primeras de 07 y 08; es un hallazgo. **Qué hacer:** copiar el
   texto de 07 · R4.3; y sumar al «Terminado cuando» de E1a.22 que la explicación de `users.view` deje de
   nombrar las sesiones.
   **Corregido** en `1712cf5` (07 · R4.3 y «Cargar listas», con lo que decidió Carlos) y `d5ab822` (`users.view`, en E1a.22).
5. **Mejora · E71 se prueba solo en su parte del catálogo.** `permissions.test.ts`: «Ver costos» no trae
   «Ver la ganancia». E71 habla de lo que se ve en Vender; esa parte la tiene que probar Vender. **Qué
   hacer:** que la prueba diga «(la parte del catálogo)», y que el paquete de Vender la nombre.
   **Corregido** en `1712cf5`: la prueba dice «(la parte del catálogo)» y E5.07 y E5.13 nombran la parte de Vender.

## E1a.08 · Las piezas del kit, primera parte (medio)

Bien hecho: ninguna pieza usa `fetch`, temporizadores ni `document`; de la plataforma usan solo
`platform/view/` (lo controla `pnpm imports`). La «?» no se dibuja sin forma larga (E62), el globo y la hoja
dicen lo mismo (E18, E19), «Otras cosas» se abre en su renglón y se cierra afuera sin hacer nada (E12g), el
interruptor a la vista y la opción del «…» son la misma acción (E64, E89), la ficha con dorso (E65) y las
pastillas en 0 (E79) se prueban como dicen. La píldora se mueve con `transform`. `frame.md` § 12 anota lo
que el código precisó.

Lo que informó el desarrollador y **no es un hallazgo**:
- **«Ninguna pieza importa `platform/`»** (el «Ojo», `E1a.md:347-348`) choca con el «Leer» del mismo
  paquete, que dice «de la plataforma, la vista solo importa `platform/view/`», y con
  `.dependency-cruiser.cjs`. El código hace lo correcto; el que está mal es el «Ojo» (ver punto 2).
- **Los textos fijos por props** («Entendido», los de la lista vacía): lo que dice una pieza lo da el
  modelo, como pide «La vista es intercambiable»; está escrito en `frame.md`.
- **Esc y las flechas, a la capa del teclado:** es Zócalo 00 · R2.16 (sin «Atajos de teclado», solo lo del
  navegador).
- **El «…» agrupa con más de un grupo y más de tres opciones:** no lo decidió el código; lo dice la maqueta
  (`docs/design/mockups/v15/design-notes.md:404-407`). Sí está en la vista (punto 3).
- **`.jscpd.json` ignora `icon/`:** se justifica como `tokens.css`, pero falta anotar cuándo se saca
  (punto 5).

1. **Corregir · Faltan las capturas, y no quedaron en ningún paquete de E1a.** El «Terminado cuando» de
   E1a.08 y E1a.09 pide «cada pieza con su captura en claro y oscuro, en la computadora y el celular». Se
   anotaron como T172 en `docs/project/roadmap.md`, pero ningún paquete de `E1a.md` las tiene, así que
   E1a.43 puede cerrar la entrega sin ellas. Además son las únicas que verían de verdad lo que las pruebas
   de jsdom no ven (el contraste, la píldora, el «$ ••••» en su lugar). **Qué hacer:** sumarlas al
   «Terminado cuando» de E1a.34 (el contraste del kit, que ya depende de E1a.09 y del marco) o de E1a.35,
   y que T172 apunte ahí.
   **Corregido** en `d5ab822`: en el «Terminado cuando» de E1a.34, y T172 apunta ahí.
2. **Mejora · El «Ojo» de E1a.08 dice lo contrario del «Leer».** `E1a.md:347-348`. **Qué hacer:** «Ninguna
   pieza importa de `platform/` más que `platform/view/`, ni reglas».
   **Corregido** en `d5ab822`.
3. **Mejora · Reglas de Zócalo dentro del kit.** `stat-pill/StatPills.tsx:24` decide qué pastilla se ve
   (R3.7, «la que vale 0 no, salvo la elegida») y `dots/action.ts:24-33` cuándo el «…» lleva títulos. Son
   decisiones, no dibujo: otra vista las tendría que repetir (constitución, «La vista es
   intercambiable»). El plan las puso en las piezas («con la prueba de cada pieza»), por eso no es más que
   una mejora. **Qué hacer:** que el modelo entregue ya filtradas las pastillas y ya agrupadas las acciones
   (una función pura en el marco que usen todas las pantallas), y que la pieza solo dibuje.
   **Corregido** en `a02f002`: `shownFilters` y `groupActions` en `frame/kit/`; las piezas dibujan lo que reciben.
4. **Mejora · La hoja no deja inerte lo de atrás y no se dibuja arriba de todo.** `sheet/Sheet.tsx`:
   `aria-modal="true"` pero, a diferencia de `dialog/Dialog.tsx:22-23`, no usa `useModal` ni
   `createPortal(…, pageTop())`. Con Tab se sale de la hoja, y la hoja de una «?» que esté dentro de algo
   con `transform` (la ficha con dorso) queda posicionada contra eso y no contra la pantalla. No lo pude
   comprobar en un navegador. **Qué hacer:** que la hoja haga lo mismo que el diálogo, con su prueba.
   **Corregido** en `a02f002`: `useModal` y `createPortal(…, pageTop())`, con su prueba.
5. **Mejora · La excepción de `icon/` en `.jscpd.json` no tiene quien la saque.** El «Terminado cuando» de
   E1b.22 nombra solo la de `tokens.css` (`E1b.md:682`). **Qué hacer:** sumar `views/v15/ui/icon/**`.
   **Corregido** en `d5ab822`: en el «Terminado cuando» de E1b.22.

## E1a.09 · Las piezas del kit, segunda parte (medio)

Bien hecho: el botón usa `useWaiting` (la marca a los 300 ms, sin volver a tocar); el medio de pago toma
el color por el nombre (`--<medio>`) sin conocer los medios y, apagado, dice el motivo corto y la ayuda
larga, como pide el «Ojo»; la lista vacía pone la explicación en su «?» (E78). **La muestra de colores con
radios nativos no es un hallazgo:** la maqueta pide un grupo de opciones que se recorre con las flechas
(`design-notes.md:446-448`), y los radios del navegador lo hacen también sin la capa del teclado, como pide
Zócalo 00 · R2.16. Las capturas, en E1a.08, punto 1.

1. **Mejora · 00 · E60 se prueba con una lista inventada, y la regla queda en la pieza.**
   `row-action/RowAction.tsx:6` decide `primary={index === 0}`, y `row-action.test.tsx:23-26` nombra
   00 · E60 («Para comprar en el celular») con tres renglones de prueba. Para la pieza está bien (lo pide el
   «Terminado cuando»), pero E60 es de una pantalla que todavía no existe. **Qué hacer:** que el paquete de
   Para comprar (en E9) nombre otra vez 00 · E60 con la pantalla de verdad.
   **Corregido** en `d5ab822`: E9.21 nombra 00 · E60 y Zócalo 00 · E60 con la pantalla de verdad.

## E1a.10 · El tapado por permiso y lo personal en Quién hizo qué (alto)

Bien hecho: `hideFields` es puro, copia solo el camino que tapa, devuelve el mismo valor si no tapa nada,
acepta `Need` entero y una función del valor (la venta de hoy contra la de otro día), y la meta de § 14.7
tiene su prueba. Lo personal se saca **al anotar**, como pide el «Ojo», con `providePrivateFields` igual
que `provideTone` (la plataforma no importa el catálogo), y E60, E68 y Zócalo E60 miran el archivo SQLite,
también el `payload` descomprimido. La pieza `Hidden` está. `audit-log.md` § 14.3 anota lo que precisó, y
la prueba del catálogo deja escrito lo que falta para E1a.23.

Lo que informó el desarrollador: **que la prueba busque «$» es un hallazgo solo en parte** (punto 1); los
márgenes en % ya quedaron en el «Terminado cuando» de E1a.23, así que eso no. **Tocar
`src/shared/contracts/audit-log.ts` y `src/server/modules/audit-log/index.ts`** fuera de su «Código
común» no chocó con nadie en la ola, pero el plan no lo dice (punto 2).

1. **Corregir · Nadie tiene a cargo tapar `settings.changed`.** `audit-log.md:787` dice que «un
   `settings.changed` se tapa con el `see` de ese ajuste», pero ningún paquete lo tiene en su «Terminado
   cuando», y la prueba de `audit-catalog.test.ts:81` no lo puede encontrar: le da a `data.key` un número,
   `settingKeyOf` no lo reconoce y el texto no escribe «$». Quien tiene «Ver quién hizo qué» vería el
   valor de un ajuste de «Administración completa» que en Administración no puede ver. **Qué hacer:**
   sumarlo a E1a.24 (que hace `see`), con una prueba que pruebe `settings.changed` con cada clave real; y
   que el comentario de la prueba del catálogo diga que no cubre los tipos cuyo texto depende de una
   clave.
   **Corregido** en `d5ab822` (en E1a.24, con una prueba por clave real) y `2cf39a6` (el comentario de la prueba del catálogo).
2. **Mejora · Archivos fuera del «Código común».** `src/shared/contracts/audit-log.ts:18-22` (`Change`) y
   `src/server/modules/audit-log/index.ts:22`. El primero lo toma E1a.19 en la ola 3; no hubo choque, pero
   el plan tiene que decir lo que toca cada paquete. **Qué hacer:** sumarlos al «Código común» de E1a.10.
   **Corregido** en `d5ab822`.
3. **Mejora · Dos formas de no guardar un dato personal.** `src/server/modules/price-lists/routes/suppliers.ts:169-174`
   ya no anota `changes` del teléfono y el correo del vendedor, por su cuenta; ahora la plataforma tiene
   `privateFields`, que los anota como `{ changed: true }`. E68 se prueba con un tipo de prueba, no con
   `suppliers.changed`. **Qué hacer:** cuando se toque `price-lists`, declarar `privateFields` en
   `suppliers.changed` y anotar el cambio entero, así queda una sola forma.
   **Corregido** en `5703558`: `suppliers.changed` declara `privateFields` y la ruta anota el cambio entero.

## E1a.11 · El registro del menú y qué ve cada persona (medio)

Bien hecho: el marco no nombra ninguna parte de la ferretería (solo el orden de Más de Zócalo); las reglas
son puras y están separadas por responsabilidad (`visible.ts`, `phone.ts`, `fit-tabs.ts`, `check.ts`);
`provideMenu` no guarda un menú roto; una dirección que no está abre la primera opción; la fija nunca va a
«Más»; la meta de 60 pestañas se mide con la mediana después de calentar. Los escenarios de 00 corren con
un menú de prueba, y E1a.35 ya tiene en su «Terminado cuando» pasarlos al menú registrado: no es un
hallazgo. `frame.md` § 7.1 anota lo que precisó.

1. **Bloquea · La cobertura no llega al 100 %.** `src/app/testing/menu-registry/menus.ts:12` (`const screen
   = async () => () => null`) nunca se llama: la suite da 99,99 % de líneas y 99,98 % de funciones, y `pnpm
   test` falla con el umbral. Lo informó el desarrollador; es un hallazgo, porque deja `pnpm check` en
   rojo. **Qué hacer:** una prueba que abra la pantalla de una pestaña (`await tab.lazy()`), o que la de
   prueba sea algo que ya se ejecuta.
   **Corregido** en `d639dce`: una prueba abre la pantalla de una pestaña; la cobertura vuelve al 100 %.
2. **Corregir · La fija sin su parte, decidido sin regla, y con una prueba que nombra un escenario que no
   lo dice.** `src/app/modules/frame/registry/phone.ts:4-5` y `:13`: si la persona no ve la parte que
   nombra `pinnedBeside`, la fijada vuelve a ser una parte del celular. `zocalo.test.ts:154` lo prueba como
   «Zócalo 00 · E61», que no habla de ese caso. Ni Zócalo 00 · R1.1 ni 00 · R1.1 lo dicen, y en Ferrebress
   pasa: quien tiene Caja y no Vender. **Qué hacer:** preguntarle a Carlos («Lo que decide Carlos», punto
   1), escribir la respuesta en 00 · R1.1 con su escenario, y que la prueba nombre ese escenario.
   **Corregido** en `6cc90d5`: lo decidió Carlos; 00 · R1.1 con el escenario E133, y la prueba lo nombra (no E61).

## E1a.12 · El ojo y la pieza del importe (medio)

Bien hecho: lo guardado en `eye` se valida (UUID, tope de 20, lo heredado) y lo roto vale como ojo
abierto, con una prueba por cada forma de romperlo; el ojo está para quien entró sin mirar permisos (00 ·
E131); tocarlo no pide nada (se espía `fetch`) y no vuelve a dibujar las pantallas, porque el tapado lo hace
el CSS con `data-eye`. El importe y su «$ ••••» van en la misma celda: tapar no mueve nada. `frame` no
importa `sign-in` (`watchEye` lo engancha E1a.25, y así quedó en su paquete y en `frame.md` § 7.4).

1. **Corregir · La prueba de E104 no prueba E104.** `src/app/views/v15/ui/amount/amount.test.tsx:58-61`.
   Zócalo 00 · E104 es que **una planilla bajada o un PDF mandado** salen completos; la prueba mira que lo
   impreso con el navegador (`@media print`) no tape. Es el «Ojo» del paquete («lo que se manda o se
   imprime no lee el ojo»), no el escenario. Así el estado daría E104 por cubierto. **Qué hacer:** que la
   prueba diga lo que prueba («lo impreso sale completo»), y que E104 lo nombre el paquete que arme la
   primera planilla o el primer PDF con importes sensibles; o una regla de `pnpm imports` que impida que
   los documentos importen `frame/eye.ts`, con su prueba.
   **Corregido** en `a02f002` (la prueba dice lo que prueba) y `d5ab822` (E104, en E1b.24, que arma las planillas).
2. **Mejora · E99 se prueba leyendo el texto del CSS.** `amount.test.tsx:39-51` compara cadenas del
   archivo (`':root[data-eye="hidden"] … { visibility: hidden; }'`): cualquier cambio de forma la rompe y
   no prueba lo que se ve. Lo informó el desarrollador; es una mejora, porque jsdom no aplica las hojas
   con `@media`. **Qué hacer:** que la captura del kit (E1a.08, punto 1) saque el importe sensible con el
   ojo abierto y cerrado, y dejar esta prueba como control previo.
   **Corregido** en `d5ab822` (la captura del importe con el ojo abierto y cerrado, en E1a.34) y `a02f002` (la prueba queda como control previo).
3. **Mejora · Archivos fuera del «Código común».** El paquete tomaba solo `ui/amount/`, y creó
   `src/app/modules/frame/eye.ts` y cambió `src/app/modules/frame/settings.ts`. No chocó con E1a.11 (que
   tocó `frame/index.ts` y `frame/registry/`), pero el plan no lo dice. **Qué hacer:** sumarlos a su
   «Código común».
   **Corregido** en `d5ab822`.
4. **Mejora · El modelo pinta `<html>`.** `eye.ts:31-35` pone `data-eye` en `document.documentElement`
   desde `modules/frame/`. Es tecnología sin negocio, como `data-theme` en
   `platform/appearance/theme.ts`. **Qué hacer:** una función de `platform/` que ponga o saque el atributo,
   y que `eye.ts` la llame.
   **Corregido** en `a02f002`: `markPage` en `platform/appearance/`, que usan el ojo y el modo.

---

## Lo que decide Carlos

1. **La pestaña fija cuando no se ve la parte de al lado** (00 · R1.1). Caja va en el celular como
   pestaña de Vender. ¿Qué ve en el celular quien puede abrir Caja pero no Vender? **Recomiendo** lo que
   hace hoy el código: Caja vuelve a ser una parte del menú de abajo, en el lugar de Vender. Así no pasa de
   cinco partes y no se pierde Caja. La alternativa, mandarla a Más, la esconde a quien más la usa.
   **Decidió la recomendada**; escrito y probado en `6cc90d5` (00 · R1.1, E133).
2. **La explicación de «Cargar listas» y las ofertas** (08 · R1.2 contra R17.4). 08 · R1.2 dice que
   «Cargar listas» carga, cambia y anula ofertas; R17.2 y R17.4 dicen que las ofertas son de «Otros
   formatos y ofertas», y 02 · R9.3, que lo que pedía dos extensiones pide los dos permisos. **Recomiendo**
   «Subir una lista, aplicarla y descartarla; con «Otros formatos y ofertas», también cargar, cambiar y
   anular ofertas», y corregir con eso la tabla de 08 · R1.2.
   **Decidió la recomendada**; en `1712cf5` (08 · R1.2, el código, la prueba y la maqueta).
3. **La línea de los grupos Configuración y Conectar una IA en la pantalla del rol.** La maqueta pone una
   línea debajo de cada grupo, pero no tiene esos dos. **Recomiendo** «Lo que cada uno prende para sí»
   (Configuración) y «Una IA propia que hace lo que puede la persona» (Conectar una IA); la alternativa es
   dejarlos sin línea, distintos de los demás.
   **Decidió la recomendada**; en `1712cf5` (`02-users/screens.md`, el código y la prueba).

---

## Lo que informaron los desarrolladores

| Paquete | Lo informado | ¿Hallazgo? |
|---|---|---|
| E1a.07 | El orden dentro de Catálogo, por módulo | Sí, Corregir (E1a.07, 2); también Administración |
| E1a.07 | `detail` solo en 4 grupos | Sí, Corregir (E1a.07, 3) |
| E1a.07 | Explicaciones de `catalog.products` y `price-lists.load` más cortas | Sí, Corregir (E1a.07, 4) y Carlos 2 |
| E1a.07 | `pnpm repeated` encuentra 2 clones | Sí, Bloquea (E1a.07, 1) |
| E1a.11 | La fija sin su parte, decidido sin regla | Sí, Corregir (E1a.11, 2) y Carlos 1 |
| E1a.11 | `menus.ts:12` sin cubrir | Sí, Bloquea (E1a.11, 1) |
| E1a.10 | La prueba busca «$» y no ve márgenes ni `settings.changed` | Los márgenes ya están en E1a.23; `settings.changed`, Corregir (E1a.10, 1) |
| E1a.10 | Tocó `contracts/audit-log.ts` y `modules/audit-log/index.ts` | Mejora (E1a.10, 2) |
| E1a.42 | Tocó `users/settings.ts`, `platform/settings.ts`, `users/guards.ts` | No: lo pedía el «Ojo» y quedó en el plan |
| E1a.42 | `administration.rejected` sin texto | Sí, Corregir (E1a.42, 1) |
| E1a.42 | Las rutas de Usuarios comprueban adentro | Mejora (E1a.42, 2) |
| E1a.08/09 | Usan `platform/view/` y el plan dice «ninguna pieza importa `platform/`» | No en el código: el «Ojo» contradice al «Leer» (E1a.08, 2) |
| E1a.08/09 | Textos por props, Esc y flechas al teclado, radios nativos, el «…» que agrupa | No: lo dicen el modelo de la vista, Zócalo 00 · R2.16 y la maqueta; la agrupación, en la vista (E1a.08, 3) |
| E1a.08/09 | `.jscpd.json` ignora `icon/` | Mejora (E1a.08, 5) |
| E1a.12 | E99 y E104 por el DOM y el CSS | E104, Corregir (E1a.12, 1); E99, Mejora (E1a.12, 2) |

---

## Resumen

| Paquete | Esfuerzo | Bloquea | Corregir | Mejora |
|---|---|---|---|---|
| E1a.42 · El paso `reauth` | alto | 0 | 1 | 2 |
| E1a.07 · El catálogo de permisos | alto | 1 | 3 | 1 |
| E1a.08 · Las piezas, primera parte | medio | 0 | 1 | 4 |
| E1a.09 · Las piezas, segunda parte | medio | 0 | 0 | 1 |
| E1a.10 · El tapado y lo personal | alto | 0 | 1 | 2 |
| E1a.11 · El registro del menú | medio | 1 | 1 | 0 |
| E1a.12 · El ojo y el importe | medio | 0 | 1 | 3 |
| **Total** | | **2** | **8** | **13** |

**Para la calibración.** Los dos que bloquean son mecánicos y los vio el propio agente (un clon y una
línea sin cubrir), pero los subió igual: el «corré solo lo que tocaste» del plan deja pasar lo que mide
toda la suite (cobertura total, `jscpd`), y eso lo tiene que correr quien coordina antes de dar la ola
por hecha. Lo que importa para el producto está en lo que se ve y en lo que no se probó: el orden y los
textos de los permisos salieron de la lista de hoy y no de la maqueta, y E104 quedó con el nombre puesto en
otra cosa. Con `alto` y con `medio` las pruebas intentan de verdad lo que dicen; los desvíos de esta ola
son de fuente (qué documento manda), no de esfuerzo.
