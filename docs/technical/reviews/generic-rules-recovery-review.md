# Revisión: las reglas genéricas recuperadas

Revisión independiente del trabajo que trajo a los capítulos de Ferrebress las reglas genéricas que
estaban fuera de este repositorio, y que cambió cada cita a esas reglas por la regla propia (commits
`262a068` a `2867ffc`). Se leyeron los capítulos de origen solo para esta verificación.

## Cómo se revisó

- **Que no falte nada.** Se sacaron todos los números de regla y de escenario de los 14 capítulos de
  origen: 1.615. Cada uno está en las tablas de equivalencias de la sesión; 89 van con «-». De los
  1.526 que pasan a un capítulo de Ferrebress, se comparó el texto de origen con el de destino:
  1.254 son iguales o casi (90 % o más), 112 están entre 70 y 90 % (cambia «la extensión X» por «el
  permiso X», o se nombra el caso de la ferretería) y 160 están por debajo. Esos 160 se leyeron
  a mano, junto con más de 15 por capítulo de los otros grupos. Se revisaron enteras las secciones
  que se fundieron con reglas que ya eran de Ferrebress: 00 § 1 y § 12; 02 § 8 y § 9; 04 § 12;
  05 § 3 y § 7; 06 § 13 (la IA) y § 23; 15 § 4, § 6, § 8, § 11 y § 14; 17; 18; 19 § 3 y § 6; y 21 § 1.
  Además se controló que ninguna regla que Ferrebress ya tenía antes del cambio (2.350) se haya
  perdido ni pisado.
- **Que el contenido sea fiel.** Cuando el texto cambia de sentido, se buscó si ya lo había decidido
  Ferrebress («se lee así en Ferrebress» o «reemplaza a…» antes del cambio). Si lo había decidido, vale
  esa decisión.
- **Que las citas apunten bien.** Se cruzaron con las tablas las 2.311 citas que se cambiaron en los
  documentos y en el código. De las 105 en las que el número nuevo no está en la misma línea, se
  miraron unas 25: o el número está en la línea de al lado, o la frase se reescribió a propósito. Las
  24 equivalencias que cambian de número se comprobaron una por una, con lo que dice la regla de
  destino; también los nombres de las pruebas que las citan (por ejemplo, «05 · E70» en `author.test.tsx`,
  «05 · R3.5» en el catálogo de permisos, «06 · R13.2, R13.20» en los permisos de la IA, «00 · R12.1» y
  «00 · R12.2» en `gate.test.ts` y en el registro del menú, y «14 · E148» en `notices.test.tsx`).
- **Que no quede nada y que los capítulos sean coherentes.** Se buscó el nombre de origen en el
  contenido y en los nombres de los archivos versionados. Se buscaron números repetidos dentro de cada
  capítulo, citas a reglas que no existen, el índice de capítulos y `pnpm -s links`.

## Bloquea

Nada. No falta ninguna regla ni ningún escenario. Todo lo que se dejó afuera es de instalar,
desinstalar, pedir o firmar extensiones, del núcleo o de la plataforma para otras aplicaciones, y su
porqué es válido (por ejemplo, la tienda que se pone al día sola deja su regla de la hora en 06 · R23.10;
lo que el servidor controla de la tienda queda en 02 · R9.3 y 06 · R23.4). No quedan menciones al nombre
de origen, ni en el contenido ni en los nombres de archivo. `pnpm -s links` pasa.

## Corregir

1. **ADR-019 cita las reglas del teclado con los números de antes**
   (`docs/technical/adr/ADR-019-swappable-views.md`, líneas 70, 85, 88, 93, 95, 100, 112, 115 y 137).
   El ADR se recuperó de una versión anterior y nombra «00 · R2.8», «R2.9», «R2.10», «R2.13», «R2.6» y
   «00 · R2» como «las reglas del teclado». Hoy esos números no existen en 00, y 00 § 2 es «El foco y
   «Otras cosas»». Lo que nombran está en 21: R3.1 (pocas letras fijas), R3.2 (las letras a la vista), R3.3
   (una letra vale solo en la pantalla que se ve), R2.7 (Alt 0 y el menú) y 21 § 2 (la navegación).
   Las otras citas de los ADR recuperados (001 a 010, 012, 013 y 015 a 020) se cruzaron con la versión
   de la que vienen, y apuntan bien.
2. **Los diseños técnicos citan escenarios que se dejaron afuera.**
   - `docs/technical/modules/offline-b.md:28` y `:563`: «E90 y E91 valen con el permiso; E92 a E94 no
     aplican». 15 no tiene E90 a E94, porque esos escenarios no se trajeron. Además, la fila se llama «El
     núcleo y las extensiones», y 15 § 14 hoy es «Lo que ve cada rol».
   - `docs/technical/modules/tickets.md:34`: «E74 y E75 (desinstalar e instalar la extensión) se
     prueban como…»; 12 no tiene E74 ni E75.
   - `docs/technical/modules/processes.md:385`: la fila «E51 · No aplica»; 17 no tiene E51. Puede
     quedar como nota, sin el número.
   - `docs/technical/modules/keyboard-shortcuts.md:35`: cita 21 · E47 y E48 con su texto de antes
     («la instala desde la tienda»). Hoy los dos ya dicen «se lo dan a uno de sus roles» y «le sacan el
     permiso».
3. **Lo que cambia de sentido no quedó anotado para Carlos en el repositorio.** El único
   pendiente que se anotó es T192 (05 · E71). Lo que se adaptó y cambia el sentido de la regla de origen
   (abajo, «Lo que decide Carlos», puntos 2 a 5) solo está en las notas de la sesión. Hay que anotarlo en
   `docs/project/roadmap.md` como tareas `[carlos]`, como se hizo con T192, para que otro agente lo
   encuentre.
4. **Frases que quedaron rotas al cambiar las citas.**
   - `docs/project/roadmap.md:224` (T137): «se escribe … con el número de 21, que está congelado
     (ADR-025)». El capítulo 21 no está congelado, y ADR-025 ya no trata de eso.
   - `docs/project/constitution.md:319` (etapa 5): «los procesos del negocio dibujados (capítulo 17,
     sobre 17)».
   - `docs/project/roadmap.md:53` (fila 19): «con lo de 19», en la fila del mismo capítulo 19.

## Mejora

1. **Siguen escenarios de desinstalar o instalar en capítulos de la ferretería.** Las reglas de
   esos escenarios dicen «Fuera de esta etapa, con la tienda (18)», pero los escenarios no lo dicen:
   02 · E91 (`02-users/rules.md:683`), 07 · E165 (`07-catalog/rules.md:976`), 08 · E186, E187, E189 a
   E191 (`08-price-lists/rules.md:1108` a `1117`) y 16 · E92 (`16-stock-counts/rules.md:553`). Sus
   reglas son 02 · R8.9, 07 · R17.4, 08 · R17.7, 14 · R18.4 y 16 · R10.2. En 18 queda E22, «ninguna
   extensión instalada». Con 18 se decidió borrarlos; acá decide Carlos (abajo, punto 6).
2. **Quedan dos marcas «(punto «…»)»** de la lista de lo que ponía la aplicación, que ya no
   existe: `08-price-lists/rules.md:420` y `13-customers/rules.md:327`.
3. **Citas que ya estaban rotas antes de este trabajo, del mismo tipo que la de Corregir 1.**
   33 líneas de `src/` en 25 archivos citan «00 · R2.6», «R2.8», «R2.9», «R2.10» o «R2.13»: por ejemplo,
   `src/app/modules/users/state.ts:233`, `src/app/views/basic/ui/button/Button.tsx:18` y `:26`,
   `src/app/platform/screens.ts:1`, `src/app/modules/frame/menu-letters.test.tsx:1` y los nombres
   de las pruebas de `src/app/modules/users/users-keys.test.tsx:25` y `:51`. Son reglas de 21.
   `src/app/modules/users/users-permissions.test.tsx:1` cita «E46» de 02, que no existe: la regla que
   quería nombrar es la que hoy es 02 · E85. En las maquetas de la 1.5 pasa lo mismo:
   `common/frame.js:296` y `common/phone-frame.js:299` citan «00 · R12.3», y
   `desktop|phone/administration/admin-jump.js:12` cita «06 · R23.5».
4. **El nombre de una prueba describe la regla de antes.** `src/app/modules/frame/frame.test.tsx:37`
   dice «sign-in-E37 … el menú con todo en «Pronto» … y el área en blanco». 01 · E37 ahora dice
   «con «Pronto» en lo que todavía no existe … y la pantalla de la primera opción». La prueba comprueba
   bien lo de hoy (abre la primera opción que existe), pero el nombre quedó viejo.
5. **La tabla de equivalencias** (de la sesión, fuera del repositorio) dice que 05 · E61 de origen
   pasa a 05 · E61, pero quedó en 05 · E71: E61 ya era otro escenario de Ferrebress. Las citas del
   repositorio están bien («05 · E61, E71» en `audit-log.md:742`). Solo importa si la tabla se vuelve a
   usar.
6. **Las menciones indirectas que quedan, para mirar** (no hace falta cambiarlas todas):
   - «la plataforma»: casi siempre es la capa `platform/` del código (constitución, arquitectura,
     paquetes E1a, E13, E15, diseños técnicos), y tiene sentido.
   - «del núcleo»: 02 · R9.3 y el glosario lo definen («lo que tiene cualquiera que use esa pantalla»).
     También queda en `device-link.md:1649` y `:1700`, y en la maqueta 1.5 (`changes.md`, `frame.js`,
     `users.js`, `administration.js`, `extension-store.js`, `overview/business.js`).
   - «extensión instalada», «sin instalar» y «desinstalar»: en 18 (fuera de esta etapa); en los
     escenarios de Mejora 1; en la maqueta 1.5, que todavía arma la tienda y `FB.ext.installed(...)`;
     y en los diseños técnicos de Corregir 2. En 04, `install.ts` y el manual, «instalar» es poner la
     aplicación en el dispositivo, y está bien.

## Lo que decide Carlos

1. **¿El capítulo 21, Atajos de teclado, pasa a ser el 20?** Hoy no hay capítulo 20, y el índice dice
   que un capítulo nuevo va al final.
2. **La pantalla IA de Administración la ve solo quien tiene el permiso «IA»** (06 · R13.1, R13.20,
   líneas 276 y 359). La regla de origen decía que la veía cualquiera con sesión una vez instalada la
   extensión. Va en la línea de lo que ya decía la constitución («toda la IA es del permiso «IA»»).
3. **Las sesiones y los celulares de otra persona se ven solo con «Cortar sesiones y huellas»**
   (02 · R8.4, E85, líneas 316 y 656). En el origen, con la extensión instalada pero sin ese permiso, se
   veían sin los botones. Sale de la tabla de equivalencias que ya tenía Ferrebress (02 · R9.2).
4. **Ponerle nombre al dispositivo pide «Configuración completa»** (04 · R9.2, línea 197; 02 · E99,
   línea 669). En el origen, R9.2 decía «sin permiso» y R12.3 lo ponía dentro de la extensión: se eligió
   R12.3. Quien no tiene el permiso ve el nombre que puso otro.
5. **Quién hizo qué tapa los costos y los importes a quien no tiene su permiso** (05 · R3.6,
   línea 81; 05 · R3.1, R3.2). En el origen, quien veía la auditoría veía todo. Es la regla que ya tenía
   Ferrebress, y ahora R3.6 la nombra como excepción. Lo mismo pasa con el CUIT del proveedor, que se
   anota sin su valor (13 · R12.3; 05 · E68).
6. **Los escenarios de desinstalar que siguen en 02, 07, 08 y 16** (Mejora 1): ¿se borran como los de
   18, o quedan marcados «fuera de esta etapa» hasta que vuelva la tienda?
7. **Aprobar 05 · E71** (T192), que se escribió a partir de la prueba: el alta de una persona va al
   grupo «Usuarios», y el cambio de un rol, a «Roles».
8. **Confirmar 01 · R6.2 y E37** (líneas 161 y 353): al entrar se abre la primera opción que existe,
   y «Pronto» queda solo para lo que todavía no existe. En el origen, la regla era para el comienzo,
   con todo en «Pronto».

## Lo que se corrigió

Todo lo de Corregir y Mejora, con lo que decidió Carlos.

- **Corregir 1** (`72ce253`): ADR-019 cita 21 · R2.5, R2.7, R3.1, R3.2, R3.3, R3.5 y 21 § 2.
- **Corregir 2** (`72ce253`): `offline-b.md` nombra 15 · R14 («Lo que ve cada rol») y prueba R14.1
  con el permiso; `tickets.md` y `processes.md` prueban sacar y dar el permiso sin número de
  escenario; `keyboard-shortcuts.md` cita 21 · E47 y E48 con su texto de hoy. También se borraron las
  filas de 07 · E165 (`catalog-c.md`) y 16 · E92 (`stock-counts.md`).
- **Corregir 3** (`72ce253`): no hace falta anotar tareas: Carlos aprobó todo lo de «Lo que decide
  Carlos» (puntos 2 a 5, 7 y 8), y las reglas quedan como están, aprobadas. T192, hecha.
- **Corregir 4** (`72ce253`): `roadmap.md` (fila 19 y T137) y la constitución (etapa 5).
- **Mejora 1** (`72ce253`): instalar o desinstalar pasa a dar o sacar el permiso donde tiene sentido
  (08 · E187, 18 · E22); lo demás se borró sin reusar los números: 02 · R8.9, E91; 07 · R17.4, E165;
  08 · R17.7, E186, E189 a E191; 14 · R18.4; 16 · R10.2, E92; 18 · R4.3. 02 · R9.6 dice que sacar un
  permiso no se frena por lo que esté en curso.
- **Mejora 2** (`72ce253`): sin las marcas «(punto «…»)» en 08 y 13.
- **Mejora 3** (`f4829a5`): las citas del teclado en `src/` van a 21; `users-permissions.test.tsx`
  cita 02 · E85; la maqueta 1.5 cita 00 · R1.1 y 06 · R13.20.
- **Mejora 4** (`f4829a5`): el nombre de la prueba de 01 · E37 dice la regla de hoy.
- **Mejora 5 y 6:** nada que cambiar en el repositorio.
- **Lo que decide Carlos 1:** el capítulo de atajos se queda en 21.

**El código y las reglas aprobadas:** 04 · R9.2 (nombrar el dispositivo pide «Configuración
completa») todavía no se cumple: `POST /api/me/device-name` pide solo la sesión. Es lo que entrega el
paquete E1b.08, que está libre. La pantalla IA de 06 · R13.1 todavía no existe (08b). Lo demás ya se
cumple y tiene su prueba.
