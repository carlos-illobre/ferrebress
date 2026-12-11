# Revisión del código · E1a, ola 4 (E1a.21 a E1a.29)

Lo que se revisó: cada paquete contra su «Leer», «Entrega», «Terminado cuando», «Código común» y «Ojo» de
[E1a.md](../../project/work-plan/E1a.md), las reglas que nombra (de Ferrebress y de Zócalo, en
`/home/user/zocalo`), el diseño, la maqueta elegida (`docs/design/mockups/v15/`) en las vistas de E1a.25,
E1a.26 y E1a.29, y «Lo que revisa cada paquete» del [plan](../../project/work-plan/README.md). Cada paquete
se miró con `git show` de su commit.

Lo que se corrió: la suite unitaria entera con cobertura (489 archivos y 2.881 pruebas pasan, pero **la
cobertura de ramas queda en 99,99 %**: ver E1a.24), `pnpm types`, `pnpm imports`, `pnpm repeated` (sin
clones), `pnpm sizes`, `pnpm boot`, `pnpm headers`, `pnpm plan`, `pnpm links`, `pnpm secrets` y `pnpm
db:types:check` (pasan) y `pnpm lint` (**falla** en las dos cosas de E1a.26; los avisos de Biome son de
antes de esta ola). Para comprobar dos hallazgos se corrió una prueba de una sola vez, que no quedó en el
repositorio (E1a.21, punto 1), y un guion fuera del repositorio (E1a.24, punto 2). No se corrieron `pnpm
vulnerable`, `pnpm screens` ni las de punta a punta, no se armó ninguna imagen (no hay Docker en esta
sesión) y no se miró nada en un navegador: las diferencias con la maqueta salen de comparar el código con
sus hojas y sus scripts, no de capturas.

Gravedad: **Bloquea** (el paquete no está terminado o rompe algo), **Corregir** (un defecto o una
diferencia con la documentación que hay que arreglar, sin frenar la ola siguiente) y **Mejora**.

Los commits: E1a.21 `5d7c6a8`; E1a.22 `707d0c3`; E1a.23 `af2718c`; E1a.24 `f1c2cec`; E1a.25 `d94962c`;
E1a.26 `81b7b58`; E1a.27 `f982f64`; E1a.28 `d7e1d3e`; E1a.29 `494a204`.

**`pnpm check` está en rojo en `main`** por tres cosas de esta ola, las tres chicas: `pnpm lint` dos veces
(E1a.26, puntos 1 y 2) y la cobertura de ramas (E1a.24, punto 1). Hay además dos que no las ve `pnpm
check` y rompen algo de verdad: el Superadministrador con dos permisos al pasar una instalación que ya
existía (E1a.21, punto 1) y Administración que deja de abrir para quien no tiene «Administración completa»
(E1a.24, punto 2).

---

## E1a.21 · Los roles fijos y el armado compartido (alto)

Bien hecho: los tres fijos se buscan por su clave y ninguna consulta lee ya `system`; el arranque corre en
una transacción bajo el bloqueo de la fila de `superadmin`, con las reglas puras aparte (`boot-rules.ts`) y
una cantidad fija de consultas; correrlo dos veces no anota nada (`boot-existing.test.ts:71-74`). Vendedor
tiene los siete de 02 · R8.2 y ninguno de los que reemplazan a las extensiones; `checkRegistries` falla con
un permiso inexistente o cerrado en un rol fijo, una clave repetida, una letra repetida o reservada y un
`need` que no existe, y dice el registro y el módulo. Las pruebas nombran y comprueban 02 · E82, E84, E88,
E97, E98 y E101.

Lo que informó el desarrollador y **no es un hallazgo**:
- **El Superadministrador lo da el arranque, no la migración,** y **el primer Administrador es la persona
  más vieja que nadie autorizó:** está escrito en `users.md` § 25.3 y queda anotado como hecho por el
  sistema. `authorized_by` no tiene clave foránea, así que solo lo deja nulo el comando de la instalación.
- **Un rol del negocio con el nombre de un fijo queda como «(anterior)»:** ninguna regla lo dice, pero es
  el único camino que no borra nada ni frena el arranque, y está escrito en `users.md` § 25.3. Solo puede
  pasar en el ambiente de pruebas.
- **E1a.31 tiene que pasar `bootRoles` a `server/assembly/boot.ts`:** lo dice la «Entrega» de E1a.31.
- **Los dos textos de T183** y **los kits que tocó** (`offline-kit.ts`, `administrator.ts`): los obligó
  borrar `system`. Que haya cambiado líneas de kits que ya estaban va en «Para toda la ola».

1. **Bloquea · Al pasar una instalación que ya existía, el Superadministrador queda con 2 permisos de 63.**
   La migración `004-role-keys.ts:18` crea el rol sin permisos y, como ya existe, el arranque no lo «crea»
   con todos; en una base que ya corrió el arranque de antes, `known_permissions` tiene todo el catálogo,
   así que no hay permisos nuevos, y `settledPermissions` (`boot-rules.ts:92-93`) le deja solo lo incluido
   de lo que tiene (nada) más los dos cerrados. Lo comprobé con una prueba de una sola vez: `known_permissions`
   lleno, las migraciones 001 a 004 y `bootRoles` dejan al Superadministrador con 2. Quien lo recibe conserva
   el Administrador y no pierde nada hoy, pero el rol no es «con todo» (la «Entrega»), y quien reciba solo
   Superadministrador después queda con dos permisos. Es justo el caso del ambiente de pruebas.
   `boot-existing.test.ts` no lo ve porque arma la base sin `known_permissions`. **Qué hacer:** que lo
   cerrado del Superadministrador sea «todo el catálogo» (no solo los `superadmin`), o que la migración le
   dé todos; y que `boot-existing.test.ts` llene `known_permissions` como lo deja el arranque de antes y mire
   los permisos del rol.
   **Corregido** en `e194708`.
2. **Corregir · `users.md` § 25.3 se contradice.** Los pasos 3 y 4 (`users.md:852-857`) dicen que lo
   incluido y lo cerrado se anotan como `role.permissions-added` y `role.permissions-removed`; unas líneas
   abajo, «Cómo está hecho» (`:868-871`) dice `role.changed` con los permisos de antes y de después, que es lo
   que hace el código. **Qué hacer:** reescribir los pasos 3 y 4 con lo que quedó.
   **Corregido** en `e194708`.
3. **Mejora · Lo mismo escrito dos veces.** El nombre y la descripción del Superadministrador están en la
   migración (`004-role-keys.ts:18-20`) y en `boot-rules.ts:59-60`; el «(anterior)», en la migración
   (`:16-17`) y en `boot-data.ts:55-56`. Si se arregla el punto 1 haciendo que el arranque cree el rol, la
   migración solo tiene que sumar la clave y borrar `system`, y el resto vive en un lugar (y el id sale de
   `newId`, como los demás, en lugar de `gen_random_uuid()`).
   **Corregido** en `e194708`.
4. **Mejora · T183 nombra un paquete que no es.** `roadmap.md` dice que los textos de Usuarios van con
   «E1a.30, E1a.34»; E1a.34 es el contraste del kit, Usuarios en la 1.5 es E1a.39.
   **Corregido** en `e194708`.
5. **Mejora · El Superadministrador se vuelve a dar en cualquier arranque en que nadie lo tiene, no solo
   al pasar.** `heirCandidates` (`boot-data.ts:320-334`) mira «nadie lo tiene», y 02 · R7.10 habla de pasar
   a los roles fijos. Hasta E1a.30 (que no deja sacarle el rol al último) alguien puede quedar sin ninguno y
   el próximo arranque se lo da solo al primer Administrador. Queda anotado, y con E1a.30 no pasa más; basta
   con decirlo en `users.md` § 25.3.
   **Corregido** en `e194708`.

## E1a.22 · Los permisos nuevos de las rutas de Usuarios y el filtro por rol (medio)

Bien hecho: `holders` pide `users.view` y `access` pide `users.cut`; sin `users.cut` la lista no trae ni
cuenta sesiones y celulares (3 consultas en lugar de 5, contadas en `feature-permissions.test.ts:49-59`), y
la tarjeta no los pide. El filtro por rol lo arma el modelo (`roleFilterOf`) solo con «Administrar roles».
Las explicaciones del catálogo cambiaron, con su prueba. Lo que no se ve no viaja, como pedía el «Ojo».

1. **Corregir · Quién hizo qué anota un rechazo que la persona no hizo.** Cuando le sacan el permiso, la
   pestaña pide `/api/permissions/audit-log.view/holders` para traer la huella nueva
   (`modules/audit-log/api.ts:32-34`), porque era una ruta de solo sesión; ahora pide `users.view`, así que
   quien no lo tiene recibe un `403` y queda un `permission.denied` a su nombre. Es lo que
   `audit-log.md:463-466` dice que evita («no pide la lista, que anotaría un rechazo que la persona no
   hizo»), y ese texto quedó falso. No hace falta una regla: es un arreglo. **Qué hacer:** pedir una ruta
   que solo pide la sesión (`/api/start`, como propone el desarrollador, u otra liviana) y corregir el texto.
   **Corregido** en `4d1431d`.
2. **Corregir · Administración no puede decir quién cambia los ajustes a quien no tiene «Ver las
   personas».** `useAdministration.ts:78-88` pide `holders` de `settings.change` para la línea de arriba
   (Zócalo 06 · R1.2, E02: «dice qué permiso hace falta y quién lo tiene»); sin `users.view` recibe `403`,
   la línea queda vacía y se anota un rechazo. 02 · R9.2 y Zócalo 06 · R1.2 chocan: lo decide Carlos («Lo
   que decide Carlos», punto 2).
   **Corregido** en `00157e9`: lo decidió Carlos (06 · R1.2, E113; T177).
3. **Corregir · La prueba de 02 · E87 cambia los permisos del Superadministrador, no los de Vendedor.**
   `feature-permissions.test.ts:66-67` toma el primer rol con `system`; desde E1a.21 el primero es el
   Superadministrador, y la prueba le saca «Cortar sesiones y huellas» con una persona que solo tiene
   «Administrar roles». E87 dice Vendedor, y con E1a.30 (nadie actúa sobre quien tiene más) esta prueba va
   a fallar por otra cosa. **Qué hacer:** buscar el rol por su clave `seller`.
   **Corregido** en `4d1431d`.
4. **Mejora · «users-E86» prueba solo la ruta.** `feature-permissions.test.ts:11`: E86 es la pantalla «Sin
   permiso» sin desplegable, que llega con E1a.33. **Qué hacer:** nombrarla «E86 (la parte del servidor)».
   **Corregido** en `4d1431d`.
5. **Mejora · Una decisión en la vista.** `views/basic/users/Overlays/Confirm.tsx:62-68` decide si muestra
   las sesiones y los celulares mirando si el dato llegó (`person.sessions === undefined`), y la tarjeta y el
   resumen miran `users.may.cut`: dos criterios para lo mismo. **Qué hacer:** que el modelo dé las líneas de
   la confirmación ya resueltas.
   **Corregido** en `4d1431d`.

## E1a.23 · «Ver quién hizo qué» sin «Ver costos», y los grupos (alto)

Bien hecho: la inclusión se sacó en el mismo commit que puso el `shownWith` del margen y de los costos de una
lista; la lista y `/day` arman cada acción con `hiddenFor` y los permisos de la sesión, y la prueba busca el
número en la respuesta entera, también en `/day` (`hidden-amounts.test.ts`). El precio de venta se declara
con la condición vacía, así la prueba del catálogo pasa sin excepciones (`pendingInE1a23` ya no está). Los
grupos de la ferretería usan el identificador de su grupo de permisos, y Zócalo 05 · E65 se prueba con un
tipo de un módulo que no se registró.

Lo que informó el desarrollador y **no es un hallazgo**:
- **Los roles guardados que tenían «Ver costos» por la inclusión lo conservan:** en la base no se distingue
  lo tildado de lo incluido, y lo tildado se conserva como cualquier permiso; está escrito en `users.md`
  § 25.9. Solo pasa en el ambiente de pruebas.
- **Tocó `assembly/permissions.ts`, la ruta de `audit-log`, el modelo y la vista básica:** el primero es su
  código común y los otros los nombra su «Leer» (punto 7). Que E1a.29 tocara los mismos archivos va en «Para
  toda la ola».

1. **Corregir · 07 · E28 contradice dos reglas.** `docs/chapters/07-catalog/rules.md:591-592` dice que al
  tildar «Ver quién hizo qué» se tilda solo «Ver costos»; 05 · R3.1 y 07 · R4.1 dicen lo contrario, y el
  código sigue a las reglas. No hace falta una decisión: el escenario quedó de antes. **Qué hacer:**
  reescribirlo con R3.1 (o borrarlo) y avisarle a Carlos al subir.
   **No se corrigió:** es reescribir un escenario de 07, y en esta corrección las reglas no se cambian. Queda para Carlos.
2. **Corregir · La nota de un proveedor va con su valor a Quién hizo qué.** `privateSupplierFields`
   (`src/shared/contracts/price-lists.ts:13`) es vendedor, teléfono y correo; 08 · R9.1 y 13 · R12.3
   suman la nota (y el CUIT y la razón social, que hoy no son campos del proveedor). `suppliers.changed`
   anota `changes.note` con el antes y el después (`price-lists/routes/suppliers.ts:170-174`). El defecto es
   de antes, pero la prueba nueva no lo ve: mira solo `data` y solo los grupos Clientes y Compras, y los
   proveedores van en Catálogo (`audit-catalog.test.ts:74-81`). **Qué hacer:** sumar `note` a la lista y
   que la prueba mire también `changes` y los tipos de proveedores.
   **Corregido** en `c05b7a1`.
3. **Mejora · El «$ •••» de la lista no dice con qué permiso se ve.** `views/basic/audit-log/Pieces.tsx:58-61`
   usa una etiqueta genérica («Importe tapado: hace falta otro permiso para verlo», elegida por el agente),
   y `audit-log.md` § 14.5 pide que diga el permiso; E1a.29 lo hizo solo en el detail (`hiddenWith`). **Qué
   hacer:** que el trozo tapado lleve el nombre del permiso, como el detalle.
   **Corregido** en `fae79c4`.

## E1a.24 · El servidor de los ajustes de todos (medio)

Bien hecho: el `GET` filtra por el `see` de cada ajuste sin consultar la base (0 consultas, medido), el
`POST` arma el paso de cada clave una vez (`steps.ts`) y la confirmación reciente se anota como
`administration.rejected`. El puerto `SettingConfirmations` reemplaza a `PriceRecalculator` y, sin dueño,
el ajuste no se cambia. El evento sale dentro de la transacción, después de guardar, y una prueba mira que
no sale si algo falla. El logo se recibe a un temporal, se miran los primeros bytes, se achica en el proceso
de las fotos y el original se borra siempre; se rechaza otro formato, uno de más de 1 MB y uno que el proceso
no abre. El `settings.changed` se tapa con el `see` del ajuste, probado con cada clave real.

Lo que informó el desarrollador y **no es un hallazgo**:
- **El 409 sigue siendo `confirm-prices`:** es lo que dice `administration.md` § 13.3 (los dos ajustes que
  confirman cambian precios).
- **El logo queda en WebP de 600 px (T179):** el tamaño está escrito en `administration.md` § 13.10 y T179
  cuida que el PDF lo lea; ninguna regla fija el tamaño.
- **T178:** E101 y E107 se prueban con un ajuste de la versión completa que existe hoy; la regla es la misma.

1. **Bloquea · La cobertura de ramas baja a 99,99 %.** `src/shared/contracts/administration.ts:62`
   (`withEdition`): nadie llama con un `need` de objeto sin `all` (el `= []`) ni con `any`. **Qué hacer:**
   una prueba de `seeNeedOf` o `changeNeed` con `{ any: [...] }` en un ajuste completo.
   **Corregido** en `209f606`.
2. **Bloquea · Administración deja de abrir para quien no tiene «Administración completa».** El `GET` manda
   solo los ajustes visibles (`routes.ts:67-69`) pero lo disfraza con `as AdministrationResponse['settings']`,
   y el tipo (`contracts/administration.ts:107`) sigue diciendo «todos»; la aplicación llama a `valuesOf`
   (`:79-80`, desde `useAdministration.ts:179`), que lee `settings[key].value` de cada clave. Lo comprobé con
   los valores de arranque y una persona con solo «Cambiar los ajustes»: ve 3 de 17 y `valuesOf` tira
   `Cannot read properties of undefined`. Les pasa a Vendedor y a cualquier rol sin «Administración completa».
   Ninguna prueba de la aplicación abre Administración con la respuesta nueva. **Qué hacer:** que el tipo
   diga que puede faltar una clave, que `valuesOf` y `settingGroups` usen solo lo que llega, y una prueba de
   la pantalla con una persona sin el permiso.
   **Corregido** en `209f606`.
3. **Corregir · El plan y el diseño no dicen lo mismo de un ajuste completo pedido por quien no lo ve.**
   El «Terminado cuando» pide «un ajuste `full` da `403` anotado» y el «Ojo» y `administration.md` § 13.3,
   «un ajuste que no ve da `404`, igual que uno que no existe». El código da `404` sin anotar (T180). Lo decide
   Carlos («Lo que decide Carlos», punto 3), y después se corrige el que quede mal. Además, la prueba
   `access.test.ts:51` dice «quien lo ve pero no tiene «Administración completa» recibe 403» y prueba a
   alguien que **sí** la tiene y no tiene «Cambiar los ajustes»: el nombre dice lo contrario.
   **Corregido** en `efa21ca`: lo decidió Carlos (`404` anotado, 06 · R23.4, E114; T180), y la prueba mal nombrada se llama como lo que prueba.
4. **Mejora · Los logos que se suben y no se guardan quedan para siempre.** `logo.ts` guarda la WebP y
   devuelve su huella; si la persona no guarda el ajuste, nadie la borra. **Qué hacer:** borrar los de la
   carpeta `logos` que ningún ajuste nombra (al arrancar, o al guardar uno nuevo).
   **Corregido** en `209f606`.
5. **Mejora · El nombre de fantasía no se recorta al guardarse.** `settings/administration.ts:41` valida solo
   el largo, mientras los demás textos usan `z.trim()`; `businessOf` lo recorta al leerlo, pero se guarda
   con los espacios.
   **Corregido** en `209f606`.

## E1a.25 · La vista del marco: el menú, la cabecera y Más (medio)

Bien hecho: el modelo (`modules/frame/layout/`) arma las partes, la barra de abajo, Más, la tira y lo que va
gris sin conexión desde el registro, sin HTML, y la vista lo dibuja; Más abierto se espeja y el menú
minimizado queda local y arranca agrandado (Zócalo 00 · R1.6). «Avisar» deja su punto para `tickets`
(`provideReport`). El logo se dibuja de una sola copia de sus formas, con los colores de la marca fijos.
Las pruebas nombran y comprueban Zócalo 00 · E01d, E03b, E24 a E26, E67 y E71.

Lo que informó el desarrollador y **no es un hallazgo**: **tocó `Frame/`, `Soon/`, `kit.tsx`,
`testing-manifest.test.ts` y los íconos:** los íconos y la prueba del manifiesto los pide 00 · E125 y E126;
`Frame/` y `Soon/` no los nombra ningún paquete y los tocó el mismo agente en E1a.25 y E1a.26 (va en «Para
toda la ola»). El favicon sí es un hallazgo (punto 2).

1. **Corregir · Minimizado, el menú mide 64 px; en la maqueta, 72.** `views/v15/frame/Frame/frame.css:11`;
   la maqueta, `--sidebar-collapsed: 72px` (`common/v15.css:12`). Con las partes de 48 px y su margen, 64
   queda justo.
   **Corregido** en `c2ac514`.
2. **Corregir · El favicon no es el de la maqueta.** `design-notes.md:315`: «el favicon es la F simplificada
   (`isotype-small.svg`)»; `src/app/index.html:10` usa `icon-48.png`, el isotipo entero, que a 16 px no se
   lee igual. **Qué hacer:** el favicon desde `isotype-small.svg` (y el oscuro, si el navegador lo pide).
   **Corregido** en `c2ac514`.
3. **Corregir · Decisiones que quedaron en la vista.** `Side/Side.tsx:35` y `BottomBar/BottomBar.tsx:37-38`
   calculan cada uno si Más va marcado (la misma cuenta, dos veces); `Frame/Frame.tsx:52-71` decide qué va en
   el área (sin permiso, «Próximamente» o la pantalla) y `:89` el título; `TabStrip/TabStrip.tsx:19-20, 69-73`
   suma los números de lo que va a «Más», arma «Más · Cierres» y decide que con una pestaña no hay tira;
   `Side/Marks.tsx:12-24` decide qué marca gana y escribe el nombre con su marca; `More/More.tsx:26` decide
   qué no se abre. **Qué hacer:** que el modelo dé `moreActive`, lo que va en el área y su título, la
   pestaña «Más» de la tira con su número y su nombre, y la marca de cada cosa ya elegida.
   **Corregido** en `c2ac514`.
4. **Mejora · Dos pruebas leen el CSS.** `brand/brand.test.ts:27-31` (E127) y `layout/notices.test.tsx:134-139`
   (E51, E76) buscan textos dentro de las hojas: rompen con cualquier cambio de forma. Lo de verdad lo mira la
   captura (T176).
   **Corregido** en `c2ac514`.
5. **Mejora · Las pruebas dicen «Zócalo 00 · E125», «E126» y «E127», que son de Ferrebress.**
   `brand.test.ts:18, 26` y `tools/testing-manifest.test.ts:14`: Zócalo 00 no tiene esos escenarios; son
   `00 · E125` a `E127` de `docs/chapters/00-app/rules.md:199-204`.
   **Corregido** en `c2ac514`.
6. **Mejora · El menú de la persona no dice cómo ni cuándo entró.** La maqueta pone «Entró con Google · hoy
   8:10» debajo del nombre (`common/frame.js:1197`); el modelo no lo da y ninguna regla lo pide, así que no se
   paró. **Qué hacer:** decidir si se suma (es un cambio del diseño del marco) o anotarlo en las notas de la
   maqueta.
   **Corregido** en `c2ac514`: anotado en las notas de la maqueta como dato de muestra.
7. **Mejora · Minimizar anima `grid-template-columns`** (`Frame/frame.css:8`): «Lo que revisa cada
   paquete», punto 6, deja animar solo transformación y transparencia. Viene de la maqueta.
   **Corregido** en `c2ac514`.

## E1a.26 · La vista del marco: la conexión, los avisos y «Sin permiso» (medio)

Bien hecho: `cardOpen` es pura y está en el modelo, con su prueba de cada caso; lo pendiente queda en 0 con
`providePending`, sin inventar la fachada de `offline`, como pedía el «Ojo». «Sin permiso» y «Ya no tenés
permiso» se rehacen sobre el registro de la 1.5, con la cuenta de 5 segundos que se detiene. Las pruebas
nombran y comprueban Zócalo 00 · E20, E21, E23, E28 a E31, E42, E49 a E52, E56, E68 y E80, Zócalo 02 · E45,
E48 y E77, y 14 · E148.

Lo que informó el desarrollador y **no es un hallazgo**: **lo pendiente y el vínculo quedaron vacíos:** el
«Ojo» lo pide así (`offline`, después de E9; el vínculo lo conecta E1b con `wantsCard`).

1. **Bloquea · `pnpm lint`: un estado local sin su porqué.** `modules/frame/layout/access.ts:81` (`held`):
   el comentario «// local:» de la línea 79 vale para la de arriba. **Qué hacer:** su propio comentario.
   **Corregido** en `74508cc`.
2. **Bloquea · `pnpm lint`: lo privado marcado a mano.** `NoLongerAllowed/NoLongerAllowed.tsx:34` pone
   `data-private=""` en lugar de `privateProps()` (`platform/view/private.ts`).
   **Corregido** en `74508cc`.
3. **Corregir · La cinta del ambiente de pruebas no es la de la regla.** Zócalo 00 · R10.1 y E51 piden «una
   cinta de obra amarilla y negra»; el código copió la maqueta, un marco magenta (`TestRibbon/test-ribbon.css`),
   y la prueba que nombra E51 (`notices.test.tsx:128`) mira el cartel y no la cinta. Las reglas mandan sobre
   la maqueta, pero la maqueta la eligió Carlos: lo decide él («Lo que decide Carlos», punto 1). Además, el
   cartel lleva `aria-hidden` (`TestRibbon.tsx:9`): quien no ve la pantalla no se entera de que está en
   pruebas.
   **Corregido** en `cf29718`: lo decidió Carlos (la cinta de obra, en la vista, su prueba y la maqueta; el cartel ya no se esconde del lector).
4. **Corregir · La cuenta de «Ya no tenés permiso» se detiene solo sobre una parte del aviso.**
   `NoLongerAllowed.tsx:29-33` engancha el mouse y el dedo al cuerpo; el título, la cuenta y el botón «Ir a»
   quedan afuera. Zócalo 02 · R7.8: «mientras la persona tiene el mouse o el dedo sobre el aviso». **Qué
   hacer:** engancharlo al diálogo entero.
   **Corregido** en `74508cc`.
5. **Corregir · Parte de «las de hoy» no corre con la 1.5.** El «Terminado cuando» pide que Zócalo 00 · E27,
   E40, E41, E43 y E44 pasen con los conductores de la 1.5; ninguna prueba del marco de la 1.5 los nombra, y el
   proyecto `app-v15` solo cambia el conductor de `audit-log`. **Qué hacer:** correrlas con la 1.5 o decir en
   el plan dónde quedan (E40 y E41 son de la pieza del botón; E43 y E44, de la búsqueda).
   **Corregido** en `74508cc`.
6. **Mejora · Referencias que no son.** El «Terminado cuando» dice «Zócalo 00 · E148» (`E1a.md:840`), que no
   existe: es 14 · E148, como ya usan el código y la prueba; `TestRibbon.tsx:1` dice «00 · R10», que es Zócalo
   00 · R10 (el 00 de Ferrebress no tiene R10). Y dos decisiones chicas en la vista: `PhoneStatus.tsx:16`
   decide cuándo se ve la luz en el celular y `ConnectionCard.tsx:11` cuándo va la ruedita; el modelo ya
   tiene `light`, puede darlas resueltas.
   **Corregido** en `74508cc`.

## E1a.27 · Los atajos elegidos, en la aplicación (medio)

Bien hecho: la huella `k` se escucha desde el arranque y lo elegido se baja una sola vez por huella, nunca
con un temporizador; si la bajada falla se intenta con la próxima respuesta buena, y lo que llega de una
persona que ya salió se descarta (con su prueba). La copia por persona es una pieza genérica de la plataforma
(`by-person.ts`), con tope, validada al leer y con su prueba. El motor se vuelve a prender con
`resolveKeymap`, sin recargar. Las pruebas nombran y comprueban Zócalo 13 · E39 y E40.

Lo que informó el desarrollador y **no es un hallazgo**: **`platform/device/by-person.ts` es nuevo (T175):**
la plataforma es donde va una pieza así, y que Configuración la use queda en T175.

1. **Mejora · Cambió el texto de una fila que dice «Aprobado por Carlos».** `mobile-data.md:70` pasó de
   «Celular y computadora» a «Solo la computadora». Es menos datos y sigue a Zócalo 13 (en el celular no hay
   teclas), así que no es una regla nueva, pero la marca de aprobado ahora cubre un texto que Carlos no vio.
   **Qué hacer:** decírselo en el informe de la ola.
   **Corregido:** dicho en el informe de las correcciones.

## E1a.28 · La historia de un dato y «lo que había» (medio)

Bien hecho: la historia lee por el índice `targets (target_id, event_id)`, de la más nueva a la más vieja,
con su página; la tanda pendiente se suma sin escribirla, con el número que le va a tocar, y lo escrito se
lee con la foto `upTo`, así nada sale dos veces aunque se escriba la tanda en el medio. `latest` es la misma
lectura con un tipo y una acción, y una prueba mira el plan. Leer no agrega transacciones (con su prueba).
Lo privado ya se saca al encolar, así que lo pendiente sale igual que lo escrito. Sin `can`, la historia sale
entera, como dice el «Ojo».

1. **Corregir · Nadie tiene a cargo conectar `auditHistory` a la fachada.** Lo informó el desarrollador.
   `audit-log.md:873-880` dice que lo conecta el primer módulo que la usa, con un adaptador porque el
   `shownWith` del catálogo está escrito sobre `AuditView` y la historia trabaja con la acción guardada.
   E2.12 (`E2.md:246-260`) la usa («Reutiliza: `audit-log.history`»), como si ya estuviera, y dice «Código
   común: ninguno», cuando tendría que tocar `modules/audit-log/index.ts`. **Qué hacer:** sumarlo a la
   «Entrega» de E2.12 (o del primer paquete que la use), con el índice de `audit-log` como código común.
   **Corregido** en `571f010`.

## E1a.29 · Quién hizo qué y la cinta en la 1.5 (medio)

Bien hecho: las pruebas de los escenarios de hoy corren también con la 1.5, sin copiarlas, con un conductor
que se cambia en el proyecto `app-v15`; los datos y el montaje pasaron a `scenario-kit.tsx`. El detalle dice
con qué permiso se ve lo tapado (05 · R3.1, R3.2), con su prueba. La vista sigue la maqueta en el resumen, la
tira, los filtros con su rótulo, la lista en columnas, el detalle al costado o en una hoja y la cinta.

Lo que informó el desarrollador y **no es un hallazgo**: **el proyecto nuevo `app-v15`:** está escrito en la
arquitectura («Pasar un módulo hecho a la 1.5», punto 5) y corre dentro de `pnpm test`, con la cobertura.

1. **Corregir · «Otras N» en la cinta del celular es una regla, no algo de la maqueta.** Zócalo 05 · R4.11
   (`rules.md:173-177`) y E63 (`:383-385`) piden, en el celular, las seis personas con más acciones y
   «Otras N», que se abre. El modelo no lo da, ninguna prueba nombra E63, y `audit-log.md:861-863` y T182
   (`roadmap.md`, con `[carlos]`) lo tratan como una diferencia con la maqueta a decidir. No hace falta
   decidir: la regla ya lo dice. **Qué hacer:** pasar esa parte de T182 a `[agente]`, como un paquete con
   el cambio del diseño de 05 y la prueba de E63.
   **Corregido** en `06f90a5`: T182 pasa a `[agente]` con E1a.39, con el cambio del diseño de 05 y la prueba de E63.
2. **Mejora · El resto de T182 tampoco necesita a Carlos.** «Rechazos» es la palabra de la regla (Zócalo
   05 · E35c), así que el modelo está bien y la maqueta («Intentos rechazados») no; «Borró o sacó algo» y las
   fechas como botones son de la maqueta, que ninguna regla contradice, y la maqueta manda sobre el código.
   **Qué hacer:** dejar el primero, hacer los otros dos y sacar T182 de lo que espera a Carlos.
   **Corregido** en `06f90a5`: «Borró o sacó algo» ya está; las fechas como botones van con E1a.39 (cambian el filtro que usan los escenarios de las dos vistas).
3. **Corregir · El modelo ahora toca el DOM.** `modules/audit-log/screen-hooks.ts` mide con
   `getBoundingClientRect`, captura el puntero, recorre `parentElement` y escribe `scrollTop`: otra vista
   (sin HTML) no lo puede usar, y la constitución pide el modelo sin el navegador. El mismo paquete sumó a la
   arquitectura («Pasar un módulo…», punto 6) que los gestos van al modelo, sin un ADR. **Qué hacer:** lo que
   mide y toca el DOM, en `platform/view/` como pieza genérica (el punto más cercano a un toque, subir al
   principio); en el modelo, solo lo puro (`nearest`, `swipeOf`, `nearestMark`, que ya existen); y la
   arquitectura dice eso.
   **Corregido** en `06f90a5` y `241372f`.
4. **Corregir · Decisiones que quedaron en la vista 1.5.** `views/v15/audit-log/Summary.tsx:20-26` decide el
   texto del período y qué número va marcado según el filtro (lo mismo que `views/basic/audit-log/Summary.tsx:27`:
   repetido); `tape/Tape.tsx:49` pasa el día a fecha con `T15:00:00Z` y decide «hoy» (igual en la básica,
   `Tape.tsx:35`); `Filters.tsx:39` valida que «desde» no sea después de «hasta». **Qué hacer:** que el
   modelo los dé resueltos, una vez para las dos vistas.
   **Corregido** en `06f90a5`.

## Para toda la ola

1. **Corregir · Tres paquetes están «Hecho» con parte de su «Terminado cuando» afuera, y el plan no la
   tiene.** E1a.25 y E1a.26 (las capturas en claro y oscuro, tocar Más, el «…» y la tarjeta en un navegador de
   verdad, y cada pantalla por debajo de 40 KB) y E1a.29 (las capturas, y que la pantalla y la cinta se bajen
   al abrir la pestaña). Lo informaron (T176 y T181: la sesión no tenía Docker ni navegador) y dicen que van
   con E1a.34 y E1a.39, pero el «Terminado cuando» de E1a.34 (`E1a.md:1025-1029`) solo nombra T172 y el de
   E1a.39 (`:1140-1147`) no nombra Quién hizo qué. La meta de 40 KB no la mide nadie. **Qué hacer:** sumar
   T176 y T181 a esos «Terminado cuando», con la meta de 40 KB.
   **Corregido** en `571f010`.
2. **Mejora · Archivos que tocaron dos paquetes de la ola sin que el plan los repartiera.**
   `src/app/modules/audit-log/detail-lines.ts`, `texts.ts`, `hidden.test.tsx` y
   `views/basic/audit-log/Pieces.tsx` (E1a.23 y E1a.29, que decía «Código común: ninguno»);
   `src/shared/audit-log/administration.test.ts` (E1a.23 y E1a.24, que además cambió `administration.ts` y
   `users.ts`, del código común de E1a.23); `src/server/routes-permissions.test.ts` (E1a.22 y E1a.24);
   `src/server/modules/users/feature-permissions.test.ts` y `roles/changes.test.ts` (E1a.21 con E1a.22 y con
   E1a.23). Y kits a los que se les cambiaron líneas, no solo sumado: `server/testing/users/administrator.ts`
   y `sign-in/offline-kit.ts` (E1a.21) y `views/basic/audit-log/audit-test-kit.tsx` (E1a.29, 169 líneas).
   `views/v15/frame/Frame/` y `Soon/` no los nombra ningún paquete. No se rompió nada (la suite pasa), pero el
   plan dice que eso lo reparte quien coordina. **Qué hacer:** que el plan de la ola 5 nombre los archivos de
   Quién hizo qué y de Administración que van a tocar E1a.30 a E1a.38.
   **Corregido** en `571f010`.

---

## Lo que decide Carlos

1. **Cómo se ve que se está en el ambiente de pruebas.** La regla dice una cinta de obra amarilla y negra
   alrededor de toda la pantalla, con el cartel «Ambiente de prueba · nada de esto es real»; la maqueta que
   eligió tiene un marco magenta con el mismo cartel, y el programa copió la maqueta. **Recomiendo** la cinta
   amarilla y negra de la regla: se reconoce en cualquier pantalla como «esto no es de verdad», y el magenta
   se confunde con el color que usa el manual para marcar lo que explica. **La desventaja:** es más
   llamativa y no combina con ninguna de las paletas; si prefiere el magenta, hay que cambiar la regla.
   **Decidido y hecho** en `cf29718`: la cinta amarilla y negra.
2. **Quién puede ver qué roles cambian los ajustes, en Administración.** Hoy cualquiera que abre
   Administración sin poder cambiar los ajustes ve arriba qué permiso hace falta y qué roles lo tienen. Desde
   esta ola, saber quién tiene un permiso pide «Ver las personas», y quien no lo tiene ve la línea vacía.
   **Recomiendo** que esa línea siga mostrando a todos solo los nombres de los roles (por ejemplo,
   «Administrador»), nunca los nombres de las personas, que siguen pidiendo «Ver las personas». **La
   desventaja:** cualquiera con sesión sabe qué roles pueden cambiar los ajustes, como hoy; la alternativa,
   no mostrarlos, le deja a un vendedor sin saber a quién pedírselo.
   **Decidido y hecho** en `00157e9`: los nombres de los roles, sin las personas.
3. **Qué pasa si alguien intenta cambiar un ajuste que no puede ver.** Pasa solo si alguien arma el pedido a
   mano, porque la pantalla no lo muestra. Hoy el sistema contesta como si el ajuste no existiera y no lo
   anota. **Recomiendo** contestar igual que hoy, pero anotar el intento en Quién hizo qué como un intento
   rechazado, como cualquier cambio sin permiso. **La desventaja:** una línea más en Quién hizo qué por cada
   intento; sin anotarlo, un intento a propósito no deja rastro.
   **Decidido y hecho** en `efa21ca`: `404`, anotado como `administration.rejected`.

---

## Lo que informaron los desarrolladores

| Paquete | Lo informado | ¿Hallazgo? |
|---|---|---|
| E1a.21 | Sin nadie con el Superadministrador, lo da el arranque, no la migración | No; sí que el rol queda con dos permisos (E1a.21, 1, Bloquea) |
| E1a.21 | El primer Administrador es la persona más vieja que nadie autorizó | No: solo el comando de la instalación deja `authorized_by` nulo |
| E1a.21 | Un rol del negocio con el nombre de un fijo queda como «(anterior)» | No: no borra nada y está escrito; solo en el ambiente de pruebas |
| E1a.21 | E1a.31 tiene que pasar `bootRoles` a `server/assembly/boot.ts` | No: lo dice la «Entrega» de E1a.31 |
| E1a.21 | Dos textos quedan para T183 | No; Mejora (E1a.21, 4): T183 nombra E1a.34 y es E1a.39 |
| E1a.21 | Tocó `offline-kit.ts`, `administrator.ts`, `users/index.ts` y pruebas de otros | No: lo obligó borrar `system`; va en «Para toda la ola», 2 |
| E1a.22 | T177: Administración y Quién hizo qué piden `holders` sin `users.view` | Sí: Quién hizo qué, Corregir sin Carlos (E1a.22, 1); Administración, Corregir y Carlos 2 |
| E1a.23 | 07 · E28 contradice 07 · R4.1 y 05 · R3.1 | Sí, Corregir (E1a.23, 1), sin Carlos: el escenario quedó de antes |
| E1a.23 | Los roles con «Ver costos» heredado lo conservan | No: lo tildado se conserva; está en `users.md` § 25.9 |
| E1a.23 | La nota de un proveedor va con sus valores en `suppliers.changed` | Sí, Corregir (E1a.23, 2) |
| E1a.23 | El agente eligió la etiqueta «Importe tapado…» | Mejora (E1a.23, 3): tiene que decir el permiso |
| E1a.23 | Tocó `assembly/permissions.ts`, la ruta, el modelo y la vista básica | No: código común y «Leer»; el cruce con E1a.29, «Para toda la ola», 2 |
| E1a.24 | T180: `404` sin anotar a quien no ve el ajuste; `403` anotado a quien lo ve | Sí, Corregir (E1a.24, 3) y Carlos 3 |
| E1a.24 | El 409 sigue siendo `confirm-prices` | No: lo dice `administration.md` § 13.3 |
| E1a.24 | El logo en WebP de 600 px (T179) | No: está escrito en el diseño y T179 cuida el PDF |
| E1a.24 | T178: el tope de descuento | No: la regla es la misma con otro ajuste |
| E1a.25/26 | La cinta: la regla dice amarilla y negra, la maqueta magenta | Sí, Corregir (E1a.26, 3) y Carlos 1 |
| E1a.25/26 | «Zócalo 00 · E148» es 14 · E148 | Mejora (E1a.26, 6): el plan sigue diciendo lo otro |
| E1a.25/26 | El favicon no es `isotype-small.svg` | Sí, Corregir (E1a.25, 2) |
| E1a.25/26 | Lo pendiente y el vínculo quedaron vacíos | No: lo pide el «Ojo» |
| E1a.25/26 | Tocó `Frame/`, `Soon/`, `kit.tsx`, `testing-manifest.test.ts` y los íconos | No; `Frame/` y `Soon/` sin dueño en el plan, «Para toda la ola», 2 |
| E1a.27 | `mobile-data.md`: una fila aprobada pasó a «Solo la computadora» | Mejora (E1a.27, 1): menos datos, pero hay que decírselo a Carlos |
| E1a.27 | `platform/device/by-person.ts` es nuevo (T175) | No |
| E1a.28/29 | Un proyecto nuevo de Vitest, `app-v15` | No: está en la arquitectura y corre en `pnpm test` |
| E1a.28/29 | Lógica común al modelo (`screen-hooks.ts`, `screen-props.ts`) | Sí en parte, Corregir (E1a.29, 3): el modelo toca el DOM |
| E1a.28/29 | T182: lo que la maqueta muestra y el modelo no da | Sí, sin Carlos: «Otras N» es regla (E1a.29, 1); lo demás, Mejora (E1a.29, 2) |
| E1a.28/29 | `auditHistory` no está conectado a la fachada | Sí, Corregir (E1a.28, 1): el paquete que la usa no lo tiene |

---

## Resumen

| Paquete | Esfuerzo | Bloquea | Corregir | Mejora |
|---|---|---|---|---|
| E1a.21 · Los roles fijos y el armado compartido | alto | 1 | 1 | 3 |
| E1a.22 · Los permisos nuevos de las rutas de Usuarios | medio | 0 | 3 | 2 |
| E1a.23 · «Ver quién hizo qué» sin «Ver costos» | alto | 0 | 2 | 1 |
| E1a.24 · El servidor de los ajustes de todos | medio | 2 | 1 | 2 |
| E1a.25 · El marco: el menú, la cabecera y Más | medio | 0 | 3 | 4 |
| E1a.26 · El marco: la conexión, los avisos y «Sin permiso» | medio | 2 | 3 | 1 |
| E1a.27 · Los atajos elegidos, en la aplicación | medio | 0 | 0 | 1 |
| E1a.28 · La historia de un dato | medio | 0 | 1 | 0 |
| E1a.29 · Quién hizo qué y la cinta en la 1.5 | medio | 0 | 3 | 1 |
| Para toda la ola | | 0 | 1 | 1 |
| **Total** | | **5** | **18** | **16** |

**Para la calibración.** Tres de los cinco que bloquean son mecánicos y los ve `pnpm check` (lint dos veces y
una rama sin cubrir). Los otros dos no los ve ningún control, y son de los que más importan: los dos pasan
cuando lo nuevo se encuentra con lo que ya había (una base que ya corrió el arranque viejo, una pantalla de
la vista de hoy que recibe una respuesta más chica), y las pruebas del paquete arman su mundo desde cero.
Conviene que cada paquete que cambia la forma de una respuesta o una migración pruebe también «lo de antes».
El paquete `alto` de roles tuvo el defecto más serio, así que el esfuerzo no lo evita; sí lo evitaría que el
«Terminado cuando» de una migración diga «con una base como la de hoy». Lo de la vista se repite de la ola 3:
decisiones que quedaron en la vista y diferencias con la maqueta (el ancho minimizado, el favicon, la cinta).
Y tres paquetes se cerraron sin las capturas que pedía su «Terminado cuando», con lo que falta anotado en
tareas que ningún paquete tiene todavía.
