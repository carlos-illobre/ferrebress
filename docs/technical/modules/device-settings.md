# Diseño técnico · 04 · Configuración del dispositivo (`device-settings`), etapa a: preferencias del dispositivo

Implementa la etapa a del [capítulo 04 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/04-device-settings/rules.md): Más →
Configuración con las animaciones, el formato de la hora, instalar y «Trabajar sin conexión», y el
aviso para instalar del celular. La etapa b (lo mío) tiene su propio diseño cuando le toque.
Corregido con sus dos revisiones ([diseño](device-settings-design-review.md),
[seguridad](device-settings-security-review.md)).

## 1. Qué resuelve

Las reglas R1 a R5 del capítulo 04 de Zócalo y sus escenarios E01 a E36, los colores (R11, E66 a E74, con
Zócalo 00 · R11.8 a R11.11; § 12), los cambios que trajo en Zócalo 00 · R8.5,
03 · R6.2 y Zócalo 08 · R1, y las dos pantallas aprobadas:
[`mockups/device-settings-a/final/`](../../design/mockups/device-settings-a/final/) y
[`mockups/device-settings-install/final/`](../../design/mockups/device-settings-install/final/).

**La idea técnica:** todo es de la aplicación. **El servidor no cambia:** no hay tablas, rutas,
eventos ni auditoría nuevos (R1.7). Lo que no es del negocio y puede servir a cualquier
aplicación (apagar el movimiento, escribir la hora, instalar) va a `platform/`; el módulo
`device-settings` solo guarda lo elegido por persona, lo aplica y dibuja la pantalla.

## 2. Entidades

Ninguna en PostgreSQL. En el dispositivo, en `localStorage` con `platform/device/storage.ts` (que
ya sigue sin guardar si el navegador no deja, R1.5):

| Clave | Qué guarda | De quién |
|---|---|---|
| `preferences` | `{ order: userId[], of: { [userId]: { animations: boolean, timeFormat: 'h24' \| 'h12' } } }`: lo que eligió cada persona en este dispositivo. `order` va de la última que cambió algo a la más vieja; no se guarda ninguna hora. Una persona sin fila tiene lo de arranque | De cada persona (R1.3) |
| `installed` | Si el navegador avisó que se instaló (`platform/install.ts`) | Del dispositivo (R4.2) |
| `install-offered` | Si ya se ofreció el aviso para instalar | Del dispositivo (R4.5) |
| `palette` | La paleta elegida: `'clay'`, `'steel'` o `'forest'`. Sin la clave, o con otro valor, Lavanda (`'lavender'`), que no se guarda | Del dispositivo (R11.3), como el modo |

- **Tope:** como mucho `maxPeople` (20) personas; al pasarse, sale la última de `order`. El tope se
  aplica también al leer.
- **Lo de arranque** no se guarda: «Volver a como viene» borra la fila de la persona, `palette` (los
  colores vuelven a Lavanda, R11.6) y también la elección del modo claro u oscuro, que es del
  dispositivo y no tiene fila: el modo vuelve a seguir al
  sistema (R1.11, Zócalo 00 · R11.7; architecture.md, «El modo claro y el oscuro»). Configuración no elige
  el modo: lo cambian el sol y la luna y Alt O.
- **Se valida al leer,** con `platform/schema.ts`: solo claves con forma de UUID, leídas con
  `Object.hasOwn`; cada valor, uno de los esperados. Lo que no pasa se toma como lo de arranque; un
  JSON roto, como si no hubiera nada.
- **Nada es secreto ni del negocio:** el identificador de la persona ya está guardado con la
  sesión (diseño de 01, § 2).

## 3. API, eventos, conexiones y sin conexión

- **API:** ninguna ruta nueva. «Trabajar sin conexión» sigue con lo que ya existe (diseño de 15).
- **Eventos y auditoría:** ninguno (R1.7, E09).
- **Conexiones:** nada de `realtime`. **Ningún pedido automático nuevo:** nada que anotar en
  [mobile-data.md](../mobile-data.md).
- **Sin conexión, Configuración abre igual** (`what-needs-internet.md`), también para apagar
  «Trabajar sin conexión» sin red, como hoy desde Más. Por eso **la pantalla va en el arranque**, no
  se baja aparte: el service worker borra lo que no es del arranque con cada versión nueva, y una
  pantalla bajada aparte no abriría sin red hasta volver a pedirse. El aviso para instalar sí se baja
  aparte: sin red no se puede instalar.

## 4. La plataforma: lo que sirve a cualquier aplicación

Tres archivos nuevos en `src/app/platform/` y un cambio en `ui/sheet`, sin nada de Ferrebress ni del
negocio. Es código común: una tarea propia que se toma antes (constitución, «Trabajo en paralelo»).

### `platform/motion.ts`: apagar el movimiento (R2)

- Un `Store<boolean>` `motionOff` que pone el módulo (§ 5). Al cambiar, pone o saca
  `data-motion="off"` en `<html>`, en el momento (R1.4).
- **Un solo mecanismo para los dos casos.** `motion.ts` escucha también al sistema (`matchMedia`,
  también si cambia con la pantalla abierta) y pone el mismo atributo si cualquiera de los dos pide
  no animar. `still()` dice lo mismo para el código. La regla de `base.css` que hoy mira al sistema
  sale: dentro de la capa `base` y sin `!important`, no le gana a las capas siguientes.
- **El CSS**, en `styles/base.css`, capa `base`, con `!important`, que en las capas de CSS gana desde
  la primera capa a todas las siguientes:

  ```css
  :root[data-motion="off"] *:not(.keeps-moving),
  :root[data-motion="off"] *:not(.keeps-moving)::before,
  :root[data-motion="off"] *:not(.keeps-moving)::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
  ```

  Sin `:where()`, que no alcanza a los pseudoelementos. Las que siguen (R2.2) llevan
  `keeps-moving` **en el elemento que se mueve**, y la regla lo excluye con sus `::before` y
  `::after`: el botón mientras espera (su marca es un `::after`), y las dos barras de
  `frame/notices/`.
- **Lo hecho en código** pregunta a `still()`: `frame/behavior/useCollapse.ts`, el desplazamiento suave
  de `users/screens/Card/Phone.tsx` (`behavior: 'auto'` si `still()`) y `manual/screens/Stage/Clip.tsx`.
  El clip del manual es contenido (muestra cómo se hace algo), no adorno: con las animaciones
  apagadas se reproduce igual, y queda quieto solo si el sistema pide no animar, como hoy.
- **Ningún paso del código espera el fin de una animación** (hoy no hay `animationend` ni
  `transitionend`): apagarlas no deja nada a medio hacer.
- **Se aplica antes del primer dibujo.** `main.ts` lee la preferencia de la última persona guardada
  en la sesión y pone el atributo antes de dibujar, para que las animaciones de entrada no arranquen y
  se corten.

### `platform/time.ts`: escribir la hora (R3)

- Un `Store` `timeFormat` (como el glosario) que pone el módulo.
- `formatTime(instant)`: la hora en **la zona del negocio** (`shared/time/business.ts`), en `es-AR`,
  con `hourCycle: 'h23'` para «24 horas» y `'h12'` para «a. m./p. m.».
- **Las horas sueltas** (las marcas de las tiras de Quién hizo qué y del vínculo, «8», «12») salen de
  `formatHour(instant)`: «14» con 24 horas, «2 p. m.» con a. m./p. m.
- **Todos los lugares que escriben horas pasan a `formatTime`:** Quién hizo qué
  (`audit-log/logic.ts`), la tarjeta de Usuarios (`users/logic.ts`, «hoy 7:58»), el detalle del vínculo
  (`device-link/screens/Detail/texts.ts`), «Algo salió mal» (`frame/notices/crash/CrashDialog.tsx`) y
  hasta cuándo se puede entrar sin conexión (`sign-in/offline/when.ts`, solo el texto: el plazo se
  calcula igual). Tres de ellos hoy usan `getHours()`, con la zona del dispositivo y no la del negocio:
  pasar a `formatTime` además los ajusta a 00 · R8.4.
- **Un control en `pnpm lint`** impide escribir horas fuera de `platform/time.ts`: `hour:`,
  `hourCycle`, `toLocaleTimeString`, `getHours` y `getUTCHours`.
- **La hora de ahora** de las fichas de Configuración sale del reloj del servidor
  (`platform/server/clock.ts`), y de la del dispositivo solo si el servidor todavía no dijo la suya.
- Las pantallas leen el formato al dibujarse. Al cambiarlo, la única a la vista es Configuración,
  que lo muestra en el momento; las demás lo toman al abrirse (E18). Ninguna guarda horas ya escritas:
  guardan instantes.

**No hay «Como el sistema» (Zócalo 04 · R3.4).** Los navegadores no dejan leer la llave de 24 horas del
celular ni de Windows: dan el formato del idioma, con los datos de Unicode (CLDR). Comprobado en
Chromium: en castellano de Argentina, el del idioma es «2:30 p. m.». Por eso hay dos opciones y arranca
en 24 horas.

### `platform/install.ts`: instalar (R4)

- **Escucha `beforeinstallprompt` desde el arranque** (`main.ts`, antes de dibujar), porque el
  navegador lo manda una sola vez y temprano. Lo guarda y llama a `preventDefault()`, para que el
  navegador no muestre su propio cartel encima del aviso de la aplicación.
- Un `Store` `installState`: `'can'` (llegó el evento), `'installed-here'` (abierta desde el ícono:
  `display-mode: standalone`, o `navigator.standalone` en el iPhone), `'installed'` (instalada y
  abierta en el navegador), `'ios'` (iPhone o iPad en Safari, sin el ícono) o `'cannot'`.
- **Saber que está instalada y se abrió en el navegador (R4.2)** tiene dos fuentes:
  - `navigator.getInstalledRelatedApps()`, con el manifiesto que se nombra a sí mismo en
    `related_applications` (`platform: "webapp"`, su dirección completa y su `id`). El manifiesto
    suma `"id": "/"`. En Chrome en Android anda; en la computadora, desde Chrome y Edge 140.
  - el evento `appinstalled`, que deja `installed` en lo guardado. Si después vuelve a llegar
    `beforeinstallprompt`, es que la desinstalaron desde el sistema: vuelve a `false`.

  Si ninguna de las dos lo sabe, el renglón no aparece (como E24): nunca dice «Instalar» si no se
  puede.
- **`getInstalledRelatedApps()` se pregunta recién al abrir Configuración** (`askInstalled()`), que es
  donde importa: no suma trabajo al arranque.
- `install()`: llama a `prompt()` del evento guardado y devuelve `'accepted'` o `'dismissed'`. El
  evento sirve una sola vez.
- Nada pide a la red.

### El orden de las capas de CSS, en cada hoja armada

Con Configuración en el arranque, Vite separa en un archivo propio lo que comparten el arranque y el
manual (los íconos, el botón, la hoja), y la página lo carga antes que el CSS principal. Ese archivo
nombra la capa `pieces` antes que `base.css` declare el orden, y las capas quedaban desordenadas. El
armado (`vite.config.ts`) pone `@layer base, pieces, screens, widths;` al principio de cada hoja de
CSS: repetir el orden no cambia nada y lo deja fijo, se parta como se parta.

### El service worker, como módulo

El armado le comparte a `sw.js` un pedazo de código con la aplicación (un `import`), que un service
worker común no puede cargar: no se registraba. `main.ts` lo registra con `type: 'module'`, que
Chrome acepta. Un navegador que no lo acepte sigue sin service worker, como antes. Lo prueba la captura
«Configuración abre sin conexión».

### `ui/sheet`: trabarla

La hoja suma la propiedad `locked`: mientras está, no se cierra al bajarla, al tocar afuera ni con
«atrás». La usa el aviso mientras contesta el navegador.

## 5. El módulo de la aplicación: `src/app/modules/device-settings/`

| Archivo | Qué hace |
|---|---|
| `index.ts` | La fachada: la pantalla, `watchPreferences()` para `main.ts` y el aviso para instalar (`InstallOffer`, que baja la hoja recién cuando toca) |
| `preferences.ts` | Lo guardado por persona (§ 2): leer y validar, cambiar, volver a como viene, el tope. Al cambiar la persona de la sesión (o no haber nadie, en la entrada) pone `motionOff` y `timeFormat` con lo suyo o lo de arranque (R1.3, E05) |
| `rules.ts` | La regla pura: lo de arranque, si algo cambió de lo de arranque (R1.11; también un modo elegido con el sol y la luna), el resumen de «Así la tenés» (R1.10, con el nombre de la paleta; que con el sistema pidiendo no animar dice «En el acto»), qué renglón de instalar toca (R4) y qué estado tiene «Trabajar sin conexión» (R5) |
| `install-offer.ts` | Si toca mostrar el aviso: celular, con sesión, en producción, `installState` en `'can'`, nunca ofrecido y sin otra hoja abierta. Cerrado de cualquier forma, queda `install-offered` (R4.5, E36) |
| `texts.ts` | Los textos: el corto a la vista y el largo en su ayuda «?», iguales en la computadora y en el celular (Zócalo 00 · R3.2) |
| `settings.ts` | `maxPeople` y lo que tarda el aviso en aparecer después de llegar al marco |
| `screens/Settings/` | La pantalla de Configuración |
| `screens/InstallSheet/` | El aviso para instalar |

**«Trabajar sin conexión» se muda (R5).** Hoy `sign-in/offline/setting.ts` arma el renglón y el
marco lo dibuja en Más. Pasa a dibujarse en Configuración, y el renglón tiene tres estados que salen
solo de la persona:

| La persona | El renglón |
|---|---|
| Sin el permiso `offline.work` | No aparece (R5.2) |
| Con el permiso y con `offline` del servidor (su huella en este celular) | La llave, como hoy |
| Con el permiso y sin `offline` | Apagado, sin poder prenderlo, con su texto (R5.3) |

**La llave se prende solo con `offline` del servidor,** que es quien sabe de quién es la huella del
celular. La marca de huella guardada en el celular no decide nada: es del celular, no de la persona,
y con ella alguien con el permiso podría reemplazar la opción de la dueña de la huella sin que se
entere. El tercer estado cubre también el celular con la huella de otra persona; su texto lo decide
Carlos (§ 9).

**Dónde vive cada cosa:** `sign-in` exporta por su fachada `useOfflineSetting` y su tipo
(`OfflineRow`), y `device-settings` lo usa: la dirección es una sola (`device-settings` → `sign-in`) y
no hay ciclo. El marco deja de dibujarlo: salen `setting` de `FrameState` y el renglón de `PhoneMore`.
Lo de la etapa b, al tocarlo, dice con una tostada que todavía no está, como en Usuarios.

**El menú:** la opción `deviceSettings` de `frame/menu.ts` pasa a tener su dirección,
`/device-settings`, y deja de decir «Pronto». Su detalle dice «Lo tuyo, en este dispositivo».

## 6. Pantallas

### Configuración (`screens/Settings/`)

Desde la final aprobada, una sola pantalla para los dos anchos (ADR-002):

- **Arriba:** el título, «Solo para vos, en este…» y «Así la tenés» con una pastilla por
  preferencia. Tocar una pastilla lleva a su renglón: es local, no se espeja. «Volver a como viene»,
  a la derecha del título, solo si algo cambió; al tocarlo, la tostada «Volvió a como viene».
- **«En este dispositivo»:** «Animaciones» (llave, con su muestra y el aviso del sistema), «Formato
  de la hora» (fichas, con la hora de ahora en cada una y «Se ve así en Quién hizo qué»),
  «Instalar» (botón, texto o nada, § 4) y, en el celular, «Trabajar sin conexión». Al instalar desde
  acá, una tostada lo confirma, con una vibración corta en el celular; el renglón pasa a «Ya está
  instalada».
- **«Lo tuyo»:** los cuatro renglones de la etapa b con «Pronto»; tocarlos dice con una tostada que
  todavía no está, como en Usuarios.
- **«Colores» (R11):** en «En este dispositivo», después del formato de la hora: las cuatro muestras
  como fichas, cada una con su nombre y sus colores dibujados con los valores de esa paleta, no con
  los de la elegida; la línea del renglón dice que vale para todos en este dispositivo.
- **Teclado (R1.9):** Alt C para «Colores» (lleva la marca a la elegida; las flechas eligen), Alt D
  para «Animaciones», Alt H para el formato (pasa al siguiente), Alt I para
  instalar y Alt V para «Volver a como viene» (la O es del modo en toda la aplicación, Zócalo 00 · R11.2). **La
  maqueta usa Alt A, que ya es una opción de Más,**
  y la M, que se había propuesto, es el botón «Más» del menú: va la D, libre en el marco. Las pastillas de «Así la tenés» y los
  renglones de «Pronto» se alcanzan con Tab y las flechas, sin tecla propia. En las fichas, las
  flechas; Espacio cambia la llave.

**El espejo (R1.6).** Ir a `/device-settings` se espeja como cualquier dirección. Los valores no van
en `useMirrored`: se leen y se cambian con los `Store` del módulo, que son de ese dispositivo. Así el
otro dispositivo abre la pantalla con lo suyo, y lo que se toca no viaja. Un comentario en la
pantalla dice por qué (architecture.md, «Lo que se ve vive en valores con nombre»).

### El aviso para instalar (`screens/InstallSheet/`)

- La hoja de `ui/sheet`, sobre el marco, con el inicio en chico, el título, las dos pastillas,
  «Instalar» y «Ahora no». Se cierra al bajarla, al tocar afuera y, con `useBackStep`, con «atrás».
- **Es del dispositivo, no se espeja:** su estado es local, como la cámara. Si los dos están
  vinculados, solo la ve el celular.
- Aparece una vez llegado al marco, si `install-offer.ts` dice que toca (E25). **Al abrirse ya queda
  `install-offered`:** si la persona cierra la aplicación con la hoja abierta, tampoco vuelve.
- **Con otra hoja abierta, espera.** En la primera entrada del celular, el ofrecimiento de la huella
  va primero (§ 9); el aviso aparece al cerrarse esa hoja, o en la próxima llegada al marco.
- «Instalar» pide al navegador y, mientras contesta, la hoja queda trabada (`locked`). Si acepta, la
  hoja se cierra y una tostada lo confirma (E26). Si cancela o se cierra de cualquier otra forma, se
  cierra con la tostada «Si cambiás de idea, está en Más → Configuración» (R4.5, E36).
- En la computadora nunca aparece (E27).

## 7. Seguridad

- **Datos que toca:** en el dispositivo, las preferencias de cada persona que entró en él, por su
  identificador y en el orden en que las cambiaron (sin horas), y dos marcas del dispositivo. Nada del
  negocio, nada secreto, nada nuevo en el servidor.
- **Quién puede:** cualquiera con sesión, sin permiso (Zócalo 02 · R7.2). «Trabajar sin conexión» se prende
  solo con `offline` del servidor (§ 5): mudarlo de lugar no cambia quién puede, y nadie puede
  reemplazar la opción de la dueña de la huella del celular.
- **Qué entra de afuera:** lo guardado en `localStorage`, que cualquiera con el dispositivo puede
  cambiar. Se valida al leerlo (§ 2). Lo peor que logra quien lo toque es cambiar cómo se ve la
  aplicación en ese dispositivo.
- **Lo que se ve de otros:** en una computadora compartida, quien abra la depuración del navegador ve
  qué identificadores entraron ahí y en qué orden cambiaron algo, nada más: ni horas, ni nombres, ni
  correos. El tope de 20 lo acota.
- **Instalar:** la aplicación instalada es la misma, con el mismo dominio, las mismas cabeceras y el
  mismo service worker. `related_applications` nombra solo su propio manifiesto.
- **El ambiente de pruebas:** el manifiesto es el mismo en los dos ambientes, con el mismo nombre e
  ícono. Un vendedor podría tener dos íconos iguales y cargar ventas en el de pruebas: en pruebas el
  aviso no aparece y la instalada se llama «Ferrebress pruebas» (§ 9).
- **Secretos:** ninguno.
- **Auditoría:** nada (R1.7). «Trabajar sin conexión» anota lo que ya anotaba.

## 8. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «El marco, el arranque y los atajos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- **Cero pedidos** al servidor por esta etapa, también al abrir Configuración.
- Cambiar una preferencia se ve en menos de 16 ms (un cuadro): es poner un atributo en `<html>` o
  volver a dibujar una pantalla.
- Lo guardado: menos de 1 KB con 20 personas.
- **El arranque** suma `motion.ts`, `time.ts`, `install.ts`, las preferencias y la pantalla de
  Configuración: unos 8 KB, sobre los 64 de antes del módulo, dentro del tope de 256 KB que controla
  `pnpm boot` (Carlos lo subió de 64 a 256 KB con este módulo). El aviso para instalar se baja aparte.

## 9. Lo que decidió Carlos

1. **Sin «Como el sistema»:** dos opciones y arranca en 24 horas (Zócalo 04 · R3.1, R3.4).
2. **El celular con la huella de otra persona** dice «Este celular tiene la huella de otra persona:
   solo ella puede trabajar sin conexión acá.» (R5.3); el texto lo elige la marca de huella del
   celular, que no decide nada más.
3. **Dos hojas a la vez:** primero la huella, después el aviso para instalar (R4.6).
4. **El ambiente de pruebas:** sin el aviso, y la instalada se llama «Ferrebress pruebas» (R4.7). El
   armado lleva `manifest.webmanifest` y `manifest-testing.webmanifest`, que el armado saca del primero
   y dice «Ferrebress pruebas»; en pruebas, Caddy sirve `/manifest.webmanifest` desde el segundo
   (`rewrite` con `{$ENVIRONMENT}`, que el compose le pasa al contenedor web desde el mismo `.env`).
   La aplicación ya sabe su ambiente por `/api/start` para no mostrar el aviso.
5. **Una tecla que no choque con el marco** para «Animaciones»: Alt D (Alt M, la aprobada, ya era «Más»).

## 10. Pruebas

Las unitarias nombran el escenario (`device-settings-E01`). No hace falta ninguna de punta a punta
nueva: nada pasa por el servidor, y lo que solo el navegador de verdad puede mostrar (el movimiento
apagado, la hoja sobre el marco) lo cubren las capturas. Instalar de verdad no se puede probar en un
navegador sin pantalla: el evento del navegador se simula.

| Escenarios | Prueba |
|---|---|
| E01, E10, E11 | Unitarias de la pantalla: está para cualquiera; «Pronto» avisa que no está; las teclas con Alt |
| E02 a E06, E09 | Unitarias de `preferences.ts`: por persona, la entrada con lo de arranque, el tope, sin poder guardar |
| E07, E08 | Unitarias con dos dispositivos falsos, como las del espejo de 03: la dirección viaja; ninguna clave del módulo ni el aviso pasan por el canal |
| E12 a E15, E35 | Unitarias de `motion.ts` y de la pantalla; capturas de Configuración con el movimiento apagado (con la marca de espera y la barra moviéndose) y con el sistema pidiendo no animar |
| E16 a E19 | Unitarias de `time.ts` con cada formato, en la zona del negocio, y de los cinco lugares que escriben horas |
| E20 a E24 | Unitarias de `install.ts` con `beforeinstallprompt`, `display-mode` y `getInstalledRelatedApps` simulados |
| E25 a E27, E36 | Unitarias de `install-offer.ts` y de la hoja (trabada mientras contesta; con otra hoja abierta, espera); captura del aviso sobre Vender en el celular |
| E28 a E31 | Unitarias del renglón en sus tres estados y de que Más ya no lo muestra; capturas |
| E32 a E34 | Unitarias de `rules.ts` y de la pantalla |
| E66 a E74 | Unitarias de `platform/appearance/palette.ts` (leer, validar, poner la marca, sin poder guardar) y de la pantalla (las muestras, las flechas, Alt C, «Así la tenés», «Volver a como viene» y que la clave no pasa por el canal del espejo); captura del fundido apagado |
| Zócalo 00 · E84 a E86 | Capturas de Cobrar con los cuatro medios de pago, las señales y la acción en las cuatro paletas y los dos modos, que miden el contraste de cada texto (4,5:1, salvo el botón apagado) y que cada medio de pago no se confunda con otro ni con la acción; una captura impresa en Bosque oscuro, igual que en Lavanda |
| E65 | Unitarias de `rules.ts` y de la pantalla: con un modo elegido está «Volver a como viene»; al tocarlo, se borra la elección, el modo sigue al sistema y el botón desaparece |
| Sin conexión | Configuración abre sin red después de una versión nueva, y «Trabajar sin conexión» se apaga |
| Seguridad | Con el permiso, la huella de otra persona en el celular y la llave tocada, la opción guardada no cambia; lo guardado roto, con `__proto__`, con claves que no son UUID o con más de 20 filas se toma bien |

## 11. Tareas

1. **El código común** (tomar «Código común» en el plan antes): `platform/motion.ts` con la regla de
   `base.css`, `keeps-moving` y lo hecho en código con `still()`; `platform/time.ts` y su control en
   `pnpm lint`; `platform/install.ts` con `id` y `related_applications` en el manifiesto; `locked` en
   `ui/sheet`.
2. `[P]` Los cinco lugares que escriben horas pasan a `formatTime` y `formatHour`. Depende de 1.
3. `[P]` El módulo sin pantallas: `preferences.ts`, `rules.ts`, `install-offer.ts`, `settings.ts`,
   `texts.ts` y `watchPreferences` en `main.ts`, antes del primer dibujo.
   Depende de 1.
4. `sign-in` y el marco: el renglón con sus tres estados por la fachada; sale de Más; `notYet` por la
   fachada del marco; el menú con su dirección. Depende de 3.
5. Las pantallas: Configuración (en el arranque) y el aviso para instalar, con sus capturas. Depende de
   3 y 4.
6. Las revisiones del código y de seguridad (paso 7), y el manual (paso 9).
7. Los colores (§ 12): primero el código común (`platform/appearance/palette.ts`, las hojas de
   `styles/palettes/` y la impresión neutra); después el renglón «Colores», con sus capturas.
   Depende de la maqueta aprobada del renglón y de la del modo oscuro de cada paleta.

## 12. Los colores (R11)

- **Lo que sirve a cualquier aplicación,** en `platform/appearance/palette.ts`, junto al modo: la lista de
  paletas, leer y validar lo guardado (`palette`, § 2), poner `data-palette` en `<html>` y avisar el
  cambio. No sabe nada del negocio ni de la persona. Lavanda no pone la marca: es la de `:root`.
- **Las hojas,** una por paleta en `styles/palettes/`, redefinen solo variables de color, con los
  mismos nombres de `tokens.css`, bajo `[data-palette="<id>"]` y
  `[data-palette="<id>"][data-theme="dark"]` (architecture.md, «Un módulo de la aplicación»). Van en
  el arranque: son chicas (unos 2 KB cada una) y así Configuración y la entrada abren sin red y sin
  parpadeo. Los valores, los de la maqueta (`mockups/v15/design-notes.md`, «Las paletas en prueba»).
- **Antes del primer dibujo,** el mismo guion que pone la marca del modo pone la de la paleta, en la
  entrada también, antes de saber quién es (R11.3).
- **El cambio** usa el mismo fundido que el modo (Zócalo 00 · R11.5): una sola pieza para los dos, que con
  `motionOff` no anima.
- **Sin espejo:** `palette` no es un valor con nombre; la pantalla la lee y la cambia con un `Store`
  del dispositivo, como las preferencias (R1.6).
- **Lo impreso** no lleva la paleta: `@media print` pone los valores neutros, iguales con las cuatro
  (Zócalo 00 · R11.8).
- **Seguridad:** `palette` es un valor más de `localStorage`, que cualquiera con el dispositivo puede
  cambiar; se valida contra la lista y lo que no está vale como Lavanda. Lo peor que logra quien lo
  toque es cambiar los colores de ese dispositivo. No pasa por el servidor ni va a Quién hizo qué.
- **Performance:** cero pedidos; cambiar de paleta es poner un atributo en `<html>`, dentro de un
  cuadro. El arranque suma las tres hojas, dentro del tope de `pnpm boot`.

## 13. La 1.5 y los permisos de rol

Lo que suma el diseño técnico de toda la aplicación: la versión simplificada y «Configuración
completa» (Zócalo 04 · R12; 02 · R9.2, R9.5), el lugar donde otros módulos ponen sus secciones
(`device-settings.sections`) y la pantalla en la vista 1.5 (ADR-026). Lo de las etapas a y b sigue;
donde esta sección dice otra cosa, manda esta. Lo que cambia en lo mío (el nombre, el recibo) está en
[device-settings-b.md](device-settings-b.md) § 13.

### 13.1. Qué resuelve

| Reglas | Escenarios | Dónde |
|---|---|---|
| Zócalo 04 · R12.1 a R12.3, R12.5; 02 · R9.2, R9.5 | Zócalo 04 · E76, E78, E80 | § 13.2, § 13.3 |
| Zócalo 04 · R12.4 | Zócalo 04 · E81 | § 13.4 |
| Zócalo 04 · R12.6 | — (lo prueba keyboard-shortcuts.md) | § 13.4 |
| Zócalo 04 · R12.1 (el recibo de una línea), R12.2 (el nombre del sistema) | Zócalo 04 · E77, E79 | device-settings-b.md § 13 |
| La paleta antes de dibujar (frame.md § 8) | Zócalo 04 · E80 | § 13.3 |

### 13.2. El permiso y lo que se ve

- **El permiso** `device-settings.full` («Configuración completa», grupo Configuración, `personal`) en
  `src/shared/contracts/permissions/device-settings.ts`.
- **Lo que vale para la persona** sale de una sola regla pura, `effective(chosen, granted, initial)`
  (ADR-027), en `rules.ts`: con el permiso, lo que eligió; sin él, lo de arranque de Zócalo 04 · R12.2
  (Lavanda, las animaciones como pide el sistema, 24 horas). **Lo elegido no se borra** (02 · R9.5;
  Zócalo 04 · R12.5): queda en `preferences` y en `palette`, y vuelve con el permiso (E80).
- **Se aplica con la persona:** `watchPreferences()` (§ 5) ya pone `motionOff` y `timeFormat` al
  cambiar la persona; ahora además mira el permiso, y vuelve a mirar cuando cambia la huella `p`
  (users.md § 20), sin recargar.
- **Las versiones de la pantalla** (Zócalo 04 · R12.1, R12.3), armadas por el modelo
  (`screens-model.ts`, sin la vista):
  - **Simplificada,** para cualquiera con sesión: «Instalar en este dispositivo» y «Lo tuyo» (mis
    celulares con huella, mis sesiones con «Cerrar» y «Cerrar todas», y «Se me perdió», con una línea
    al cortar) (E76). Después, las secciones registradas (§ 13.4) que la persona puede ver.
  - **Completa,** con `device-settings.full`: suma los colores, las animaciones, el formato de la hora,
    el nombre del dispositivo, «Así la tenés», «Volver a como viene» y el recibo.

### 13.3. La paleta antes de dibujar

La paleta es del dispositivo (§ 12) y el permiso, de la persona. Antes de saber quién es (la entrada,
el primer dibujo), el guion que pone la paleta no tiene el permiso. **Regla:** el dispositivo guarda,
junto a `palette`, `palette-on` (`true` o nada): lo escribe `watchPreferences()` con
`can(person, 'device-settings.full')` de la última persona que entró. El guion pone la paleta solo con
`palette-on`; si no, Lavanda. Es estético (no protege nada; frame.md § 8): lo peor que logra quien lo
toque es ver otros colores en la entrada.

### 13.4. Las secciones de otros módulos (`device-settings.sections`)

- **Un lugar con nombre** (frame.md § 7.12) de la forma `{ id, need, title, section, group,
  desktopOnly?, offline? }` (`group: 'mine'`, lo de «Lo tuyo»), la de la arquitectura («Los
  registros»). Lo registran:
  - `offline` (G7): «Trabajar sin conexión», con `offline.work` (Zócalo 04 · R12.4, E81). El renglón de
    hoy (`OfflineRow`, por la fachada de `sign-in`) se muda a `offline` y se registra acá: la
    pantalla deja de nombrarlo.
  - `mcp` (G2): «Mis IA conectadas», con `mcp.connect`.
  - `keyboard-shortcuts`: «Atajos de teclado», con `keyboard-shortcuts.use`, solo en la computadora
    (keyboard-shortcuts.md § 7.5).
- **El orden** es el del registro en el armado de la aplicación ([assembly.md](assembly.md)).
- **Sin el `need`, la sección no está** (E81); sin conexión, cada sección dice si anda (`offline`).

### 13.5. Pantallas en la 1.5

- **El modelo no cambia** salvo por § 13.2 y § 13.4. **La vista** pasa a `views/v15/device-settings/`,
  según la maqueta `docs/design/mockups/v15/desktop|phone/device-settings/` (la versión simplificada y
  la completa), desde las piezas del kit.
- **El teclado** (Alt C/D/H/I/V de § 6 y Alt K, Alt X de la etapa b) pasa a
  `modules/device-settings/shortcuts/keys.ts`, con el nombre de cada acción (keyboard-shortcuts.md
  § 7.3). Las letras que dependen de «Configuración completa» solo valen con ella (su comando mira el
  permiso).
- **Configuración no pide permiso** y es la primera opción de quien no tiene ninguna pestaña (frame.md
  § 7.1). Exporta su opción de Más (`moreOption`).

### 13.6. Seguridad

- **El permiso solo decide qué se ve y qué vale en el dispositivo:** no protege datos del negocio.
  Lo guardado sigue validándose al leer (§ 2).
- **La ruta del nombre del dispositivo** pide el permiso (device-settings-b.md § 13).

### 13.7. Lo que ofrezco y lo que pido

**Ofrezco:** el lugar `device-settings.sections`; el permiso `device-settings.full`; `effective` para
quien tenga un «Para vos» con algo elegido (el espejo no lo usa; el teclado, sí, por lo que eligió).

**Lo que me piden los demás diseños** (juntado en la 3d, T164):

- **«Lo tuyo»** dibuja el interruptor «Dispositivos · IA conectadas» con las secciones que tienen
  `group: 'mine'` (`mcp`).
- **Las secciones de `offline`** («Trabajar sin conexión», con su renglón de tres estados) **y de `mcp`**
  («Mis IA conectadas») entran por `device-settings.sections`, con la forma de [la arquitectura](../architecture.md), «Los registros»
  (`desktopOnly`, `offline`), y `effective` en la arquitectura.

**Pido:**

- **A `offline`:** «Trabajar sin conexión» como sección: resuelto en [offline-b.md](offline-b.md), § 12.
- **A `mcp`:** «Mis IA conectadas»: resuelto en [mcp.md](mcp.md), § 12.
- **A la base:** `effective` y la forma de `device-settings.sections`: resuelto en [la arquitectura](../architecture.md), «Los registros» y la sección de las paletas y los «Para vos».

### 13.8. Tareas

8. **El permiso y lo que vale** (`permissions/device-settings.ts`, `effective` en `rules.ts`,
   `watchPreferences` con el permiso, `palette-on`). Pruebas: Zócalo 04 · E78, E80. Depende del
   catálogo con `Need` (E1a).
9. **El lugar de las secciones** y la mudanza de «Trabajar sin conexión» a `offline`. Prueba: Zócalo 04 ·
   E81. Depende de 8 y del registro de lugares (frame.md, tarea 6).
10. **La pantalla en la 1.5**, simplificada y completa, con sus capturas en claro y oscuro, en el celular
    y la computadora, con los atajos de `keys.ts`, que escribe la tarea 3 de [keyboard-shortcuts.md](keyboard-shortcuts.md). Prueba: Zócalo 04 · E76. Depende de 8, 9 y del marco
    (frame.md, tarea 7).

**Tarea 11, lo que piden los demás diseños** (entrega: E1b; va después de las tareas de arriba que toca): El interruptor de «Lo tuyo» con `group: 'mine'` (§ 13.7).

