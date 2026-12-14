# Diseño técnico · 06 · Administración (`administration`), etapa a: ajustes para todos

Implementa la etapa a del [capítulo 06](../../chapters/06-administration/rules.md): R1 a R7, con sus
escenarios E01 a E40, y lo que trae en 00 · R8.4, 01 · R3.2 y 03 · R2.2. La pantalla aprobada es
[`mockups/administration-settings/final/`](../../design/mockups/administration-settings/final/).
Corregido con sus dos revisiones ([diseño](administration-design-review.md),
[seguridad](administration-security-review.md)); lo que decidió Carlos está en § 12.

## 1. La idea técnica

- **Un ajuste es una fila con su versión.** Los ajustes viven en una tabla de clave y valor, cada uno con
  su número de versión. Cambiar uno manda la versión que se vio, y la base lo escribe solo si sigue
  siendo esa, en una sola sentencia: si otro lo cambió antes, no se pisa (R2.3), y dos ajustes distintos
  se guardan sin chocar (E13).
- **Cada módulo declara sus ajustes y los comparten el servidor y la aplicación,** como los permisos:
  un `SettingDef` por ajuste, con su clave, su grupo, su valor de arranque, sus opciones o su rango y
  quién lo ve y lo cambia, en `src/shared/contracts/settings/<module>.ts`, juntos en
  `src/shared/assembly/settings.ts` (§ 13). Un capítulo nuevo suma su archivo (R1.3).
- **Los ajustes están en la memoria del servidor.** Se cargan y se validan al arrancar, y se actualizan
  en el mismo pedido que los cambia, apenas confirma. Quien los usa los lee de la fachada sin consultar la
  base: `sign-in` en cada pedido y en cada latido, y `device-link` en cada contacto. Así un cambio vale en
  el próximo pedido de cualquier dispositivo (R2.4, R6.3, R7.3).
- **`administration` no conoce a quien lo usa.** `sign-in` y `device-link` reciben su fachada al
  registrarse, en `server/assembly/modules.ts`, como reciben hoy la de otros módulos. `administration` no importa
  a ninguno de los dos.
- **El redondeo recalcula precios que son del catálogo.** `administration` define la forma de quien
  recalcula (`PriceRecalculator`: contar cuántos precios cambian, dar ejemplos y aplicar dentro de una
  transacción) y el catálogo se la pasa al crearse ([diseño de 07](catalog.md), § 4). Sin precios, no
  cambia ninguno y se guarda sin preguntar (E21). Las pruebas de E18 a E22 usan uno de mentira.
- **La zona horaria sale de la configuración del servidor** (`BUSINESS_TIME_ZONE`, R5), fijada en el
  compose junto a `TRUSTED_PROXY`: es la misma en pruebas y en producción, así que no va en el `.env`
  (constitución, VIII). La aplicación la recibe en `/api/start` y la guarda en el dispositivo para
  usarla sin conexión.

## 2. Entidades

### `administration.settings` (nueva, migración `001-settings`)

| Columna | Tipo | Para qué |
|---|---|---|
| `key` | `text`, clave | El ajuste: `roundingStep`, `quickMargins`, `sessionIdle`, `sessionMax`, `pairingDays` |
| `value` | `jsonb`, `not null` | Su valor, con la forma que dice el contrato |
| `version` | `integer`, `not null` | Sube en 1 con cada cambio (R2.3) |
| `changed_by` | `uuid`, `not null` | Quién lo cambió por última vez, para «Lo cambió <persona> recién» |

- **Los valores de arranque no están en la tabla:** están en el contrato. Una clave sin fila vale lo de
  arranque, con versión 0; el primer cambio inserta la fila. Así un ajuste nuevo de otro capítulo no
  necesita migración.
- **Guardar es una sola sentencia:** `insert … on conflict (key) do update … where settings.version =
  <la que se vio> returning version`. Sin fila y con versión 0, inserta; con la fila y la versión que se
  vio, actualiza; si no devuelve nada, otro cambió antes y da `409 setting-changed`. Dos primeros cambios a la
  vez no chocan al insertar: el segundo no devuelve nada.
- **Sin índices más que la clave:** son cinco filas.
- **Cuándo cambió y la historia** están en la auditoría, no acá (constitución, V).

### Los ajustes

| Clave | Valor | Arranque | Valida |
|---|---|---|---|
| `roundingStep` | Entero en centavos; 1 es «sin redondeo» | 100.000 | Uno de 1, 5, 10, 50, 100, 500, 1.000, 5.000, 10.000, 50.000, 100.000, 500.000, 1.000.000 (R3.2) |
| `quickMargins` | Cinco enteros | [300, 200, 100, 50, 25] | Cinco, de 1 a 10.000, sin repetirse; el servidor los guarda ordenados de mayor a menor (R4.2) |
| `sessionIdle` | Minutos | 60 | Uno de 15, 30, 60, 120 (R6.2) |
| `sessionMax` | Horas | 8 | Uno de 4, 8, 12, 24 (R6.2) |
| `pairingDays` | Días | 30 | Entero de 1 a 365 (R7.2) |
| `offlineHours` | Horas para entrar sin conexión | 24 | Uno de 4, 8, 12, 24, 48, 72 (R11.1) |
| `googleAttempts` | Intentos de entrar con Google por minuto y por dispositivo | 10 | Entero de 3 a 60 (R11.2) |
| `passkeyAttempts` | Intentos de entrar con la huella por minuto y por dispositivo | 20 | Entero de 3 a 60 (R11.2) |
| `failedAttempts` | Intentos fallidos por hora y por cuenta | 20 | Entero de 5 a 100 (R11.3) |

**Al arrancar** se leen todas las filas y cada valor se valida con el contrato. Si la lectura falla o un
valor no es válido (una opción que se sacó del contrato, una fila tocada a mano), **el servidor no
arranca** y dice cuál: arrancar con lo de arranque alargaría en silencio lo que bajó un Administrador.

## 3. API

Formas y errores en `src/shared/contracts/administration.ts`. Todas piden sesión y van por `POST` o
`GET`, como el resto de la API.

| Ruta | Qué hace | Permiso | Consultas |
|---|---|---|---|
| `GET /api/administration` | Los ajustes con su valor y su versión, y la zona horaria del negocio | Ninguno (R1.2) | 0: salen de la memoria |
| `GET /api/administration/rounding` | Para el panel del redondeo: cuántos precios hay, cuántos cambian con cada paso y hasta cinco ejemplos; sin «Ver costos», los ejemplos son inventados (R3.7) | Sesión; 10 por minuto | Las de quien recalcula (`preview(seesCosts)`) |
| `POST /api/administration/settings/:key` | `{ value, version, confirmed? }`. Cambia un ajuste | «Cambiar los ajustes» | Ver § 9 |

- **El orden del `POST`:** sesión, permiso, clave, cuerpo. La clave se busca en un `Map` de la lista del
  contrato (`constructor` o `__proto__` no son claves). El cuerpo se valida estricto: sin campos de más,
  `version` entera de 0 a 2.147.483.647 y `value` con la forma de esa clave.
- **Si puede cambiarlos** la pantalla lo sabe por los permisos de la sesión (`can`), que ya tiene y que se
  ponen al día solos cuando cambian (02 · R7.8). El `GET` no lo dice.
- **Quién lo tiene** (06 · R1.2, E02, E113): la pantalla pide `GET
  /api/permissions/settings.change/roles` (diseño de 02, § 25.4), con sesión y sin permiso, que da solo los
  nombres de los roles (`{ roles: string[] }`). Sin «Ver las personas» no se rechaza ni se anota nada; los
  nombres de las personas siguen en `holders`, que pide «Ver las personas».
- **Errores del `POST`:**
  - `403 forbidden`, con el permiso, como cualquier ruta (R1.5, E03, E05).
  - `404`: una clave que no está en la lista, o un ajuste que la persona no ve; este último queda anotado
    como `administration.rejected` con el motivo `not-visible` (06 · R23.4, E114).
  - `400 invalid-setting`, con el rango o las opciones: un valor que no cumple § 2 (R2.2, E24, E27, E28, E37,
    E38).
  - `409 setting-changed`, con el valor y la versión de ahora y el nombre de quien lo cambió (R2.3, E12): una
    consulta, solo en este caso.
  - `409 confirm-prices`, con cuántos precios cambian: un `roundingStep` que cambia precios, sin
    `confirmed` o con un número distinto del de ahora (R3.4, E18, E41). `confirmed` es **el número que se
    vio**: si ya no es el de ahora (alguien cambió costos en el medio), se vuelve a preguntar con el
    número nuevo.
  - `503 recalc-failed`: falló el recálculo; no cambió nada (R3.5, E22). Queda en el registro del
    servidor con su error.
- **Deshacer** (R2.1) no es una ruta: es otro `POST` con el valor anterior y la versión que devolvió el
  cambio. Un cambio nuevo del mismo ajuste reemplaza el aviso, y «Deshacer» es siempre el del último:
  así nunca lleva una versión vieja propia.
- **`/api/start`** suma `businessTimeZone`, con o sin sesión (la entrada también muestra horas).

## 4. Eventos y auditoría

- **En Quién hizo qué,** grupo nuevo «Administración»: `settings.changed`, «Cambió <ajuste>», con el
  valor anterior y el nuevo (R2.5, E09), y en el redondeo, cuántos precios cambiaron (E19). Deshacer
  queda como otro cambio (E10).
- **Rechazos:** sin permiso, el `permission.denied` que ya anota la plataforma una vez por minuto (E03).
  Los `400` y `409` no se anotan: son errores de quien tiene el permiso, que la pantalla ya muestra.
- **Sin eventos entre módulos.** La memoria se actualiza en el mismo pedido. Los vínculos vencidos se
  terminan en su próximo contacto (§ 5), así que `device-link` no necesita enterarse del cambio.

## 5. Dónde vive cada cosa

### El servidor, `src/server/modules/administration/`

| Archivo | Qué hace |
|---|---|
| `index.ts` | La fachada: `settings()` (los valores de ahora, sin esperar), el registro de las rutas y el `PriceRecalculator` que recibe al crearse |
| `routes.ts` | Las tres rutas |
| `rules.ts` | Validar un valor contra el contrato, ordenar los márgenes, decidir si hace falta confirmar |
| `data.ts` | Leer todas las filas y guardar una con su versión |
| `memory.ts` | Los valores en memoria: se cargan al arrancar y se reemplazan solo con una versión mayor |
| `migrations/001-settings.ts` | La tabla |

### Lo que cambia en otros módulos

- **`sign-in`:**
  - `closedReasonOf`, `isOpen`, la limpieza diaria y las listas de sesiones abiertas leen los dos tiempos
    de la fachada de `administration` en lugar de su `settings.ts` (01 · R3.2).
  - La cookie de la sesión dura lo que la opción más larga de `sessionMax` en el contrato (hoy, 24 horas):
    el servidor es quien cierra la sesión. Si la cookie durara el tope de ese momento, subir el tope no
    alargaría las sesiones abiertas (E36).
  - `/api/start` suma `businessTimeZone`.
  - **La entrada (R11):** `sign-in` recibe los ajustes de ahora (`settings()`, que reemplaza a los dos
    tiempos de la sesión) y arma sus límites en cada intento (`ctx.entry`), así un cambio vale desde el
    próximo (R11.4); la ventana sigue fija (un minuto, una hora). Cada intento cuenta primero por
    dirección, con un tope fijo de 60 por minuto (01 · R2.9), y después por dispositivo, con el número de
    Administración. La ventana de entrar sin conexión del servidor (`offline.windowMs`)
    también sale de ahí, con `offlineHours`, al confirmar una entrada (15 · R3): si bajó mientras el
    celular estaba sin conexión, la confirmación usa la de ahora y una entrada pasada de ese plazo se
    cierra, como cualquier entrada que no se puede confirmar (E57).
  - **Las horas sin conexión viajan en la cabecera `X-Ferrebress`** (campo `h`), en cada respuesta a un
    celular con sesión: así llegan con su próximo pedido, también con la aplicación abierta todo el día
    (R11.4). El celular las guarda junto a su último contacto, en el mismo momento, y decide con ellas
    si deja entrar sin conexión (15 · R2.2). Un contacto guardado sin horas usa 4, las más cortas de
    la lista: es lo más seguro.
- **`device-link`:**
  - `viewOf`, la limpieza diaria y la comprobación de cada contacto (`pairingOf`, `stillPaired`) leen
    `pairingDays` de la fachada.
  - **En cada contacto,** si `mirroredAt + días` ya pasó, el vínculo se termina como vencido, por el mismo
    camino que la limpieza (03 · R2.3, R7.3, 03 · E39). Así un vínculo no vive más que su plazo, también con
    1 día.
  - Antes de limpiar, la limpieza escribe lo espejado que quedó en memoria, como hace `sign-in`.
- **`users`:** nada; el permiso nuevo se le suma solo al rol Administrador al arrancar (02 · R7.4).

### Código común

- `src/shared/contracts/administration.ts`: la lista de ajustes, sus formas y sus errores.
- `src/shared/contracts/permissions/administration.ts`: el grupo `administration` y el permiso `settings.change`,
  «Cambiar los ajustes».
- `src/shared/audit-log/administration.ts`: cómo se ve `settings.changed` en Quién hizo qué.
- `src/shared/pricing/rounding.ts`: el redondeo para arriba al paso, en centavos enteros (E15 a E17). Lo
  usan el panel (los ejemplos) y el catálogo.
- **El paso en centavos** (T136): una migración multiplica por 100 el `roundingStep` guardado y pasa 0 a 1.
  Los `settings.changed` del redondeo se anotan con `cents: true`; los de antes guardaban pesos, y su
  texto los lee así.
- `src/shared/time/business.ts`: la zona deja de estar escrita. `businessTimeZone()` es una función, y los
  formatos se arman la primera vez que se usan con la zona de ese momento. Los archivos que hoy copian la
  zona al cargarse (`app/platform/time.ts`, `sign-in/offline/when.ts`, `audit-log/logic.ts`, el detalle
  del vínculo) la piden a la función. `setBusinessTimeZone(zone)` la fija: en el servidor, una sola vez al
  arrancar (una segunda vez es un error).
- `src/server/platform/config.ts`: `BUSINESS_TIME_ZONE`, obligatoria y sin valor por omisión
  (constitución, VIII), validada armando un `Intl.DateTimeFormat` con ella (la lista de
  `Intl.supportedValuesOf` no trae `America/Argentina/Buenos_Aires`). Va en `deploy/compose.yml`, en
  `src/server/testing/config.ts` y en `tests/e2e/stack/start.ts`.

### La aplicación

- **La zona:** al recibir `/api/start`, `setBusinessTimeZone` y se guarda en `localStorage` (no es del
  negocio ni secreta; se suma a la lista de la arquitectura). Al arrancar, sin conexión, se usa la
  guardada. Sin ninguna (la primera vez, sin conexión), la del navegador, que en el local es la misma.
- **`src/app/modules/administration/`:**

| Archivo | Qué hace |
|---|---|
| `index.ts` | La opción de Más (ya está en el menú, sin dirección: se le suma) |
| `api.ts` | Las tres llamadas |
| `texts.ts` | Los textos: el corto a la vista y el largo en su ayuda «?», iguales en la computadora y en el celular (00 · R3.2) |
| `useAdministration.ts` | Los ajustes, el ajuste elegido, guardar, deshacer, el choque con otro, la confirmación |
| `preview.ts` | Lo que muestra cada opción antes de tocarla (el día de mostrador, el calendario del vínculo): cuentas puras, sin pedidos |
| `screens/Administration/` | La lista, el panel del ajuste elegido y la confirmación, con su CSS |

## 6. Conexiones

- **Solo `request`.** Sin canales: la pantalla pide los ajustes al abrirse y al guardar recibe el valor
  nuevo; si otro cambió algo mientras tanto, lo dice el `409` (R2.3). Ningún pedido automático nuevo. El
  único campo nuevo en la cabecera es `h`, las horas sin conexión, para los celulares (§ 5).
- **El avance del recálculo** («1.263 de 1.650») no hace falta: recalcular es una sola sentencia, de un
  segundo con 100.000 precios (diseño de 07, § 4).

## 7. Pantallas

- **«La entrada»** (R11, T132), en el grupo Acceso: las horas sin conexión, con las opciones como el panel de
  los tiempos de la sesión, y los tres números de intentos, con su caja y su rango, como los días del
  vínculo. Sin nada nuevo en la vista: lo arman el modelo y las piezas que ya existen.

- **Lo que viene del servidor** se pide con `useMirroredQuery`. Lo guardado entra en lo que trajo el
  servidor (`update`), que viaja como cualquier valor con nombre, también por el servidor: así el otro
  dispositivo vinculado ve el cambio (E08).
- **Valores con nombre,** espejados: el ajuste elegido, la confirmación del redondeo abierta y lo que se
  dice en el lugar de un ajuste (un valor que no vale, «Lo cambió <persona> recién»).
- **Local:** la opción sobre la que se pasa con el mouse (es del dispositivo que tiene el mouse) y el
  cursor.
- **Cuándo se guarda:** una opción, al tocarla; lo escrito (los márgenes, los días), al salir de la caja
  o con Enter; el deslizador de los días, al soltarlo. Antes de mandar, la pantalla valida con el
  contrato y dice en el lugar lo que no vale (E28, E38).
- **Teclas:** Alt más la del ajuste en la lista (R, M, Z, S, T, V) y ← → para sus opciones (R1.8); D
  deshacer; en la confirmación, P «Cambiar N precios» y C «Cancelar»; cuando falla el recálculo, A «Ahora
  no» y R «Reintentar». Se declaran con los atributos de las capas del teclado (`keyboard/`).
- **La hora del negocio** (R5.1) sale del reloj del servidor que ya tiene la aplicación
  (`platform/server/clock.ts`) en la zona del negocio y se mueve sola cada minuto, sin pedidos.
- **Piezas:** las de `ui/` (Toast con su acción, Dialog, LoadState, Offline). Los botones de opciones
  usan el estilo de los de Configuración; no se suma una pieza nueva a `ui/`.
- **Sin el permiso** (E02, E05): todo se ve y nada se toca. Si lo pierde con la pantalla abierta, la
  pantalla se pone así con los permisos nuevos.
- **Sin conexión** (R1.6): gris con lo último que se vio en esta sesión de la aplicación, con
  «Reintentar»; sin nada visto, «Hace falta conexión» (E06, E07). No se guarda nada en el dispositivo.
- **Sin precios:** el panel del redondeo muestra el ejemplo de la regla
  ($ 15.001 con el paso elegido) y «Todavía no hay precios» (§ 12, 1).

## 8. Seguridad

- **Qué datos toca:** cinco números del negocio y la zona horaria. El nombre de quien cambió un ajuste
  sale solo en el `409`, a quien tiene el permiso y acaba de chocar con él.
- **Quién puede hacer cada cosa:** verlos, cualquiera con sesión; cambiarlos, «Cambiar los ajustes»,
  controlado por el servidor en cada `POST`, también en el que deshace.
- **Lo que entra de afuera:** la clave, buscada en un `Map` de la lista fija; el cuerpo, validado
  estricto con el esquema del contrato antes de la regla. Un valor fuera de la lista o del rango no llega
  a la base (E24, E37). Contra pedidos desde otros sitios, el control de `Origin` y la cookie
  `SameSite=Strict` que ya tiene la plataforma.
- **Lo guardado también se valida,** al arrancar (§ 2): un valor que no es un número no puede dejar
  sesiones que nunca vencen.
- **El abuso que se cuida:**
  - Acortar los tiempos o los días al mínimo deja sesiones cortas y corta vínculos, pero no deja a nadie
    afuera: las opciones son cerradas, queda en Quién hizo qué y se revierte.
  - **Riesgo aceptado:** subir los tiempos alarga también una sesión robada que siga abierta. Es lo que
    pide R6.3 (vale para las abiertas) y queda en Quién hizo qué.
  - Cambiar el redondeo recalcula todos los precios: pide confirmar el número y es todo o nada (R3.5). Con
    07 se le pone un límite propio más bajo al recálculo y al `GET` de sus números.
  - Quien pierde el permiso con la pantalla abierta no puede guardar (E05): el permiso se mira en cada
    pedido.
- **Límite de pedidos:** el `POST`, con el `limit` por sesión que ya existe, 30 por minuto (en el
  `settings.ts` del módulo); es una pantalla que se toca poco.
- **Secretos:** ninguno nuevo. `BUSINESS_TIME_ZONE` no es secreto.
- **Auditoría:** cada cambio con el valor anterior y el nuevo; los intentos sin permiso. Cambiar la zona en
  la configuración no queda en la auditoría: lo aceptó Carlos (§ 12, 5).

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Lo de Administración y lo genérico»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- `GET /api/administration`: 0 consultas; menos de 5 ms; unos 500 bytes comprimido.
- `GET /api/administration/rounding`: hoy 0 consultas. Con el catálogo, una consulta que cuenta por paso
  en la base y otra con los ejemplos: menos de 100 ms con 10.000 precios.
- `POST` de un ajuste que no es el redondeo: una sentencia en PostgreSQL (abrir y confirmar aparte), la
  auditoría en SQLite y, solo en un `409 setting-changed`, el nombre (1 más). Menos de 20 ms.
- `POST` del redondeo: lo anterior, en la transacción, más lo de quien recalcula. La meta del recálculo
  se fija con 07.
- Al arrancar: 1 consulta para cargar los ajustes.
- Leer un ajuste desde otro módulo: de la memoria, sin consultas ni esperas.
- La aplicación: el módulo se baja al abrirlo; unos 12 KB comprimido. `/api/start` suma unos 40 bytes.
- Las pruebas cuentan las consultas de cada ruta.

## 10. Pruebas

| Escenarios | Prueba |
|---|---|
| E01, E02, E04, E06, E07 | La pantalla con el servidor de mentira: con y sin permiso, sin conexión; el permiso nuevo en el rol Administrador al arrancar |
| E03, E05 | La ruta sin el permiso: `403`, nada cambia, queda el intento; la pantalla pierde el permiso y queda sin poder tocarse |
| E08 | Dos dispositivos vinculados, por el directo y por el servidor: el cambio en uno se ve en el otro |
| E09 a E11, E14 | Guardar, la auditoría con el antes y el después, deshacer como otro cambio, dos cambios seguidos; otra pantalla no pide nada |
| E12, E13 | Dos `POST` con la misma versión, también desde los valores de arranque: el segundo da `409 setting-changed` con el valor de ahora; con claves distintas, los dos pasan |
| E15 a E17 | La regla del redondeo, en `src/shared/pricing/` |
| E18 a E24, E41 | El `POST` del redondeo con un recalculador de mentira: pide confirmar el número, vuelve a pedir si cambió, aplica, cancela, sin cambios guarda solo, falla y no cambia nada, paso inválido |
| E25 a E29 | El `POST` de los márgenes: orden, repetidos, rangos |
| E30, E31 | La zona en la pantalla, con 24 horas y a. m./p. m.; `BUSINESS_TIME_ZONE` inválida no arranca; la zona guardada se usa sin conexión |
| E32 a E37 | Los tiempos: opciones; una sesión vieja se cierra en su próximo pedido; subir el tope alarga la abierta (con el reloj de mentira) |
| E38 a E40 | Los días: rango; al bajarlos, el vínculo vencido se termina en su próximo contacto; al subirlos, sigue |
| Seguridad | Claves como `__proto__`; campos de más; un valor inválido guardado no deja arrancar |
| Capturas | La pantalla en la computadora y en el celular, con el panel de cada ajuste, la confirmación y sin permiso |

## 11. Tareas

1. **Código común** (tomarlo antes): el contrato de los ajustes, el permiso, la auditoría, el redondeo, la
   zona como función que se fija y `BUSINESS_TIME_ZONE`.
2. **El servidor de `administration`:** la migración, la carga y la validación al arrancar, la memoria y
   las rutas. Depende de 1.
3. `[P]` **`sign-in`** lee los tiempos de la fachada; la cookie con el tope más largo; la zona en
   `/api/start`. Depende de 2.
4. `[P]` **`device-link`** lee los días de la fachada, termina el vencido en cada contacto y escribe lo
   espejado antes de limpiar. Depende de 2.
5. **La aplicación:** la zona desde `/api/start` y guardada, el módulo y la pantalla. Depende de 3.
6. Las capturas, los documentos (la arquitectura:
   los ajustes en memoria en «Escala» y la zona en lo que se guarda en el dispositivo; `sign-in.md` y
   `device-link.md`, donde dicen «8 horas como mucho»; el `.env.example`), las revisiones (paso 7) y el
   manual (paso 9).

## 12. Lo que decidió Carlos

1. **El redondeo sin precios:** hasta que exista el catálogo, el panel muestra el ejemplo de la regla con
   el paso elegido y dice «Todavía no hay precios».
2. **El avance del recálculo** («1.263 de 1.650») se programa con el catálogo.
3. **Sin prueba de punta a punta de E33:** necesita que pasen al menos 15 minutos de verdad sin usar una
   sesión, y el servidor de las pruebas no deja adelantar su reloj. El corte lo prueban las unitarias
   contra el servidor de verdad, con el reloj de mentira (E33 a E36), sin navegador.
4. **Si cambió el número de precios** entre que se vio y se confirmó, se vuelve a preguntar con el número
   nuevo (R3.4, E41).
5. **La zona en la configuración queda así:** se fija al instalar y nadie la toca; cambiarla editando la
   configuración no queda en Quién hizo qué. Hoy es una sola ferretería, y quien puede editar el `.env` ya puede todo
   en el servidor.

## 13. Los ajustes de toda la aplicación, las dos versiones y la 1.5

Lo que suma el diseño técnico de toda la aplicación (G2) a lo de arriba: los ajustes de cada capítulo en un
registro, lo que ve cada uno según «Administración completa» y los permisos, las pantallas que suman otros
módulos y la vista 1.5 ([computadora](../../design/mockups/v15/desktop/administration/),
[celular](../../design/mockups/v15/phone/administration/)). Lo de las secciones 1 a 12 sigue, salvo
donde esta lo cambia.

### 13.1 Qué resuelve

| Reglas | Escenarios |
|---|---|
| Los grupos de la ferretería antes de los genéricos, unos 60 ajustes en 12 grupos (06 · R1.3) | 06 · E96, E103 |
| La versión simplificada y «Administración completa» (06 · R23.1 a R23.4, R23.9, R23.6) | 06 · E100, E101, E103, E107, E106 |
| Lo que solo cambia el Superadministrador (06 · R1.4) | 06 · E68 (lo prueba `sales`, dueño del certificado) |
| Los que piden confirmación: el redondeo y la cotización del dólar (06 · R2.1) | 06 · E18 a E22, E41, E64 a E66 |
| Los ajustes sin valor hasta que se cargan (06 · E67) | 06 · E67 |
| Las pantallas que suman otros, con su acceso directo (06 · R1.10, R13.20, R23.7) | 06 · E97, E104, E105 |
| El celular, las letras y los rangos cortos (06 · R1) | 06 · E91, E92, E95 |

Los escenarios de cada ajuste (sus rangos, como 06 · E42 a E44, E60, E61, E69 a E72, E78 a E80, y lo que
hace al cambiar) los prueba el módulo dueño del ajuste.

### 13.2 Entidades

- **`administration.settings` no cambia:** una fila por clave con su versión. Las claves de hoy no cambian
  de nombre, así lo guardado sigue valiendo.
- **El registro** (`SettingDef`, arquitectura, «Los registros»): `{ id, group, name, help, edition, see,
  change, initial, schema, reauth? }`. Lo que suma este diseño a esa forma:
  - `initial` puede ser `undefined`: el ajuste está «sin cargar» y lo dice (la cotización del dólar, el
    monto para pedir el DNI, los datos del negocio, 06 · E67); quien lo usa decide qué hacer sin valor;
  - `schema` acepta booleanos, textos, listas y objetos (las cuotas de Crédito con su recargo, los datos
    del negocio), no solo números;
  - `confirm?: true` para los que piden confirmación antes de guardar (06 · R2.1): el cambio pasa por el
    puerto `SettingConfirmations` (abajo).
- **Los ajustes de hoy se mudan a su dueño,** con la misma clave: `roundingStep` y `quickMargins` a
  `settings/catalog.ts`; `sessionIdle`, `sessionMax`, `offlineHours` y los intentos a `settings/sign-in.ts`;
  `pairingDays` a `settings/device-link.ts`; los de las listas a `settings/price-lists.ts`; `photoMaxMb` a
  `settings/catalog.ts`. `settings/administration.ts` queda con lo genérico propio (la hora de actualizar
  el servidor, 06 · E108, si la diseña G7 con los procesos).
- **El registro es genérico** (`createSettingRegistry`, en `src/shared/contracts/settings/setting-registry/`):
  junta los `SettingDef` de cada módulo y falla al arrancar con una clave o un grupo repetidos, un grupo
  que no existe, un `initial` que no cumple su `schema` o un `schema` de objeto que no es estricto. El
  `name` y el `help` de cada ajuste son los que muestra la pantalla: no se escriben otra vez en sus textos.
  El texto corto del celular no es del registro: vive en la aplicación (`modules/administration/what.ts`),
  uno por clave, y el tipo obliga a escribirlo cuando un módulo declara un ajuste nuevo. Lo escribe quien
  suma el ajuste, en el mismo cambio. Un `schema` de objetos es estricto también adentro: en los elementos
  de una lista, en los campos de otro objeto, en lo opcional y en cada opción de una unión.
- **Los grupos** (`SettingGroupDef { id, name, letter, listed? }`; `letter` es la tecla del grupo en la
  maqueta y el orden es el de la lista) están en `src/shared/assembly/settings.ts`:
  los ocho de Ferrebress (los precios, las listas de precios, vender, la factura, el depósito, las
  compras, los clientes, y la caja y el negocio) antes de los cuatro genéricos (el negocio, el acceso, sin
  conexión, y mejoras y errores y procesos) (06 · R1.3). El grupo `ai` no se lista: lo muestra la pantalla
  IA ([diseño de `ai`](ai.md), ADR-050): su grupo lleva `listed: false`. Al arrancar se valida que cada clave es única, que cada grupo
  existe y que cada valor guardado cumple su `schema` (§ 2).

### 13.3 API

| Ruta | Cambia |
|---|---|
| `GET /api/administration` | Devuelve solo los ajustes que la persona ve: `can(person, def.see)` y, si `edition` es `full`, también `administration.full` (06 · R23.4). Sigue sin pedir un permiso para entrar (06 · R1.2): sin ningún ajuste visible, devuelve la zona horaria y los grupos vacíos no van |
| `POST /api/administration/settings/:key` | Pide `def.change` y, si `edition` es `full`, `administration.full`; si `reauth`, además la confirmación reciente (`confirmed`, como Usuarios); `403` con el permiso que falta, anotado. Un ajuste que la persona no ve da `404`, igual que uno que no existe, y el intento queda como `administration.rejected` (`reason: 'not-visible'`), una vez por ventana y por persona; una clave inventada no se anota (06 · R23.4, E114) |
| Confirmar | Un ajuste con `confirm` sin `confirmed` da `409 confirm-prices` con cuántos precios cambian (los dos que confirman, el redondeo y la cotización, cambian precios); con el número visto, el dueño aplica dentro de la misma transacción; si ya no es el de ahora, vuelve a preguntar (E41). Sin su dueño, `503 setting-unavailable` |
| `POST /api/administration/business/logo` | Sube el logo de los datos del negocio (abajo, § 13.10); pide lo que pide cambiar `business` |

- **El orden del `POST`:** sesión; la clave, en la lista y visible para la persona (si no, `404`; si está
  en la lista y no la ve, además el rechazo anotado); lo que
  pide cambiarla, armado una vez por clave (`steps.ts`: el permiso y, si pide `reauth`, la confirmación
  reciente); los límites; el cuerpo. Quién ve y quién cambia cada ajuste (`seeNeedOf`, `changeNeedOf`,
  en `contracts/administration.ts`) lo usan la ruta, Quién hizo qué y la pantalla.
- **Lo que no se ve vale igual** (06 · R23.4, E101, E107): quien usa un ajuste lo lee de la fachada sin
  mirar quién lo ve. Sacar o dar «Administración completa» no toca ningún valor.
- **El puerto `SettingConfirmations`** (reemplaza a `PriceRecalculator`): un dueño por clave, `{ preview(can),
  changesWith(value), apply(value, trx) }`: `preview` es lo que muestra su panel (en el redondeo, cuántos
  cambian con cada paso y unos ejemplos, según lo que `can` deja ver), `changesWith` cuántos cambian con
  ese valor y `apply` los cambia y dice cuántos cambiaron. Lo llenan `catalog` (el redondeo) y `price-lists` (la
  cotización del dólar). Mientras el dueño no está, el ajuste no se puede cambiar (el valor de reemplazo
  de un puerto que decide es «no se puede», arquitectura, «Los puertos»).

### 13.4 Eventos

- **Publica `administration.setting-changed { key, before, after }`** después de confirmar cada cambio
  (`AfterCommit`), con el tipo en `ServerEvents`. Lo escucha `ai` (cerrar las anomalías del tope al
  subirlo); cualquier módulo que necesite enterarse de un cambio sin mirar en cada pedido lo escucha.
- **Quién hizo qué:** `settings.changed` sigue igual, con el nombre del ajuste de su registro; el antes y el
  después se tapan para quien no ve ese ajuste (`shownWith` con el `see` del ajuste, [diseño de 05](audit-log.md),
  § 14).

### 13.5 Pantallas

- **La vista 1.5** (`views/v15/administration/`), con el modelo de hoy, que no cambia de reglas:
  - en la computadora, la lista de los grupos a la izquierda y los ajustes del elegido a la derecha, cada
    uno con su rango corto («1 a 365», 06 · E95); Alt + G y la letra del grupo, sola, lleva a ese
    grupo y ↑ ↓ recorren sus ajustes (E92);
  - en el celular, la lista de los grupos; tocar uno abre una página con solo sus ajustes y «‹ Atrás»
    (06 · E91);
  - arriba, **los accesos directos** (`admin-jump`, la pieza de la maqueta): Anomalías con su número (solo
    con `anomalies.review`), IA, IA conectadas, Archivos de listas y Lectores, cada uno solo con su `need`
    (06 · E97, E100, E106, E104, E105). Desde cualquiera de esas pantallas se vuelve igual a
    los ajustes y a las demás (E97).
- **Las pantallas de otros** se registran en el lugar `administration.screens` (`{ id, need, title,
  screen, jump?, count? }`: `jump` la pone entre los accesos directos y `count` dice qué campo de la
  cabecera muestra su número): `anomalies` (Anomalías), `ai` (IA), `mcp` (IA conectadas), `price-lists`
  (Archivos de listas y Lectores) y `offline`.
- **Los paneles de otros dentro de un grupo:** lo que no es un valor con un rango (las categorías de
  gastos, que se dan de baja, 06 · R20.2; el CUIT y el certificado de ARCA, 06 · R16.3) lo pone su dueño en
  el lugar nuevo `administration.panels` (`{ id, group, need, panel }`), con su propia ruta.
- **Lo que haría cada opción,** que la maqueta no dibuja y piden las reglas (06 · R3.7, R6, R7), va plegado
  (constitución, principio XV), sin mover lo que dibuja la maqueta (el redondeo sigue siendo una lista
  desplegable y los tiempos, opciones segmentadas):
  - mientras se mira una opción de los tiempos de la sesión que no es la de ahora (el mouse encima, el
    dedo o el cursor), una línea chica debajo de su fila dice lo que haría («24 h · Entró a las 8:00: el
    tope llega a las 8:00, después de cerrar.»); mirar no elige;
  - debajo de «Tope desde que se entró», el desplegable «Un día en el mostrador», con la tira y lo que
    pasaría con los dos tiempos que se miran;
  - debajo de «Días del vínculo», el desplegable «Hasta cuándo dura», con el día en que vence, el
    deslizador (se guarda al soltarlo, R7) y el calendario de semanas (un año en la computadora, medio en
    el celular);
  - debajo del redondeo, el desplegable «Cuántos precios cambian», con cada paso y cuántos cambian con él;
    mirar o tocar uno muestra cómo quedan los ejemplos (sin precios, el de la regla), sin elegirlo. Con la
    confirmación abierta no está: los ejemplos van en ella.

  Lo resuelve el modelo (`previews.ts`, puro): la línea de cada fila, qué desplegable lleva y lo que
  muestra cada uno; la opción que se mira es local, como en la vista básica.
- **Como la maqueta:** los ajustes de un grupo van en paneles, el primero sin título y después los que lo
  llevan («Las fotos de los productos», «Los archivos de las listas», «La entrada»; `blocks` en `groups.ts`);
  cada grupo con su ícono (en la lista, en su título y, en el celular, en una
  baldosa); las letras de los grupos se ven solo con el cursor del teclado en la lista (Alt + G); el rango
  corto va al lado del control (en el celular, debajo); las unidades cortas («por min») y las horas sin
  conexión con su unidad aparte («24» y «horas»; en el celular, de una lista desplegable, «24 horas»); en
  el celular, cada grupo dice debajo de su nombre lo de la maqueta («Redondeo $ 1.000 · márgenes 300,
  200, 100, 50, 25 %», «revisar desde 50 %», el negocio y dónde está, «Sin uso 60 min · sin conexión
  24 h»), cada parte solo si su ajuste llegó (`groups.ts`).
- **Las pruebas:** las de la 1.5 usan su conductor (`views/v15/administration/kit.tsx`, con el mismo nombre
  y lugar que el básico). Las de hoy que miran la forma de la vista básica (una pestaña por ajuste con su
  valor, Alt + M, Z, S, T, V y R para elegir cada ajuste, la clase `admin-option`, el redondeo como
  botones y las direcciones `/administration/readers` y `/administration/files`) corren solo con el
  conductor básico y se van con la vista básica; por eso Administración no está en `vitest.v15.config.ts`.
- **Sin permiso de cambiar** (E02, E05) y **sin conexión** (E06, E07): como hoy.
- **El modelo de la 1.5** (`useAdministrationGroups`, en `modules/administration/useGroups.ts`) es el de
  siempre más lo de los grupos (`groups.ts`): cada grupo del registro con su letra, sus ajustes que llegaron
  (nombre, ayuda, rango corto y control) y los paneles de otros en ese grupo; un grupo sin nada no va, salvo
  «El negocio», que siempre tiene la zona. Lo que hay en `administration.screens` y `administration.panels`
  lo lee la vista del registro (como `<Slot>`, ya filtrado por su `need`) y se lo pasa al modelo, que decide.
  El grupo elegido es un valor con nombre (`administration.group`); en el celular, sin elegir, se ve la
  lista. La pantalla de otro se abre en `/administration/<id>`, con los accesos arriba.
- **Las letras de los grupos:** la lista es una región con letras propias (`data-letters`) de casillas, cada
  una con su `data-key`, con el aspecto de los botones de la maqueta; Alt + G (`administration-groups.groups`,
  también «Grupos» arriba de la lista) lleva el cursor a la elegida y la letra sola elige otra. La 1.5 se anuncia como `administration-groups`, con sus propias teclas, en lugar de
  `administration` (las de cada ajuste son de la vista básica).
- **Los datos del negocio** se escriben en un borrador del modelo (`business.ts`) y se guardan cuando el
  objeto entero vale (con el logo ya subido); mientras el ajuste no tiene valor, el panel dice «Falta
  cargarlo». El panel suma el nombre de fantasía, que la maqueta no muestra y pide 06 · R16.2.
- **Solo lo que llega:** el tipo de la respuesta dice que puede faltar cualquier ajuste
  (`Partial<SettingStates>`). La lista muestra solo los ajustes que llegaron y un grupo sin ninguno no va;
  un panel se ofrece (en la lista y con su atajo) solo si llegaron todos los ajustes que muestra
  (`offers`, en `list-rows.ts`), y si el elegido no se ofrece se muestra el primero que sí. La zona no es
  un ajuste: la ve cualquiera.

### 13.6 Seguridad

- **Quién ve un ajuste:** lo dice su `see`, controlado en el servidor: `GET` no manda lo que no se ve
  (06 · R23.4, R23.6); no es solo que la pantalla lo esconda. Una prueba pide sin `administration.full` y
  mira que no viajan los ajustes `full`.
- **Quién cambia:** su `change`, `administration.full` si es `full`, y la confirmación reciente si es
  `reauth` (06 · R1.4).
- **El valor de un ajuste nuevo** se valida con su `schema` antes de llegar a la base y al arrancar, como
  hoy; un `schema` de objetos es estricto (sin campos de más).

### 13.7 Metas de performance

- `GET /api/administration` con unos 60 ajustes: 0 consultas, menos de 5 ms, unos 3 KB comprimido.
- `POST`: como hoy; uno con `confirm`, lo del dueño dentro de la transacción.

### 13.8 Lo que ofrezco

- **El registro de ajustes** y su validación al arrancar; la fachada `settings()` con los de todos.
- **El evento** `administration.setting-changed`.
- **El puerto** `SettingConfirmations`.
- **Los lugares** `administration.screens` (con `jump` y `count`) y `administration.panels`, y la pieza
  `admin-jump`.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`SettingDef`** con `confirm` (lo llena `SettingConfirmations`: el redondeo de `catalog` y la cotización
  de `price-lists`), `reauth` e `initial` opcional ([la arquitectura](../architecture.md), «Los registros»). Un ajuste sin `initial` se carga
  en la puesta en marcha (06 · R20.1); hasta entonces `settings.read` devuelve `undefined` y su dueño dice qué
  hace (la caja: el cierre propone dejar todo lo contado).
- **El evento `administration.setting-changed { key, before, after }`**, después de confirmar (lo escucha
  `ai`).
- **La pantalla general no lista el grupo `ai`:** lo muestra la pantalla IA, que lee sus ajustes con
  `settings.read(keys)` y su versión, como las demás.
- **El lugar `administration.panels` `{ id, group, need, panel }`:** la cotización del dólar con su vista
  previa y «Cambiar N precios» (`price-lists`), el CUIT y el certificado de ARCA (`sales`), las categorías de
  gastos (`business-overview`).
- **`administration.screens` con `jump?` y `count?`:** ponen pantalla `price-lists`, `ai`, `mcp` y
  `business-overview`; `offline` no (lo suyo va por `anomalies.action`).
- **La opción Administración de Más** con `need: { any: [...] }` armado de los `need` de sus pantallas y
  paneles: aparece si la persona puede ver alguno.
- **El acceso directo a Anomalías (`admin-jump`)** con el número `a`, y la tarjeta de Anomalías solo con
  `anomalies.review` (E45, E97).
- **Los datos del negocio en la fachada:** `business.get()` → `{ legalName, name, address, vatCondition,
  pointOfSale, phone, logo }` o `undefined` sin cargar (06 · E67), el ajuste `business`; `name` es el nombre
  de fantasía o, si está vacío, la razón social (06 · R16.2, E112). El país no es un dato: Ferrebress es de
  Argentina. El CUIT no está: lo carga y lo guarda `sales` (06 · R16.3). `business.logo(id)` da la WebP del
  logo. Lo leen los documentos de `sales`, `customers` y `business-overview`.
- **La reautenticación en una ruta que no es un ajuste** (cargar el certificado) es el paso de ruta de
  `sign-in` ([sign-in.md](sign-in.md), § 18.4); `administration` lo usa para los `SettingDef` con `reauth`.

### 13.9 Lo que pido a otros módulos

- **A la base:** `SettingDef` con `confirm` e `initial` opcional, `jump` y `count`, `administration.panels` y
  `administration.setting-changed`: resuelto en [la arquitectura](../architecture.md), «Los registros», «Los lugares con nombre» y «Los
  eventos», y en [administration.md](administration.md), § 13.8.
- **A cada módulo con ajustes:** su archivo en `settings/` con `group`, `edition`, `see` y `change`: resuelto
  en [la arquitectura](../architecture.md), «Los registros» y [assembly.md](assembly.md), § 3.1; el arranque controla que estén.
- **A `catalog` y `price-lists`:** `SettingConfirmations`: resuelto en [price-lists-c.md](price-lists-c.md), § 10.
- **A `business-overview` y `sales`:** sus paneles: resuelto en [sales-invoicing.md](sales-invoicing.md), § 10 y
  [administration.md](administration.md), § 13.8.

### 13.10 Tareas

1. **El registro** (código común): `SettingDef` con lo de § 13.2, los grupos, el armado y la validación;
   mudar las claves de hoy a su dueño sin cambiar su nombre. Prueba: una clave repetida, un grupo que no
   existe o un valor guardado inválido no dejan arrancar; los valores guardados de hoy siguen. Depende de
   nada.
2. **El servidor:** `GET` filtrado por `see` y la edición, `POST` con `change`, `full` y `reauth`,
   `SettingConfirmations` en lugar de `PriceRecalculator`, el evento. Pruebas: 06 · E100, E101, E107
   y 06 · E100, E101, E107 (lo que no se ve vale igual y vuelve a verse con el permiso); un ajuste `full`
   no viaja sin el permiso y su `POST` da `404` anotado (E114); `reauth` sin confirmación; el evento sale solo
   después de confirmar; E18 a E22 y E41 con el puerto de mentira. Depende de 1 y del paso `reauth`
   ([sign-in.md](sign-in.md), § 18.5, tarea 14), que va en la misma entrega.
3. **La vista 1.5,** los accesos directos y los dos lugares. Pruebas: E91, E92, E95, E96, E97, E103 a E106
   con el servidor de mentira; de captura en la computadora y el celular, claro y oscuro. Depende de 2 y del
   kit 1.5 (G1).
4. **Los ajustes de cada capítulo:** cada dueño, con su trabajo (§ 13.9). Depende de 1.

**Tarea 5, lo que piden los demás diseños** (entrega: E1a; va después de las tareas de arriba que toca): `SettingDef` con `confirm`, `reauth` e `initial` opcional, `setting-changed`, `administration.panels`, `jump` y `count`, la opción de Más con `{ any }`, `admin-jump`, los datos del negocio como ajuste y `business.get()` (§ 13.8). Pruebas: el arranque rechaza un panel o una pantalla con un `need` que no existe; un ajuste sin `initial` lee `undefined`; los largos, las condiciones frente al IVA, el punto de venta y el nombre de fantasía de los datos del negocio (06 · R16.2, E112).

- **Los datos del negocio** son un solo ajuste, `business`, en `settings/administration.ts`, del grupo
  «El negocio», de la versión simplificada, con `settings.change` y sin `initial` (06 · R16.2, E67): un
  objeto estricto `{ legalName, name, address, vatCondition, pointOfSale, phone, logo }`. `legalName` y
  `address`, textos de 1 a 120 letras (sin contar solo espacios); `name`, el nombre de fantasía, de 0 a
  120 (`businessNameMax`; sin decirlo, vacío); `phone`, de 1 a 30 (`businessTextMax`);
  `vatCondition`, `registered` (Responsable inscripto), `simplified` (Monotributista) o `exempt` (Exento)
  (`vatConditions`); `pointOfSale`, un entero de 1 a 99.999; `logo`, la huella (SHA-256) de la imagen
  guardada. En Quién hizo qué y en la pantalla se nombran por la razón social, o «sin cargar»
  (`businessShown`).
- **El logo** se sube aparte (`POST /api/administration/business/logo`), como PNG o JPG de hasta 1 MB
  (más grande, `413 file-too-large`; otro formato o uno que no se abre, `400 logo-unreadable`; con el
  proceso lleno, `503 logo-busy`); el servidor lo achica con `platform/images/`, en el mismo proceso que
  las fotos (lo pasa el catálogo al armarse), a una WebP de 600 px de lado más largo y 100 KB como mucho
  (`settings.ts`), la guarda en la carpeta `logos` del almacén y devuelve su huella, que es lo que guarda
  el ajuste. El original no se guarda. Al arrancar se borran los de `logos`
  que el ajuste no nombra (los que se subieron y no se guardaron, y los reemplazados), salvo los de la
  última hora. Los documentos de hoy (el presupuesto, el resumen de cuenta) leen el logo de hoy; la factura
  y la nota de crédito se arman solo con lo que guardaron al emitirse (ADR-029), así que guardan la imagen
  del logo, no su huella.
- **En Quién hizo qué,** un `settings.changed` de un ajuste que la persona no ve sale con el antes y el
  después tapados, con la marca de tapado en el texto (`changeOf`).

