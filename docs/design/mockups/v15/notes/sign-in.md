# Versión 1.5 · 01 · Entrar

La entrada de la 1.5, en la computadora (`desktop/sign-in/`) y en el celular (`phone/sign-in/`), en
claro y en oscuro. Es la primera pantalla con modo oscuro: su paleta está en
`common/theme-dark.css`, para que después se pase a toda la aplicación.

Capturas: `screenshot.png` (claro) y `screenshot-dark.png` (oscuro) en cada carpeta.

## La tarea

**Entrar.**

- **En la computadora:** el código QR, grande y arriba, y debajo «Continuar con Google».
- **En el celular:** «Continuar con Google» y, lado a lado, la huella (el único botón turquesa) y
  «Escanear código QR».

## Lo que se achicó o se guardó

| Antes (la entrada aprobada) | En la 1.5 |
|---|---|
| La escena verde, la foto del celular, el lema grande y los tres puntos de lo que hace Ferrebress | Afuera de la vista. Queda «El sistema del mostrador» chico abajo, con su «?», que abre los puntos |
| «La forma más rápida», «Entra con tu usuario, sin contraseñas, usando tu huella.» | Se sacaron |
| Los dos pasos del QR al lado del código | En el «?» del título «Entrá con tu celular» |
| «Cambia en 1:00 y sirve una vez», con un anillo | Una barra turquesa que se acorta (`scaleX`) y una línea chica: «Cambia en 0:58 · sirve una vez» |
| «Solo entran las personas que un Administrador autorizó…» | «Solo cuentas autorizadas» chico, y el texto entero en su «?» |
| «Tus datos están protegidos», el logo al pie y los tres sellos debajo de la tarjeta | Se sacaron |
| «Ver el manual», una pastilla naranja grande | Un botón liso violeta, abajo, al lado de «El sistema del mostrador», con «Pronto» y Alt M |
| «Esta computadora» y «En línea» | Quedan, juntos, en una sola pastilla chica arriba a la derecha |
| Celular: la foto oscura, «Accedé a tu cuenta para gestionar…» y los dos «o» | Fondo lavanda (u oscuro). El subtítulo va en el «?» de «Iniciá sesión»; un solo «o» entre Google y los dos botones, y otro chico entre la huella y escanear |
| Los avisos con dos líneas (por ejemplo, «Cuando vuelva la conexión, los botones se prenden solos.») | La primera línea a la vista; la explicación, en el «?» del aviso |
| Las hojas del celular (código, huella) | Lo mismo, con un título y una línea; el botón que abre el lector es turquesa |
| Entrando: el título, la bajada larga, el camino y los dos pasos con sus explicaciones | El título, «Ahora Ferrebress abre tu sesión.», el camino y los dos pasos; solo el paso en curso lleva una línea chica |

## Los estados

Se eligen en el panel «Estados» (la pestaña al borde derecho) o con `?estado=`, `?google=` y
`?theme=` en la dirección.

**Computadora:**

- **Normal.**
- **Cuenta no autorizada:** el mensaje de R1.3, con el correo.
- **Sin conexión:** el QR apagado con el ícono de wifi tachado, Google sin internet, el manual
  gris y «Sin conexión» arriba.
- **Demasiados intentos:** Google apagado y la cuenta regresiva.
- **Sesión vencida** y **sesión cerrada desde otro dispositivo:** el aviso arriba del QR.
- **Pasó mucho tiempo:** el aviso de Google vencido, de R2.1.
- **El celular leyó el QR:** «Leído · Esperando la huella» sobre el código.
- **Entrando con Google** y **Entrando con el celular.**
- **La ventana de Google:** una cuenta autorizada y otra no.
- **El botón de Google** (1c):
  - en vivo: llega, tarda o no carga;
  - fijo: cargando, «Conectando con Google…», «Google no responde · Reintentar» (Alt R) y el
    botón.
- **La computadora:** sin nombre («Esta computadora») o con nombre.
- **El ambiente de prueba.**

**Celular:**

- Los mismos avisos que la computadora.
- **Sin conexión, con la huella** y **No se pudo confirmar** (capítulo 15).
- **Las hojas:**
  - ¿la huella la próxima vez? (R2.2);
  - ¿Entrar en Chrome en Windows? (R2.5);
  - otra red (E13b);
  - el código ya no sirve;
  - leyó el QR sin huella vinculada (R2.7);
  - no vinculó la huella (E16c);
  - al aprobar, la cuenta no autorizada;
  - al aprobar, demasiados intentos, con la cuenta regresiva.
- **La cámara** leyendo, y **la cámara que no abre.**
- **Entrando con Google** y **Entrando con la huella.**

**Los caminos que andan:**

- **Google:**
  - en la computadora, la cuenta autorizada → Entrando → Vender;
  - en el celular, la cuenta autorizada → Entrando → la hoja de la huella → Vender;
  - la segunda cuenta muestra «no autorizada».
- **La huella:** Entrando → Vender.
- **Escanear:** la cámara → «¿Entrar en Chrome en Windows?» → la huella → Entrando → Vender.
- **En la computadora, «El celular lee el QR»** (en el panel): Leído → Entrando → Vender.

Desde el panel, Entrando se queda quieto para mirarlo; «Abrir la sesión» sigue a Vender. En la
computadora, Alt muestra las teclas, las flechas marcan las cuentas de Google y Esc cierra la
ayuda y la ventana.

## El modo oscuro

### Cómo se elige: el botón sol/luna

- **De entrada,** como el dispositivo (`prefers-color-scheme`). Si el dispositivo cambia y la
  persona nunca eligió, la página cambia con él.
- **El botón:**
  - un círculo de 40 px en la computadora y de 44 px en el celular, blanco (o tarjeta en
    oscuro), con borde fino y el ícono en violeta;
  - en claro muestra la luna y en oscuro el sol, o sea, el modo al que se pasa;
  - `aria-label` «Modo oscuro» o «Modo claro», `aria-pressed` prendido en oscuro;
  - Alt O en la computadora; en el celular, sin tecla.
- **Al tocarlo:**
  - pasa al otro modo y lo recuerda en `localStorage` «v15-theme» (`light` o `dark`), envuelto en
    `try/catch`: sin almacenamiento, vale solo para esa vista;
  - el panel «Estados» tiene «Modo: como el dispositivo / claro / oscuro», y «como el dispositivo»
    borra lo guardado.
- **La transición:**
  - un fundido de 260 ms entre la vista vieja y la nueva, con View Transitions, que es solo
    opacidad;
  - los dos íconos se cruzan, girando y achicándose (`transform` y `opacity`);
  - con `prefers-reduced-motion`, o en un navegador sin View Transitions, cambia en el acto.
- **Sin titilar:** `theme.js` se carga en el `<head>`, antes de las hojas de estilo, y pone
  `html[data-theme]` antes de pintar.

### Para pasarlo a toda la aplicación

- **`theme.js`:** se copia a `common/` tal cual. Cada página lo carga primero en el `<head>` y
  después carga `theme-dark.css` detrás de `v15.css` o de `phone.css`.
- **Computadora:** el botón va en el menú lateral, arriba, a la derecha del logo, en lugar del
  botón de minimizar el menú, que pasa a su lado; el mismo círculo de 40 px. Con el menú
  minimizado queda debajo del logo. Alt O, si ninguna pantalla usa esa letra (hay que revisarlo).
- **Celular:** en el encabezado de cada pantalla, a la izquierda del «…», con el mismo círculo
  de 44 px.
- **Lo que falta:** `v15.css` y `phone.css` tienen colores fijos fuera de las variables:
  - unas 50 líneas en `v15.css` y 85 en `phone.css`;
  - por ejemplo, `.btn[disabled]` `#BDB6D4`, `.btn-danger:hover` `#FBD9EA`, `.blocker`, el
    `rgba(255,255,255,.55)` del hover de las pestañas y el fondo del cuerpo del celular.
  - El encargo que lo pase a toda la aplicación tiene que pisarlos bajo `html[data-theme="dark"]`.
- **El logo:** en oscuro va `logo-on-dark.png`.
- **El QR:** queda siempre sobre blanco, con los puntos violeta oscuro, en los dos modos. Un QR
  claro sobre oscuro lo leen peor algunas cámaras.
- **El botón de Google:** cambia de tema con el modo: «outline» en claro, «filled_black» en
  oscuro. Los dos son de Google.

### La paleta (`common/theme-dark.css`)

Los valores salen del tema oscuro de `@pancakeswap/uikit`.

- **Lo que se confirmó:** se bajó el paquete de npm (0.64.0, `darkColors`) y se leyó.
- **La diferencia:** el violeta del sitio de hoy, `#A881FC`, no está en ese paquete, que trae
  `#9A6AFF`. Se usa el del sitio, que es el que pidió Carlos y se lee mejor sobre la tarjeta.
- **Lo que no se pudo leer:** el código actual de PancakeSwap en GitHub no estaba al alcance de
  esta sesión.

Mismo nombre de variables que `palette.css`, para que cualquier pantalla tome el modo sola:

| Variable | Oscuro | Por qué |
|---|---|---|
| `--background` | `#08060B` | `background` de PancakeSwap: casi negro, con un dejo violeta |
| `--wash` | `#0D1118 → #120D1B → #09070D` | El degradé «bubblegum» oscuro (`#313D5C → #3D2A54`) pero muy apagado: con su brillo original, las tarjetas `#27262C` quedarían más oscuras que el fondo y parecerían hundidas |
| `--surface` | `#27262C` | `backgroundAlt`: la tarjeta |
| `--surface-hover` | `#2F2D36` | La tarjeta un paso más clara |
| `--pressed` | `#353240` | Lo apretado, otro paso más |
| `--sunken` | `#372F47` | `input`: los campos y los botones suaves, violeta hondo |
| `--sunken-2` | `#433A57` | El campo con el puntero encima |
| `--border` | `#383241` | `cardBorder` |
| `--border-strong` | `#524B63` | `disabled`. El `inputSecondary` de PancakeSwap (`#262130`) es más oscuro que la tarjeta y no se ve como borde |
| `--ink` | `#F4EEFF` | `text`: lila casi blanco, 14:1 sobre la tarjeta |
| `--text-2` | `#B8ADD2` | `textSubtle`, 8:1 |
| `--text-3` | `#8C84A3` | Entre `textSubtle` y `textDisabled` (`#666171`, que da 2,6:1 y no se lee); 4,4:1 |
| `--on-dark` | `#FFFFFF` | Igual |
| `--pine` | `#A881FC` | El violeta secundario del sitio de hoy, 5,5:1 sobre la tarjeta (el `#7645D9` claro da 2,6:1) |
| `--pine-2` | `#9A6AFF` | `secondary` de uikit 0.64: el hover |
| `--pine-soft` | `#33294D` | El violeta al 20 % sobre la tarjeta: lo elegido, la ayuda abierta |
| `--pine-text` | `#C2A6FF` | El violeta como texto sobre `--pine-soft` |
| `--action` | `#1FC7D4` | `primary`: el mismo turquesa, la única acción fuerte |
| `--action-strong` | `#0098A1` | `primaryDark` |
| `--action-soft` | `#15363F` | El turquesa al 15 % sobre la tarjeta |
| `--action-text` | `#53DEE9` | `primaryBright`: el turquesa como texto se lee sobre lo oscuro |
| `--on-action` | `#191326` | `invertedContrast`. La letra sobre turquesa sigue oscura, como decidió Carlos en el piloto |
| `--success` / `-soft` / `-text` | `#31D0AA` / `#16352F` / `#5EE0BF` | La menta, igual. El fondo es hondo; el texto, un paso más claro para 7:1 sobre su fondo |
| `--urgent` / `-soft` / `-text` | `#FFB237` / `#3A2E1A` / `#FFC867` | Lo mismo con el amarillo |
| `--error` / `-soft` / `-text` | `#ED4B9E` / `#3E1F34` / `#FF7DBF` | Lo mismo con el rosa |
| Medios de pago | efectivo `#2DBE93`, transferencia `#5A9CF0`, tarjeta `#B48AF7`, cuenta `#E0954A` (y sus `-soft` hondos) | El mismo tono de cada medio (decisión de un color fijo por medio), un paso más claro para que se lea sobre lo oscuro |
| `--credit-balance` | `#5EE0BF` | El del texto de «bien» |
| `--shadow-1` … `--shadow-up` | Negro al 35–85 % | Sobre lo oscuro la sombra violeta no se ve; la separación la dan el borde y la tarjeta más clara que el fondo |
| `--shadow-action`, `--shadow-press` | Negro al 30 % | El relieve de abajo de los botones, igual que en claro |
| `--ring`, `--ring-error` | `#A881FC` y `#ED4B9E`, con halo al 30–35 % | El foco con el violeta claro |

La letra, los espacios, los radios y el movimiento no cambian.

## Lo que en la documentación frena

1. **La entrada no se rediseña:**
   - la constitución y el `CLAUDE.md` dicen que la entrada (01) no se rediseña, y el rol del
     diseñador de la 1.5 también;
   - Carlos la pidió.
   - **Propuesta:** si elige esta, que se quite esa frase y que 01 · R7.1 apunte a la maqueta
     elegida.
2. **R7.1 y E38: la entrada se ve como `sign-in/adapted/` y `sign-in-phone-dark/final/`:**
   - esas maquetas tienen la escena verde y el naranja propio (`#D83F0E`) en la computadora, y en
     el celular la foto oscura, Google Sans y siempre oscura;
   - la 1.5 cambia todo eso: toma la piel de la aplicación y el modo del dispositivo.
   - **Propuesta:** que R7.1 diga qué tiene que haber (el QR, Google, la huella, escanear, los
     avisos) y apunte a la maqueta elegida para cómo se ve.
3. **R7.1, los textos del celular:**
   - la regla pide a la vista «Accedé a tu cuenta para gestionar precios, ventas y stock desde
     cualquier lugar.»;
   - lo pasé al «?» de «Iniciá sesión». El lema, las tres formas con su línea, los «o» y «¿No
     tenés cuenta?…» quedan.
   - **Propuesta:** que el subtítulo sea ayuda, no texto fijo.
4. **R7.2, «Ver el manual» debajo de lo que hace Ferrebress:**
   - lo que hace Ferrebress pasó al «?» de «El sistema del mostrador», y el manual quedó a su
     lado, abajo.
   - **Propuesta:** que la regla diga «a la vista en la entrada de la computadora», sin decir
     debajo de qué.
5. **R2.1, el botón de Google:**
   - la maqueta aprobada usa el tema azul relleno (`filled_blue`);
   - acá va «outline» (blanco) en claro y «filled_black» en oscuro, para que el único color fuerte
     siga siendo el turquesa y el botón acompañe el modo. Son temas de Google; el botón sigue
     siendo el suyo, en su marco y sin atajo.
   - **Propuesta:** que la regla diga que el tema sigue al modo.
6. **R2.11 dice «Entrar con la huella» y R7.1 dice «Ingresar con huella»:** viene de antes. Usé
   el de R7.1, que es el de la pantalla. Habría que unificarlo.
7. **00 · R2.8, cada botón con su letra:**
   - los «?» no la tienen, como en el piloto;
   - el sol/luna lleva Alt O.
   - **Propuesta:** que la ayuda quede fuera de la regla, o que se le dé una letra común (por
     ejemplo, F1 abre la ayuda de lo marcado).
8. **R3.4, la entrada encima de lo que había:** cuando la sesión vence, la entrada aparece
   encima de la pantalla. La maqueta muestra la entrada sola, con el aviso, como la aprobada.
9. **Lo que agregué porque la regla lo pide y la maqueta aprobada no lo mostraba:**
   - el aviso de Google vencido (R2.1);
   - el código que ya no sirve (pantallas, fila 1);
   - leer el QR sin huella vinculada y no vincularla (R2.7, E16b y E16c);
   - las negativas al aprobar con la cuenta regresiva (R2.5);
   - la cámara que no abre (R2.5).
