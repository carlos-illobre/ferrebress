# E1b · Lo hecho, en la 1.5

**Qué deja:** todo lo que ya se usa hoy (entrar, Usuarios, el vínculo con el celular, Configuración,
Quién hizo qué, Administración, el catálogo con el código de barras y las fotos, las listas de precios y
entrar sin conexión) con la cara nueva, la de la maqueta 1.5, en la computadora y en el celular, en claro
y en oscuro, con las cuatro paletas. Lo que la 1.5 deja «para vos» pasa a ser permiso: el espejo
(«Espejo»), los colores, las animaciones, la hora y el nombre del dispositivo («Configuración completa»).
A los proveedores se les carga el CUIT. Anomalías pasa a la 1.5, con los tipos que suma cada módulo y su
acción a un toque. Llegan los documentos de toda la aplicación: el PDF, el enlace que vence para mandarlo y la
hoja para mandarlo por WhatsApp. Al terminar hay una sola aplicación: la de antes se borra.

**Depende de:** E1a (el marco, las piezas del kit, los registros, el armado, el catálogo de permisos con
`Need` y el paso `reauth`).

**Hito:** H2 · Todo lo hecho en la 1.5 (lo cierra E1b; ver [los hitos](README.md#los-hitos)).

**Lo que ya está hecho y no se repite:** `sign-in` tareas 1 a 10 y `device-settings` tareas 1 a 6 son
la construcción de la etapa a de esos módulos y están en el código; de los dos, la tabla del diseño
(`design-plan.md`, «Cada tarea, en su entrega») deja en esta entrega lo que falta: `sign-in` 11 a 13 y
`device-settings` 7 a 11. Las pantallas en la 1.5 de Usuarios (`users` tarea 16), Quién hizo qué
(`audit-log` tarea 5), Administración (`administration` tarea 3) y los atajos (`keyboard-shortcuts`
tareas 3, 7 y 8) están en E1a; Anomalías (`anomalies` tareas 1 a 7, sin la función para una IA), acá.

| Paquete | Qué hace | Ola | Depende de | Estado | Esfuerzo |
|---|---|---|---|---|---|
| E1b.01 | Los permisos de lo hecho: catálogo, listas, «Espejo» y «Configuración completa» | 1 | E1a.07, E1a.13 | Libre | medio |
| E1b.02 | Lo que vende la entrada, desde el armado | 1 | E1a.08, E1a.09, E1a.35 | Libre | medio |
| E1b.03 | El lector y la foto para la computadora en el marco 1.5 | 1 | E1a.08, E1a.09, E1a.25, E1a.26, E1a.62, E1a.63 | Libre | medio |
| E1b.04 | Las paletas | 1 | E1a.04, E1a.25 | Libre | medio |
| E1b.05 | Las teclas en el texto del manual | 1 | E1a.38 | Libre | medio |
| E1b.06 | La entrada en la 1.5, con entrar sin conexión | 2 | E1b.02; E1a.08, E1a.09, E1a.25, E1a.61, E1a.64 | Libre | medio |
| E1b.07 | La puerta del espejo | 2 | E1b.01 | Libre | alto |
| E1b.08 | «Configuración completa»: lo que vale, el recibo y el nombre | 2 | E1b.01, E1b.04 | Libre | medio |
| E1b.09 | El catálogo: cambiar la unidad avisa y la ficha ofrece su lugar | 2 | E1b.01; E1a.16, E1a.31 | Libre | medio |
| E1b.10 | Los proveedores: el CUIT, el alta al recibir y los descuentos sin orden | 2 | E1b.01 | Libre | medio |
| E1b.11 | Un lector sin proveedor, en Lectores | 2 | E1b.01 | Libre | medio |
| E1b.12 | El manual en la 1.5 | 2 | E1b.05; E1a.17, E1a.25, E1a.62, E1a.63, E1a.66 | Libre | medio |
| E1b.13 | El indicador del vínculo en la 1.5 | 3 | E1b.07; E1a.17, E1a.26, E1a.62, E1a.63 | Libre | medio |
| E1b.14 | Las secciones de Configuración y «Trabajar sin conexión» | 3 | E1b.08; E1a.16 | Libre | medio |
| E1b.15 | La fachada de las listas y el lugar del proveedor | 3 | E1b.10 | Libre | medio |
| E1b.16 | Productos en la 1.5 | 2 | E1b.01, E1b.03; E1a.08, E1a.09, E1a.25, E1a.62, E1a.63, E1a.68 | Libre | medio |
| E1b.17 | La ficha del producto en la 1.5 | 3 | E1b.03, E1b.09, E1b.16, E1a.62, E1a.63, E1a.68 | Libre | medio |
| E1b.18 | Configuración en la 1.5 | 4 | E1b.06, E1b.14; E1a.17, E1a.25, E1a.40, E1a.62, E1a.63, E1a.65 | Libre | medio |
| E1b.19 | Listas y subir una lista en la 1.5 | 4 | E1b.10, E1b.11, E1b.15; E1a.08, E1a.09, E1a.25, E1a.62, E1a.63, E1a.69 | Libre | medio |
| E1b.20 | Ver qué cambia y aplicar, en la 1.5 | 4 | E1b.10, E1b.11, E1b.15, E1a.62, E1a.63, E1a.69 | Libre | medio |
| E1b.21 | El proveedor, Archivos de listas y Lectores en la 1.5 | 4 | E1b.10, E1b.11, E1b.15; E1a.32, E1a.62, E1a.63, E1a.67 | Libre | medio |
| E1b.22 | Una sola vista: se borra `views/basic/` | 5 | E1b.06, E1b.12, E1b.13, E1b.17 a E1b.21, E1b.29; E1a.20, E1a.25, E1a.26, E1a.29, E1a.32, E1a.33, E1a.37, E1a.39, E1a.40, E1a.46, E1a.54 a E1a.58 | Libre | medio |
| E1b.23 | Los documentos: el registro y el PDF cerrado | 1 | E1a.24, E1a.31 | Libre | alto |
| E1b.24 | Los documentos en el servidor: el enlace, las rutas y las planillas | 3 | E1b.09, E1b.23; E1a.06, E1a.24, E1a.40 | Libre | alto |
| E1b.25 | La hoja para mandar por WhatsApp | 4 | E1b.24; E1a.08, E1a.09, E1a.61, E1a.64 | Libre | medio |
| E1b.26 | El registro de los tipos de anomalía | 1 | E1a.10, E1a.21 | Libre | medio |
| E1b.27 | Anomalías: el servidor | 2 | E1b.26 | Libre | medio |
| E1b.28 | Anomalías: la aplicación | 3 | E1b.26, E1b.27 | Libre | medio |
| E1b.29 | Anomalías: la vista 1.5 | 4 | E1b.28; E1a.08, E1a.09, E1a.12, E1a.16, E1a.17, E1a.62, E1a.63, E1a.67 | Libre | medio |
| E1b.30 | El cierre de la entrega | 6 | Todos los anteriores | Libre | alto |

La ruta más larga dentro de la entrega (6 olas): E1b.01 → E1b.08 → E1b.14 → E1b.18 → E1b.22 → E1b.30.

**Lo que se mudó:** E1b.23 a E1b.25 (los documentos) llegaron de E7.01 a E7.03, y E1b.26 a E1b.29 (Anomalías)
de E2.01, E2.03, E2.06 y E2.08; el cierre es E1b.30.

---

### E1b.01 · Los permisos de lo hecho: catálogo, listas, «Espejo» y «Configuración completa»

- **Diseño:** `catalog.md` § 13, tarea 1, sin la auditoría (el `shownWith` de `catalog` y `price-lists` lo
  pone E1a.23); `price-lists.md` § 14, tarea 1, parte a: el `need` de cada ruta (los ajustes los muda E1a.14;
  los tipos de anomalía van en E1b.26; las pantallas de Administración, en E1b.21); de `device-link.md` §
  23.8, tarea 15, y de `device-settings.md` § 13.8, tarea 8, que «Espejo» y «Configuración completa» lleguen a
  los roles. Los permisos de todos estos módulos ya los declaró E1a.07 en el catálogo: acá se usan, no se
  declaran de nuevo.
- **Depende de:** de otras entregas, E1a.07 (el catálogo de permisos con `Need` y
  `src/shared/assembly/permissions.ts`) y E1a.13 (el código pregunta con `permissions.require`).
- **Ola:** 1 (va a la vez que E1b.02 a E1b.05, E1b.23 y E1b.26).
- **Código común:** toma, en `src/app/assembly/menu.ts`, la parte Catálogo, y nadie más la toca mientras dure.
  Los archivos de `src/shared/contracts/permissions/` son de E1a.07: si falta un permiso, se para y se corrige
  allá.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/07-catalog/summary.md`; `rules.md` § 4 y § 17, y E162.
     `docs/chapters/08-price-lists/summary.md`; `rules.md` R1.2. `docs/chapters/02-users/rules.md` R9.2 y
     R9.5.
  2. `docs/technical/architecture.md`, «Los permisos de rol» entero (el catálogo, `Need`, «Cómo se
     pregunta») y «Los registros» (la fila Permisos y la de Menú).
  3. `docs/technical/modules/catalog.md` § 13, «Los permisos y los registros»; `price-lists.md` § 14, «Los
     registros»; `device-link.md` § 23.2; `device-settings.md` § 13.2.
  4. ADR-027 (los permisos de rol), ADR-028 (el contrato de un módulo).
  5. `docs/project/glossary.md`, «Catálogo» y «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `PermissionDef` y el armado de E1a; `permissions.require(need)`
     (`src/server/platform/permissions.ts`); la prueba que recorre las rutas y falla si alguna no declara su
     `need` (hoy `routes-permissions.test.ts`).
- **Entrega:** los permisos del catálogo y de las listas aparecen en Roles con su grupo, su explicación y
  lo que incluyen, como hoy; «Espejo» y «Configuración completa» aparecen en el grupo Configuración, y el
  Superadministrador y el Administrador los reciben al arrancar. La parte Catálogo del menú muestra
  Productos y Listas, cada una con su permiso.
- **Terminado cuando:** la prueba del catálogo cerrado coincide con la tabla de la arquitectura en las filas
  de Catálogo y de Configuración; cada ruta de `catalog` y `price-lists` declara su `need` (la prueba de
  rutas, cerrada por defecto); 07 · E162 en lo que toca a esta entrega (Productos · Listas; Ítems libres llega
  con E5 y Duplicados con la etapa c); el arranque suma los permisos nuevos al Superadministrador y al
  Administrador y no a Vendedor (02 · E88 (en parte), ya escrita por E1a, en verde con estos); `pnpm check`.
- **Ojo:**
  - Los identificadores que ya existen (`price-lists.costs`, `.suppliers`, `.load`, `catalog.margins`,
    `catalog.products`) no cambian: los roles guardados siguen valiendo.
  - `.ai-chat`, `.ai-readers` (que incluye `ai.use`), `.formats`, `.own`, `.dollars` y `catalog.merge`
    ya están en el catálogo de E1a.07, aunque sus pantallas lleguen después de E9.
  - `device-link.mirror` y `device-settings.full` llevan la marca `personal` (grupo Configuración).

### E1b.02 · Lo que vende la entrada, desde el armado

- **Diseño:** `sign-in.md` § 18.5, tarea 11.
- **Depende de:** de otras entregas, E1a.35 (`src/app/assembly/`) y E1a.08 y E1a.09 (las piezas del kit).
- **Ola:** 1 (va a la vez que E1b.01, E1b.03 a E1b.05, E1b.23 y E1b.26).
- **Código común:** toma `src/app/assembly/landing.ts`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/01-sign-in/summary.md`; `rules.md` R7.1 y E38; `screens.md`, pantalla 1.
  2. `docs/technical/modules/sign-in.md` § 18.2 y § 18.4 («Ofrezco»); `assembly.md` § 3.3.
  3. ADR-026, ADR-028 (lo genérico no nombra a la ferretería).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/sign-in/` y `phone/sign-in/` (la promesa, las
     funcionalidades, las características con su «?», la muestra vendiendo); las notas de `design-notes.md`,
     «La entrada sobre la actual (la elegida)».
  6. Reutiliza: las piezas `help/`, `payment-method/` y `amount/` del kit para la muestra.
- **Entrega:** la entrada de la computadora muestra la promesa, las tres funcionalidades, las tres
  características con su «?» y una venta de muestra con los medios de pago, el total y «Cobrar»; nada
  de eso pide algo al servidor.
- **Terminado cuando:** 01 · E38 (la promesa y la muestra, con `provideLanding` de mentira y con el de la
  ferretería); el módulo `sign-in` no importa nada de `src/app/assembly/` (el control de lo genérico);
  la foto del local y la muestra se bajan después del primer dibujo y la entrada sigue dentro de los
  256 KB de `pnpm boot`; `pnpm check`.
- **Ojo:** la muestra tiene datos fijos de la ferretería: no lee el negocio ni la sesión. El lugar de la
  foto y de la muestra queda reservado desde el primer dibujo, así nada salta al llegar.

### E1b.03 · El lector y la foto para la computadora en el marco 1.5

- **Diseño:** `catalog-barcode.md` § 13, primer punto, la parte del marco y de las piezas (`Camera.tsx` a
  `views/v15/ui/`, `Scanner.tsx` a `views/v15/frame/`); `catalog-photo-request.md` § 15, primer punto
  (`PhotoRequest.tsx` a `views/v15/frame/`, `PhotoPick.tsx` a `views/v15/ui/`); `device-link.md` § 23.8, tarea
  17, en lo que es del catálogo (el lector de corrido y la foto de 5 MB por el servidor); `catalog-photo.md` §
  14, tareas 6 (la foto con caché `immutable`, F5) y 7 (achicarla antes de subir, M10).
- **Depende de:** de otras entregas, E1a.25 y E1a.26 (la vista del marco 1.5) y E1a.08 y E1a.09 (las piezas
  del kit); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora) y E1a.63 (el del celular).
- **Ola:** 1 (va a la vez que E1b.01, E1b.02, E1b.04, E1b.05, E1b.23 y E1b.26).
- **Código común:** toma `src/app/views/v15/ui/camera/` y `src/app/views/v15/ui/photo-pick/`, y en
  `views/v15/frame/` los archivos `Scanner.tsx` y `PhotoRequest.tsx`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/03-device-link/rules.md` R9.1, R9.2, R10.3, E61 y E68.
  2. `docs/technical/architecture.md`, «Un módulo de la aplicación», los párrafos del lector y de la foto
     para la computadora.
  3. `docs/technical/modules/catalog-barcode.md` § 5 («La cámara», «El pedido», «Las vistas») y § 13;
     `catalog-photo-request.md` § 4 («Qué ve cada lado»), § 6 y § 15; `device-link.md` § 23.5.
  4. ADR-026.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Maqueta: el lector del kit (`common/frame.js`, `FB.scanner`) y la foto para la computadora en
     `desktop/products/` y `phone/products/`.
  7. Reutiliza: `platform/scanner/`, `platform/camera/`, `platform/photo-request/` (su `view.ts`) y
     `platform/images/shrink.ts`; las piezas `sheet/`, `dialog/` y `progress-wait/` del kit.
  8. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). «Escanear» abre la hoja del lector con la cara nueva, en el celular y en la computadora;
  la computadora que pide una foto muestra su franja y el celular la hoja para sacarla o elegirla.
- **Terminado cuando:** 03 · E61 y E68 en verde sobre la 1.5; las capturas del lector y del pedido de foto en
  la computadora y el celular, en claro y en oscuro; las pruebas de captura de `photo-request` y del lector
  pasan con `?view=v15`; la foto se sirve con `Cache-Control: immutable` y su dirección cambia si cambia la
  foto (F5); una foto de 12 MP sube achicada, a menos de 500 KB (M10); `pnpm check`.
- **Ojo:** la cámara se apaga al cerrar la hoja y al ocultarse la pestaña (03 · R9.2; catalog-barcode,
  «Lo que decidió Carlos», 10); la hoja no tiene lógica: lo que muestra sale de `view.ts`.

### E1b.04 · Las paletas

- **Diseño:** `device-settings.md` § 11, tarea 7 (§ 12, los colores).
- **Depende de:** de otras entregas, E1a.04 (los tokens de `views/v15/styles/` y las hojas de las paletas) y
  E1a.25 (el sol y la luna).
- **Ola:** 1 (va a la vez que E1b.01 a E1b.03, E1b.05, E1b.23 y E1b.26).
- **Código común:** toma `src/app/platform/appearance/palette.ts`, `src/app/views/v15/mockup/common/palettes/`, la hoja de
  impresión neutra y el guion que pone las marcas antes de dibujar.
- **Esfuerzo:** medio.
- **Leer:**
  1. 04 · R11 y 00 · R11.5, R11.8, R11.9; 00 ·
     R11.10.
  2. `docs/technical/architecture.md`, «Un módulo de la aplicación», el párrafo de las paletas, y «Las
     paletas, el modo oscuro y los «Para vos»».
  3. `docs/technical/modules/device-settings.md` § 12.
  4. ADR-026.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Maqueta: `docs/design/mockups/v15/common/palettes/`, `common/palette.css`, `theme-dark.css`;
     `design-notes.md`, «Las paletas en prueba»; el renglón «Colores» en `desktop/device-settings/` y
     `phone/device-settings/`.
  7. Reutiliza: la pieza `palette-pick/`; el fundido del modo (`platform/motion.ts`); `platform/store.ts`.
- **Entrega:** se puede elegir entre Lavanda, Arcilla, Acero y Bosque, en claro y en oscuro; la entrada
  abre con la paleta elegida sin parpadear y sin red; lo impreso sale siempre neutro.
- **Terminado cuando:** 00 · E84 (elegir la paleta y que se recuerde; salió de E1a.34); las pruebas de
  `platform/appearance/palette.ts` (un valor que no es de la lista vale como Lavanda; la marca solo con otra
  paleta); la prueba de captura del renglón «Colores» y de la entrada con
  cada paleta en claro y en oscuro; la impresión igual con las cuatro; cero pedidos, el cambio dentro de
  un cuadro y las tres hojas dentro del tope de `pnpm boot`; `pnpm check`.
- **Ojo:** las hojas redefinen solo colores, con más especificidad que `:root` y que el modo
  (`[data-palette="x"][data-theme="dark"]`); un halo o una sombra sale con `color-mix()` sobre su
  variable. La paleta no se espeja ni va al servidor.

### E1b.05 · Las teclas en el texto del manual

- **Diseño:** `manual.md` § 12.7, tareas 9 y 10.
- **Depende de:** de otras entregas, E1a.38 (`keysInText` y `loadDefaultKeys()`).
- **Ola:** 1 (va a la vez que E1b.01 a E1b.04, E1b.23 y E1b.26).
- **Código común:** ninguno (toca `tools/manual/` y `src/app/modules/manual/`).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` E53; 21 · R6.2, E44 a E46.
  2. `docs/technical/modules/manual.md` § 2 («Un capítulo», «Cómo se arma»), § 5 («El buscador») y § 12.3.
  3. `docs/technical/modules/keyboard-shortcuts.md` § 7.4.
  4. ADR-041 (las teclas en los textos).
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `keysInText` y `loadDefaultKeys()` de `keyboard-shortcuts`; el buscador de hoy
     (`modules/manual/search.ts`).
- **Entrega:** el manual nombra las teclas que tiene cada persona, y sin «Atajos de teclado» no nombra
  ninguna; el buscador encuentra por lo que se lee.
- **Terminado cuando:** 21 · E44 a E46 (en parte) y 00 · E53; el lector de `tools/manual/` frena una
  marca rota; buscar sigue en menos de 5 ms (`manual.md` § 9); `pnpm check`.
- **Ojo:** `keysInText` no evalúa nada y escapa lo que inserta; solo acepta comandos que existen
  (`manual.md` § 12.5).

### E1b.06 · La entrada en la 1.5, con entrar sin conexión

- **Diseño:** `sign-in.md` § 18.5, tareas 12 y 13; `offline.md` § 13, tarea 8, la parte de la entrada
  (los estados sin conexión de la entrada del celular).
- **Depende de:** E1b.02; de otras entregas, E1a.08 y E1a.09 (las piezas del kit) y E1a.25 (el sol y la luna);
  de la biblioteca de la 1.5, E1a.61 (las capas) y E1a.64 (los campos).
- **Ola:** 2 (va a la vez que E1b.07 a E1b.12, E1b.16 y E1b.27).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/01-sign-in/summary.md`; `screens.md`, pantallas 1, 1b y 1c. 01 · R8.2, E50 y E51.
     `docs/chapters/15-offline/summary.md`; `screens.md`, fila 1.
  2. `docs/technical/modules/sign-in.md` § 10 y § 18.2 y 18.3; `offline.md` § 7 y § 13.
  3. ADR-026, ADR-019 (la vista solo dibuja).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/sign-in/` y `phone/sign-in/`, con sus estados (los avisos,
     «Entrando», Google cargando, «Sin conexión, con la huella», «No se pudo confirmar»).
  6. Reutiliza: los modelos de hoy (`useSignIn`, `entrance.ts`, `useOfflineEntry`), las piezas `help/`,
     `sheet/` y `button/` del kit; las capturas de `tests/screens/entrance.spec.ts` y `offline.spec.ts`.
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). La entrada con la cara nueva en la computadora (el QR, Google, la promesa, la muestra) y
  en el celular (Google, la huella, escanear), con sus hojas y «Entrando»; sin internet, el celular
  entra con la huella solo si la persona tiene «Trabajar sin conexión», y si no, dice que hace falta
  internet y entra solo al volver.
- **Terminado cuando:** 01 · E38 (en parte) en la captura de la computadora; 01 · E50 y E51 con y sin
  `offline.work`; las capturas de la entrada en la computadora y el celular, en claro y en oscuro, con sus
  estados; las de punta a punta de entrar (`google`, `passkey`, `qr`) corren una vez con `?view=v15`, en
  claro; la entrada dentro de los 256 KB de `pnpm boot`; `pnpm check`.
- **Ojo:**
  - Sin atajos en la entrada (21 · R1.5): Alt O tampoco; el sol y la luna sí.
  - La maqueta elegida es `sign-in/`; `sign-in-landing/` no se eligió (01, `screens.md`).
  - Lo de entrar sin conexión se prueba donde vive hoy (`sign-in/offline/`): mudarlo al módulo `offline`
    es de la etapa b (`offline-b.md`, tarea 2), después de E9.

### E1b.07 · La puerta del espejo

- **Diseño:** `device-link.md` § 23.8, tarea 15, sin la declaración del permiso (E1b.01).
- **Depende de:** E1b.01.
- **Ola:** 2 (va a la vez que E1b.06, E1b.08 a E1b.12, E1b.16 y E1b.27).
- **Código común:** toma `src/app/platform/mirror/`.
- **Esfuerzo:** alto: la puerta del espejo: sacar un permiso corta lo que llega.
- **Leer:**
  1. `docs/chapters/03-device-link/summary.md`; `rules.md` R11.1 a R11.3, E72 a E74 y E77.
  2. `docs/technical/architecture.md`, «Un módulo de la aplicación», el párrafo de los valores con nombre
     (`mirrorByOwner`), y «Cómo se pregunta», la fila «Una capa entera».
  3. `docs/technical/modules/device-link.md` § 5.1, § 5.2, § 14.1 y § 23.2.
  4. ADR-020 (capas enchufables), ADR-017 (el canal y el espejo), ADR-027.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `use-mirrored.ts`, `query.ts` y `by-owner.ts` de `platform/mirror/`; `runtime.ts` de
     `device-link`; `can()` de `src/shared/contracts/can.ts`; la huella `p` que ya vigila
     `sign-in/permissions-watch.ts`.
- **Entrega:** sin «Espejo», el celular y la computadora siguen vinculados (el indicador, el lector y la
  foto andan) pero cada uno queda en su pantalla; con el permiso, se espejan como hoy.
- **Terminado cuando:** 03 · E72 a E74 y E77; una unitaria con la puerta cerrada:
  `useMirrored` se porta como `useState`, `mirrorByOwner` sigue y `runtime.ts` descarta lo que llega;
  las metas de `device-link.md` § 18 no cambian (`pnpm check` con su prueba de bytes); `pnpm check`.
- **Ojo:** el protocolo no cambia: quien tiene la puerta cerrada descarta lo que llega, así sacar el
  permiso no depende de que el otro se entere primero (§ 23.6). El lector y la foto no pasan por la
  puerta.

### E1b.08 · «Configuración completa»: lo que vale, el recibo y el nombre

- **Diseño:** `device-settings.md` § 13.8, tarea 8, sin la declaración del permiso (E1b.01);
  `device-settings-b.md` § 13.4, tareas 7 y 8.
- **Depende de:** E1b.01 y E1b.04.
- **Ola:** 2 (va a la vez que E1b.06, E1b.07, E1b.09 a E1b.12, E1b.16 y E1b.27).
- **Código común:** ninguno nuevo: escribe `palette-on`, que lee el guion que dejó E1b.04 (un renglón en
  ese guion, sin tocar `platform/appearance/palette.ts`).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/04-device-settings/rules.md` R12.1 a R12.5, E77, E78 y E80; 02 · E99; `docs/chapters/02-users/rules.md` R9.2 y R9.5.
  2. `docs/technical/architecture.md`, «Las paletas, el modo oscuro y los «Para vos»».
  3. `docs/technical/modules/device-settings.md` § 5, § 13.2 y § 13.3; `device-settings-b.md` § 3, § 7, §
     13.2, § 13.3 y § 13.5.
  4. ADR-027 (`effective`).
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `watchPreferences` y `preferences.ts` de `modules/device-settings/`; `permissions.require`
     en la ruta del nombre; `can()`.
- **Entrega:** sin «Configuración completa» la aplicación se ve en Lavanda, con las animaciones del
  sistema y la hora en 24 horas, sin perder lo elegido; con el permiso vuelve lo elegido sin recargar.
  «Se me perdió» corta igual con o sin el permiso: sin él, muestra una línea; con él, el recibo. Poner o
  cambiar el nombre del dispositivo pide el permiso; el nombre se ve siempre.
- **Terminado cuando:** 04 · E77, E78, 02 · E99 y 04 · E80; `effective` con su unitaria; `POST
  /api/me/device-name` sin el permiso da `403`; `palette-on` lo escribe la última persona que entró y el
  guion pone Lavanda sin él; cero pedidos nuevos; `pnpm check`.
- **Ojo:** lo elegido no se borra nunca al perder el permiso (02 · R9.5). El nombre del dispositivo se ve
  siempre (lo decidió Carlos, `device-settings-b.md` § 13.5). `palette-on` es solo estético: no protege
  nada.

### E1b.09 · El catálogo: cambiar la unidad avisa y la ficha ofrece su lugar

- **Diseño:** `catalog.md` § 13, tareas 3 y 4.
- **Depende de:** E1b.01; de otras entregas, E1a.16 (los lugares con nombre) y E1a.31
  (`src/server/assembly/modules.ts`).
- **Ola:** 2 (va a la vez que E1b.06 a E1b.08, E1b.10 a E1b.12, E1b.16 y E1b.27).
- **Código común:** toma, en `src/server/assembly/modules.ts`, los puertos del catálogo.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/07-catalog/rules.md` R1.4 y § 9; `docs/chapters/09-stock/rules.md` R9.1 y E86 (lo que
     toca al catálogo).
  2. `docs/technical/architecture.md`, «Los eventos» (`catalog.unit-changed`), «Los puertos» (`StockReader`,
     `SupplierItems`) y «Los lugares con nombre».
  3. `docs/technical/modules/catalog.md` § 13, «Los eventos, los puertos y los lugares», y § 14; `frame.md`
     § 7.12.
  4. ADR-028 (puertos hacia adelante, eventos).
  5. `docs/project/glossary.md`, «Catálogo» y «Compras y stock» (cómo se nombra cada palabra).
  6. Reutiliza: `events.transaction` (`src/server/platform/events.ts`); `registerSlot` y `useSlotCards` del
     marco.
- **Entrega:** cambiar la unidad de un producto, y su «Deshacer», avisan a quien lo necesite (lo
  escucha Stock desde E2). La ficha del producto tiene su lugar para que otros pongan su tarjeta; sin
  nadie que la llene, se ve como hoy.
- **Terminado cuando:** el evento sale al confirmar el cambio y, al revés, con «Deshacer» (el lado del
  catálogo de 09 · E86); con los puertos de reemplazo la lista no tiene columna de stock y la ficha no
  muestra proveedores; el arranque falla si un puerto queda sin llenar; el modelo de la ficha da
  `slots.cards('catalog.product-sheet', productId)`; un cambio de unidad sigue en menos de 100 ms y 4
  consultas (Catálogo, revisión de performance); `pnpm check`.
- **Ojo:** el evento no lleva factor: nada se convierte (`catalog.md` § 14). El valor de reemplazo de un
  puerto que decide si se puede unir es «no se puede», nunca «no hay nada» (arquitectura, «Los
  puertos»). Llenar `StockReader` es de E2.

### E1b.10 · Los proveedores: el CUIT, el alta al recibir y los descuentos sin orden

- **Diseño:** `price-lists.md` § 14, tarea 2, con la migración `006-supplier-tax-id` (`price-lists-c.md` § 2)
  y `src/shared/tax-id/`, de las que es dueña.
- **Depende de:** E1b.01.
- **Ola:** 2 (va a la vez que E1b.06 a E1b.09, E1b.11, E1b.12, E1b.16 y E1b.27).
- **Código común:** crea y toma `src/shared/tax-id/` (el CUIT con su dígito verificador y el DNI, que nombra
  la arquitectura en «El código»), y nadie más lo toca mientras dure. Clientes (E4.01) y la factura lo
  reutilizan.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/08-price-lists/summary.md`; `rules.md` R1.7, R2.1, R2.2, R3.2, E164, E169 y E193.
  2. `docs/technical/modules/price-lists.md` § 2 (`price_lists.suppliers`), § 3 («Los proveedores»), § 10 y
     § 14, «Los proveedores».
  3. ADR-018 (los tipos de las tablas después de la migración).
  4. `docs/project/glossary.md`, «Catálogo» (cómo se nombra cada palabra).
  5. Maqueta: el proveedor en `docs/design/mockups/v15/desktop/supplier/` y `phone/supplier/`.
  6. Reutiliza: `guards.readBody` con su esquema; `suppliers/` del servidor de `price-lists`.
- **Entrega:** a un proveedor se le carga el CUIT (11 números); quien recibe mercadería puede dar de alta
  un proveedor con su nombre; los descuentos dan el mismo costo en cualquier orden y ya no se mueven.
- **Terminado cuando:** 08 · E164, E169 y E193; la migración con el índice para buscar por CUIT y `pnpm
  db:types`; `422 tax-id-invalid` en el lugar con otra cantidad o con letras, con la regla de
  `src/shared/tax-id/` y sus pruebas (el dígito verificador, el DNI); la capa de datos al 100 %; `pnpm check`.
- **Ojo:** el CUIT se guarda sin guiones ni espacios. `suppliers.create` recibe el `Actor` de quien
  recibe y queda en Quién hizo qué. Se sacan el orden guardado y mover con Alt ↑ ↓ (§ 9), también del
  modelo y de sus atajos.

### E1b.11 · Un lector sin proveedor, en Lectores

- **Diseño:** `price-lists.md` § 14, tarea 4.
- **Depende de:** E1b.01.
- **Ola:** 2 (va a la vez que E1b.06 a E1b.10, E1b.12, E1b.16 y E1b.27).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/08-price-lists/rules.md` E178 y lo de Lectores (`screens.md`, pantalla 5).
  2. `docs/technical/modules/price-lists.md` § 3 («Los lectores»), § 4 y § 14, «Los proveedores» (el último
     punto).
  3. ADR-021 (leer las listas).
  4. `docs/project/glossary.md`, «Catálogo» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/readers/` y `phone/readers/` (su «Otras cosas»).
  6. Reutiliza: la prueba de un lector con sus planillas de hoy; la acción con nombre para el «…». Dónde
     están: `src/server/modules/price-lists/readers/` (los lectores y sus pruebas con planillas) y
     `src/app/views/v15/ui/dots/` (el «…» con la acción con nombre).
- **Entrega:** en Lectores, un lector que vino con la aplicación y no tiene proveedor ofrece elegirlo; al
  elegirlo, se prueba con sus planillas.
- **Terminado cuando:** 08 · E178; `POST /api/price-lists/readers/:id/supplier` pide `settings.change` y
  valida el cuerpo; `pnpm check`.
- **Ojo:** el lector se prueba en su proceso aparte, como al cargar una lista: nunca en el proceso
  principal.

### E1b.12 · El manual en la 1.5

- **Diseño:** `manual.md` § 12.7, tarea 11.
- **Depende de:** E1b.05; de otras entregas, E1a.25 (Más con la opción `over`) y E1a.17 (los atajos en
  `keys.ts`); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora), E1a.63 (el del celular) y
  E1a.66 (los números).
- **Ola:** 2 (va a la vez que E1b.06 a E1b.11, E1b.16 y E1b.27).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/00-app/rules.md` R6 y R12.2.
  2. `docs/technical/modules/manual.md` § 5 y § 12.4.
  3. ADR-026.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/manual/` y `phone/manual/`, con sus estados.
  6. Reutiliza: `useManual`, `useManualScreen` y `state.ts` de hoy; `ui/search-top/`, `ui/sheet/`.
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Más → Manual abre el manual con la cara nueva, encima del marco, en la computadora y en el
  celular.
- **Terminado cuando:** las capturas de referencia con el manual de prueba, en la computadora y el
  celular, en claro y en oscuro (`tests/screens/manual.spec.ts` con `?view=v15`); las metas de
  `manual.md` § 9; `pnpm check`.
- **Ojo:** el aro, la línea y el rótulo siguen en `--marker`, fijo en las cuatro paletas (R6.5). La
  opción de Más es `over`: no cuenta para la primera opción.

### E1b.13 · El indicador del vínculo en la 1.5

- **Diseño:** `device-link.md` § 23.8, tarea 16.
- **Depende de:** E1b.07; de otras entregas, E1a.26 (la tarjeta de la conexión y el lugar debajo del título en
  el celular) y E1a.17 (los atajos); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora) y E1a.63
  (el del celular).
- **Ola:** 3 (va a la vez que E1b.14, E1b.15, E1b.17, E1b.24 y E1b.28).
- **Código común:** ninguno (dibuja en `views/v15/device-link/` y se pone por `views/v15/index.tsx`, sin
  tocar el marco).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/03-device-link/summary.md`; `screens.md`, fila 1.
  2. `docs/technical/modules/device-link.md` § 8.1, § 13 y § 23.3.
  3. ADR-026.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: el indicador y su detalle en el kit (`common/frame.js`, menú flotante), en `desktop/` y
     `phone/` de cualquier pantalla con marco.
  6. Reutiliza: `Indicator`, `Detail`, `Code`, `Read` y `Confirm` de la máquina de estados; `wantsCard`.
     Dónde están: `src/app/views/basic/device-link/Indicator/` (`Indicator`); `src/app/modules/device-link/`
     (`Detail`, `Code`, `Read`, `Confirm`, `wantsCard`).
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). El vínculo se ve y se maneja con la cara nueva: en la tarjeta de la conexión de la
  computadora y debajo del título en el celular; sin «Espejo» no ofrece ir a la pantalla del otro.
- **Terminado cuando:** las capturas del indicador, el código, la lectura y la confirmación en claro y en
  oscuro, en la computadora y el celular; la de punta a punta del vínculo (`device-link.spec.ts`) corre
  una vez con `?view=v15`, en claro; `pnpm check`.
- **Ojo:** sin «Espejo» no sale la tostada «fuiste a la pantalla de la compu» (§ 23.2).

### E1b.14 · Las secciones de Configuración y «Trabajar sin conexión»

- **Diseño:** `device-settings.md` § 13.8, tarea 9; `offline.md` § 13, tarea 8, la parte de la
  sección (registrada en `device-settings.sections` y su vista en la 1.5).
- **Depende de:** E1b.08; de otras entregas, E1a.16 (los lugares con nombre).
- **Ola:** 3 (va a la vez que E1b.13, E1b.15, E1b.17, E1b.24 y E1b.28).
- **Código común:** ninguno (registra en un lugar que ya existe).
- **Esfuerzo:** medio.
- **Leer:**
  1. 04 · R12.4, E81. `docs/chapters/15-offline/screens.md`, filas 2 y 3.
  2. `docs/technical/architecture.md`, «Los registros», la fila «Secciones de Configuración».
  3. `docs/technical/modules/device-settings.md` § 13.4; `offline.md` § 7 y § 13; `frame.md` § 7.12.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: «Trabajar sin conexión» dentro de `desktop/device-settings/` y `phone/device-settings/`.
  6. Reutiliza: el renglón de hoy (`OfflineRow`, por la fachada de `sign-in`) y su modelo
     (`sign-in/offline/option.ts`); `registerSlot`.
- **Entrega:** «Trabajar sin conexión» aparece en Configuración solo para quien tiene el permiso, con
  sus tres estados, y la pantalla deja de nombrarlo.
- **Terminado cuando:** 04 · E81; el arranque falla si una sección se registra en un lugar que
  nadie ofrece; `pnpm check`.
- **Ojo:** el módulo `offline` todavía no existe (nace con la etapa b, después de E9): la sección la
  registra el código que hoy está en `sign-in/offline/`, y se muda con él (`offline-b.md`, tarea 2).

### E1b.15 · La fachada de las listas y el lugar del proveedor

- **Diseño:** `price-lists.md` § 14, tarea 3.
- **Depende de:** E1b.10.
- **Ola:** 3 (va a la vez que E1b.13, E1b.14, E1b.17, E1b.24 y E1b.28).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/08-price-lists/rules.md` R2.2 y lo que dice de las listas aplicadas.
  2. `docs/technical/architecture.md`, «Las fachadas» (la fila `price-lists`), «Los eventos»
     (`price-lists.list-applied`, `catalog.products-merged`, `catalog.product-split`) y «Los lugares con
     nombre» (`price-lists.supplier-sheet`).
  3. `docs/technical/modules/price-lists.md` § 14, «La fachada, los eventos y los lugares».
  4. ADR-028, ADR-063 (el proveedor en uso).
  5. `docs/project/glossary.md`, «Catálogo» (cómo se nombra cada palabra).
  6. Reutiliza: `costSourceOf` (existe); `events.transaction`; `registerSlot`. Dónde están:
     `src/server/modules/catalog/index.ts` (`costSourceOf`); `src/server/platform/events.ts`
     (`events.transaction`); `src/app/modules/frame/slots.ts` (`registerSlot`).
- **Entrega:** nada que se vea todavía: las listas dan lo que van a pedir Stock, Compras y la caja (los
  nombres de los proveedores en lote, el proveedor de cada producto, buscar por CUIT) y avisan al aplicar
  una lista; la pantalla del proveedor tiene su lugar para lo que pone Compras.
- **Terminado cuando:** cada función de la fachada con su prueba en lote (una cantidad fija de
  consultas, `queries.test.ts`); `list-applied` sale al confirmar; los oyentes de unir y separar mueven
  los artículos con eventos de prueba; `pnpm check`.
- **Ojo:** `dollarRate()` es de la etapa c (`price-lists-c.md`), no de este paquete. Las funciones de la
  fachada devuelven sin filtrar por permisos: lo filtra quien las saca del servidor.

### E1b.16 · Productos en la 1.5

- **Diseño:** `catalog-app.md` § 11, «pasar Productos a la 1.5» (la lista, las marcas, la búsqueda y
  «Otras cosas»); `catalog-barcode.md` § 13, el botón «Escanear» en `views/v15/catalog/`.
- **Depende de:** E1b.01 y E1b.03; de otras entregas, E1a.08 y E1a.09 (las piezas del kit) y E1a.25 (el
  marco); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora), E1a.63 (el del celular) y E1a.68
  (las familias del depósito y del negocio).
- **Ola:** 2 (va a la vez que E1b.06 a E1b.12 y E1b.27).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/07-catalog/summary.md`; `screens.md` § 1.
  2. `docs/technical/modules/catalog-app.md` § 3 (la lista), § 4 y § 11; `catalog-barcode.md` § 4;
     `catalog-photo.md` § 5 («El catálogo»: el filtro y las miniaturas).
  3. ADR-026, ADR-022 (buscar).
  4. `docs/project/glossary.md`, «Catálogo» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/products/` y `phone/products/`.
  6. Reutiliza: `modules/catalog/products/` (el modelo de la lista, `lines.ts`, `brands.ts`);
     `ui/search-top/`, `ui/stat-pill/`, `ui/amount/`, `ui/dots/`, `ui/split/`; `useImage`; `useSeen`
     (`platform/view/page.ts`).
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Catálogo → Productos con la cara nueva: la búsqueda grande con «Escanear», cada renglón con
  el precio y las marcas, los filtros y las miniaturas. En el mapa de atajos de Configuración, «Los
  márgenes rápidos» se ve como en la maqueta `desktop/keyboard-shortcuts/`: «Alt + 1 a 5» y, debajo,
  «Una fila: cuenta como una sola» (el renglón lo dibuja la vista de E1a.40 con el `detail` de la lista).
- **Terminado cuando:** los escenarios de la lista de `catalog-app.md` § 9 (E29, E30, E31, E36, E38)
  siguen en verde con los conductores nuevos; las capturas en la computadora y el celular, en claro y en
  oscuro (`tests/screens/catalog.spec.ts` con `?view=v15`); las metas de Catálogo «Buscar», «Cada
  miniatura» y «Las marcas», y «Abrir una pantalla» < 40 KB; `pnpm check`.
- **Ojo:** el precio es sensible: va por `ui/amount/` con lo que marca el modelo, así lo tapa el ojo. La
  vista no tiene estado propio fuera de lo marcado `// vista:` (ADR-019).

### E1b.17 · La ficha del producto en la 1.5

- **Diseño:** `catalog-app.md` § 11, «pasar la ficha a la 1.5», con `calcOpen` y `toggleCalc()` (07 · E160) y
  las tarjetas del lugar `catalog.product-sheet`; `catalog-barcode.md` § 13, el renglón del código en
  `views/v15/catalog/`; `catalog-photo.md` § 14, primer punto (`Photo.tsx`) y tarea 5 (la vista 1.5 de la
  foto); de `frame.md` § 12, tarea 11, lo de la ficha (00 · E121 y E128).
- **Depende de:** E1b.03, E1b.09 y E1b.16; de la biblioteca de la 1.5, E1a.62 (el marco de la computadora),
  E1a.63 (el del celular) y E1a.68 (las familias del depósito y del negocio).
- **Ola:** 3 (va a la vez que E1b.13 a E1b.15, E1b.24 y E1b.28).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/07-catalog/screens.md` § 2; `rules.md` E160. `docs/chapters/00-app/rules.md` R1.13,
     R9.4, E121 y E128.
  2. `docs/technical/modules/catalog-app.md` § 3 (la ficha), § 9 y § 11; `catalog-barcode.md` § 4;
     `catalog-photo.md` § 5; `catalog-photo-request.md` § 5; `frame.md` § 7.4 y § 7.9.
  3. ADR-026, ADR-023 (las fotos).
  4. `docs/project/glossary.md`, «Catálogo» y «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: la ficha en `docs/design/mockups/v15/desktop/products/` y `phone/products/` (con «Así se
     calcula» plegado en el celular).
  6. Reutiliza: `modules/catalog/product/` (`use-product.ts`, `lines.ts`), `photos/`, `scanner/`;
     `ui/group-head/`, `ui/disclosure/`, `ui/amount/`, `ui/help/`; `views/v15/slots/Slot.tsx`;
     `save-choice.ts` (el margen y el IVA); `privateProps()`.
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). La ficha con la cara nueva: el precio con «Así se calcula» (plegado en el celular), el
  margen, el código de barras, la foto (también «Sacar con el celular») y el lugar donde otros módulos
  van a poner su tarjeta.
- **Terminado cuando:** 07 · E160; 00 · E121 y E128; los escenarios de la ficha de `catalog-app.md` § 9
  (E02, E04, E09, E17, E23, E32, E33) y los de la foto y el código siguen en verde con los conductores
  nuevos; las capturas en claro y en oscuro, en la computadora y el celular (`catalog.spec.ts`,
  `catalog-photo.spec.ts`, `photo-request.spec.ts`); las metas de Catálogo «La ficha» (1 consulta, 2
  con «Ver costos», < 2 KB) y «Un cambio de margen» (< 100 ms); la unidad, el IVA, el código de barras,
  la foto y «Así se calcula» dejan su tecla de arranque (Alt U, Alt I, Alt K, Alt H y F1, en
  `catalog/shortcuts/keys.ts`) y van a «Otras cosas» de la ficha, cada una con su letra sola (07 ·
  pantalla 2; 21 · R3.1), y `keys.test.ts` deja de exceptuar F1 (`functionKeysBefore`); `pnpm check`.
- **Ojo:** el costo y el margen son sensibles y van por `ui/amount/`; lo privado de la captura de «Algo
  salió mal» se tapa (00 · R9.4). La foto se pide cuando la ficha se queda quieta 150 ms (con ↓
  apretada no se piden fotos una tras otra).

### E1b.18 · Configuración en la 1.5

- **Diseño:** `device-settings.md` § 13.8, tareas 10 y 11; `offline.md` § 13, tarea 9.
- **Depende de:** E1b.06 y E1b.14; de otras entregas, E1a.25 (el marco), E1a.17 (los atajos) y E1a.40 (la
  sección «Atajos de teclado»); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora), E1a.63 (el
  del celular) y E1a.65 (tarjetas, listas y avisos).
- **Ola:** 4 (va a la vez que E1b.19 a E1b.21, E1b.25 y E1b.29).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. 04 · R12.1, R12.3 y E76. `docs/chapters/15-offline/screens.md`, filas 1 a 3.
  2. `docs/technical/modules/device-settings.md` § 6, § 13.2 («Las versiones de la pantalla»), § 13.5 y §
     13.7; `device-settings-b.md` § 7; `offline.md` § 7.
  3. ADR-026.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/device-settings/` y `phone/device-settings/` (la
     simplificada, la completa y el aviso para instalar, `?prompt=install`).
  6. Reutiliza: `useSettings`, `useDeviceSettings`, `mine/` e `install-offer.ts`; `ui/setting-row/`,
     `ui/palette-pick/`, `ui/tabs/`, `ui/sheet/`; `views/v15/slots/Slot.tsx`.
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Más → Configuración con la cara nueva: la simplificada para todos («Instalar» y «Lo tuyo»,
  con el interruptor «Dispositivos · IA conectadas» cuando haya algo de «Lo tuyo») y la completa con
  «Configuración completa»; el aviso para instalar en el celular. La sección «Atajos de teclado» (E1a.40)
  como en la maqueta: su renglón con «Ver y cambiar» en Configuración y, al abrirla, la cabecera de
  `desktop/keyboard-shortcuts/` (la ruta «Configuración», el título «Atajos de teclado» y el ojo), con la
  letra V para «Volver a como viene» de todos (un `shortcuts/` del módulo `keyboard-shortcuts`).
- **Terminado cuando:** 04 · E76; el interruptor de «Lo tuyo» arma sus partes con las secciones
  `group: 'mine'` (con una sección de prueba); las capturas de la simplificada y la completa, de la
  sección «Trabajar sin conexión» y de los dos estados sin conexión de la entrada, en claro y en oscuro,
  en la computadora y el celular; la de punta a punta de sin conexión (`offline.spec.ts`) corre una vez
  con `?view=v15`, en claro; cero pedidos al abrir Configuración (`device-settings.md` § 8); `pnpm
  check`.
- **Ojo:** Configuración no pide permiso y es la primera opción de quien no tiene ninguna pestaña
  (`frame.md` § 7.1). Las letras de los atajos que dependen de «Configuración completa» solo valen con
  ella.

### E1b.19 · Listas y subir una lista en la 1.5

- **Diseño:** `price-lists.md` § 14, tarea 5, parte a: Catálogo → Listas y subir una lista.
- **Depende de:** E1b.10, E1b.11 y E1b.15; de otras entregas, E1a.08 y E1a.09 (las piezas del kit) y E1a.25
  (el marco); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora), E1a.63 (el del celular) y
  E1a.69 (las familias de ventas, cobrar, listas y mejoras).
- **Ola:** 4 (va a la vez que E1b.18, E1b.20, E1b.21, E1b.25 y E1b.29).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/08-price-lists/summary.md`; `screens.md` § 1 y § 2; `rules.md` E180.
  2. `docs/technical/modules/price-lists.md` § 9 y § 14, «La 1.5».
  3. ADR-026.
  4. `docs/project/glossary.md`, «Catálogo» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/price-lists/` y `phone/price-lists/` (con el diálogo de
     subir).
  6. Reutiliza: `modules/price-lists/suppliers/` y `uploads/`; `ui/search-top/`, `ui/stat-pill/`,
     `ui/go-row/`, `ui/help/`, `ui/progress-wait/`.
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Catálogo → Listas con la cara nueva: la búsqueda, los números de arriba, cada proveedor
  como un renglón, y subir una lista con su avance.
- **Terminado cuando:** 08 · E180; los escenarios de Listas y de subir siguen en verde con los
  conductores nuevos; las capturas en claro y en oscuro, en la computadora y el celular; las metas de
  Listas de precios «Subir» y «Abrir una pantalla» < 40 KB; `pnpm check`.
- **Ojo:** el modelo da cada texto ya armado (el vendedor y el teléfono en una línea, el motivo de una
  lista que no se pudo leer); la vista solo elige cómo mostrarlo.

### E1b.20 · Ver qué cambia y aplicar, en la 1.5

- **Diseño:** `price-lists.md` § 14, tarea 5, parte b: ver qué cambia y aplicar.
- **Depende de:** E1b.10, E1b.11 y E1b.15; de la biblioteca de la 1.5, E1a.62 (el marco de la computadora),
  E1a.63 (el del celular) y E1a.69 (las familias de ventas, cobrar, listas y mejoras).
- **Ola:** 4 (va a la vez que E1b.18, E1b.19, E1b.21, E1b.25 y E1b.29).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/08-price-lists/screens.md` § 3; `rules.md` E182.
  2. `docs/technical/modules/price-lists.md` § 9 y § 14, «La 1.5».
  3. ADR-026.
  4. `docs/project/glossary.md`, «Catálogo» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/price-list-review/` y `phone/price-list-review/` (sin el chat
     con la IA, que es de la etapa b).
  6. Reutiliza: `modules/price-lists/review/`; `ui/help/`, `ui/tabs/`, `ui/amount/`, `useSeen`.
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Ver qué cambia con la cara nueva: el resumen con la «?» de la variación promedio, el
  archivo y quién la subió en una línea apagada, el detalle de a páginas, aplicar y cancelar.
- **Terminado cuando:** 08 · E182; los escenarios de ver qué cambia siguen en verde con los conductores
  nuevos; las capturas en claro y en oscuro, en la computadora y el celular; las metas de Listas de
  precios «El resumen» y «Una página del detalle»; `pnpm check`.
- **Ojo:** los costos son sensibles (`ui/amount/`) y solo los ve quien tiene «Ver costos».

### E1b.21 · El proveedor, Archivos de listas y Lectores en la 1.5

- **Diseño:** `price-lists.md` § 14, tarea 5, parte c (el proveedor, Archivos de listas y Lectores), y
  tarea 1, parte b (las pantallas de Administración en `administration.screens`).
- **Depende de:** E1b.10, E1b.11 y E1b.15; de otras entregas, E1a.32 (los accesos directos y el lugar
  `administration.screens`); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora), E1a.63 (el del
  celular) y E1a.67 (cómo se arma una lista).
- **Ola:** 4 (va a la vez que E1b.18 a E1b.20, E1b.25 y E1b.29).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/08-price-lists/screens.md` § 4 y § 5, «Lo que se agrega a Administración»; `rules.md`
     E181.
  2. `docs/technical/modules/price-lists.md` § 9 y § 14, «Los registros» y «La 1.5»; `administration.md` §
     13.5.
  3. ADR-026.
  4. `docs/project/glossary.md`, «Catálogo» (cómo se nombra cada palabra).
  5. Maqueta: `docs/design/mockups/v15/desktop/supplier/`, `list-files/` y `readers/`, y sus `phone/`.
  6. Reutiliza: `modules/price-lists/supplier/` y `admin/`; `ui/dots/`, `ui/group-head/`, `ui/setting-row/`;
     `views/v15/slots/Slot.tsx` (el lugar `price-lists.supplier-sheet`, vacío).
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). El proveedor con la cara nueva («Dar de baja el proveedor» en su «…», el CUIT, los
  descuentos sin mover), y en Más → Administración los accesos a Archivos de listas y Lectores, cada uno
  con su permiso.
- **Terminado cuando:** 08 · E181; los escenarios del proveedor, de Archivos de listas y de Lectores
  siguen en verde con los conductores nuevos; el arranque falla con una pantalla de Administración cuyo
  `need` no existe; las capturas en claro y en oscuro, en la computadora y el celular; las metas de
  Listas de precios «Los artículos de un proveedor» y «Abrir una pantalla»; `pnpm check`.
- **Ojo:** «Dar de baja el proveedor» pide `price-lists.suppliers`; la lista propia y las ofertas son de
  la etapa c: no se dibujan.

### E1b.22 · Una sola vista: se borra `views/basic/`

- **Diseño:** ADR-026, «El paso de lo hecho» (cuando el último módulo hecho está en la 1.5, `main.ts`
  monta solo la 1.5 y se borra `views/basic/` con sus conductores y sus capturas, en el mismo commit);
  arquitectura, «Pasar un módulo hecho a la 1.5»; `roadmap.md`, T167 (las rutas del código común en la
  constitución pasan a `views/v15/`).
- **Depende de:** E1b.06, E1b.12, E1b.13, E1b.17 a E1b.21 y E1b.29 (la vista 1.5 de Anomalías, que hoy vive en
  `views/basic/anomalies/`); de otras entregas, las vistas 1.5 de la base: E1a.25, E1a.26, E1a.29, E1a.32,
  E1a.37, E1a.39, E1a.40 y E1a.46; E1a.20 (toma `src/app/views/` entero: espera a los que tocan `views/v15/ui/`);
  E1a.33 (lo mismo, por `views/v15/frame/NoPermission/`); E1a.54 a E1a.58 (lo programado, armado con la biblioteca).
- **Ola:** 5.
- **Código común:** toma `src/app/views/`, `src/app/main.ts`, `tests/screens/` y, con la tarea
  «Documentos del proyecto», la constitución («Trabajo en paralelo») y `roadmap.md`; nadie más los toca
  mientras dure.
- **Esfuerzo:** medio.
- **Leer:**
  1. ADR-026 entero; ADR-019, «Las pruebas».
  2. `docs/technical/architecture.md`, «Pasar un módulo hecho a la 1.5».
  3. `docs/project/constitution.md`, «Trabajo en paralelo» (la lista del código común); `roadmap.md`, T167.
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
- **Entrega:** la aplicación de pruebas abre siempre con la cara nueva, sin `?view=v15`; la de antes ya
  no existe en el código. Se borra lo que quede de la copia de la maqueta sin pasar a la biblioteca
  (`views/v15/mockup/`, ADR-034) si nadie lo usa, y las piezas viejas de `views/v15/ui/` sin uso.
- **Terminado cuando:** `main.ts` monta solo `views/v15/` y `?view=` ya no se lee; no queda nada de
  `views/basic/` ni de sus capturas y conductores; todas las pruebas de captura y de punta a punta
  pasan sin `?view=v15`; la constitución nombra `src/app/views/v15/ui/` y `views/v15/styles/` como
  código común; `.jscpd.json` ya no ignora `views/v15/mockup/**` ni `views/v15/ui/icon/**` (se
  ignoraban por parecerse a la hoja y a los íconos de `views/basic/`); el arranque dentro de `pnpm boot`; `pnpm check`.
- **Ojo:** Anomalías es la última pantalla que vive en `views/basic/`: este paquete espera su vista 1.5
  (E1b.29). Las demás pantallas de la 1.5 que llegan después (Stock, Clientes…) nacen en `views/v15/`.

### E1b.23 · Los documentos: el registro y el PDF cerrado

- **Diseño:** `documents.md`, tarea 1 y, de la tarea 6, la forma de `DocumentKind` (`group`, `name`,
  `idSchema`, `describe`, `render` que devuelve `undefined`, `linkDays` opcional) y el nodo `qr`.
- **Depende de:** de otras entregas, E1a.24 (`business.get()`: los datos del negocio del encabezado) y E1a.31
  (el armado del servidor).
- **Ola:** 1 (va a la vez que E1b.01 a E1b.05 y E1b.26).
- **Código común:** toma `src/server/platform/workers/` (el proceso de los documentos) y las dependencias
  del servidor (`pdfmake`).
- **Esfuerzo:** alto: el proceso de los documentos en la plataforma del servidor.
- **Leer:**
  1. `docs/technical/modules/documents.md` § 8 («pdfmake cerrado»), § 9 (el proceso aparte), § 10 («El
     registro», «Las piezas del PDF», «Lo que me piden»).
  2. `docs/technical/performance-review.md`, F3 (todo documento en `platform/workers/`).
  3. `docs/technical/architecture.md`, «Los registros», fila «Documentos».
  4. ADR-029, ADR-012 (las librerías del servidor).
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Reutiliza: `createWorkerPool` (`src/server/platform/workers/pool.ts`), como el proceso que achica las
     fotos; la letra Manrope de la aplicación (la misma fuente, en TTF).
- **Entrega:** `documents.register(kind)` validado al arrancar, pdfmake con sus políticas en «nada», la
  letra, `layout.ts` (encabezado con el logo y los datos del negocio, pie con las páginas, tablas, totales
  y QR) y el proceso que arma los PDF fuera del proceso que atiende.
- **Terminado cuando:** un documento con un SVG o una imagen que apunta a un archivo o a una dirección no la
  incluye; un registro repetido o con un `kind` sin el nombre de su módulo no deja arrancar; un PDF de una
  página en menos de 100 ms en el proceso de los documentos (documents § 9; tabla «La factura, los
  presupuestos y los pedidos»); `pnpm check`.
- **Ojo:** las políticas de pdfmake se ponen una sola vez al registrar el módulo; el logo pasa por `images`
  y llega como bytes. Nada de pdfmake ni de SheetJS llega a la aplicación.

### E1b.24 · Los documentos en el servidor: el enlace, las rutas y las planillas

- **Diseño:** `documents.md`, tareas 2 y 5, y de la tarea 6: `render` sin dato contesta `404`, una clase
  sin `linkDays` no crea enlace y `documents.sheet` para el mapa de teclas.
- **Depende de:** E1b.23; de otras entregas, E1a.06 (`users.isActive`), E1a.24 (`business.get()`) y E1a.40 (la
  sección de los atajos, donde va «Imprimir»); E1b.09 (los dos tocan `src/server/assembly/modules.ts`).
- **Ola:** 3 (va a la vez que E1b.13 a E1b.15, E1b.17 y E1b.28).
- **Código común:** toma `src/server/assembly/modules.ts` (registrar `documents`), `deploy/` (el
  `Caddyfile`: no anotar `/d/*`) y, como «Documentos del proyecto», sus filas en
  `docs/chapters/what-needs-internet.md` y donde la arquitectura nombra `documents`.
- **Esfuerzo:** alto: el enlace de los documentos que se abre sin sesión.
- **Leer:**
  1. `docs/chapters/10-sales/rules-invoicing.md` R11.2, R11.4, R11.8, R11.9.
  2. `docs/technical/modules/documents.md` § 2, § 3 entero (también «Las planillas»), § 4, § 8.
  3. `docs/technical/security-review.md`, hallazgo 8 (el teléfono en Quién hizo qué).
  4. ADR-029, ADR-016 (los controles antes de subir).
  5. `docs/project/glossary.md`, «Ventas» (cómo se nombra cada palabra).
  6. Reutiliza: `limit`, `record` y `recordOnce` de `src/server/platform/guards.ts`; `download`
     (`src/server/platform/download.ts`); `platform/ids.ts`.
- **Entrega:** bajar el PDF de una clase, crear un enlace `/d/<token>` que vence y cortarlo, abrir el enlace
  sin sesión, la limpieza diaria, y `documents.sheet` para las planillas, probados con una clase de prueba; y
  el botón «Imprimir» del mapa de atajos (21 · R6.1), que la sección de E1a.40 deja para cuando haya
  `documents`, en la cabecera y con la letra M, como en la maqueta `desktop/keyboard-shortcuts/`.
- **Terminado cuando:** 10 · E162, E165, E166, E167 y E171 en verde (con la clase de prueba); 00 ·
  E104 (una planilla con un importe sensible sale completa: el ojo es de la pantalla y el servidor no lo
  conoce); el enlace de
  una persona dada de baja y el de un dato borrado no abren; cortar; los límites (30 por minuto por
  dirección, 10 por enlace); las cabeceras de `/d/`; una planilla con un texto que empieza con `=` lo deja
  como texto; las metas de documents § 9 (`GET /d/:token` 1 consulta más las del dueño, el rechazo 1
  consulta y < 10 ms; `POST …/links` 1 inserción; una planilla de 10.000 filas < 1 s y < 50 MB); `pnpm check`.
- **Ojo:**
  - **El envío se anota sin el teléfono** (sales.md, «Lo que decidió Carlos», 5; 05 · R2.5): una prueba
    busca el número en lo anotado y no lo encuentra.
  - Un `id` que no existe y uno que no se puede ver contestan igual, `404`; un enlace alterado, vencido,
    cortado o de un dato borrado muestran la misma página, en un tiempo parecido («Lo que decidió Carlos»,
    6). El token sale una sola vez y la base guarda su SHA-256.
  - Bajar un PDF no se anota.

### E1b.25 · La hoja para mandar por WhatsApp

- **Diseño:** `documents.md`, tarea 3.
- **Depende de:** E1b.24; de otras entregas, E1a.08 y E1a.09 (las piezas `sheet/`, `dialog/` y `help/`); de la
  biblioteca de la 1.5, E1a.61 (las capas) y E1a.64 (los campos).
- **Ola:** 4 (va a la vez que E1b.18 a E1b.21 y E1b.29).
- **Código común:** toma `src/shared/phone/` y `src/app/platform/whatsapp.ts`.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/10-sales/rules-invoicing.md` R11.3, R11.8, R11.10; `screens.md`, pantalla 3.
  2. `docs/technical/modules/documents.md` § 6, § 7 entero, § 8 («El número de teléfono»).
  3. `docs/project/glossary.md`, «Ventas» (cómo se nombra cada palabra).
  4. Maqueta: `docs/design/mockups/v15/desktop/send-invoice/` (el módulo `FB.openSendInvoice`) y
     `phone/send-invoice/`.
  5. ADR-029, ADR-051 (lo privado en la captura).
  6. Reutiliza: `saveFile` (`src/app/platform/view/save-file.ts`), `useMirrored`, las piezas `sheet/`,
     `dialog/` y `help/`.
  7. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). La hoja para mandar, una sola para toda la aplicación: el teléfono del cliente o uno
  tipeado, el mensaje como va a salir, «WhatsApp» (crea el enlace y abre WhatsApp) y «Bajar el PDF»; sin
  `kind`, manda solo el mensaje.
- **Terminado cuando:** 10 · E163, E164 (con y sin código de país), E172 y E332 en verde; las capturas en el
  celular y la computadora, en claro y oscuro; la hoja pesa unos 4 KB comprimida (documents § 9); `pnpm
  check`.
- **Ojo:** el teléfono tipeado no se guarda en ningún cliente (E163). El teléfono y el nombre van
  `data-private`. En el celular WhatsApp se abre en la misma pestaña; en la computadora, en otra con
  `noopener`. Se espejan el teléfono y el comprobante elegido, no el enlace.

### E1b.26 · El registro de los tipos de anomalía

- **Diseño:** `anomalies.md`, tareas 1 y 5.
- **Depende de:** de otras entregas, E1a.21 (los armados de `src/shared/assembly/`) y E1a.10 (`hideFields` y
  la marca de tapado).
- **Ola:** 1 (va a la vez que E1b.01 a E1b.05 y E1b.23).
- **Código común:** toma `src/shared/contracts/anomalies/` y `src/shared/assembly/anomalies.ts`, y nadie
  más los toca mientras dure.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/summary.md`; `rules.md` R9.8 y R9.10. De Ferrebress,
     `docs/chapters/06-administration/rules.md` R9.8 a R9.10 (la tabla de tipos).
  2. `docs/technical/modules/anomalies.md` § 1, § 2, § 8 («Lo tapado»), § 10 y § 11.
  3. `docs/technical/architecture.md`, «Los registros» (la fila «Tipos de anomalía»).
  4. ADR-033 (`hideFields`).
  5. `docs/technical/security-review.md`, hallazgo 11 (`privateFields`).
  6. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  7. Reutiliza: `hideFields` de `src/shared/visibility/hide.ts` (lo deja E1a, no se escribe otro); los tipos
     de hoy en `src/shared/contracts/anomalies.ts`; la forma de los demás armados de `src/shared/assembly/`.
- **Entrega:** cada módulo puede declarar sus tipos de anomalía con su capítulo, su texto, lo que tapa,
  lo privado y la acción que la resuelve; los dos tipos de las listas de precios ya están declarados así.
- **Terminado cuando:** las pruebas de la tarea 1 en verde (ids repetidos, sin el prefijo de su módulo o
  con una acción sin tarjeta no dejan arrancar; `hideFields` tapa un campo anidado y deja los demás
  usando la pieza común); los dos tipos de `price-lists` registrados con su nombre nuevo
  (`price-lists.unreadable`, `price-lists.skipped-rows`); `pnpm check`.
- **Ojo:** `AnomalyTypeDef` se fija acá entero, también `action: { id, need? }` y `privateFields`, para que
  ningún paquete de después vuelva a tocar `src/shared/` por la forma. La prueba de `privateFields` arma cada
  tipo con un teléfono y un CUIT de prueba (hallazgo 11 de seguridad).

### E1b.27 · Anomalías: el servidor

- **Diseño:** `anomalies.md`, tareas 2, 6 y 7 (sin la función `anomalies.open` para una IA, que es E18.07a).
- **Depende de:** E1b.26.
- **Ola:** 2 (va a la vez que E1b.06 a E1b.12 y E1b.16).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/summary.md`; `rules.md` R9.1 a R9.7, R9.11, R23.3 y R23.4.
  2. `docs/technical/modules/anomalies.md` § 2, § 3, § 4, § 5, § 8 y § 10 («Lo que me piden los demás
     diseños»).
  3. `docs/technical/modules/price-lists.md` § 2, § 3 y § 6 (lo que el módulo tiene hoy).
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: el módulo de hoy (`src/server/modules/anomalies/`: `routes.ts`, `rules.ts`, `data.ts`, la
     migración `001`); `guards.ts` (`readBody`, `limit`, `record`); `header-fields.ts` para el campo `a`;
     `hideFields`.
- **Entrega:** la lista de anomalías con lo que cada persona puede ver, la versión simplificada sin
  «Administración completa», «Marcar revisada» y «Volver a abrir» sin pisarse entre dos personas, y el
  número del menú que cuenta solo lo que la persona ve.
- **Terminado cuando:** 06 · E45, E46, E47, E82, E48, E49, E50 y E102; los dos `409`
  (`anomaly-changed`, `anomaly-decided`); el `404` igual para una que no existe y una que no se ve; el tapado
  sin el permiso de `shownWith`; de la tarea 7, 09 · E74 (otra nueva sobre la revisada, `overReviewed:
  'new'`) y R7.6 de 15 (`reviewed: true`: abierta ya revisada, la de `offline.impossible-time`, con un
  tipo de prueba); las metas de «Lo de Administración y lo genérico» de la
  revisión de performance (Anomalías, una página de 30: 1 consulta, < 20 ms, < 2 KB; revisar, 1 sentencia);
  `pnpm check`.
- **Ojo:** la migración `002-types` cambia los nombres de los dos tipos de hoy: el código de `price-lists`
  que los abre tiene que usar el nombre nuevo en el mismo paquete (puede cruzarse con los paquetes de
  listas de E1b que estén en curso: traer `main` antes de subir). El resumen se valida con el `schema` del
  tipo antes de guardarlo (un módulo no puede dejar un dato de más) y se tapa antes de mandarlo: el número
  no viaja. La tarea 6 es documentación: el diseño de 08 remite a `anomalies.md`.

### E1b.28 · Anomalías: la aplicación

- **Diseño:** `anomalies.md`, tarea 3.
- **Depende de:** E1b.26 (el contrato; se prueba con la API de mentira y contra el servidor de E1b.27 en el
  cierre).
- **Ola:** 3 (va a la vez que E1b.13 a E1b.15, E1b.17 y E1b.24).
- **Código común:** ninguno.
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/rules.md` R9.5, R9.6, R9.10, R9.11 y R23.3; `screens.md`, la
     pantalla de Anomalías.
  2. `docs/technical/modules/anomalies.md` § 6 y § 7 (el modelo y lo que se espeja).
  3. `docs/technical/architecture.md`, «Un módulo de la aplicación».
  4. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  5. Reutiliza: el módulo de hoy (`src/app/modules/anomalies/`: `api.ts`, `model.ts`, `texts.ts`,
     `menu-count`, `shortcuts/`); `useMirrored` y `useMirroredQuery` (`src/app/platform/mirror/`).
- **Entrega:** el modelo de Anomalías listo para dibujar: los filtros y estados según el permiso, la hoja
  de la nota, la acción de cada tipo solo para quien tiene su permiso, y el gris sin conexión.
- **Terminado cuando:** 06 · E51 (vacía), E52 (sin conexión), E93 y E94 (la hoja), E100 (en parte: con
  y sin «Administración completa»); 06 · E77 (la acción solo con su `need`, con una tarjeta de mentira); `pnpm
  check`.
- **Ojo:** el texto, el enlace y el capítulo los arma la aplicación con el registro, no el servidor. Lo
  que se ofrece sale de `rules.ts`, nunca de la vista.

### E1b.29 · Anomalías: la vista 1.5

- **Diseño:** `anomalies.md`, tarea 4.
- **Depende de:** E1b.28; de otras entregas, E1a.08, E1a.09 y E1a.12 (el kit 1.5), E1a.16 (los lugares) y
  E1a.17 (los atajos); de la biblioteca de la 1.5, E1a.62 (el marco de la computadora), E1a.63 (el del
  celular) y E1a.67 (cómo se arma una lista).
- **Ola:** 4 (va a la vez que E1b.18 a E1b.21 y E1b.25).
- **Código común:** ninguno (usa las piezas del kit sin cambiarlas).
- **Esfuerzo:** medio.
- **Leer:**
  1. `docs/chapters/06-administration/screens.md`, Anomalías.
  2. `docs/technical/modules/anomalies.md` § 7 (la vista, el detalle, el lugar `anomalies.action`).
  3. `docs/technical/architecture.md`, «La vista 1.5» y «Los lugares con nombre».
  4. ADR-026.
  5. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
  6. Maqueta: `docs/design/mockups/v15/desktop/anomalies/` y `phone/anomalies/`.
  7. Reutiliza: `stat-pill/`, `dots/`, `split/`, `sheet/`, `help/`, `amount/` (el «$ •••»), `Slot.tsx` del
     marco (E1a).
  8. ADR-034 y `docs/technical/v15-components.md` (la biblioteca de la 1.5).
- **Entrega:** Armada con la biblioteca de la 1.5 siguiendo el HTML de su maqueta, con lo que es solo suyo copiado de su HTML y su CSS, y conectada al modelo (ADR-034). Más → Administración → Anomalías en la 1.5, en el celular y en la computadora, con el lugar
  donde cada módulo pone lo que resuelve su anomalía.
- **Terminado cuando:** 06 · E45 (en parte: sin el permiso no está), E97 (en parte: el acceso directo)
  y E98 (Alt + M); las pruebas de captura en la computadora y el celular, claro y oscuro, con una anomalía con
  un importe tapado; la pantalla se baja al abrirla (< 10 KB, meta de «Lo de Administración y lo genérico»);
  `pnpm check`.
- **Ojo:** la vista no pregunta por permisos ni arma textos: todo sale del modelo.

### E1b.30 · El cierre de la entrega

- **Diseño:** constitución, «Las etapas del proyecto», 4b y 4c; plan de trabajo, «Cómo se ejecuta un
  paquete».
- **Depende de:** todos los paquetes de E1b.
- **Ola:** 6.
- **Código común:** ninguno (lo que encuentren las revisiones lo arregla un paquete nuevo, que toma lo
  suyo).
- **Esfuerzo:** alto: el cierre de la entrega, con las revisiones 4b y lo que haya que arreglar.
- **Leer:**
  1. `docs/project/constitution.md`, «Las etapas del proyecto» (4b y 4c).
  2. Las secciones «Seguridad» de los diseños de esta entrega: `device-link.md` § 23.6, `device-settings.md`
     § 13.6, `device-settings-b.md` § 13.3, `price-lists.md` § 10 y § 14, `sign-in.md` § 13 y § 18,
     `catalog-app.md` § 8, `catalog-barcode.md` § 8, `catalog-photo.md` § 8, `catalog-photo-request.md` § 9.
  3. `docs/project/glossary.md`, «La aplicación» a «Más de la aplicación» (cómo se nombra cada palabra).
- **Entrega:** la entrega revisada y probada por Carlos en el ambiente de pruebas.
- **Terminado cuando:**
  1. **4b:** el agente `code-reviewer` compara el código con las reglas, la maqueta 1.5 y el diseño, y
     mira que ninguna vista tenga lógica (`docs/technical/reviews/E1b-code-review.md`); el agente
     `security-reviewer` lo ataca y mira que cada riesgo cubierto tenga su prueba (el `403` del nombre
     del dispositivo, la puerta del espejo cerrada que descarta, el CUIT inválido, cada ruta con su
     `need`) (`E1b-security-review.md`). Lo que encuentran se arregla; lo que es una mejora va al plan
     como tarea.
  2. **Las de punta a punta:** los diseños de esta entrega no proponen pruebas nuevas; corren todas las de
     `tests/e2e/` sobre la 1.5. Si hiciera falta una nueva, se le justifica a Carlos antes de escribirla.
  3. **4c:** Carlos prueba la entrega en el ambiente de pruebas; lo que no anda vuelve como paquete nuevo.
  4. `pnpm check`.
- **Ojo:** Carlos atiende una cosa por vez: cada mensaje empieza diciendo la entrega y el paso.
