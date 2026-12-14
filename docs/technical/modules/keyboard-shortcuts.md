# Diseño técnico · Atajos de teclado (`keyboard-shortcuts`)

Cómo se construyen los atajos de teclado de la 1.5: la navegación con las flechas, las letras con Alt,
los atajos de arranque de cada pantalla, los que elige cada persona y se guardan en el servidor, el
mapa que se imprime, y las teclas en las ayudas y en el manual. Implementa el
[capítulo 21](../../chapters/21-keyboard-shortcuts/rules.md)
con el permiso «Atajos de teclado» que reemplaza a la extensión (02 · R9.2, R9.5; 00 · R12.2), y la
maqueta `docs/design/mockups/v15/desktop/keyboard-shortcuts/`.

Las decisiones de fondo: [ADR-040](../adr/ADR-040-keyboard-shortcuts-per-person.md) (los atajos de
arranque, en cada módulo; los elegidos, de la persona en el servidor) y
[ADR-041](../adr/ADR-041-keys-in-texts-and-layer-gate.md) (las teclas en los textos, y una sola puerta
que prende o apaga el teclado por el permiso).

**Lo que ya existe y se conserva:** el motor genérico `packages/keyboard` (las dos capas, `startShortcuts`,
`startNavigation`, `defineShortcuts`, `combo.ts`), los atajos que declaran las pantallas en
`modules/<module>/shortcuts/<screen>.ts` y las teclas a la vista de `platform/view/shortcut-hints.ts`.
**Cambia:** el mapa fijo de `src/app/keyboard/shortcuts/keymap.ts` se reparte por módulo; las capas se
prenden por el permiso; se suman lo elegido por la persona, la pantalla de Configuración, el mapa y las
teclas en los textos.

## 1. Qué resuelve

| Reglas | Escenarios (21) | Dónde |
|---|---|---|
| R1.1 a R1.5; 00 · R12.2; 02 · R9.5 | E01 a E04, E47 a E49 | § 7.1 (la puerta) |
| R2 (la navegación) | E05 a E16 | § 7.2 (ya construida, salvo Alt + .; se prueba en la 1.5) |
| R2.8, R2.9 («Otras cosas») | E17 a E21 | § 7.2 |
| R3, R4 (las letras y las teclas de cada pantalla) | E22 a E29 | § 7.3 |
| R5 (cambiar los atajos) | E30 a E43 | § 2, § 3, § 7.5 |
| R6 (el mapa, el manual y las ayudas) | E44 a E46 | § 7.4, § 7.6 |
| R7.4 (con el espejo) | — (lo prueba el espejo) | § 5 |
| Seguridad | E50, E51 | § 3, § 8 |

**21 · E47 y E48** («se lo dan a uno de sus roles», «le sacan el permiso y se lo vuelven a dar») se
prueban dándole o sacándole «Atajos de teclado» a un rol de la persona (02 · R9.5).

## 2. Entidades

### `keyboard_shortcuts.choices` (nueva, migración `001-choices`)

Los atajos que eligió cada persona; solo lo que se apartó del arranque.

| Columna | Tipo | Qué es |
|---|---|---|
| `user_id` | `uuid` | La persona; `references users.users(id) on delete cascade` |
| `command` | `text` | La acción: `'<screen>.<command>'` o `'app.<command>'`, como en el mapa; hasta 100 caracteres |
| `combo` | `text` nulo | La tecla elegida, normalizada por `combo.ts` («Alt+Shift+O»), hasta 40 caracteres; **nulo es «Sin tecla»** (R5.9) |
| `updated_at` | `timestamptz` | Cuándo; da la huella de la cabecera |

- **Clave primaria `(user_id, command)`.** Un índice único parcial no hace falta: dos acciones de la
  misma pantalla con la misma tecla las controla la regla (§ 7.5), porque el arranque puede cambiar con
  una versión nueva y la base no sabe qué pantalla es cada acción.
- **Lo que no se guarda:** las teclas de arranque (están en el código, R5.9) y las acciones que la
  persona dejó como vienen (volver a como viene borra la fila).
- **Al sacarle el permiso no se borra nada** (02 · R9.5): las filas quedan y vuelven con el permiso.
- **Una acción que ya no existe** (una versión nueva la sacó) queda en la tabla y la aplicación la
  ignora; la limpia la tarea de mantenimiento de `users` al borrar una persona (la cascada).
- **El tamaño:** cientos de acciones por persona como mucho; la tabla no necesita más índices.

En el dispositivo, `localStorage` `shortcuts` (por persona): `{ [userId]: { hash, choices } }`, la
última copia bajada, para que anden sin conexión (R5.8, E40). Como mucho 20 personas; se valida al
leer.

## 3. API

Las dos rutas actúan siempre sobre la persona de la sesión: no reciben un identificador de persona
(E51). Las dos piden `keyboard-shortcuts.use`; sin él, 403 «Sin permiso» (E50, por la ruta).

| Ruta | Qué hace | Cuerpo | Respuesta |
|---|---|---|---|
| `GET /api/me/shortcuts` | Lo que eligió la persona | — | `{ hash, choices: { command, combo \| null }[] }` |
| `PUT /api/me/shortcuts` | Reemplaza lo que eligió, entero | `{ choices: { command, combo \| null }[] }`, hasta 500 | La misma que `GET` |

- **Un solo `PUT` con la lista entera** cubre poner una tecla, cambiarlas de lugar (dos filas a la vez,
  R5.4), volver a como viene una (sacar su fila) y todas (lista vacía): la regla de qué choca la corre
  la aplicación, que tiene el mapa de arranque; el servidor no conoce las pantallas. Así, cada cambio es
  atómico y no queda un estado a medias.
- **Lo que controla el servidor** (`rules.ts`, puro): la forma (`schema.ts`); cada `command` con la forma
  de un identificador (`^[a-z0-9-]+(\.[a-zA-Z0-9-]+)+$`); cada `combo` normalizado por `combo.ts` del
  paquete, **armado con las teclas que se pueden elegir** (R5.3: con Alt, con Ctrl, con Alt y Mayús, con
  Ctrl y Mayús, o sola; `allowedShape` de `packages/keyboard/src/shortcuts/shape.ts`, la misma que usa la
  aplicación) y **fuera de las reservadas** (las del navegador, las de editar y las de moverse, R3.4, R5.2,
  R5.5, con las que Chrome se guarda aunque R5.5 no las nombre: Ctrl + Mayús + W, Ctrl + Mayús + Tab, Ctrl + RePág, Ctrl + AvPág y Ctrl + Mayús + Q; la misma lista que usa la aplicación, en `packages/keyboard/src/shortcuts/reserved.ts`; `reservedKind(combo)` dice si es del navegador o de moverse, y `normalizeCombo` da la forma única de la combinación; `resolveKeymap` compara las teclas tal como llegan, así que lo elegido llega normalizado del servidor y cada tecla de arranque de un `keys.ts` se escribe ya normalizada, lo que controla una prueba de E1a.17); sin
  `command` repetido; como mucho 500. Lo que no cumple, 400 con el renglón (`{ error: 'bad-request',
  row }`, desde 0); lo que no tiene la forma del esquema, 400 sin renglón. Una tecla que no llega escrita
  como la deja `normalizeCombo` se rechaza, no se corrige: la aplicación la manda ya normalizada.
- **No se controla en el servidor** que dos acciones de una pantalla no compartan tecla: es comodidad
  de la persona, y la regla depende del mapa de la versión (§ 7.5). Si llegara, la aplicación lo trata
  como R5.9 (gana la primera, la otra «Sin tecla»).
- **Idempotente:** mandar la misma lista dos veces deja lo mismo. Con el límite de pedidos por sesión
  que ya tiene el servidor, en el `PUT`: 60 por minuto.
- **El reemplazo es una sola sentencia** (`data.ts`): borra las filas que no están en la lista y pone
  al día las demás (`insert … on conflict do update`), atómica sin abrir una transacción; una fila que
  no cambió conserva su `updated_at`. La respuesta de los dos lleva las filas ordenadas por acción, letra
  por letra (`byCommand` de `rules.ts`, en JavaScript: la base ordenaría con el idioma de su intercalación).
- **La forma** (el cuerpo, los topes y la respuesta) está en `src/shared/contracts/keyboard-shortcuts.ts`,
  que usan el servidor y la aplicación. El servidor importa `reservedKind`, `allowedShape` y `normalizeCombo` de
  `@ferrebress/keyboard/combos`, la entrada del paquete sin la navegación ni el motor de los atajos (lo
  controla `pnpm imports`), así que su imagen lleva ese paquete.

**La cabecera:** el campo `k` (`need: 'keyboard-shortcuts.use'`) lleva la huella de lo elegido
(FNV-1a de las filas ordenadas, como `p`). Cuando cambia, la aplicación pide `GET /api/me/shortcuts`
(R5.7, E39). Así, otra computadora de la persona se entera con su próximo pedido, sin recargar. Va a
todos los que tienen el permiso, también a quien no eligió nada (la huella de la lista vacía): así
volver todo a como viene en una computadora llega igual a las otras. La huella de cada persona vive en
la memoria del servidor: se calcula al arrancar, con una consulta, y con cada `PUT`; la cabecera no
consulta la base.

## 4. Eventos

- **No publica eventos ni va a Quién hizo qué** (R5.10, E43).
- **Escucha** `users.permissions-changed` (existe, por la huella `p`): no hace nada en el servidor; en la
  aplicación, la puerta (§ 7.1) vuelve a mirar el permiso.

## 5. Conexiones

- **Por `piggyback`:** el campo `k`. Ningún tema del canal.
- **Con el espejo** (R7.4): cada dispositivo usa sus teclas; lo que hace una tecla se espeja como si se
  hubiera tocado su botón, porque la tecla llama al mismo comando del modelo (como hoy). El celular no
  tiene teclas (`touchOnly`).

## 6. Sin conexión

- **Los atajos andan sin conexión** (R5.8, E40) con la copia de `localStorage` `shortcuts`.
- **Cómo se tiene al día la copia** (`modules/keyboard-shortcuts/choices/`): la huella `k` se escucha
  desde el arranque (la cabecera avisa solo cuando un campo cambia, y la capa de los atajos se baja
  después del primer pedido); con la puerta abierta, si la huella no es la de la copia de quien está
  adentro, se baja `GET /api/me/shortcuts` una vez por huella, se guarda y se vuelve a prender el motor
  con el mapa nuevo. Si la bajada no llega, se intenta con la próxima respuesta que contesta bien; lo que
  llega cuando ya entró otra persona, o con el teclado apagado, se descarta. Con la puerta cerrada (el
  celular, sin el permiso) no se baja nada.
- **La copia** la guarda `platform/device/by-person.ts` (lo de cada persona bajo una clave, con tope): la
  persona que bajó hace más tiempo sale primero, y cada valor se valida al leer con la forma de la
  respuesta; lo que no la tiene se descarta y valen las de arranque.
- **Cambiarlos necesita conexión:** sin ella, la lista de Configuración se ve gris con «Sin conexión»
  (00 · R4.4); el `PUT` no se encola.
- **Entrar sin conexión** con «Trabajar sin conexión» (sign-in.md): la puerta mira el permiso de la
  sesión que quedó guardada.

## 7. Pantallas

### 7.1. La puerta: el teclado se prende con el permiso

- **Una sola puerta** en `src/app/modules/keyboard-shortcuts/gate.ts`: `keyboardOn(person, device)` es
  verdadero con la persona entrada, `can(person, 'keyboard-shortcuts.use')` y la computadora. Las dos
  capas de `src/app/keyboard/` (`shortcuts/` y `navigation/`) reciben `enabled: keyboardOn` (ADR-020,
  ADR-027) y el paquete deja de escuchar las teclas cuando es falso; vuelve a mirar al cambiar la
  persona o la huella `p` (E47, E48), sin recargar (R7.2, R7.3).
- **Sin la puerta abierta** el teclado hace solo lo del navegador (Tab, Enter y Espacio sobre el
  botón, el lector de mostrador que escribe y aprieta Enter; E01 a E04; 00 · R12.2): las capas no
  existen y no hay letras a la vista.
- **En la entrada no hay atajos** (R1.5, E49): sin persona, la puerta está cerrada.
- **Cómo se engancha sin tocar `main.ts`:** el `index.ts` de cada capa es chico y solo mira la puerta
  (`keyboardGate`, que sigue a la persona de la sesión) con `whileOpen` de `platform/layers/gated.ts`; recién con
  la puerta abierta baja su `layer.ts` (el motor, los atajos y las teclas) con un `import()` y lo prende,
  y lo apaga al cerrarse. `main.ts` sigue prendiendo las capas con su glob, como cualquier capa.

### 7.2. La navegación y «Otras cosas»

La navegación es la de `packages/keyboard/src/navigation/`, que prende `src/app/keyboard/navigation/` con
las dos teclas de toda la aplicación que son suyas (`app.menu`, Alt 0, y `app.dots`, Alt + .). Las vistas
no escuchan teclas: marcan su HTML (la lista está al principio de `navigation.ts`), y lo que marcan lo
decide el modelo. Así un diseño con cajones en lugar de pestañas (E16) anda igual: marca sus cajones como
pestañas.

- **Las flechas, por zonas** (R2.2, R2.3; `zones.ts`): el menú (la región con letras propias), las
  pestañas de la parte (`data-tabs`, que pone la tira del marco) y los renglones de la pantalla. ↑ ↓
  recorren el menú o los renglones (desde la caja principal también, sin sacar el cursor); ← → recorren
  las pestañas y, desde la primera, llegan al menú; desde la caja van a las pestañas, y desde una fila de
  una grilla o una tabla, al menú. Con algo abierto encima, las flechas recorren lo de encima.
- **Las letras del menú** (R2.7): las de las partes las trae el registro (`letter`, la de la maqueta;
  sin ella, salen del nombre), y las del sol y la luna, minimizar, la persona, la luz y Más son fijas
  (`frameLetters`). Alt 0 saca el cursor de la caja, así la letra sola es del menú. Las letras se ven
  mientras la marca está en el menú.
- **«Otras cosas»** (R2.8, R2.9; `dots.ts`) es la pieza `ui/dots/` (frame.md § 7.6): su botón es el que
  abre Alt + . (`data-dots`) y el menú, una capa con letras propias. Alt + . abre el del renglón marcado;
  si no hay, el de la ficha que se ve (`data-card`; la ficha con dorso se da vuelta) y si no, el de la
  pantalla. Se abre con la primera opción marcada; Esc lo cierra y la marca vuelve a donde estaba. Cada
  opción lleva su letra, que elige `groupActions` del marco. Si se abrió con el cursor en el buscador, el
  cursor se queda ahí y las teclas son de «Otras cosas» mientras está abierto.

### 7.3. Los atajos de arranque, en cada módulo

- **Cada módulo trae los suyos:** `src/app/modules/<module>/shortcuts/keys.ts` exporta
  `keys: Record<command, combo>` con las teclas de arranque de sus pantallas, las que dice su capítulo
  (punto «Los atajos de arranque», R4.1). El mapa de hoy (`keyboard/shortcuts/keymap.ts`) se reparte en
  esos archivos y se borra. Las de toda la aplicación (Alt 0, Alt + ., Alt O, Alt + Mayús + O,
  Alt + Mayús + A, Alt + E; R3.5) están en `src/app/modules/keyboard-shortcuts/app-keys.ts`, y la de
  «Avisar» solo vale con `tickets.report` (o lo que fije tickets.md).
- **Cada acción lleva su nombre,** para el mapa y la lista: `defineShortcuts(screen, { command:
  { run, name } })`, donde `name` es el mismo texto del botón (de `texts/`). El nombre de la pantalla y
  la parte salen del registro del menú (frame.md § 7.1) por el prefijo de la pantalla
  (`screens: string[]` en cada pestaña, assembly.md).
- **Los mapas se juntan** con un glob (`modules/*/shortcuts/keys.ts`, ADR-020) en
  `modules/keyboard-shortcuts/defaults.ts`, con las de toda la aplicación: lo usan la capa, que los
  resuelve con lo elegido (§ 7.5) y se los pasa a `startShortcuts` como hoy, y el manual sin haber entrado
  (§ 7.4).
- **Las de toda la aplicación son comandos de la pantalla `app`**, que declara el marco en
  `modules/frame/shortcuts/app.ts` (el modo y el ojo). `app.<comando>` hace el comando de ese nombre de
  la pantalla de arriba si lo tiene, así Alt + E escanea donde la pantalla ofrece «Escanear» sin que la
  pantalla repita la tecla, y su letra se ve en ese botón. Alt 0 y Alt + . son de la navegación. Mientras
  `tickets` no exista, Alt + Mayús + A no hace nada.
- **Las teclas de hoy que chocaban con R3.1 y R3.5 se movieron:** Alt O era de cinco pantallas (la foto
  del producto pasa a Alt F, «Volver a como viene» de Configuración a Alt V, «Volver» del manual a Alt R,
  «Nuevo rol» a Alt N y «Volver» del código del vínculo a Alt V); la entrada de Administración usaba
  Alt E y era la novena letra de la pantalla, y queda sin letra (se alcanza con las flechas o Tab).
- **En la entrada no hay atajos** (R1.5): la entrada ya no declara ninguno.
- **Lo que se controla en la prueba** (`keys.test.ts`, que reemplaza a `keymap.test.ts`):
  - cada `command` existe en una pantalla declarada, y cada atajo declarado tiene tecla;
  - **como mucho 8 letras con Alt fijas por pantalla** (R3.1, E24) sin contar las de toda la
    aplicación;
  - ninguna choca con una de toda la aplicación ni con otra de su pantalla (salvo las que nunca se usan
    a la vez, como hoy), y ninguna es reservada (R3.4, E26);
  - las de toda la aplicación son las de R3.5 (E27).
- **Las teclas a la vista** (R3.2, E22, E23) siguen saliendo por `shortcut-hints`; las pinta `ui/key-hint/`
  sobre el botón mientras se aprieta Alt.

### 7.4. Las teclas en los textos (R6.2)

- **Las ayudas y el manual escriben las teclas con una marca, nunca la tecla:** `[[sales.charge]]` dice
  la tecla de esa acción; `{{con teclas||con el mouse}}` elige un texto según haya teclado (como en la
  maqueta). La marca se resuelve en `platform/view/keys-in-text.ts` (genérico, sin negocio):
  `keysInText(text, resolve)` donde `resolve(command)` devuelve la tecla o nada.
- **Quién llena `resolve`:** la capa de atajos, al prenderse y con cada cambio de lo elegido, deja en
  `keyResolver` de la fachada las teclas de la persona (las elegidas o las de arranque), dichas como en la
  lista («Alt + Y»; una acción «Sin tecla» dice «Sin tecla»), y lo saca al apagarse. Sin la capa (sin el
  permiso, en el celular), `keyResolver` está vacío, `keysInText` recibe nada y usa la forma «con el
  mouse» (E46); una marca suelta, fuera de `{{…||…}}`, no dice nada. **En el manual abierto sin haber
  entrado** (R6.2, E45), el manual pide las de arranque a la fachada: `loadDefaultKeys()` las baja recién
  entonces (devuelve una promesa, así no suman al arranque) y no lee la sesión; `resolverOf(keymap)` las
  convierte en `resolve`.
- **«Escapa lo que inserta»:** los textos se dibujan como texto, nunca como HTML, así que no se pasan a
  entidades; `keysInText` resuelve cada marca en una sola pasada, y lo que inserta (la tecla, que puede
  elegir la persona) no se vuelve a leer como marca.
- **En el capítulo del manual que explica los atajos** se ven siempre las de arranque (R6.2, excepción).
- Lo usan el modelo de `help/` (frame.md § 7.6) y el del manual (manual.md § 12).

### 7.5. Configuración → Atajos de teclado

Una sección de Configuración que este módulo pone por el lugar `device-settings.sections`
(`{ id: 'keyboard-shortcuts', need: 'keyboard-shortcuts.use', title, section, group: 'preferences',
desktopOnly: true }`, con `registerShortcutsSection` del modelo, que llama la vista al importarse):
con el permiso, en la computadora, haya o no «Configuración completa» (R5.1). En el celular no está
(E46).

**El modelo** (`modules/keyboard-shortcuts/model.ts`, sin la vista) y **las reglas** (`rules.ts`, puras):

| Regla | Dónde | Escenarios |
|---|---|---|
| La lista: primero las de toda la aplicación y después cada «Parte · Pantalla», en el orden del menú, con el nombre de la acción y su tecla; buscador por nombre o por tecla | `shortcutMap(defaults, names, places)` en `rules.ts`; los renglones y el buscador, en `list/rows.ts` | R5.1, R6.1 |
| Tocar una acción: «Apretá la tecla nueva»; tocarla otra vez deja de esperar | `wait(command)` del modelo | E30 |
| La tecla apretada: si es reservada, por qué no; si no se arma con Alt, Ctrl, Alt y Mayús, Ctrl y Mayús o sola, se sigue esperando; si no, se elige | `pressedOutcome(combo)` en `rules.ts` → `'browser'`, `'navigation'`, `'wait'` o `'take'` | E34, E35, R5.3 |
| Una tecla reservada del navegador o de editar: «Esa tecla la usa el navegador; elegí otra» | `pressedOutcome(combo)` → `'browser'` | E34 |
| Una de moverse (también Esc, que la deja como estaba): «Esa tecla es para moverse» | `pressedOutcome(combo)` → `'navigation'` | E35, R5.1 |
| Una que ya usa otra acción de la misma pantalla o de toda la aplicación: «Alt + B ya es «Buscar»», con «Cambiarlas de lugar» o «Cancelar»; de otra pantalla no choca | `clash(keymap, command, combo)` y `swap(choices, defaults, keymap, change)` en `rules.ts`; `swap()` y `cancel()` del modelo | E31, E32, E33, R3.3, E25 |
| Lo elegido con una tecla nueva: si es la de arranque, sale de la lista | `choose(choices, defaults, command, combo)` en `rules.ts` | E30, E36 |
| «Volver a como viene» de una y de todas, con «Deshacer» 5 s; si la de arranque ya la usa otra, como en R5.4 | `restore(command)` y `restoreAll()` del modelo, con `choose` y `clash`; `changed(keymap, defaults, command)` dice qué renglón lo muestra | E36 a E38 |
| Lo resuelto: las de arranque, con lo elegido encima; una de arranque nueva que choca con una elegida queda «Sin tecla» (R5.9) | `resolveKeymap(defaults, choices)` en `packages/keyboard` | E41, E42 |

- **Se aplica en el momento** (R5.7): el modelo cambia el mapa en memoria, prende la tecla nueva y manda
  el `PUT`; si falla, vuelve a como estaba y avisa (la forma de 06 · R2.1). Sin «Guardar».
- **Sin conexión, gris** con «Sin conexión» (R5.8).
- **De dónde saca la lista sus acciones:** las pantallas las conoce solo la capa de los atajos, así que
  al prenderse deja en `catalog.ts` del módulo (`shortcutCatalog`) las teclas de arranque y el nombre de
  cada acción, y lo borra al apagarse. Los grupos «Parte · Pantalla» salen de `registeredMenu()`: cada
  pantalla va a la pestaña del prefijo más largo que la empieza; las opciones de Más se titulan
  «Más · <pestaña>», y una pantalla que no está en el menú va al final, en «Otras pantallas».
- **Lo elegido es uno solo para la capa y la lista:** `choices/mine.ts` (`myChoices`) lo tiene al día
  `followChoices` y lo cambia la lista en el momento; `sending` cuenta los `PUT` sin contestar, y mientras
  haya alguno la huella `k` de su respuesta no hace bajar la lista otra vez. Con dos cambios seguidos vale
  la respuesta del último.
- **Mientras espera la tecla nueva, los atajos no andan y la tecla la escucha la capa** (ADR-019: en
  `modules/` no se escuchan teclas): el modelo deja en `capturing` (`catalog.ts`) a quién pasarle la
  tecla; la capa de los atajos apaga el motor y escucha en la captura de `window`
  (`keyboard/shortcuts/capture.ts`), sin que la tecla siga a la pantalla, saltea Alt, Ctrl, Mayús y Meta
  solas y le pasa al modelo la combinación ya hecha (`comboOf`), hasta que la tecla llega o se deja de
  esperar.
- **Esc mientras espera** deja la acción como estaba (R5.1) y dice «Esa tecla es para moverse» (E35).
- **El `PUT`** va con `api()` de la plataforma, que recibe el método: así pasa por la misma traba de
  las escrituras del espejo que cualquier pedido.
- **Imprimir el mapa** (R6.1): `documents` arma el PDF con la lista resuelta, en claro (ADR-029); el
  modelo le pasa las filas.
- **La vista:** `views/v15/keyboard-shortcuts/`, armada con la biblioteca sobre el HTML de la maqueta
  (ADR-034): `Search`, `HelpQ`, `Button`, `Notice` (sin conexión), `Card` con `SectionHead` por grupo y
  `Empty`; lo que es solo suyo (el renglón `div.ks-row` y la tecla `span.kcap`) con la hoja copiada tal cual
  en `views/v15/mockup/keyboard-shortcuts/shortcuts.css`. **Sin un botón dentro de otro**, con el criterio
  de la tarjeta y el número de Negocio: la maqueta hace del renglón entero un botón con «Volver a como
  viene» adentro; acá esperar la tecla es un botón propio (`button.ks-pick`, con el nombre y la tecla) que
  tapa el renglón con su relleno y reparte sus columnas (subgrid), y «Volver a como viene» queda aparte,
  encima, con el `title` «Vuelve a <tecla>». Se ve igual que la maqueta; tocar el aviso no vuelve a esperar.
  La hoja propia (`row.css`) hace eso y apaga el latido con las animaciones apagadas (04 · R1.9). Los textos
  son los de la maqueta: el buscador se llama «Buscar un atajo» (y dice «Buscá una acción o una tecla»
  vacío) y la «?», «Cómo se cambia».

### 7.6. Las acciones sin permiso y el espejo

- **Una tecla hace lo mismo que su botón** (R1.4): llama al mismo comando del modelo, que mira el
  permiso, si anda sin conexión y si confirma. Sin el permiso de la acción, la tecla no hace nada y el
  servidor lo rechaza igual (E50).
- **«Avisar» (Alt + Mayús + A)** se registra solo con el permiso de tickets.

## 8. Seguridad

- **Qué datos toca:** las teclas elegidas por cada persona. No son secretas ni personales; igual, solo
  las ve y las cambia su dueño.
- **Quién puede hacer cada cosa:** las rutas piden `keyboard-shortcuts.use` y actúan sobre
  `session.userId`; no existe una ruta para otra persona (E51). Un `PUT` con un `userId` en el cuerpo lo
  rechaza el esquema (no admite campos de más).
- **Qué entra de afuera:** el cuerpo, validado con `schema.ts` (tope de 500, tope de largo, la forma
  del comando, la tecla normalizada y fuera de las reservadas); lo de `localStorage`, validado al leer
  y descartado si está roto. Las marcas `[[…]]` y `{{…||…}}` de los textos son del repositorio, no de la
  persona; `keysInText` no evalúa nada y escapa lo que inserta.
- **Una tecla no saltea un control:** corre el comando del modelo, con sus reglas, y el servidor
  controla todo de nuevo.
- **Secretos:** ninguno. **Auditoría:** ninguna (R5.10). **Límites:** los de la sesión.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «El marco, el arranque y los atajos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- `GET /api/me/shortcuts` en menos de 20 ms (p95) con 500 filas; `PUT`, en menos de 50 ms, con una
  sola consulta (la meta pedía como mucho dos).
- `resolveKeymap` con 1.000 acciones en menos de 2 ms, en caliente y con la mediana (la primera llamada
  de un proceso es más lenta, unos 8 ms); buscar en la lista, menos de 5 ms por tecla.
- La capa de atajos y la pantalla se bajan aparte: con la puerta cerrada no se bajan (no suman al
  arranque).
- Las metas finales las fija la revisión de performance (3b).

## 10. Lo que ofrezco

- **El permiso** `keyboard-shortcuts.use` en `src/shared/contracts/permissions/keyboard-shortcuts.ts`
  (grupo Configuración, `personal: true`).
- **La puerta** `keyboardOn` para las dos capas del teclado.
- **A los módulos con pantallas:** el archivo `shortcuts/keys.ts` y el `name` de cada atajo; la
  prueba que controla las 8 letras.
- **A las ayudas y al manual:** `keysInText` y la fachada `loadDefaultKeys()` (las de arranque, sin
  sesión).
- **A `device-settings`:** la sección «Atajos de teclado» por `device-settings.sections`.
- **A `documents`:** las filas del mapa para imprimirlo.
- **Lo que registra en los genéricos:** su permiso; su campo `k` de la cabecera; su sección de
  Configuración; nada en Quién hizo qué, Administración ni anomalías.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`defineShortcuts`** con `name` en cada comando y la «Parte · Pantalla» armada con `MenuTab.screens`.
- **La letra `k`** está en la lista de la cabecera ([ADR-033](../adr/ADR-033-shared-platform-pieces.md)).
- **Las flechas de una pantalla:** un contexto puede declarar `arrows: 'screen'`, y entonces las flechas y
  Alt + ↑ ↓ van a la pantalla (el editor de `processes`), no a la lista.
- **Alt + Mayús + A** vale con el `need` de «Avisar» de `tickets` (`'session'`).
- **`loadDefaultKeys()` sin sesión y `keysInText`** (§ 7.4), para el manual.

## 11. Lo que pido a otros módulos

- **A la base:** `name`, `screens` y la letra `k`: resuelto en [la arquitectura](../architecture.md), «Los registros» y el [ADR-033](../adr/ADR-033-shared-platform-pieces.md).
- **A cada módulo con pantallas:** su `shortcuts/keys.ts` y las teclas con `[[…]]`: resuelto en la tarea de
  pantallas de cada uno ([assembly.md](assembly.md), § 3).
- **A `tickets`:** el permiso de Alt + Mayús + A: resuelto en [tickets.md](tickets.md), § 10 (`'session'`).
- **A `documents`:** imprimir una lista de filas: resuelto en [documents.md](documents.md), § 10 (`documents.sheet`).
- **A `offline`:** nada: confirmado en [offline-b.md](offline-b.md), § 12.

## 12. Tareas

En orden; cada una empieza por sus pruebas, que nombran los escenarios de § 1.

1. **El permiso y la puerta** (`permissions/keyboard-shortcuts.ts`, `gate.ts`, las capas con
   `enabled`). Pruebas: E01 a E04, E47 a E49; 00 · R12.2. Depende del catálogo con `Need` (E1a).
2. **Lo reservado y `resolveKeymap`** en `packages/keyboard` (`reserved.ts`, «Sin tecla»). Pruebas: E26,
   E34, E35, E41, E42. Sin dependencias.
3. **Los atajos de arranque por módulo** (`keys.ts` de todos los módulos que ya tienen pantallas, una sola
   vez: los diseños de esos módulos lo usan y no lo repiten; `app-keys.ts`, el `name`, borrar
   `keymap.ts`, `keys.test.ts`). Pruebas: E22 a E25, E27 a E29. Depende de 2.
4. **El servidor** (migración `001-choices`, `rules.ts`, `data.ts`, las rutas, el campo `k`). Pruebas:
   E39, E43, E50, E51; la capa de datos al 100 %. Depende de 1.
5. **Lo elegido en la aplicación** (bajar con `k`, la copia en `localStorage`, resolver). Pruebas: E39,
   E40. Depende de 2, 3 y 4.
6. **Las reglas de la lista y el modelo de Configuración** (`rules.ts`, `model.ts`). Pruebas: E30 a
   E38; R5.8. Depende de 5.
7. **La vista de Configuración → Atajos de teclado** en la 1.5, con su captura en claro y oscuro, y el
   mapa impreso. Pruebas: E46; R6.1. Depende de 6, de `device-settings.sections` y de `documents`.
8. **La navegación y «Otras cosas» en la 1.5** (las pestañas del registro, `ui/dots/`). Pruebas: E05 a
   E21. Depende del marco (frame.md, tarea 7).
9. **Las teclas en los textos** (`keys-in-text.ts`, `loadDefaultKeys()`). Pruebas: E44 a E46. Depende de 5;
   la usa manual.md (tarea de la 1.5).
10. **La prueba de punta a punta** de cambiar un atajo en una computadora y usarlo en otra (E39): se le
    justifica a Carlos antes de escribirla (CLAUDE.md).

**Tarea 11, lo que piden los demás diseños** (entrega: E1a; va después de las tareas de arriba que toca): `name` en `defineShortcuts`, «Parte · Pantalla» con `screens`, `arrows: 'screen'` y Alt + Mayús + A con `'session'` (§ 10).

