# Revisión del código · E1a, ola 1 (E1a.01 a E1a.06)

Lo que se revisó: cada paquete contra su «Leer», «Entrega», «Terminado cuando» y «Ojo» de
[E1a.md](../../project/work-plan/E1a.md), las reglas que nombra (de Ferrebress y de Zócalo), el diseño y
«Lo que revisa cada paquete» del [plan](../../project/work-plan/README.md).

Lo que se corrió: la suite unitaria entera con cobertura (411 archivos y 2.407 pruebas pasan; 100 % de
líneas, ramas y funciones), `tsc --build`, `biome check` sobre lo tocado (solo un aviso de un import sin
usar en la auditoría, que no es de esta ola), `jscpd` (0 clones), `pnpm headers`, `pnpm sizes` y
`pnpm plan` (pasan). La meta de `resolveKeymap` se midió aparte (ver E1a.05). No se corrieron las de
punta a punta ni `pnpm screens`. Tampoco se pudo comprobar nada del servidor de pruebas.

Gravedad: **Bloquea** (el paquete no está terminado o rompe algo), **Corregir** (un defecto o una
diferencia con la documentación que hay que arreglar, sin frenar la ola siguiente) y **Mejora**.

Los commits: E1a.01 `360052e`; E1a.02 `e373118`; E1a.03 `ac0c037`; E1a.04 `d571d6b` y `1cc481a`;
E1a.05 `f68a948` (el `427e024` que nombra el pedido es el mismo cambio antes del rebase) y `7d8ef15`;
E1a.06 `7b2f8b6` (la toma, `a9ec1cb`).

---

## E1a.01 · `Need`, `can`, los importes y las letras de la cabecera (Opus)

Bien hecho: `can` y `missingPermission` cumplen ADR-027, con pruebas de `all`, `any`, los dos juntos y la
lista vacía; las letras en una sola lista con `joinLetters`; la cabecera ordenada por letra, igual entre
dos respuestas y por debajo de 150 bytes (`src/server/platform/header-fields.test.ts`, medido con todos
los campos y una versión de 40 caracteres); `useFit` sin temporizador, con `ResizeObserver` que se
desconecta al irse. Las rutas nuevas quedaron en `frame.md` y en la arquitectura.

1. **Corregir · Una aplicación abierta desde antes del despliegue deja de leer toda la cabecera.**
   `src/shared/contracts/header/server-header.ts:46-60` y `src/server/platform/http.ts` (el sello). La
   versión anterior del lector (`parseServerHeader` antes de `360052e`) devolvía `undefined` si faltaba
   `t=`. Ahora el servidor ya no lo manda, así que una aplicación vieja que sigue abierta descarta la
   cabecera entera: no se entera de la versión nueva (el aviso de actualizar sale de ese campo), ni de
   que cambiaron sus permisos (`p=`), ni de los campos `a`, `h` y `l`, hasta que se recarga. La
   documentación dice otra cosa: `header-fields.ts:6-7` y `frame.md` § 5 («una aplicación vieja la
   leería como la hora») suponen que la vieja seguiría leyendo `t`, pero ya no la recibe. **Qué hacer:**
   decidir la transición y escribirla en ADR-033: mandar `t=` una versión más, o subir
   `minContractVersion` para que el servidor rechace a la vieja por el camino de 00 · R5.5. Después,
   corregir el comentario y `frame.md`.
   **Corregido en `49d4c60`.** Se eligió mandar `t=` a las aplicaciones de antes (contrato 4, `timeApartSince`), sin rechazarlas; ADR-033 y `frame.md` § 5; sacar la transición es T171.
2. **Corregir · `Amount.cents` es `number` y la plata de la aplicación es `bigint`.**
   `src/shared/contracts/amount.ts:5-6`. El comentario dice «en centavos, entero, como toda la plata de
   la aplicación», pero los formatos de E1a.02 reciben `bigint` (`formatPrice(cents: bigint, …)`) y un
   costo se guarda en millonésimos (`formatCost(micros: bigint)`, 08 · R3.4). Con `{ cents: number }`, un
   costo no viaja sin perder sus millonésimos, y `ui/amount/` (E1a.12) va a tener que convertir. Lo pide
   así el diseño (`frame.md` § 7.4), así que no es un error del paquete. **Qué hacer:** antes de E1a.12,
   precisar en `frame.md` § 7.4 qué lleva el importe (`bigint`, o la clase de importe y su valor para
   que la pieza elija el formato) y corregir el comentario.
   **Corregido en `49d4c60`.** `cents: bigint`; un costo llega llevado al centavo con `centsOf` (`frame.md` § 7.4).
3. **Mejora · Letras repetidas en dos lugares.** `src/shared/contracts/anomalies.ts:60` y
   `offline-sign-in.ts:63` siguen escribiendo `'a'` y `'h'` a mano; `header-fields.test.ts` comprueba que
   coinciden con `headerLetters`. Estaba bien no tocarlos (no eran código común del paquete). **Qué
   hacer:** cuando su dueño los toque, que usen `headerLetters.anomalies` y `headerLetters.offlineHours`.
   **Queda para su dueño:** no se tocó; se cambia cuando `anomalies` y `offline-sign-in` se toquen.

## E1a.02 · Los formatos de precios, costos, deudas y cantidades (Sonnet)

Bien hecho: las seis funciones son puras, están en un solo archivo, usan lo que ya existía
(`priceText`, `centsText`, `formatPesos`, `decimalsOf`) y tienen cobertura completa. `formatQuantity`
recibe la abreviatura (`Unit` de `catalog`) y no la inventa.

1. **Bloquea · La prueba de las fechas nombra escenarios que no prueba, y uno lo contradice.**
   `src/app/platform/time-dates.test.ts:9-24`. Comparada con el texto real de Zócalo 00
   (`/home/user/zocalo/docs/chapters/00-app/rules.md`, líneas 558-568, y R8.5):
   - **E47** es que dos personas, una con 24 horas y otra con a. m./p. m., vean la misma hora, cada una en
     su formato. La prueba no cambia el formato ni una vez. Lo cubre ya `device-settings-E19` en
     `time.test.ts`.
   - **E48** es «un número calculado deja ver cómo se calculó» (R8.1): no tiene que ver con las fechas.
     El error viene del plan, que la puso en la lista de las fechas.
   - **E66** pide la fecha entera, «09/12/2026», en la ficha, en la planilla y en lo impreso. La prueba
     comprueba `dateOf`, que saca el año si es el actual («12/10»).
   - **E87** pide que en una lista se lea «hoy», «ayer», «07/12» y, de otro año, **«28/11/25»**, con el año
     en dos cifras. La prueba afirma lo contrario: `dateOf(…2025…)` da «12/10/2025» y `sinceOf` de hace
     3 días da «hace 3 días» en lugar de la fecha.
   **Corregido en `49d4c60`.** Las pruebas de E47, E66 y E87 dicen lo que dicen los escenarios y se arregló `time.ts` (`fullDateOf`, `listDateOf`, el año en dos cifras); E48 salió del plan.

   O sea, la prueba se escribió mirando lo que hace `platform/time.ts` y no lo que dicen los escenarios.
   Así deja como cubiertos cuatro escenarios: dos no los mira y el código no cumple E87. Contradice dos
   reglas: «las pruebas no se cambian para que el código pase» y «una prueba por escenario, que pruebe lo
   que dice». **Qué hacer:** sacar de la prueba E47, E48, E66 y E87; escribir pruebas de E66 y E87 tal
   como dicen (van a fallar con el `time.ts` de hoy); y anotar en el plan un paquete que arregle `dateOf`
   y la fecha de las listas en `platform/time.ts`, que no era código común de E1a.02. En el plan, sacar
   E48 de la lista de las fechas de E1a.02.
2. **Corregir · `formatPrice` y `formatDebt` cortan los decimales.**
   `src/shared/money/format.ts:8-9` y `:15`, por `priceText` en `src/shared/money/money.ts:41-44`
   (`decimals.slice(0, decimalsOf(step))`). Con un paso de $ 1 o más, una deuda de $ 45.500,70 dice
   «$ 45.500»: la deuda se ve menor de lo que es. Con un paso de $ 0,10, un precio de $ 1.201,45 dice
   «$ 1.201,4». En el mismo archivo, `formatTableTotal` redondea (la mitad para arriba, `format.ts:21-25`),
   y `centsOf` de `money.ts` también: hay dos criterios distintos. Mientras el importe sea múltiplo del
   paso (un precio ya redondeado) da igual, pero una deuda no tiene por qué serlo (un pago parcial con
   centavos). 00 · R8.2 dice «en pesos enteros» y no aclara si se redondea o se corta, y `frame.md` § 7.8
   tampoco. Ninguna prueba usa un importe que no sea múltiplo del paso. **Qué hacer:** preguntarle a
   Carlos si una deuda que no es múltiplo del paso se redondea o se corta (al ofrecer la alternativa:
   redondear igual que las tablas de totales); escribir la respuesta en `frame.md` § 7.8 y sumar la
   prueba. `formatDebt` repite a `formatPrice` letra por letra: si la regla termina siendo la misma,
   que una llame a la otra o que se diga por qué son dos.
   **Corregido en `49d4c60`.** Carlos decidió redondear la mitad para arriba: 00 · R8.2 y E132, `frame.md` § 7.8, `priceText`; `formatDebt` es `formatPrice` con nombre propio.
3. **Mejora · Los nombres de las pruebas no siguen la convención.** `src/shared/money/format.test.ts:14`,
   `:20`, `:29` y `:36` usan «00 · E45»; las otras 62 pruebas de este capítulo dicen `app-E49`
   (constitución, VII: «una prueba que lo nombra (`sales-E05`)»). **Qué hacer:** `app-E45`, `app-E46`,
   `app-E88` y `app-E90`.
   **Corregido en `49d4c60`.**
4. **Mejora · «Nunca se redondean de más».** `format.test.ts:29` y el comentario de `format.ts:11`.
   `formatCost(1_648_725_000n)` da «$ 1.648,73», que redondea al centavo. Es lo que dicen `money.ts` y el
   diseño de 08, pero 00 · R8.2 dice «un costo nunca se redondea en pantalla» y 08 · R3.4 «el costo no se
   redondea». La frase «de más» se la agregó el código. **Qué hacer:** que el comentario diga lo que hace
   (al centavo, la mitad para arriba, como 08 · R3.4 en `money.ts`), sin una regla nueva.
   **Corregido en `49d4c60`.**

## E1a.03 · Las piezas comunes del servidor (Opus)

Bien hecho: `seal` y `open` usan AES-256-GCM, con el dueño como dato asociado escrito con el largo de
cada parte; `derive` usa HKDF, con el largo delante de cada parte y la versión en el `purpose` (hallazgo
18); `reseal` cambia de llave y `isUuidV7` no mira la hora. `SECRETS_KEY` está en `.env.example`, en
`install.sh` (la genera solo si falta y no pisa una que ya está), en las pruebas y en las de punta a
punta, y la configuración no dice el valor cuando falla. `onBusinessDay` corre sobre `every`. Las
pruebas intentan de verdad los riesgos: tocan cada byte del sellado, lo copian a otro dueño, corren la
separación entre las partes y prueban con otra llave. Lo que el código precisó quedó en `frame.md`,
tarea 14.

1. **Bloquea, sin comprobar · `SECRETS_KEY` en el servidor de pruebas.** `ac0c037` ya está en
   `origin/main`, y desde ese commit el servidor no arranca sin `SECRETS_KEY`
   (`src/server/platform/config.ts`). `deploy/oracle/deploy.sh` vuelve a la versión anterior si la nueva no
   queda sana: si la variable no se cargó, el ambiente de pruebas queda congelado en la versión de antes
   de `ac0c037` y no toma ningún despliegue más. El «Ojo» del paquete pedía avisarle a Carlos antes de
   subir. No pude comprobar ni que se haya avisado ni que la variable esté cargada. **Qué hacer:**
   confirmarlo con Carlos. Si falta, alcanza con volver a correr `install.sh`, que agrega la llave a un
   `.env` que no la tiene, o con cargarla a mano.
   **Espera a Carlos:** no es código; no se tocó.
2. **Corregir · Si falla al arrancar, no se vuelve a probar.** `src/server/platform/clock.ts:39-48`. El
   comentario (`:31-32`) y `frame.md`, tarea 14, dicen «si `fn` falla, se vuelve a probar en la vuelta
   siguiente». Eso vale para el aviso de la medianoche, pero no para el del arranque: `seen` ya vale el
   día de hoy cuando corre `await fn(…)` (`:47-48`), así que si esa llamada falla, la vuelta siguiente ve
   `day === seen` y no hace nada. El día perdido queda sin hacer hasta otro arranque o hasta la próxima
   medianoche. La promesa además falla, y si el módulo la espera al registrarse, el servidor no
   arranca. Ninguna prueba cubre ese camino. **Qué hacer:** o dejar `seen` en el último día hecho hasta
   que `fn` termine bien (así la vuelta siguiente lo reintenta), o escribir en `frame.md` que un fallo
   al arrancar frena el arranque. Y sumar la prueba.
   **Corregido en `49d4c60`.** `seen` avanza solo cuando `fn` termina bien; un fallo al arrancar se anota y no frena el arranque (`frame.md`, tarea 14).
3. **Mejora · `last4` de un secreto corto lo muestra entero.** `src/server/platform/secrets.ts:93` y
   `secrets.test.ts` (`last4('abc')` es `'abc'`). Cumple «no devuelve más que los últimos cuatro», pero
   con 4 caracteres o menos muestra el secreto completo, y con 8 muestra la mitad. Hoy se usa para
   claves de una API, que son largas, así que el riesgo es bajo. Pero es una pieza de la plataforma y
   va a tener otros usos. **Qué hacer:** con menos de, por ejemplo, 12 caracteres, no mostrar nada (o
   «••••»), escribirlo en ADR-030 y en la prueba.
   **Corregido en `49d4c60`.** Con menos de 12 caracteres no muestra nada (ADR-030).
4. **Mejora · La tabla del `.env` no tiene las variables nuevas.** `docs/technical/modules/sign-in.md`
   § 11 (la tabla «En el `.env`», líneas 547-557) no nombra `SECRETS_KEY` ni `SECRETS_KEY_OLD`.
   `deploy/oracle/README.md` dice que `install.sh` genera la contraseña de la base, pero no que genera
   también la llave. **Qué hacer:** sumar las dos variables a la tabla (o una tabla en la arquitectura
   que nombre las de la plataforma) y una línea en el README del despliegue.
   **Corregido en `49d4c60`.**

## E1a.04 · Los estilos de la 1.5, las cuatro paletas y el modo claro u oscuro (Sonnet)

Bien hecho: los valores de `tokens.css`, `dark.css`, `clay.css` y `steel.css` coinciden uno por uno con
la maqueta (se comparó cada variable, sin contar mayúsculas ni ceros). `theme.ts` es genérico, usa
`still()` de `motion.ts`, no se cae sin `localStorage` y está cubierto al 100 %: comprobé la cobertura
que el agente no miró y no le falta nada. Lo impreso usa `:root:root:root:root` y no depende del orden
de las hojas.

1. **Corregir · En Bosque oscuro, los medios de pago quedan con los colores del modo claro.**
   `src/app/views/v15/styles/palettes/forest.css:23` y `:106-153`, con `index.css:7-10`. El bloque claro,
   `html[data-palette="forest"]`, define `--cash`, `--transfer`, `--card` y `--account` y pesa lo mismo
   (0,1,1) que `html[data-theme="dark"]` de `payment-methods.css`. Como `forest.css` se carga después,
   en Bosque oscuro gana el color claro (`#18936f`, `#2f7fd0`, …). El comentario de `forest.css:153`
   («los de Lavanda oscuro») no se cumple. La maqueta (`docs/design/mockups/v15/common/palettes/forest.css`,
   líneas 97-100) los repite en el bloque oscuro justamente por eso. La arquitectura (`architecture.md`,
   línea 220) pide que las paletas tengan «más especificidad que `:root` y que el modo para no depender
   del orden de carga», y el bloque claro de una paleta no la tiene. La prueba
   `styles.test.ts:54-59` solo compara los bloques claros, así que no lo ve. **Qué hacer:** devolverle al
   bloque oscuro de `forest.css` los ocho colores de la maqueta, y sumar una prueba: todo lo que el
   bloque claro de una paleta redefine lo redefine también su bloque oscuro, o lo cubre algo con más
   peso.
   **Corregido en `49d4c60`.**
2. **Corregir · Falta Zócalo 00 · E73, y E75 se usa para otra cosa.** E73 está en el «Terminado cuando»
   («computadora y celular en espejo: pasar una a oscuro deja la otra en claro»), pero ninguna prueba lo
   nombra (`src/app/platform/appearance/theme.test.ts`). `styles.test.ts:32` dice «Zócalo 00 · E75: hay
   una hoja por cada paleta», cuando E75 es que los colores con significado se reconozcan en el modo
   oscuro (el contraste, que es de E1a.34). Así el estado diría que E75 está cubierto sin estarlo.
   **Qué hacer:** una prueba de E73 (el modo no pasa por el espejo: `mode` no es un valor del espejo y
   cambiarlo no manda nada); a la de `:32`, sacarle «E75».
   **Corregido en `49d4c60`.**
3. **Mejora · El peso del arranque se mide con un tope propio.** `styles.test.ts:106-122` comprime las
   siete hojas y las compara con 16 KB. Lo que se pidió es «el arranque con las tres hojas bajo los
   256 KB de `pnpm boot`». Hoy ninguna página carga `views/v15/styles/index.css`, así que `pnpm boot` no
   lo mide. Como aproximación sirve, pero no es la meta. **Qué hacer:** decir en el plan que la medición
   de verdad queda para E1a.35 (cuando el armado cargue la hoja) y dejar la prueba como un control
   previo.
   **Corregido en `49d4c60`.** El control previo lo dice y la medición de verdad queda en E1a.35.
4. **Mejora · Manrope copiada en vez de usada.** `src/app/views/v15/styles/fonts/manrope-latin.woff2` y
   `manrope-latin-ext.woff2` son idénticas byte a byte a las de `views/basic/styles/fonts/`; el «Leer»
   decía «Reutiliza `src/app/views/basic/styles/fonts/` (Manrope)». Además, `.jscpd.json` ignora
   `tokens.css` entero, porque se parece a la hoja de la vista actual. Las dos cosas se justifican porque
   la vista actual se va a borrar, pero ningún documento ni tarea dice que haya que deshacerlas.
   **Qué hacer:** anotar en el plan (el paquete que borre `views/basic/`) que se saque la excepción de
   `.jscpd.json`.
   **Corregido en `49d4c60`.** Lo de `.jscpd.json` queda en el «Terminado cuando» de E1b.22.
5. **Mejora · En una ventana privada, lo elegido se pierde si cambia el sistema.**
   `src/app/platform/appearance/theme.ts:54-56`. Si el navegador no deja guardar, `chosen()` da
   `undefined`, y un cambio del sistema pisa el modo que la persona eligió. E77 pide que «valga mientras
   la aplicación siga abierta». **Qué hacer:** guardar también en memoria lo elegido, y que
   `chosen()` mire primero ahí.
   **Corregido en `49d4c60`.**
6. **Mejora · El diseño quedó atrás.** `docs/technical/modules/frame.md:321` (§ 7.10) sigue diciendo que
   `platform/appearance/theme.ts` «todavía no existe».
   **Corregido en `49d4c60`.**

## E1a.05 · Las teclas reservadas y `resolveKeymap` (Sonnet)

Bien hecho: una sola lista en el paquete genérico, sin nombres de la ferretería; `reservedKind` y
`normalizeCombo` exportados y nombrados en el diseño (`7d8ef15`). `resolveKeymap` hace lo de R5.9 (gana
la elegida y la otra queda «Sin tecla»), lo de § 3 (con dos elegidas iguales gana la primera) y separa
bien las de toda la aplicación. Las pruebas de E41 y E42 dicen lo que dicen los escenarios.

1. **Corregir · Faltan teclas reservadas.** `packages/keyboard/src/shortcuts/reserved.ts:10-34`.
   Zócalo 13 · R5.5 nombra una lista (la de la prueba, completa) y agrega «y las demás que una página no
   puede usar». Faltan las que Chrome tampoco deja tomar: Ctrl+Mayús+W, Ctrl+Mayús+Tab, Ctrl+RePág y
   Ctrl+AvPág (y Ctrl+Mayús+Q en Linux). No lo comprobé en un navegador, así que habría que mirarlo
   antes de cerrar la lista. **Qué hacer:** comprobar en Chrome qué combinaciones dentro de R5.3 (Alt,
   Ctrl, Alt+Mayús, Ctrl+Mayús, F1 a F12) no se pueden atrapar con `preventDefault`, sumarlas y probar
   algunas en `reserved.test.ts`.
   **Corregido en `49d4c60`.** Sin comprobarlo en un navegador (no hay Docker): son las que Chromium se reserva.
2. **Mejora · `resolveKeymap` compara las teclas sin normalizarlas.** `keymap.ts:74-95`. Si un
   `keys.ts` escribe `'alt+b'` y otra acción `'Alt+B'`, no chocan. El servidor normaliza lo elegido, pero
   lo de arranque sale del código. **Qué hacer:** normalizar con `normalizeCombo` al comparar, o una
   prueba de E1a.17 que exija que cada tecla de arranque ya esté normalizada.
   **Corregido en `49d4c60`.** Por el plan: normalizar al comparar pasaba la meta de 2 ms; E1a.17 exige las teclas de arranque ya normalizadas.
3. **Mejora · La meta se mide con «el mejor de 30».** `keymap.test.ts:99-113`. Medido aparte con los
   mismos datos: la primera corrida tarda unos 8 ms, la mediana 1,24 ms y la mejor 0,7 ms. La meta (§ 9:
   1.000 acciones en menos de 2 ms) se sigue cumpliendo en caliente, que es lo que ve un pedido después
   del primero, y la prueba pasó también con toda la suite en paralelo. Pero quedarse con el mínimo
   esconde la variación: la prueba seguiría pasando aunque la mitad de las corridas tardara el doble.
   **Qué hacer:** tomar la mediana, decir en el comentario que se mide en caliente, y dejar anotado en
   § 9 que la primera llamada es más lenta.
   **Corregido en `49d4c60`.**
4. **Mejora · Los nombres de las pruebas.** `reserved.test.ts:6`, `:12` y `:16`, y
   `keymap.test.ts:56` y `:63`, dicen «E34:» sin el capítulo. Al leer el estado no se sabe que es Zócalo
   13. **Qué hacer:** «Zócalo 13 · E34», como las de E1a.04, o la forma que fije el plan para los
   escenarios de Zócalo.
   **Corregido en `49d4c60`.**

## E1a.06 · Las sesiones cortadas, `isActive` y «Salir» que avisa (Opus)

Bien hecho: `user.sessions-cut` se publica en la transacción del corte, como dice el diseño
(`users.md`, línea 171) y como lo usa `mcp`, que borra filas «en la misma transacción»
(`mcp.md` § 4). La prueba comprueba que el evento sale una vez y que, al confirmarse, no queda ninguna
sesión abierta, que «Cerrar» y «Quitar» no lo publican y que un pedido rechazado tampoco. `isActive`
usa la memoria con contador, sin consultas la segunda vez (la prueba las cuenta), y se olvida con la
baja y el alta. «Salir» avisa con la sesión todavía guardada, también sin conexión. La función de la
fachada se partió para no pasar el tope de líneas. Lo que el código precisó quedó en `users.md` § 25.9.

1. **Mejora · El «Ojo» del plan quedó en contra del diseño.** `docs/project/work-plan/E1a.md:253`
   («el evento sale con `AfterCommit`, nunca dentro de la transacción»). Para los eventos de la
   plataforma (`src/server/platform/events.ts:1-4`), lo correcto es lo que se hizo: se publica dentro de
   la transacción, y quien escucha devuelve un `AfterCommit` para lo que tiene que pasar después. El
   agente hizo bien en seguir el diseño, pero el plan sigue diciendo otra cosa. **Qué hacer:** que el
   «Ojo» diga «se publica en la transacción del corte; lo de después, `mcp` lo devuelve como
   `AfterCommit`».
   **Corregido en `49d4c60`.**
2. **Mejora · Lo propio de Configuración no publica el evento, y eso lo decidió el código.**
   `src/server/modules/sign-in/access/cutting.ts:23-24`. «Cerrar todas» y «Se me perdió» en
   Configuración no cortan las IA conectadas. Se puede defender: 02 · R5.4 nombra las acciones de la
   tarjeta de Usuarios (Zócalo 02 · R5.4 y R5.7), y quedó escrito en `users.md` § 25.9. Pero cuando a
   alguien le roban el celular, la IA conectada a su nombre sigue andando si corta desde su propia
   Configuración. Es una decisión de alcance. **Qué hacer:** preguntarle a Carlos, con la alternativa
   (que también lo publique lo propio), y escribir la respuesta en 02 · R5.4.
   **Corregido en `49d4c60`.** Carlos decidió que también cortan: 02 · R5.4 y E103, `users.md`, `mcp.md`, `device-settings-b.md` y `cutting.ts`.
3. **Mejora · Un oyente que falla no deja salir.** `src/app/modules/sign-in/session.ts:102`. Si un oyente
   de `onSignOut` lanza un error, `signOut` se corta antes de borrar la sesión: la persona toca «Salir» y
   no sale. **Qué hacer:** correr cada oyente sin que su error detenga la salida (atraparlo y mandarlo a
   «Algo salió mal»), y sumar la prueba.
   **Corregido en `49d4c60`.**
4. **Mejora · ADR-052 pide borrar la clave en más casos.** ADR-052, líneas 33-35: también «cuando la
   sesión vence o se cierra, y al entrar otra persona». `onSignOut` cubre solo «Salir», que era lo que
   pedía el paquete. **Qué hacer:** que `tickets.md` diga de qué otra señal escucha esos casos (por
   ejemplo, `person` que pasa a vacío), para que E3 no los olvide.
   **Corregido en `49d4c60`.** En `tickets.md` § 6.

---

## Resumen

| Paquete | Modelo | Bloquea | Corregir | Mejora |
|---|---|---|---|---|
| E1a.01 · `Need`, `can`, importes y letras | Opus | 0 | 2 | 1 |
| E1a.02 · Los formatos | Sonnet | 1 | 1 | 2 |
| E1a.03 · Piezas comunes del servidor | Opus | 1 (sin comprobar) | 1 | 2 |
| E1a.04 · Estilos, paletas y modo | Sonnet | 0 | 2 | 4 |
| E1a.05 · Teclas reservadas y `resolveKeymap` | Sonnet | 0 | 1 | 3 |
| E1a.06 · Sesiones cortadas, `isActive` y «Salir» | Opus | 0 | 0 | 4 |

**Para la calibración.** Lo de Sonnet tiene los errores que importan para el producto: pruebas que
nombran escenarios sin probarlos y que hasta afirman lo contrario de uno (E1a.02, y E73 y E75 en
E1a.04); un defecto de cascada que se ve en pantalla (Bosque oscuro); y reglas que el código dejó sin
decidir (cortar o redondear). Lo de Opus tiene fallas de transición y de borde (la aplicación vieja con
la cabecera nueva, el reintento al arrancar), mejor documentadas y con pruebas que intentan de verdad
lo que dicen. En lo mecánico no hay diferencia: tipos, cobertura, tamaños, comentarios y lint quedaron
bien en los seis paquetes.
