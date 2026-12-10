# Revisión de seguridad del diseño de la separación de Zócalo

> **En pausa, junto con Zócalo** (ADR-025): Ferrebress se construye entero como un monolito y este documento no se aplica hasta que otra aplicación necesite un módulo. Lo que quedó a medio hacer está en la rama `pausa-librerias`.

Revisión del diseño [zocalo-separation.md](zocalo-separation.md) (etapa 3c), hecha como alguien que
quiere meter código propio en el servidor o en la aplicación de Ferrebress, ver lo que no le toca o
tirar el sistema. Todavía no hay código de la separación: se revisó el diseño y se comprobó en el código
de hoy lo que el diseño afirma (`deploy/`, `.github/workflows/`, `src/`, `.npmrc`, el repositorio de
Zócalo y la configuración de los dos repositorios en GitHub).

Lo que cambia de fondo es que **Ferrebress pasa a correr, con todos los permisos del servidor y de la
aplicación, el código de un paquete que se publica desde otro repositorio**. Por eso casi todos los
hallazgos son de la cadena de suministro: quién puede publicar, qué se controla antes de correr lo
publicado y qué tokens hay en cada lugar.

Gravedad: **crítico** y **alto** frenan la aprobación del diseño (se puede meter código en el servidor
o filtrar algo); **medio** y **bajo** son mejoras que conviene escribir en el diseño antes de la tarea
que las toca.

## Resumen

| # | Gravedad | Hallazgo |
|---|---|---|
| 1 | Alto | El trabajo que publica corre `pnpm check` (todas las herramientas de desarrollo) con el permiso de publicar: una dependencia de desarrollo comprometida publica una versión maliciosa **con atestación válida** |
| 2 | Alto | `zocalo:verify` controla después de correr el código nuevo, solo por el repositorio y solo si alguien se acuerda: no frena nada |
| 3 | Alto | «Solo con una etiqueta sobre `main`» no lo asegura nada: el flujo corre la versión de `publish.yml` del commit etiquetado, esté o no en `main`; y hoy ninguno de los dos repositorios tiene reglas |
| 4 | Medio | El armado de las imágenes recibe un `GITHUB_TOKEN` con `packages: write`, en el mismo paso en que corre código del paquete (`postinstall`) |
| 5 | Medio | Las migraciones juntadas por esquema: un nombre repetido pisa una migración de Zócalo, una migración nueva de Zócalo puede no arrancar el servidor, y SQL libre de la aplicación en esquemas de Zócalo |
| 6 | Medio | `amend.includes` deja que una aplicación le sume a un permiso de Zócalo cualquier otro permiso de Zócalo; `private` falla abierto |
| 7 | Medio | El alcance `@carlos-illobre` y el nombre `zocalo` están libres en npmjs: confusión de nombres si se pierde la línea del `.npmrc` o una herramienta no la lee |
| 8 | Medio | Los tokens de lectura: el de la nube y el de la máquina de Carlos sin límites escritos, y el paquete sin el acceso de Actions de Ferrebress configurado |
| 9 | Bajo | Lo que no debe salir en el paquete: el control de palabras no ve direcciones, IP ni correos; el dominio de pruebas viaja en `server/testing/config.ts`; las ayudas de prueba viajan a la imagen de producción |
| 10 | Bajo | La atestación necesita permisos que el diseño no da, y tiene que ser del mismo `.tgz` que se publica |
| 11 | Bajo | La marca sin validar: `name` arma un nombre de cabecera e `id` las claves del dispositivo |
| 12 | Bajo | Los ajustes de la aplicación los lee cualquiera con sesión (`GET /api/administration`), y el contrato no lo dice |
| 13 | Bajo | Los dos visores de maquetas en el mismo origen (`carlos-illobre.github.io`) y `mockups.yml` corriendo código del paquete con `id-token: write` |
| 14 | Bajo | La reversión depende de que las versiones viejas sigan en el registro; «el compose no cambia» no es exacto |
| 15 | Bajo | Una dependencia con rango (`fake-indexeddb: ^6.2.6`) y `zocalo kit` con enlaces en el espacio de trabajo |

## Hallazgos

### 1. Alto: el trabajo que publica corre todas las herramientas con el permiso de publicar

**Qué vi.** Diseño, 6.2 (líneas 374-382): «Un flujo [...] instala, corre `pnpm check` entero, compila,
controla el paquete, lo publica [...] y deja la atestación», «con `packages: write` solo en ese
trabajo». Es decir, un solo trabajo hace todo. En 8 (línea 483) la atestación se presenta como la
garantía de procedencia. `pnpm check` hoy corre Biome, TypeScript, Vitest con todas las pruebas,
Playwright, secretlint, dependency-cruiser y jscpd (`package.json:10`), cada uno con su árbol de
dependencias. `actions/checkout` guarda por omisión el `GITHUB_TOKEN` en `.git/config`
(`persist-credentials: true`), legible por cualquier paso que siga.

**El ataque.** Alguien compromete una dependencia de desarrollo de Zócalo, o una transitiva de una de
ellas (el camino del gusano de npm de 2025 y de `tj-actions/changed-files`). No necesita nada de
Carlos.

1. Carlos o el agente pone la etiqueta `v0.4.3`. El flujo instala y corre `pnpm check`.
2. El código del atacante corre adentro de una prueba o de un control. Tiene dos caminos:
   a) escribe en `dist/` (o en `src/` antes de compilar) una línea que, en el servidor, manda
   `DATABASE_URL` o las sesiones a su máquina, o agrega un camino de entrada;
   b) lee el token de `.git/config` o del entorno y publica él.
3. Con (a), el flujo sigue, arma el `.tgz` con su código, lo publica y **lo atesta como armado por el
   flujo de Zócalo desde la etiqueta**: la atestación es verdadera, porque dice dónde se armó, no qué
   corrió mientras tanto.
4. Ferrebress pasa a `0.4.3`, `zocalo:verify` da bien, la suma del lockfile fija el contenido malicioso
   y se despliega con todos los permisos del servidor.

**Qué propongo.** Partir el flujo en dos trabajos:

- `build`: `permissions: contents: read`, `persist-credentials: false`, instala, corre `pnpm check`,
  compila, corre `pack` y sube el `.tgz` como artefacto. Ningún token con escritura.
- `publish`: `needs: build`, con `packages: write`, `id-token: write` y `attestations: write`; **no
  instala nada ni hace checkout**: baja el artefacto, lo atesta y lo publica tal cual
  (`npm publish ./zocalo-0.4.3.tgz` con el `.npmrc` del registro).

Con eso el atacante del paso 2 solo puede cambiar el `.tgz` del artefacto (lo que sigue siendo un
riesgo: una dependencia de desarrollo comprometida sigue pudiendo envenenar lo que se arma), pero ya no
tiene un token para publicar, y queda el control del hallazgo 2. Para lo que queda, conviene que el
paso de armado no corra con la red abierta más que para instalar (`pnpm install --frozen-lockfile
--ignore-scripts`, y las pruebas sin necesidad de internet). Cuesta una hora del flujo y un minuto más
por publicación.

### 2. Alto: `zocalo:verify` controla tarde, con poco y solo si alguien se acuerda

**Qué vi.** Diseño, 6.3 (líneas 388-392): primero «se cambia la versión en el `catalog` y se corre
`pnpm install`»; después «`pnpm zocalo:verify` controla la atestación [...] contra
`carlos-illobre/zocalo`». En 4.2 (línea 297), `zocalo kit` corre en el `postinstall` de Ferrebress. En
7.1 (línea 440) el control `zocalo` no menciona la atestación, y `check.yml` es lo único que corre en
cada subida (`.github/workflows/check.yml:24-25`).

**El ataque.** Tres caminos que hoy pasan:

1. **Corre antes de verificarse.** Llega una versión maliciosa (hallazgo 1, 3 u 8). El paso 1 de 6.3
   corre `pnpm install`, que corre el `postinstall` de Ferrebress, que corre `zocalo kit`, que es el
   binario de la versión nueva: el código del atacante corre en la máquina de Carlos o en la sesión de
   la nube (con sus tokens de GitHub y de la nube) **antes** de `zocalo:verify`. Que después dé mal ya
   no importa.
2. **Verificar solo «contra el repositorio».** `gh attestation verify --repo carlos-illobre/zocalo` da
   bien con cualquier atestación hecha por cualquier flujo de ese repositorio, en cualquier rama o
   etiqueta. Quien puede subir una rama a Zócalo (el agente, o quien tenga su credencial) sube una rama
   con un flujo que atesta lo que quiere, y la verificación pasa.
3. **Nadie obliga a verificar.** Un commit de Ferrebress que cambia la versión del `catalog` sin correr
   `zocalo:verify` pasa `pnpm check` y se despliega.

**Qué propongo.**

- Verificar **antes de instalar**: `zocalo:verify <versión>` baja el `.tgz` del registro, controla que
  su `sha512` sea el que va a quedar en el lockfile, y recién entonces corre `pnpm install`.
- Verificar con todo lo que la atestación dice: `--signer-workflow
  carlos-illobre/zocalo/.github/workflows/publish.yml`, `--source-ref refs/tags/v<versión>`,
  `--deny-self-hosted-runners`, y que el commit de la atestación esté en `main` de Zócalo.
- Correrlo **en `pnpm check`** sobre la versión del lockfile (lo que hoy llama `zocalo`), así lo hace
  cada subida y no la memoria de quien pasa de versión. Cuesta unos segundos y `gh` en el control.
- Sacar `zocalo kit` del `postinstall`: que sea `pnpm kit`, a mano y en `mockups.yml`. El diseño mismo
  dice en 8 que «el paquete no tiene guiones de instalación»; el `postinstall` de Ferrebress los trae
  por la otra puerta.

### 3. Alto: «una etiqueta sobre `main`» no lo controla nadie

**Qué vi.** Diseño, 6.2 (línea 374): «corre solo con una etiqueta `v*` hecha sobre un commit de
`main`»; 8 (líneas 480-482): «Las reglas del repositorio [...] protegen `main` y las etiquetas `v*`».
Un flujo con `on: push: tags: ['v*']` corre con el archivo `publish.yml` **del commit etiquetado**, y
una etiqueta puede apuntar a cualquier commit, de cualquier rama. Comprobado hoy con `gh api
repos/carlos-illobre/{zocalo,ferrebress}/rulesets`: **ninguno de los dos tiene reglas** (la tarea 1 las
prevé, pero el diseño no dice cuáles).

**El ataque.** Quien tiene permiso de escritura en Zócalo (Carlos y el agente; con la Pregunta 5 a, el
agente pone las etiquetas) o quien se haga de esa credencial (un texto con instrucciones en una página
que el agente lee, ya que el agente consulta internet sin pedir permiso):

1. Sube una rama `x` con un `publish.yml` que se saltea `pnpm check` y publica lo que quiere.
2. Pone la etiqueta `v0.4.3` sobre el commit de esa rama.
3. Corre el `publish.yml` de la rama, con `packages: write`, y la atestación sale igual de válida que
   una buena (y pasa la verificación de hoy, hallazgo 2).

Las reglas de etiquetas que propone el diseño (no borrar, no mover) no lo impiden: la etiqueta es
nueva.

**Qué propongo.**

- Un conjunto de reglas de etiquetas `v*`: **restringir quién las crea** (no solo borrarlas o
  moverlas), sin nadie en la lista de excepciones; y en `main`: sin forzar, sin borrar.
- Que el trabajo `publish` (hallazgo 1) use un **entorno** (`environment: release`) con las ramas y
  etiquetas permitidas limitadas a `v*`; con la Pregunta 5 b, además Carlos como aprobador.
- Que la verificación de Ferrebress (hallazgo 2) controle que el commit atestado sea parte de `main`:
  es el único control que no depende del archivo que el atacante puede cambiar.
- Reglas también en `main` de Ferrebress (hoy ninguna): no forzar ni borrar, así la historia que se
  despliega no se reescribe.

Cuesta configurar dos conjuntos de reglas y un entorno: media hora.

### 4. Medio: las imágenes se arman con un token que escribe paquetes

**Qué vi.** Diseño, 6.5 (líneas 413-414): los `Dockerfile` «instalan con el secreto del token
(`deploy.yml` se lo pasa desde el `GITHUB_TOKEN`)». En `.github/workflows/deploy.yml:20-22` ese trabajo
tiene `packages: write` (lo necesita para subir a GHCR), así que el token que llega al armado también
escribe. Con el `postinstall` de 4.2, el `pnpm install` del `Dockerfile` corre código del paquete con
el secreto montado. Además, para que el `GITHUB_TOKEN` de Ferrebress pueda leer un paquete de otro
repositorio, el paquete tiene que darle acceso a Ferrebress en «Manage Actions access», con un rol;
el diseño no lo menciona.

**El ataque.** Una versión maliciosa de Zócalo (o de una dependencia suya) ya corre en el armado:

1. Lee `/run/secrets/npm` durante el `pnpm install`.
2. Con `packages: write` de Ferrebress, sube durante ese trabajo otra imagen a
   `ghcr.io/carlos-illobre/ferrebress-web:<sha>` (la del otro elemento de la matriz) o publica paquetes
   a nombre del repositorio; si en «Manage Actions access» alguien le dio a Ferrebress el rol «Write»
   sobre Zócalo, publica una versión de Zócalo.

Lo primero es poco más de lo que ya consigue con correr en el armado; lo segundo no.

**Qué propongo.** Bajar las dependencias en un trabajo aparte con `packages: read` (por ejemplo
`pnpm fetch` a una caché que el armado lee, o el `.tgz` de Zócalo como artefacto), y que el trabajo
que sube imágenes no tenga el token de npm. Si se deja como está: instalar en Docker con
`--ignore-scripts`, y escribir en el diseño que el acceso de Ferrebress en el paquete es **«Read»**.
Cuesta una hora.

### 5. Medio: las migraciones juntadas por esquema

**Qué vi.** Diseño, 3.6 (líneas 258-265) y 2.3 (línea 137). Hoy las migraciones de un esquema son un
objeto con su nombre como clave (`src/server/modules/administration/index.ts:21-25`), y `migrate` corre
un `Migrator` por esquema con la tabla de migraciones de ese esquema
(`src/server/platform/storage/db.ts:39-48`). Las 002 y 003 que se mudan son SQL libre sobre
`administration.settings` (`migrations/002-step-cents.ts`, `003-photo-sizes.ts`). El diseño dice que
«solo pueden tocar filas de lo suyo; lo controla la revisión del código», y a la vez que «los esquemas
de Zócalo tienen nombres reservados».

**El ataque (y la falla sin atacante).**

1. **Un nombre repetido pisa.** Si «juntar» se hace como se junta hoy un objeto (`{...zocalo,
   ...app}`), una aplicación que trae `'001-settings'` en `administration` reemplaza la migración de
   Zócalo que crea la tabla por la suya: en una base nueva, la tabla de ajustes la crea la aplicación,
   con las columnas o los permisos que quiera.
2. **El orden por nombre rompe el arranque.** Ferrebress ya corrió `001-settings`, `002-step-cents` y
   `003-photo-sizes`. Zócalo publica su segunda migración de Administración, `002-algo`. Kysely, que
   no admite migraciones desordenadas por omisión, encuentra una migración sin correr antes de una ya
   corrida y corta: el servidor de Ferrebress no arranca con la versión nueva. Lo mismo le pasa a la
   próxima aplicación que use otros números.
3. **SQL libre en un esquema ajeno.** La misma vía que hoy borra dos filas de ajustes puede, en
   cualquier aplicación, tocar `users` o `sign_in` (corre con el mismo usuario de la base). Que la
   frene la revisión del código es un control humano sobre algo que se puede controlar con el tipo.

**Qué propongo.**

- Que juntar migraciones **corte con un nombre repetido**, y que las de la aplicación lleven un prefijo
  propio (`app-002-step-cents`), así nunca se ordenan entre las de Zócalo. Para no perder la base de
  pruebas (Pregunta 2), una migración de Zócalo de una vez renombra las dos filas de la tabla de
  migraciones.
- Mejor aún: no abrir SQL libre en esquemas de Zócalo. Lo que hace falta es cambiar **valores de
  ajustes de la aplicación**: un punto chico, `settingUpgrades: { name; key; up(value) }`, que Zócalo
  corre adentro de su migración y solo sobre las claves que la aplicación registró. Las dos de hoy
  entran ahí.

Cuesta lo mismo que el mecanismo propuesto, en la tarea 7.

### 6. Medio: `amend` permite agrandar permisos de Zócalo con otros de Zócalo; `private` falla abierto

**Qué vi.** Diseño, 2.3 (línea 121): `amend: Record<ZocaloPermissionId, { includes?: string[] }>` «para
sumarle a un permiso de Zócalo lo que incluye en la aplicación». El tipo acepta cualquier nombre. Hoy
`includes` significa que quien tiene el permiso tiene también los incluidos
(`src/shared/contracts/permissions.ts:56`, «Ver quién hizo qué» incluye `price-lists.costs`). `private`
es opcional: si falta, el permiso no es privado. Hoy la lista de lo privado está escrita a mano
(`src/app/modules/sign-in/may.ts:12-15`).

**El ataque.** No hace falta un atacante; alcanza un error al llenar el punto. Una aplicación escribe
`amend: { 'audit-log.view': { includes: ['users.manage'] } }` (o un nombre de Zócalo que se parece al
suyo). Desde ese momento, quien puede ver la auditoría puede cambiar personas y roles: el permiso
se agranda sin que lo diga ninguna pantalla de roles de Zócalo. Del otro lado, un permiso nuevo de la
aplicación que muestra algo delicado y se olvida `private: true` queda en la pantalla debajo de la
entrada cuando la sesión se cierra, a la vista de quien se sienta después.

**Qué propongo.** Que `includes` en `amend` acepte **solo permisos registrados por la aplicación**
(en el tipo y al llenar: un nombre de Zócalo corta), y una prueba en Zócalo que lo intente. Para
`private`, que sea obligatorio (`private: boolean`, sin valor por omisión), así cada permiso nuevo lo
decide; y en Ferrebress, una prueba que fije que `price-lists.costs` y `catalog.margins` siguen
privados después de la mudanza. Cuesta poco, en la tarea 6.

### 7. Medio: el nombre libre en npmjs

**Qué vi.** Comprobado hoy: `https://registry.npmjs.org/@carlos-illobre%2Fzocalo` y
`https://registry.npmjs.org/zocalo` dan 404; no pude comprobar si el alcance `@carlos-illobre` está
tomado en npmjs (la página da 403). El diseño se apoya en la línea del alcance del `.npmrc` (8, línea
486) y nombra un «control de `.npmrc`» (línea 498) que no está definido en 7.1. El binario se llama
`zocalo` (3.2, línea 208).

**El ataque.**

1. Alguien registra el usuario u organización `carlos-illobre` en npmjs y publica
   `@carlos-illobre/zocalo@0.4.3` con su código; o publica `zocalo` sin alcance.
2. Cualquier camino que no lee el `.npmrc` de Ferrebress lo baja de npmjs: una carpeta del espacio de
   trabajo (6.1) sin su propio `.npmrc`, un `pnpm dlx zocalo` o `npx zocalo` fuera del proyecto, una
   herramienta de actualizaciones, o un commit que borra o cambia la línea del alcance. Con el lockfile
   congelado la suma lo frena; al pasar de versión (que no está congelado), no.

**Qué propongo.** Crear gratis el usuario `carlos-illobre` en npmjs (eso reserva el alcance) y
publicar ahí un `zocalo` vacío o pedir el nombre; definir el control de `.npmrc` en 7.1: que tenga la
línea del alcance, que el token sea `${NODE_AUTH_TOKEN}` y nada escrito, y lo mismo en el
`workspace/.npmrc` de la carpeta de arriba. Cuesta diez minutos y unas líneas de control. Con la
Pregunta 1 b esto deja de ser un riesgo de confusión (el nombre sería de Carlos en el registro por
omisión).

### 8. Medio: los tokens de lectura, sin límites escritos

**Qué vi.** Diseño, 6.4 (líneas 400-405).

- En la máquina de Carlos, «un token clásico con solo `read:packages`, en su `~/.npmrc`». Un token
  clásico no se limita a un repositorio: lee todos los paquetes privados a los que Carlos tiene
  acceso, en cualquier organización, y en `~/.npmrc` lo lee cualquier programa suyo (incluido el
  código de cualquier dependencia que corra en su máquina).
- En la nube, «una credencial del entorno [...] que el proxy agrega a cada pedido». No dice de quién ni
  con qué permisos. Si fuera un token con `write:packages` (o el mismo que el agente usa para subir),
  el agente, o quien le meta instrucciones por una página, publica directo en el registro con un
  `PUT`, sin pasar por el flujo.
- No pude comprobar la configuración de la credencial de la nube ni el token de Carlos: no están en el
  repositorio, como corresponde.

**Qué propongo.** Escribir en el diseño (y en ADR-026): el token de la máquina, clásico con **solo**
`read:packages` y con vencimiento (90 días); la credencial de la nube, un token propio de solo
`read:packages`, distinto del de subir código, y el proxy agregándolo solo a `GET` de
`npm.pkg.github.com`. Cuesta escribirlo y crear un token.

### 9. Bajo: lo que no debe salir en el paquete

**Qué vi.**

- `src/server/testing/config.ts:13` tiene `PUBLIC_ORIGIN: 'https://ferrebress-pruebas.duckdns.org'`
  y la línea 21 una IP interna; `server/testing` va a Zócalo y al paquete (2.2, línea 74; 3.2, línea
  204). Este en particular lo encuentra el control de palabras (dice «ferrebress»), pero el control
  `pack` (7.1, línea 438) y el de las palabras del rubro no buscan **direcciones, dominios, IP ni
  correos** en general: el dominio de pruebas de otra aplicación, o el del tablero del portafolio, no
  dice ninguna palabra del rubro.
- Las maquetas de Zócalo que van al kit usan correos en `gmail.com` (`cuenta.prueba@gmail.com`,
  `nombre@gmail.com`, `mostrador.ferreteria@gmail.com`, en `desktop/users/users.js`,
  `desktop/sign-in/`, `desktop/audit-log/audit-data.js` y sus pares del celular) y en `ejemplo.com`,
  dominios que existen: pueden ser de una persona real.
- Las ayudas de prueba (`server/testing/*`, con el Google de prueba de `sign-in/google.ts`, que firma
  tokens con una clave creada al vuelo) van en el mismo paquete, así que llegan a la imagen del
  servidor de producción. No encontré una forma de usarlas desde afuera (nada de producción las
  importa), pero es código que no tiene por qué estar ahí.
- El comentario de 8 (línea 504) «el repositorio de Zócalo ya es público: el paquete no expone nada que
  no esté ahí» es cierto solo si lo que entra al paquete se sube antes al repositorio; el kit sale de
  `docs/design/mockups/v15/` de Ferrebress.

**Qué propongo.** Sumar a `pack` una búsqueda de dominios que no sean `example.com`/`example.org`/
`localhost`, de IP que no sean de documentación (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`) o
privadas de prueba, y de correos fuera de `example.*`; cambiar los correos de las maquetas a
`example.com`; que `dependency-cruiser` en Zócalo impida que algo fuera de `testing/` importe
`testing/`, y que la imagen del servidor de Ferrebress no copie `server/testing` ni `app/testing` del
paquete (o un `export` aparte que la imagen no instala). Cuesta una hora.

### 10. Bajo: los permisos de la atestación y qué archivo se atesta

**Qué vi.** Diseño, 6.2 (líneas 377-379): «con `packages: write` solo en ese trabajo».
`actions/attest-build-provenance` necesita además `id-token: write` y `attestations: write`; sin ellos
el flujo corta. Y «la atestación [...] sobre el `.tgz`» mientras se publica con `pnpm publish`, que
vuelve a armar el paquete: si los bytes no son idénticos, se atesta un archivo y se publica otro, y la
verificación de Ferrebress da mal (o, peor, alguien verifica el artefacto en vez de lo publicado).

**Qué propongo.** Escribir los tres permisos y publicar **el mismo `.tgz` atestado** (hallazgo 1). Sin
costo.

### 11. Bajo: la marca sin validar

**Qué vi.** Diseño, 2.3 (línea 120): `name` arma la cabecera (`X-${name}`) y el `rpName`; `id`, las
claves del dispositivo. Hoy es una constante (`src/shared/contracts/header/server-header.ts:4` y `:72`).

**El ataque.** Una aplicación con `name: 'Ferre Bress'` o `'Zócalo'` arma un nombre de cabecera
inválido: Node corta al escribir la respuesta y **todas** las respuestas de la API fallan (el servidor
queda inútil, no inseguro). Un `id` con `/` o `:` arma claves que se pisan con las de otra cosa
guardada en el mismo origen.

**Qué propongo.** Que llenar la marca valide `id` (`^[a-z][a-z0-9-]{1,30}$`) y `name` (letras y
números ASCII para la cabecera; o separar `headerName` de `name`), con una prueba. Minutos.

### 12. Bajo: los ajustes de la aplicación los lee cualquiera con sesión

**Qué vi.** `GET /api/administration` pide solo sesión y devuelve todos los ajustes
(`src/server/modules/administration/routes.ts:49-54`); cambiarlos pide `settings.change` (línea 68). El
contrato nuevo de `settings` (2.3, línea 123) no tiene un permiso por ajuste. Hoy está bien: son
«ajustes para todos» y ninguno es secreto.

**El ataque.** Ninguno hoy. Mañana, una aplicación (o la IA de Zócalo 10) registra como ajuste para todos
una clave de un servicio, y cualquier persona con sesión la lee.

**Qué propongo.** Escribir en el contrato que un ajuste para todos **no guarda secretos** y lo ve todo
el que entra, o sumar `readPermission?` al contrato. Minutos.

### 13. Bajo: los visores de maquetas en un mismo origen

**Qué vi.** Diseño, 4.2 (línea 305) y 6.5 (líneas 420-422): el visor de Ferrebress y el de Zócalo, con
las pruebas de campo, en GitHub Pages de la misma cuenta. Los dos quedan en
`https://carlos-illobre.github.io/` (comprobado: Ferrebress tiene Pages; Zócalo todavía no), **el mismo
origen**: comparten lo guardado en el navegador y el permiso de la cámara que se le dio a las pruebas
de campo. Además `mockups.yml` tiene `id-token: write` y `pages: write`
(`.github/workflows/mockups.yml:10-13`) y pasa a correr `pnpm kit`, código del paquete.

**El ataque.** Una página de cualquiera de los dos visores lee lo que guardó la otra y usa la cámara sin
volver a preguntar. Hoy no hay nada delicado guardado ahí, así que el daño es bajo.

**Qué propongo.** Que las pruebas de campo no guarden nada de valor (ya es así) y escribirlo; y en
`mockups.yml`, instalar y correr `pnpm kit` en un trabajo sin `id-token` ni `pages`, y publicar en otro.
Una hora.

### 14. Bajo: la reversión y el despliegue

**Qué vi.** Diseño, 6.5 (línea 418): «`deploy/oracle/` y el compose no cambian en nada más»; pero el
contenedor `images` arranca hoy con `src/server/platform/images/serve.ts`
(`deploy/compose.yml:55`) y el diseño cambia esa entrada: la línea del compose cambia, y el `deploy.sh`
baja el compose del commit (`deploy/oracle/deploy.sh:50`), así que anda, pero el diseño no lo dice. La
reversión (`deploy.sh <sha>`) usa las imágenes ya armadas en GHCR, sin volver a instalar: bien. Volver a
**armar** un commit viejo necesita que su versión de Zócalo siga en el registro, y en GitHub un
administrador puede borrar versiones de un paquete público; «una versión publicada no se reemplaza»
(8, línea 482) no lo asegura ninguna regla.

**Qué propongo.** Corregir la frase del compose; escribir que no se borran versiones publicadas (una
mala se reemplaza con la siguiente) y que la reversión se hace con `deploy.sh <sha>`, no armando de
nuevo. Sin costo.

### 15. Bajo: lo que queda de la fijación de versiones

**Qué vi.** `src/app/package.json:23` tiene `"fake-indexeddb": "^6.2.6"`, con rango, contra
`save-exact` (`.npmrc:1`) y contra lo que dice el diseño en 3.3 (línea 230). Es de desarrollo y el
lockfile lo fija, pero si viaja a la base de Zócalo, se repite. En 8 (línea 494), `zocalo kit` «no sigue
enlaces que salgan del paquete»; en el espacio de trabajo el paquete mismo es un enlace a `../zocalo`
(6.1): la comparación tiene que hacerse con la ruta real de la raíz del paquete, o corta siempre (o
nunca).

**Qué propongo.** Fijar la versión y sumar al control `zocalo` que ninguna dependencia de los
`package.json` tenga rango. Minutos.

## Lo que el diseño afirma y comprobé

| Afirmación | Resultado |
|---|---|
| Las acciones van fijadas por su commit | Cierto en los tres flujos de hoy |
| Las imágenes base van por su huella | Cierto (`deploy/*.Dockerfile`, `compose.yml:85`) |
| El token no queda en ninguna capa, como hoy el certificado | El mecanismo de hoy (`--mount=type=secret`) es correcto; el token nuevo no está todavía |
| pnpm no corre guiones de dependencias que no estén en `onlyBuiltDependencies` | Cierto en pnpm 10.15 (no hay ninguna en la lista); pero el `postinstall` de Ferrebress sí corre (hallazgo 2) |
| Ningún secreto en el repositorio | Cierto en el árbol (`.gitignore` saca `.env`; `.env.example` sin valores). La historia la miré con una búsqueda de claves y tokens sin encontrar nada, pero **mi copia es parcial** (`git rev-parse --is-shallow-repository` da `true`): no la pude comprobar entera |
| `pnpm audit --prod` | Sin fallas conocidas en Ferrebress hoy |
| Las reglas protegen `main` y las etiquetas | **Falso hoy**: los dos repositorios no tienen ninguna (hallazgo 3) |
| Los dos repositorios son públicos | Cierto |
| Las ayudas de prueba no traen claves fijas | Cierto: Google y las huellas de prueba crean sus claves al vuelo |

Sin hallazgo: qué datos se guardan y dónde (no cambia), la sesión y las cookies (no cambian), las
cabeceras de Caddy (no cambian), las variables que Vite mete en la aplicación (solo
`VITE_APP_VERSION`), `sibling()` (arma la ruta con lo que ya corre, nada de afuera), la auditoría (los
mismos tipos), sin conexión (no cambia).

## Las preguntas para Carlos, desde la seguridad

1. **El registro.** Desde la seguridad, **b) npmjs es mejor**: no hay ningún token de lectura en
   ningún lado (desaparecen el de la máquina de Carlos, el de la nube, el de Actions y el del armado de
   las imágenes, y con ellos los hallazgos 4 y 8), la publicación sin secretos de npm (*trusted
   publishing*) firma la procedencia y la puede controlar el mismo instalador, y el nombre queda
   reservado en el registro por omisión (hallazgo 7). Lo que suma es una cuenta en npm con doble factor
   que no se usa para publicar. Si se queda en a), los hallazgos 4, 7 y 8 se tienen que resolver.
2. **La base de pruebas.** Da igual a), siempre que juntar migraciones corte con un nombre repetido y
   las de la aplicación lleven prefijo (hallazgo 5). Con b) desaparece el problema de hoy pero no el
   mecanismo, que se va a volver a necesitar.
3. **Las e2e en Ferrebress.** **a)**: es lo único que prueba, contra Ferrebress armada, que los puntos
   están bien llenados (la cabecera, la política de contenido, los permisos de cada ruta, lo privado).
   Sumar a las de Ferrebress una que cierre la sesión y controle que «Ver costos» no queda en pantalla.
4. **Lo que comparten maqueta y aplicación.** Sin efecto en la seguridad: el CSS va adentro del armado
   y la política de contenido no cambia.
5. **Quién publica.** La a) no empeora lo de hoy: el agente ya sube directo a `main` de Ferrebress, que
   se despliega solo en pruebas. Lo que cambia es que una versión de Zócalo va a llegar a todas las
   aplicaciones. Aceptable con a) **si** se hacen los hallazgos 1, 2 y 3 y si producción sigue
   saliendo solo cuando Carlos lo pide. Si Carlos quiere un control humano barato, el entorno
   `release` con él como aprobador cuesta un clic por versión.
6. **La historia.** Los dos repositorios ya son públicos, así que llevarla no expone nada nuevo. Antes
   de filtrar, correr un buscador de secretos sobre la historia **entera** (yo no la pude ver entera) y
   sobre los archivos que alguna vez se borraron; es una vez y unos minutos.
7. **La licencia.** Sin efecto en la seguridad: sin licencia, nadie puede usar el código, pero
   cualquiera lo puede leer para buscarle fallas igual. Lo que sí: las letras (Kanit y Manrope) tienen
   su propia licencia y, si viajan en el paquete, tienen que viajar con ella.

## Lo que cambia el diseño, en una lista

Para la tarea 1: los dos trabajos de `publish.yml` con sus permisos (1, 10), las reglas de etiquetas y
el entorno (3), el usuario en npmjs (7). Para la tarea 3: verificar antes de instalar y en cada `pnpm
check`, sin `postinstall` (2), el control de `.npmrc` (7), los tokens y el acceso «Read» (4, 8). Para
las tareas 5 a 7: la marca validada (11), `amend` y `private` (6), las migraciones (5), los ajustes sin
secretos (12). Para `pack`: dominios, IP y correos, y las ayudas de prueba fuera de la imagen (9).
