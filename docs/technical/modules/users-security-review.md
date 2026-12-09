# Revisión de seguridad · 02 · Personas (`users`), etapa a

## Paso 4: el diseño

Revisión independiente del [diseño](users.md) desde el punto de vista de un atacante (constitución,
paso 4). Todavía no hay código del módulo 02, pero el diseño cambia tablas y rutas de 01 y se apoya
en lo que ya está programado. Leí la constitución, el capítulo
[02 · Personas](../../chapters/02-users/rules.md) (etapa a), la [arquitectura](../architecture.md),
el [ADR-004](../adr/ADR-004-audit-log-in-sqlite.md), el [diseño de 01](sign-in.md) (§ 3, § 4, § 6,
§ 8, § 13 y § 14), el [diseño de 15](offline.md) (cómo se apaga «Trabajar sin conexión») y la
[revisión de seguridad de 01](sign-in-security-review.md). Revisé el código ya programado del que
depende el diseño: `src/server/modules/users/`, `src/server/modules/sign-in/` (sesiones, huellas,
Google y sin conexión), `src/server/platform/` (`http.ts`, `guards.ts`, `events.ts`, `config.ts`,
`storage/audit.ts`), `src/app/modules/frame/notices/crash/crash.ts`, `deploy/oracle/install.sh` y
`tests/e2e/stack/start.ts`. Cómo quedó cada punto después de programar, en la tabla del [paso 7](#paso-7-el-código).

Lo que decidió Carlos no se discute: en la etapa a cualquiera con sesión puede hacer todo (R1.1);
autorizar es solo nombre y correo, de cualquier dominio (R3.3); «Cerrar», «Quitar» y «Cortar» van
sin confirmación. Solo se señalan los riesgos que eso trae y que el diseño no cubre.

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar datos personales. Se resuelve antes
  de aprobar el diseño.
- **Mejora:** conviene hacerla; no frena.

Todo lo de esta revisión sale de leer el diseño y el código: no corrí ningún ataque (no hay código
del módulo para correrlo). Donde cito el código de 01 es porque el diseño dice que «ya está» y lo
usa tal cual.

## Resumen

El diseño está bien orientado en lo que más importa: no hay ninguna ruta que cree a alguien sin
sesión (el primer Administrador sale de un comando dentro del servidor), el correo de quien ya entró
no se puede cambiar (así nadie queda entrando con un correo que ya no figura), la baja cierra
sesiones y quita huellas en la misma transacción, «nunca sin Administrador» se cuenta con las filas
bloqueadas, y cada cambio lleva la versión que vio.

El problema serio está en una pieza de 01 que el diseño da por buena: **la caché de sesiones se
vacía antes de que la base confirme el cierre**. Quien sabe que lo van a dar de baja puede, con un
programa que repite pedidos, volver a meter su sesión en la memoria del servidor en ese instante y
quedarse con una sesión que vale hasta 8 horas; con ella se da de alta a sí mismo, porque «Dar de
alta» no mira si es la propia. Le suma que no existe el límite de pedidos con sesión que § 10 dice
que existe.

| # | Punto | Gravedad |
|---|---|---|
| 1 | La caché de sesiones se vacía antes de confirmar: una sesión cerrada o de una persona dada de baja sigue valiendo | **Frena** |
| 2 | No hay límite para los pedidos con sesión, y una cookie inventada cuesta una consulta | Mejora |
| 3 | «Activa» y «nunca entró» se miran antes de escribir, no al escribir | Mejora |
| 4 | «Quitar», «Cortar» y la baja no avisan a la memoria de quién es la huella de cada celular | Mejora |
| 5 | Cerrar por `device_id` no alcanza a las sesiones abiertas con esa huella desde otro identificador | Mejora |
| 6 | La API muestra el identificador de cada huella y de cada celular, que sirven para bloquear a otro | Mejora |
| 7 | Una sesión ajena (desatendida o robada) se vuelve acceso para siempre | Mejora (decide Carlos) |
| 8 | La auditoría: los rechazos no quedan, lo de la transacción se anota antes de confirmar y el comando no deja traza | Mejora |
| 9 | El primer Administrador: las pruebas de punta a punta, dos comandos a la vez y lo que lee | Mejora |
| 10 | Lo que entra: nombres, el identificador de la huella y la versión | Mejora |
| 11 | «Algo salió mal» guarda el nombre de la persona en los pasos | Mejora |
| 12 | Dos bajas a la vez pueden trabarse entre sí | Mejora |

---

### 1 · La caché de sesiones se vacía antes de confirmar (§ 6 «Dar de baja» y «Cerrar, Cerrar todas, Quitar y Cortar»; `sign-in/sessions/store.ts:105-118`, `sign-in/index.ts:49-52`) — **Frena**

**Qué pasa en el código que el diseño usa.** La baja publica `user.deactivated` dentro de su
transacción; `sign-in` la escucha y llama a `closeForUser`, que hace el `update` de las sesiones
**dentro de la transacción todavía sin confirmar** y enseguida las saca de la memoria
(`memory.forget(ids)`, línea 117). La transacción sigue (el diseño le suma quitar las huellas) y
recién después confirma. Mientras tanto, un pedido de esa sesión no la encuentra en memoria, la busca
en la base (`resolveSession`, líneas 66-76) fuera de la transacción, ve la fila **todavía abierta**
(lo no confirmado no se ve) y la vuelve a guardar en memoria (línea 75). Cuando la baja confirma,
nadie la vuelve a sacar: la sesión en memoria tiene `closedReason: null` y la caché nunca mira si la
persona sigue activa (`findByTokenHash` no trae `active`, aunque el diseño de 01, § 6, dice que sí).
Vale hasta las 8 horas, si se usa al menos cada 60 minutos. La limpieza diaria no la saca, porque en
la base ya figura cerrada. `close()` (líneas 105-108), que el diseño usa para «Cerrar», tiene la misma
ventana: saca de la memoria y después escribe.

**El ataque, paso a paso.**

1. Un empleado sabe que lo van a dar de baja (o lo sospecha). En su computadora abre las
   herramientas del navegador y copia su cookie `__Host-session` (es `HttpOnly`, pero las
   herramientas la muestran), su `X-Device-Id` y la versión.
2. Corre un programa que manda, sin parar, `GET /api/users` con esa cookie (cientos por segundo: no
   hay ningún límite para los pedidos con sesión, punto 2). Mientras la sesión está en memoria, cada
   pedido no toca la base.
3. Otro Administrador toca «Dar de baja» y confirma. En los milisegundos entre `memory.forget` y la
   confirmación, uno de sus pedidos cae en la ventana, lee la fila abierta y la vuelve a guardar.
4. El programa ve que sus pedidos siguen contestando `200`. Con esa sesión llama
   `POST /api/users/<su id>/activate` con la versión que trae la lista: el diseño solo frena «la
   propia» al dar de baja, no al dar de alta. Queda activo otra vez, y como R4.2 lo deja entrar con
   la misma cuenta de Google, vuelve a entrar normalmente. También puede autorizar otro correo suyo.

Lo mismo con «Cerrar», «Cerrar todas», «Quitar» y «Cortar» (todas cierran con `close` o con un
`update` antes de confirmar): quien tenga la cookie de la sesión que le cierran la conserva.

**Qué propongo.**

- Sacar de la memoria **después** de confirmar y que la lectura de la base no pueda volver a meter una
  sesión que se está cerrando. Lo más simple: una lista en memoria de sesiones cerradas (sus
  identificadores, lo que dura el tope de 8 horas, con tope de tamaño) que se llena **antes** del
  `update` y que `resolveSession` mira antes de guardar lo que leyó; y una de personas dadas de baja,
  que mira también la sesión ya en memoria. Va en `sessions/store.ts`. Unas 2 horas con la prueba.
- `409 self` también en `activate` (y en cualquier cambio sobre la propia persona que el negocio no
  necesite): nadie con sesión necesita darse de alta a sí mismo. Una línea.
- Que el diseño diga, en § 5 o § 6, que el evento y la memoria se tocan después de confirmar (lo
  mismo para la auditoría, punto 8), y que las pruebas lo intenten: un pedido de la sesión que se
  cierra metido entre el `update` y la confirmación (con la base de prueba y la transacción frenada a
  mano), que tiene que recibir `session-closed` después.

### 2 · No hay límite para los pedidos con sesión (§ 10 «Abuso»; `platform/http.ts`, `platform/guards.ts`) — Mejora

§ 10 dice que las rutas usan «el límite por dirección de los pedidos con sesión que ya existe». No
existe: los únicos límites son los de entrar (`/api/start`, Google, la huella, los códigos y la salida
pendiente). Las doce rutas nuevas no tienen ninguno.

- **Con sesión:** es lo que hace práctico el punto 1 (repetir pedidos sin freno) y deja que una sesión
  robada autorice miles de personas (cada `POST /api/users` es una fila y agranda `GET /api/users`,
  que pasa de sus 10 KB).
- **Sin sesión:** cualquiera, sin cuenta, manda pedidos a esas rutas con una cookie
  `__Host-session` inventada. Cada una cuesta una consulta a la base (`findByTokenHash`) antes del
  `401`, sin límite. No guarda nada en memoria (eso está bien), pero es carga de base gratis para
  cualquiera en internet.

**Qué propongo:** en `requireSession`, contar por dirección **solo las cookies que no se encontraron**
(las inventadas o vencidas) antes de ir a la base, por ejemplo 30 por minuto como `/api/start`; y un
límite por sesión para los cambios (por ejemplo 60 por minuto), que a tres personas no les molesta.
Corregir § 10 para que diga lo que hay. Una hora, con la prueba de cada tope.

### 3 · «Activa» y «nunca entró» se miran antes de escribir (§ 5, § 6 «Entrar» y «Autorizar»; `users/data.ts:30-36`, `sign-in/sessions/open.ts`) — Mejora

El diseño protege bien dos bajas a la vez, pero no la baja (o el borrado, o el cambio de correo)
contra una entrada que pasa en el mismo momento:

- **Baja contra entrada.** Entrar mira si la persona está activa (`matchGoogle` o `checkAssertion`) y,
  en un pedido aparte, crea la sesión. Si la baja confirma en el medio, cierra las sesiones que había,
  y después se crea una nueva para una persona dada de baja, que nadie cierra (y, por el punto 1, la
  caché no lo vuelve a mirar). Lo mismo «Quitar» contra una entrada con esa huella. La ventana es de
  milisegundos y cada intento necesita un pase de Google o una huella nuevos, así que es difícil de
  provocar a propósito; queda como mejora.
- **«Nunca entró» contra la primera entrada.** `PATCH` del correo y `DELETE` comprueban «nunca
  entró» con lo que leyeron y escriben con `where version = ?`. Pero entrar con Google guarda
  `google_subject` con `where id = ?` (`linkGoogle`) y, según § 6, no sube la versión. Si se cruzan:
  - Cambio de correo: la cuenta queda con el correo nuevo y atada al Google del viejo. Quien
    controla el correo viejo sigue entrando; el dueño del nuevo recibe `not-authorized`. Es justo lo
    que R3.6 quiere impedir.
  - Borrado: se borra a la persona y queda una sesión abierta de alguien que no existe; `people.of`
    falla al buscarla (`as User` sobre `undefined`) y esa sesión sigue valiendo para todo lo demás.

**Qué propongo:**

- Las condiciones, en el mismo `update`/`delete`: `where version = ? and google_subject is null and
  last_sign_in_at is null` para el correo y el borrado, y `where id = ? and google_subject is null`
  (más el correo que se comparó) para `linkGoogle`; si no toca ninguna fila, `409` con la persona
  como está. Que guardar `google_subject` y `last_sign_in_at` también suba la versión.
- Al abrir una sesión, volver a mirar en la misma consulta que la persona sigue activa (y, con la
  huella, que la huella sigue sin quitar), o abrirla en una transacción que tome la fila de la
  persona con `for share`, que la baja (`for update`) espera. Una consulta más por entrada; entra
  en las metas de 01 si se junta con la que ya busca a la persona.
- Unas 2 horas, con las pruebas de los dos cruces.

### 4 · La memoria de quién es la huella de cada celular no se entera (§ 6 «Dar de baja», «Quitar» y «Cortar»; `sign-in/context.ts:75`, `offline/phone-owner.ts:18-22`, `google/routes.ts:113-116`) — Mejora

`ctx.phoneOwners` guarda en memoria de quién es la huella de cada celular, para no consultar la base
en `/api/start`. Solo la actualiza vincular una huella (`webauthn.ts:130-131`). El diseño agrega tres
formas de quitar huellas (la baja, «Quitar» y «Cortar») y no dice que la limpien.

**Qué pasa:** se quita la huella del celular P de una persona (o se la da de baja y después de alta,
R4.2). Esa persona vuelve a entrar con Google en P. El servidor mira `phoneOwners`, sigue viendo que
P es suyo y responde `offline: true` y `offerPasskey: false`. En el celular, la opción «Trabajar sin
conexión» se mantiene (diseño de 15, «Cada contacto con sesión») y no se le ofrece vincular la
huella de nuevo. Así no se cumple R5.6 («se le apaga Trabajar sin conexión») ni R4.1, hasta que se
reinicie el servidor: el celular sigue guardando datos para trabajar sin conexión y dejando entrar
sin conexión con la huella vieja (que sigue en el celular). El servidor no confirma lo que mande
(la huella está quitada en la base), así que no se entra a lo ajeno; por eso es mejora, pero
contradice una regla aprobada.

**Qué propongo:** que cada camino que quita huellas borre esos celulares de `phoneOwners` después de
confirmar (o que la memoria se reemplace por la consulta dentro del límite de 01). Que el diseño lo
diga en § 6 y que E19, E26 y E31 lo prueben: después de quitar, entrar con Google en ese celular no
trae `offline` y ofrece la huella. Media hora.

### 5 · Cerrar por `device_id` no alcanza a todas las sesiones de esa huella (§ 2 índice `(user_id, device_id)`, § 4 «Quitar» y «Cortar»; `sign-in/sessions/open.ts:42`) — Mejora

La sesión guarda el `device_id` que mandó el pedido (`X-Device-Id`), no el de la huella con que se
entró. Entrar con la huella desde un identificador distinto del que la vinculó es posible: el
celular borró los datos del sitio (otro identificador), o la huella de Google se copió a otro aparato
de la misma cuenta (riesgo aceptado en 01, § 13).

**El ataque:** alguien se queda con el celular de un empleado y sabe su PIN (un compañero, un
familiar). Borra los datos del sitio en el navegador (nuevo `X-Device-Id`) y entra con la huella
(Android acepta el PIN). El Administrador abre «Se perdió un celular»: ve dos «Chrome en Android» (el
de la huella, con el identificador viejo, y la sesión, con el nuevo). Si corta el de la huella, la
huella se quita pero la sesión del ladrón sigue hasta 8 horas. Además, `is_phone` sale de lo que
declara el navegador: una sesión con agente de computadora no figura en «Se perdió un celular», solo
en la tarjeta. Lo mismo para la computadora que el celular robado aprobó por QR: «Cortar» no la toca.

**Qué propongo:** guardar en la sesión la huella con que se abrió (`passkey_id`, también en las que
abre el QR y la entrada sin conexión) y que «Quitar», «Cortar» y la baja cierren por
`device_id` **o** `passkey_id`; «Se perdió un celular» agrupa por huella cuando hay. Que § 10 diga que
«Cerrar todas» es el respaldo para lo que no se pueda atar. Una columna y un índice en `003-access`;
unas 2 horas.

### 6 · La API muestra el identificador de cada huella y de cada celular (§ 4 `POST /api/passkeys/:id/remove`, `POST /api/lost-phones/cut`) — Mejora

Para «Quitar», la aplicación necesita el identificador de la huella, que hoy es el identificador de
la credencial (`passkeys.id`). Para «Cortar», el `deviceId`. Hasta ahora ninguno de los dos salía del
servidor. Los dos sirven para bloquear a otro sin entrar:

- **La credencial:** el límite por cuenta de la huella (Zócalo 01 · R2.10, 20 fallos por hora) cuenta las
  firmas que no verifican **para una credencial que existe**. Quien conozca la credencial de otro
  pide un desafío y manda 20 firmas falsas con ese `id`, sin sesión, desde cualquier lado: la persona
  no entra con la huella por una hora, y tampoco se le confirma lo hecho sin conexión
  (`offline/routes.ts:68` usa la misma cuenta). Lo repite cada hora. Hoy la credencial solo la conoce
  el celular; con el diseño, cualquiera con sesión (o con una sesión robada, punto 7) la lee en
  `GET /api/users/:id/access` y se la puede llevar.
- **El celular:** el límite por dispositivo de la huella (20 por minuto) se cuenta con el
  `X-Device-Id` que manda el pedido. Con el identificador de un celular ajeno, se lo frena minuto a
  minuto.

**Qué propongo:** que la API no muestre ni la credencial ni el `device_id`. Una columna `public_id`
(UUID v7) en `sign_in.passkeys` para «Quitar», y para «Cortar» el `public_id` de la huella o el de
la sesión más nueva de ese celular, que el servidor traduce. Que § 4 diga qué campos devuelve cada
ruta y que nunca van `ip_address`, `device_id`, el identificador de la credencial, el hash del pase
ni la llave de prueba. Una hora.

### 7 · Una sesión ajena se vuelve acceso para siempre (§ 4 `POST /api/users` y `activate`, § 10 «Quién puede») — Mejora, lo decide Carlos

En la etapa a, quien tenga una sesión puede todo (R1.1). Eso incluye **autorizar su propio correo**:

1. La computadora del mostrador queda con la sesión abierta (60 minutos sin uso, 8 horas en total).
2. Alguien que no trabaja ahí (un cliente, un proveedor, un ex empleado de visita) toca Más →
   Usuarios → «Autorizar a alguien», pone su Gmail y se va. Son diez segundos.
3. Desde su casa entra con Google. Ya no depende de esa sesión: cerrarla no lo saca.

Hasta que alguien mire la lista no hay aviso, y la auditoría no tiene pantalla hasta el 05. Con una
sesión robada por otro camino, lo mismo. «Dar de alta» a alguien dado de baja es la misma puerta.

**Qué propondría a Carlos** (cambia una regla; él decide):

- Pedir haber pasado por Google (o por la huella en el celular) en los últimos 5 minutos para
  **autorizar** y **dar de alta**, como ya pide vincular una huella (01, § 5). El servidor ya guarda
  `google_at` en la sesión; habría que guardar también la última huella. Si no pasó, la pantalla
  pide tocar Google o la huella. Costo: medio día, y un paso más para la persona solo en esas dos
  acciones, que son raras.
- Lo mínimo, sin cambiar la regla: la tarjeta dice «Autorizada el … por …» (la fecha ya está en
  `created_at`; falta quién, que está en la auditoría o en una columna `authorized_by`), y la
  persona recién autorizada se ve resaltada en la lista hasta que entre. Una hora.

### 8 · La auditoría (§ 9, § 7; ADR-004) — Mejora

- **Los rechazos no quedan.** § 9 lista solo los cambios hechos. Un `409 self`, `last-administrator`,
  `already-entered`, `changed` o un `404` por un identificador que no es de esa persona no se anotan.
  Son pocos y dicen algo (alguien probó darse de baja a sí mismo, o cortar con identificadores
  inventados). Propongo `users.rejected` y `access.rejected` con quién, a quién, el motivo y el
  identificador pedido, una vez por ventana como `request.rejected`. Media hora.
- **Lo de la transacción se anota antes de confirmar.** ADR-004 dice que el evento se escribe cuando
  PostgreSQL confirmó. Hoy `closeForUser` llama a `onEnded` (que anota `session.ended`) dentro de la
  transacción; si la transacción falla después (punto 12, o cualquier error al quitar las huellas), la
  auditoría dice que se cerraron sesiones que siguen abiertas. Con `user.deactivated` y
  `passkey.removed` adentro, lo mismo. Propongo juntar lo que se anota y lo que se saca de la memoria
  (punto 1) en un «después de confirmar» de la transacción, en `platform/events` o en
  `platform/storage/db`. Va junto con el punto 1.
- **El comando del primer Administrador no deja traza.** R6.1 pide anotar «autorizar» con quién lo
  hizo; el comando corre fuera del servidor, sin sesión, y la auditoría la escribe un solo proceso
  (ADR-004). Propongo que el comando anote `user.authorized` con `by: "instalación"` (abrir el
  archivo del año con SQLite en modo WAL y escribir una fila es seguro con el servidor andando) o,
  si no, que el servidor lo anote al arrancar la primera vez que ve a esa persona sin evento. Media
  hora.
- **Que nadie pueda borrar ni cambiar la auditoría:** sin cambios respecto de 01; nada nuevo.

### 9 · El primer Administrador (§ 7) — Mejora

- **Las pruebas de punta a punta no lo pueden usar.** Hoy cargan a su persona con
  `INITIAL_ADMIN_EMAIL` (`tests/e2e/stack/start.ts:88`) y la base es `memory://`, que vive dentro del
  proceso del servidor: un comando aparte no la ve. § 7 dice «las pruebas cargan a sus personas como
  hoy», y hoy es justo lo que se va. El riesgo es que, al programar, se resuelva con una ruta «solo
  para pruebas» o con otra variable que llegue a producción. Propongo que el diseño lo diga: con
  `ENVIRONMENT=e2e` (que ya exige `memory://`, `config.ts`), `main.ts` llama a la misma función del
  comando antes de atender, con una variable que solo se lee en ese ambiente; **nunca una ruta**. Y
  una prueba que compruebe que con `testing` o `production` esa variable no crea a nadie.
- **Dos comandos a la vez.** «Inserta solo si la tabla está vacía, en una transacción» no alcanza con
  el aislamiento por omisión de PostgreSQL: dos corridas a la vez ven la tabla vacía y las dos
  insertan. Lo corre una persona en la máquina, así que no es un ataque; pero se arregla con
  `lock table users.users in exclusive mode` al empezar (o un bloqueo consultivo). Una línea.
- **Lo que lee y lo que escribe.** R1.2 dice que el comando no usa la configuración del ambiente: que
  lea solo `DATABASE_URL` (y no todo `readConfig`), que valide correo y nombre con el mismo contrato
  que `POST /api/users` (largos máximos incluidos), y que sus errores no muestren `DATABASE_URL`. En
  `install.sh`, pasarle el correo y el nombre entre comillas (`"$ADMIN_EMAIL" "$ADMIN_NAME"`), y que
  volver a correr la instalación con personas ya cargadas no falle (el comando se niega, y eso es lo
  esperado).
- **Sin ninguna ruta que cree a alguien sin sesión:** está bien así y § 10 lo dice; que lo pruebe una
  prueba (con la tabla vacía, ningún pedido sin sesión crea a nadie).

### 10 · Lo que entra de afuera (§ 4, § 10 «Lo que entra de afuera») — Mejora

- **Los nombres.** El nombre escrito tiene tope (80), pero `google_name` viene del pase de Google
  (hasta 4 KB) y se guarda sin tope: que se recorte a 80 al guardarlo. A los dos, sacarles los
  caracteres de control y los de dirección del texto (U+202A a U+202E, U+2066 a U+2069) y
  normalizarlos (NFC): con ellos, un nombre se puede dibujar como otro en la lista. Preact escapa todo,
  así que no hay HTML inyectado (comprobado: la aplicación prohíbe `dangerouslySetInnerHTML`).
- **El identificador de la huella no es un UUID.** § 10 dice que los identificadores de la dirección
  son UUID, pero `passkeys.id` es el de la credencial (base64url, hasta unos 1.400 caracteres). Con el
  punto 6 se resuelve (pasa a ser `public_id`, un UUID); si no, que el contrato lo valide como
  base64url con largo máximo.
- **La versión.** «Un entero»: que sea positivo y hasta 2³¹−1, porque la columna es `integer` y un
  número más grande da un error de la base (500) en lugar de `400`. En `DELETE` va en la dirección
  (`?version=`): que se valide igual que en el cuerpo.
- **El correo.** zod `email` con 254 caracteres y la normalización (minúsculas, sin espacios) en un
  solo lugar, `src/shared/`, que usan la ruta, el comando y la comparación con Google
  (`normalizeEmail`, que hoy está en `users/rules.ts`).
- **Los pedidos desde otros sitios:** nada nuevo. `platform/http.ts` exige `Origin` y
  `Content-Type: application/json` en todo lo que no es `GET`, también en `DELETE` y en los `POST`
  sin cuerpo (comprobado en el código).

### 11 · «Algo salió mal» guarda el nombre de la persona en los pasos (§ 8 «`data-private`»; `frame/notices/crash/crash.ts:36-39`) — Mejora

Los últimos pasos guardan el texto de cada botón tocado (`Tocó «…»`), salvo que el botón **esté
dentro** de algo marcado `data-private`. Si la marca va en el nombre y el correo (como dice § 8) y
el botón es la fila o la tarjeta de la persona, el botón no está dentro de la marca: lo contiene. El
paso queda como «Tocó «Juan Pérez juan@gmail.com Entró hace 3 días»» y se guarda en el
dispositivo, para mandarse con el módulo 12. Lo mismo un `aria-label` como «Cerrar la sesión de
Juan». Va contra 00 · R9.4.

**Qué propongo:** que § 8 diga que la marca va en el elemento que se toca (la fila, la tarjeta, los
botones con nombre en su etiqueta), o que `labelOf` saque del texto lo marcado `data-private`
también cuando está adentro (es de `frame`, código común: tarea aparte). Una prueba de la pantalla
que toque una persona y mire que el paso no tiene su nombre. Media hora.

### 12 · Dos bajas a la vez pueden trabarse (§ 5 «Nunca sin Administrador activo») — Mejora

`select … where active for update` sin orden bloquea las filas en el orden en que las lee cada
consulta. Dos bajas cruzadas (E05) pueden bloquear en distinto orden y PostgreSQL corta una con un
error de bloqueo mutuo: la persona ve «Algo salió mal» en lugar de `last-administrator`. No se
pierde nada, pero es justo el caso que el diseño quiere probar. Propongo `order by id` en esa
consulta y que el error de bloqueo mutuo (o de serialización) se reintente una vez. Diez minutos.

---

## Lo demás, punto por punto

- **Entrar sin permiso:** fuera del punto 1, nada nuevo. Las rutas nuevas son todas con sesión, no hay
  ninguna que cree a alguien sin sesión, y la cuenta de Google queda atada a la persona desde la
  primera entrada (el correo no se puede cambiar después).
- **Permisos y lo ajeno:** en la etapa a todos pueden todo (R1.1), así que cambiar un identificador
  no da nada que no se tenga ya. Ojo con lo que dice § 10: «las rutas de sesiones y huellas
  comprueban que sea de la persona nombrada», pero `POST /api/sessions/:id/close` y
  `POST /api/passkeys/:id/remove` no nombran a nadie. Para la etapa b conviene que las dos lleven a
  la persona en la dirección (`/api/users/:userId/sessions/:id/close`), así el permiso se mira sobre
  ella y un identificador de otra da `404`. No frena hoy.
- **La aplicación en el navegador:** nada. No guarda nada en el dispositivo (§ 8), el service worker
  no guarda `/api` y todas sus respuestas llevan `Cache-Control: no-store` (comprobado en
  `platform/http.ts`); la política de contenido y `frame-ancestors 'none'` no cambian. Solo el
  punto 11.
- **Datos personales:** no sale nada a terceros: la lista, las sesiones y los celulares se quedan
  entre el servidor y la aplicación. El correo es lo que se guarda como nombre de la huella en el
  celular (`webauthn.ts`, `userName: user.email`); eso ya era así en 01 y queda en el teléfono y en la
  cuenta de Google de la propia persona. Puntos 6 y 11.
- **Sin conexión:** lo de 15 no cambia y está bien atado: una huella quitada no confirma nada
  (`findActive` solo trae huellas sin quitar) y una sesión cerrada con `revoked` rechaza lo que llegue
  después. Puntos 4 y 5.
- **El despliegue:** solo cambia `install.sh` (punto 9) y sale una variable del `.env`. La variable
  vieja que quede en un `.env` no rompe nada: `config.ts` ignora lo que no conoce. Caddy, puertos,
  volúmenes y contenedores, sin cambios.
- **Dependencias:** el diseño no agrega ninguna. `pnpm audit --prod` hoy: sin fallas conocidas. La
  validación del correo es de zod 4.6.7; la falla de 2026 que encontré en zod (CVE-2026-6991, en las
  expresiones de `regexes.ts`) llega hasta la 4.3.6, y la conocida del correo (CVE-2023-4316) es de
  la 3.x: ninguna alcanza a la versión que se usa.

## Qué tiene que tener una prueba (para el paso 7)

Además de las de § 12, cada riesgo con una prueba que lo intenta y falla:

1. Un pedido de la sesión que se está cerrando, metido entre el cierre y la confirmación, recibe
   `session-closed` después (punto 1); lo mismo para «Cerrar».
2. Dar de alta la propia persona da `409 self` (punto 1).
3. Cookies inventadas por encima del tope dan `too-many-attempts` sin consultar la base (punto 2).
4. Cambiar el correo o borrar mientras la persona entra por primera vez: no queda un correo atado a
   otra cuenta ni una sesión de alguien borrado (punto 3).
5. Después de «Quitar», de «Cortar» y de la baja, entrar con Google en ese celular no trae `offline`
   y ofrece la huella (punto 4).
6. Una sesión abierta con la huella desde otro identificador se cierra al quitar esa huella
   (punto 5).
7. Ninguna respuesta de las rutas nuevas trae el identificador de la credencial, el `device_id` ni
   la dirección de internet (punto 6).
8. Cada rechazo de § 4 deja su fila, una vez por ventana; una baja que falla no deja `session.ended`
   (punto 8).
9. Con `testing` o `production`, ni una variable ni una ruta crean a la primera persona (punto 9).
10. Un nombre de Google de 4 KB se guarda recortado; uno con caracteres de dirección, limpio
    (punto 10).
11. Tocar una persona no deja su nombre en los pasos de «Algo salió mal» (punto 11).

## Fuentes

- [CVE-2026-6991 (INCIBE)](https://www.incibe.es/incibe-cert/alerta-temprana/vulnerabilidades/cve-2026-6991)
- [CVE-2026-6991 (secualive)](https://secualive.jp/en/feed/nvd/vulnerability/detailinfo/CVE-2026-6991/)
- [Fallas conocidas de zod (OpenCVE)](https://opencve.alliance.unm.edu/cve/?vendor=zod)

---

## Paso 7: el código

Revisión del código programado (commits `7460c43`, `49c367c` y `a58221a`) contra el [diseño](users.md)
aprobado (§ 5, § 6, § 9 y § 13) y las [reglas](../../chapters/02-users/rules.md). Leí las rutas de
`src/server/modules/users/` y de `src/server/modules/sign-in/access/`, lo que cambió en `sign-in`
(`sessions/store.ts`, `open.ts`, `require.ts`, `offline/routes.ts`, `passkeys/`, `codes/`, `index.ts`),
`platform/session.ts`, `config.ts`, `http.ts`, `guards.ts`, `limits/rate-limit.ts`, el comando
`first-administrator.ts`, `deploy/oracle/install.sh`, la pantalla `src/app/modules/users/`,
`ConfirmSheet.tsx` y `frame/notices/crash/crash.ts`, y sus pruebas.

**Lo que comprobé corriendo:** una prueba de sondeo, fuera del repositorio, contra el servidor de
prueba (`createSignInServer`, PGlite): los puntos 13, 14 y 17 de abajo pasan como se describen.
`pnpm audit --prod`: «No known vulnerabilities found». Lo demás sale de leer el código; donde no lo
pude comprobar, lo digo.

### Resumen

Lo que el diseño prometía, en general está: la memoria de sesiones ya no vuelve a guardar una sesión
que se cierra (contador de cierres, con su prueba), la baja cierra sesiones y borra huellas en la
misma transacción y pone la memoria al día después de confirmar, las bajas bloquean las activas en
orden, «nunca entró» va en el mismo `where`, la apertura de una sesión vuelve a mirar si la persona
sigue activa (también sin conexión y por el código QR), ninguna respuesta da el `device_id` ni el
identificador de WebAuthn, y nadie se da de alta a sí mismo.

Queda **un agujero que frena**: **cambiar el correo** de alguien que nunca entró no pide pasar por
Google ni por la huella, y es lo mismo que autorizar un correo nuevo. Con eso, la sesión abierta en el
mostrador que R3.8 quiere cerrar sigue sirviendo para darse acceso. Y uno de **disponibilidad** que
conviene arreglar antes de que otro módulo use `sessions.require`: 31 cookies inventadas desde la
dirección del local dejan a todos los del local sin poder usar Usuarios por un minuto, aunque tengan
sesión.

| # | Punto | Gravedad |
|---|---|---|
| 13 | Cambiar el correo de quien nunca entró no pide Google ni la huella: es autorizar sin R3.8 | **Frena** |
| 14 | El límite de cookies desconocidas frena también a las sesiones válidas de esa dirección | Mejora (la más urgente) |
| 15 | Una entrada sin conexión confirmada cuenta como huella «de recién», aunque sea de horas antes | Mejora |
| 16 | «Cortar» un celular no cierra las computadoras que ese celular aprobó por QR | Mejora |
| 17 | Un identificador que no es UUID en la dirección da 500 y deja una traza por pedido | Mejora |
| 18 | Los rechazos de las rutas de sesiones y celulares no se anotan | Mejora |
| 19 | «Algo salió mal»: la captura muestra lo escrito al autorizar, el buscador y las tostadas con nombre | Mejora |
| 20 | Cortar contra una entrada con esa misma huella, a la vez | Mejora |
| 21 | R3.8 depende de que la computadora del mostrador no tenga la cuenta de Google abierta | Mejora (decide Carlos) |
| 22 | Pruebas que faltan para riesgos que el diseño dice cubrir | Mejora |

### 13 · Cambiar el correo de quien nunca entró se saltea R3.8 (`users/routes.ts:136-143`, `users/people.ts:51-58`) — **Frena**

`POST /api/users` y `POST /api/users/:id/activate` llaman a `confirmed()` (líneas 130 y 165);
`POST /api/users/:id` no. Para quien nunca entró, cambiar el correo es exactamente autorizar otro
correo: la fila queda activa, sin `google_subject`, y la primera entrada con Google con ese correo la
ata a la cuenta de quien la pidió.

**El ataque, paso a paso** (lo corrí en la prueba de sondeo):

1. La computadora del mostrador queda con la sesión de un empleado abierta, hace más de 5 minutos
   que no pasó por Google. Alguien que no trabaja ahí (un cliente, un ex empleado) va a Más →
   Usuarios. «Autorizar a alguien» le pide Google: no puede.
2. Toca el filtro «Sin entrar». Hay alguien recién autorizado que todavía no entró (lo normal en la
   semana en que entra un empleado nuevo). Toca el lápiz del correo, escribe su Gmail y Enter. El
   servidor contesta `200`: `{"email":"atacante@gmail.com","active":true,"neverSignedIn":true}`.
3. Desde su casa entra con Google con ese Gmail: `200`, `role: "Administrador"`. Ya no depende de la
   sesión del mostrador; desde ahí puede autorizar a quien quiera.

La lista sigue mostrando «Todavía no entró» con el correo nuevo hasta que entra; después, con el
nombre de Google del atacante (el escrito se borró, ver «Fuera de seguridad»). La auditoría tiene
`user.email-changed`, pero no hay pantalla para leerla hasta el 05.

**Qué propongo:** que cambiar el correo pida lo mismo que autorizar (`confirm-first` si `email` viene
en el cuerpo); la aplicación ya sabe repetir el pedido después de la hoja de confirmar. Cambiar solo
el nombre puede seguir sin pedirlo. Que R3.8 lo diga («autorizar, cambiar el correo de quien nunca
entró y dar de alta») y una prueba de la ruta: con la sesión de hace 6 minutos, cambiar el correo da
`403 confirm-first`; después de confirmar, pasa. Media hora.

### 14 · El límite de cookies desconocidas frena a las sesiones válidas (`sign-in/sessions/require.ts:40`) — Mejora, la más urgente

`requestSession` mira `limiter.exceeded("session:unknown:<dirección>")` **antes** de buscar la
cookie, en memoria o en la base. Pasado el tope (30 por minuto), contesta `429` a todo pedido con
sesión desde esa dirección, también a los de sesiones que están en memoria y no costarían nada.

**El ataque** (lo corrí): desde la misma dirección pública que el local (un cliente en el wifi del
local, o cualquiera que comparta la dirección del proveedor de datos móviles, que en Argentina
suelen ser compartidas), 31 pedidos a `/api/users` con `__Host-session=inventada<n>`. La sesión del
Administrador, que un momento antes recibía `200`, recibe `429 too-many-attempts` por 60 segundos.
Repetido cada minuto, nadie del local usa Usuarios (ni la hoja de confirmar, que también va con
`sessions.require`). Hoy alcanza solo a Usuarios; cuando Vender y los demás módulos usen la misma
puerta (para eso está, diseño § 3), deja al local sin trabajar. No hace falta cuenta, ni conocer a
nadie: solo estar detrás de la misma dirección.

**Qué propongo:** buscar primero en la memoria (sin costo) y aplicar el tope solo a lo que iría a la
base: una cookie que está en memoria nunca se frena. Después de reiniciar el servidor, una sesión
válida todavía no está en memoria; para que tampoco se frene, el pase puede llevar una marca que el
servidor reconoce sin la base (por ejemplo, los últimos 8 bytes como HMAC del resto con un secreto del
proceso: una cookie inventada no la tiene y se descarta sin consulta ni cuenta). La primera parte es
media hora; la marca, una hora más, con la prueba: con el tope pasado desde una dirección, una sesión
válida de esa dirección sigue recibiendo `200`.

### 15 · La entrada sin conexión confirmada cuenta como huella reciente (`sign-in/sessions/open.ts:60`, `offline/routes.ts:142`) — Mejora

`openSession` pone `passkeyAt = now` siempre que hay `passkeyId`. La confirmación sin conexión pasa
`passkeyId: row.credentialId`, así que la sesión que abre el servidor cuando vuelve la conexión queda
«confirmada con la huella» en ese momento, aunque la huella se puso horas antes (hasta 24). R3.8
pide haberla puesto hace menos de 5 minutos.

**El ataque:** un empleado entra sin conexión a la mañana en su celular y lo deja desbloqueado sobre
el mostrador. Vuelve internet; el celular manda lo pendiente y el servidor abre la sesión con
`passkeyAt` de ahora. Durante esos 5 minutos, quien agarre el celular autoriza su Gmail desde Más →
Usuarios sin poner ninguna huella. La ventana depende de cuándo vuelve la conexión, así que es difícil
de provocar a propósito; queda como mejora.

**Qué propongo:** que la entrada sin conexión abra la sesión con `passkeyAt` nulo (la firma no es de
ahora); se pasa `passkeyId` para cortar y un `passkeyAt` aparte, solo en los caminos con firma fresca.
Una línea y una prueba.

### 16 · «Cortar» no alcanza a las computadoras que aprobó ese celular (`sign-in/codes/computer/computer-routes.ts:75-80`, `access/data.ts:131-151`) — Mejora

La sesión de la computadora que entra con el código QR se abre sin `passkeyId` (y `is_phone` falso).
`cutPhone` cierra por `device_id` o `passkey_id`, así que no la toca, y «Se perdió un celular» no la
muestra.

**El ataque:** alguien se queda con el celular de un empleado y sabe su PIN. Lee el código QR de su
propia computadora y lo aprueba con la huella: tiene una sesión en la computadora, hasta 8 horas. El
Administrador abre «Se perdió un celular», corta ese celular y ve «se cerró la sesión y se quitó la
huella»: cree que terminó. La computadora sigue adentro. Lo arregla «Cerrar todas» (R5.4 lo prevé),
pero la pantalla de cortar no lo sugiere.

**Qué propongo:** guardar en la sesión de la computadora el `passkey_id` de la huella que la aprobó
(está en el permiso que la computadora canjea) y que cortar cierre también esas. Si no, que el aviso
de «Cortar» diga «Si con ese celular entró a una computadora, usá Cerrar todas». Una hora, con la
prueba.

### 17 · Un identificador que no es UUID da 500 (`users/routes.ts:138-167`, `sign-in/access/routes.ts:34-93`) — Mejora

§ 9 dice que los identificadores de la dirección son UUID; ninguna ruta lo valida. Las columnas son
`uuid`, así que `GET /api/users/no-es-uuid/access` o `POST /api/users/no-es-uuid/sessions/no/close`
dan `500 unexpected` (lo corrí) y cada uno deja un `console.error` con la traza. Con sesión, cualquiera
llena el registro del servidor sin límite en las rutas `GET`. No da acceso a nada.

**Qué propongo:** un paso de la plataforma que valide los parámetros con forma de UUID y conteste
`404 not-found` (lo mismo que para uno que no existe), en las ocho rutas que llevan `:id`, `:sessionId` o `:phoneId`. Media hora, con una prueba
por ruta.

### 18 · Los rechazos de sesiones y celulares no se anotan (`sign-in/access/routes.ts:94-95`, `:80`) — Mejora

§ 9 pide anotar los rechazos (`self`, `404`) una vez por minuto, y `users` lo hace (`users.rejected`).
Las rutas de `sign-in/access` no: «Cortar» con un celular de otra persona o inventado (`404`) o el
propio (`409 self`) no dejan nada, y «Cerrar» con una sesión que no es de esa persona devuelve
`200 { closed: 0 }` (no `404`, como dice § 4) y tampoco deja nada. Quien prueba identificadores de
celulares no queda registrado. Propongo `access.rejected` con quién, a quién, el motivo y el
identificador pedido, con la misma ventana. Media hora.

### 19 · La captura de «Algo salió mal» muestra datos personales (`users/screens/Overlays/Authorize.tsx:37-61`, `Users/Summary.tsx:60`, `ui/toast/Toast.tsx:25`) — Mejora

El arreglo de los pasos está (`crash.ts:38-39`, un botón que contiene algo marcado no entra, con su
prueba). Pero la captura solo tapa lo marcado `data-private`, y quedan sin marcar:

- los campos de «Autorizar a alguien» (nombre y correo que se están escribiendo);
- el buscador de la lista (donde se escribe un nombre);
- las tostadas, que dicen «Se borró el alta de juan@gmail.com», «Juan Pérez quedó dada de baja»,
  «… puede entrar otra vez» durante 2,4 segundos.

Si algo falla con eso a la vista, la captura (que «Avisar y seguir» guarda en el dispositivo y el
módulo 12 va a mandar) lleva el nombre o el correo, contra 00 · R9.4. Que `html-to-image` copia el
valor de los campos lo sé por la biblioteca; no lo corrí. **Qué propongo:** `data-private` en esos
dos campos y en la tostada cuando el texto lleva un nombre o un correo (un parámetro de `showToast`).
Una prueba de la pantalla. Media hora.

### 20 · Cortar a la vez que se entra con esa huella (`sign-in/access/data.ts:131-151`, `sessions/open.ts`) — Mejora

`cutPhone` borra la huella y después cierra sesiones, en dos sentencias sin transacción, y entrar con
la huella no vuelve a mirar si la huella sigue al crear la sesión (sí mira si la persona sigue activa,
`recordSignIn`). Si una entrada con esa huella crea su sesión justo después del `update` de cortar,
queda abierta con una huella ya borrada. Hace falta poner la huella justo en ese milisegundo, así que
no se puede provocar a propósito; queda como mejora. **Qué propongo:** cortar en una transacción, y
que `openSession`, cuando trae `passkeyId`, haga lo mismo que con la persona: después de crear la
sesión, comprobar que la huella sigue y, si no, cerrarla. Una consulta más por entrada con huella;
una hora.

### 21 · R3.8 contra una computadora con la cuenta de Google abierta — Mejora, lo decide Carlos

La hoja de confirmar ofrece «Continuar con Google». Si en la computadora del mostrador el navegador
tiene abierta la cuenta de Google del empleado (lo común si lee su correo ahí), quien está frente a
la sesión abandonada toca el botón, elige la cuenta y queda confirmado sin ninguna contraseña. R3.8
protege solo si Google pide algo. No es un error del código; es un límite de la regla. **Qué
propondría a Carlos:** decir en el manual que en la computadora del mostrador no se deja abierta la
cuenta de Google, o pedir en la confirmación `prompt=login` / `max_age` (Google vuelve a pedir la
contraseña; no lo comprobé con el botón que usa la aplicación). Costo: un texto, o una hora si se
toca el pedido a Google.

### 22 · Pruebas que faltan — Mejora

Comparando con «Qué tiene que tener una prueba» del paso 4 y con § 11:

| Riesgo | Prueba | Estado |
|---|---|---|
| Un pedido de la sesión que se cierra no la vuelve a guardar | `sessions/memory.test.ts` | Está |
| Dar de alta la propia da `self` | `people.test.ts` (E04) | Está |
| Cookies inventadas sobre el tope, sin consultar | `access.test.ts` | Está; falta la contraria: una sesión válida de esa dirección no se frena (punto 14) |
| 60 cambios por minuto por sesión | — | **Falta** |
| Cambiar el correo o borrar mientras entra por primera vez | `users.test.ts` (dos entradas a la vez) | En parte: falta el cruce correo contra entrada |
| Después de quitar, Google en ese celular ofrece la huella y no trae `offline` | `access.test.ts` (E26) | Está para «Quitar»; falta para la baja |
| Una sesión abierta con la huella desde otro identificador se cierra al quitarla | — | **Falta** (el código lo hace: `passkey_id`) |
| Ninguna respuesta trae `device_id` ni el identificador de WebAuthn | `access.test.ts:40` | Solo la tarjeta; falta `/api/lost-phones` |
| Cada rechazo deja su fila | `people.test.ts` (R6.1) | Solo `users`; falta `sign-in/access` (punto 18) |
| Con `testing` o `production`, nada crea a la primera persona | `config.test.ts` | Está |
| Nombre de Google de 4 KB recortado, sin caracteres de dirección | — | **Falta** (el código lo hace: `cleanName`) |
| Tocar una persona no deja su nombre en los pasos | `notices.test.tsx` | Está |
| Cambiar el correo pide confirmar | — | **Falta** (punto 13) |
| Dos bajas a la vez (E05), contra PostgreSQL | A mano, según § 5 | No lo pude comprobar: no corrí PostgreSQL |

### Cómo quedó cada punto del paso 4

| # | Punto | Estado en el código |
|---|---|---|
| 1 | La caché de sesiones | Resuelto: contador de cierres (`store.ts:84-90`), memoria y auditoría después de confirmar; `409 self` al dar de alta |
| 2 | Límites | En parte: están los dos, pero el de cookies frena a las válidas (punto 14) y el de cambios no tiene prueba |
| 3 | Activa y nunca entró, al escribir | Resuelto: `where` en correo, borrar y `linkGoogle`; `recordSignIn` solo si sigue activa, con la sesión cerrada si no |
| 4 | `phoneOwners` | Resuelto en cortar y en la baja |
| 5 | Sesiones con la huella desde otro identificador | Resuelto con `passkey_id`, salvo la computadora del QR (punto 16) |
| 6 | Identificadores a la vista | Resuelto: `public_id` y el `id` de la sesión; nunca `device_id` ni la credencial |
| 7 | Una sesión ajena se vuelve acceso | Carlos eligió R3.8 y está programado, pero se saltea cambiando el correo (punto 13) |
| 8 | Auditoría | En parte: después de confirmar y con los rechazos de `users`; faltan los de `sign-in/access` (punto 18). El comando no anota, como decidió el diseño (`authorized_by` nulo) |
| 9 | Primer Administrador | Resuelto: variable solo en `e2e` (rechazada en otros ambientes, con prueba), tabla bloqueada, solo `DATABASE_URL`, correo entre comillas en `install.sh`. El comando valida el correo con `includes('@')`, no con el contrato (abajo) |
| 10 | Lo que entra | En parte: cuerpos con zod, versión acotada, nombres limpios y cortados; los parámetros de la dirección, no (punto 17); sin NFC |
| 11 | «Algo salió mal» | Resuelto en los pasos; quedan la captura (punto 19) |
| 12 | Dos bajas que se traban | Resuelto con `order by id` |

### Lo demás, punto por punto

- **Entrar sin permiso:** fuera de los puntos 13, 15 y 21, nada. Ninguna ruta crea a alguien sin
  sesión; el primer Administrador solo sale del comando o, en `e2e`, de una variable que la
  configuración rechaza en otro ambiente (`config.ts:48-50`). Confirmar con Google exige un `nonce`
  dado por el servidor y el mismo `google_subject`; con la huella, un desafío atado a esa sesión y una
  huella de la misma persona (probado en `access.test.ts`).
- **Una cuenta dada de baja:** no entra por ningún camino. Google la rechaza en `matchGoogleAccount`;
  la huella, el código QR y sin conexión no tienen huella (se borraron en la transacción), y si la baja
  llega mientras entra, `recordSignIn` falla y la sesión recién creada se cierra (pruebas en
  `sessions.test.ts:183` y `offline.test.ts`, E16 a E16c). Las sesiones que tenía salen de la memoria
  después de confirmar. Leí el orden de las escrituras y no encontré una ventana en la que la sesión
  nueva quede en memoria después de la baja: `remember` corre en la misma vuelta que la respuesta de
  `recordSignIn`, antes de que la baja pueda terminar.
- **Permisos y lo ajeno:** en la etapa a todos pueden todo (R1.1). Las rutas de sesiones y celulares
  nombran a la persona y filtran por ella (`phoneOf` y `closeSessions` con `user_id`): un celular de
  otra da `404` (con prueba). «Cerrar» con una sesión de otra devuelve `200` con cero en vez de
  `404` (punto 18); no da nada.
- **La aplicación en el navegador:** no guarda nada nuevo en el dispositivo; no hay HTML inyectado
  (Preact escapa y la aplicación prohíbe `dangerouslySetInnerHTML`). La política de contenido y
  `frame-ancestors` no cambian. Solo el punto 19.
- **Datos personales:** la lista, las sesiones y los celulares se quedan entre el servidor y la
  aplicación; a terceros no sale nada nuevo. La dirección de internet no sale en ninguna respuesta.
- **Abuso:** puntos 14 y 17. Las rutas `GET` con sesión (`/api/users`, la tarjeta, `/api/lost-phones`)
  no tienen tope; es un riesgo de alguien de adentro y se puede dejar.
- **Sin conexión:** punto 15. Una huella quitada no confirma nada y la baja da `not-authorized` sin
  revelar si la firma servía.
- **El despliegue:** solo cambia `install.sh`, que corre el comando con el correo entre comillas y
  acepta el «ya había personas» (código 2). Caddy, puertos, volúmenes y contenedores, sin cambios. El
  `.env` viejo con `INITIAL_ADMIN_EMAIL` no rompe nada.
- **El comando:** valida el correo con `includes('@')`, sin largo máximo ni la forma de correo del
  contrato: un correo mal escrito deja una instalación sin nadie que entre y el comando ya no deja
  corregirlo. No es un ataque (lo corre quien instala); propongo usar `authorizeBody` del contrato.
  Diez minutos. No comprobé qué muestran sus errores si la base no responde.
- **Dependencias:** ninguna nueva en estos commits. `pnpm audit --prod`: sin fallas conocidas.

### Fuera de seguridad

- **Cambiar solo el correo borra el nombre escrito** (`users/people.ts:52-56`): `cleanName(undefined)`
  da `null` y `changeEmail` lo guarda. El contrato dice «sin `name`, no cambia». Lo vi en la prueba de
  sondeo: una persona autorizada como «Nuevo» quedó con `name: null` al cambiarle el correo.

---

# Etapa b · roles y permisos

## Paso 4: el diseño

Revisión independiente de las secciones 14 a 24 del [diseño](users.md), desde el punto de vista de
alguien que quiere hacer lo que su rol no le deja. Leí la constitución, la sección 7 de las
[reglas](../../chapters/02-users/rules.md) (R7.1 a R7.10, E34 a E57) y los cambios a R1.1, R1.3,
R3.3, R3.8, R5.1 y R6.1, las filas 2 a 4 de [las pantallas](../../chapters/02-users/screens.md), y
el código del que el diseño parte: `users/routes.ts`, `people.ts`, `rules.ts`, `index.ts`;
`sign-in/context.ts` (la memoria de personas y el `role: 'Administrador'` fijo), `index.ts`,
`offline/rules.ts` y `offline/routes.ts`; `platform/session.ts` y `platform/http.ts` (la cabecera
`X-Ferrebress`); y en la aplicación `sign-in/session.ts`, `offline/option.ts`, `offline/watch.ts` y
`platform/device/storage.ts`.

Lo que decidió Carlos no se discute: quien tiene «Administrar roles» puede darse todo (R7.2, § 21);
quitar no pide confirmar (R3.8); «Sin permiso» muestra a cualquiera con sesión quiénes tienen un
permiso (R7.7); «Administrar personas» cambia el correo y da de alta (R7.1). Se señala lo que esas
decisiones permiten y el diseño no cubre. Todo sale de leer el diseño y el código: no hay código de
la etapa b para correr ningún ataque.

### Resumen

El diseño pone el control donde tiene que estar: cada ruta lo decide en el servidor con un paso de la
plataforma, después de la sesión; la aplicación solo esconde. Dar acceso pide Google o la huella
recientes, y todo lo que puede dejar sin quien administre pasa de a uno detrás de un mismo bloqueo.

Pero **la etapa a deja dos puertas que la etapa b no cierra**, porque se pensaron cuando todos eran
Administrador: **cambiar el correo** y **borrar** no miran los permisos de la persona afectada. Con
solo «Administrar personas», alguien se queda con el rol de otro cambiándole el correo, y con
«Borrar» puede dejar al sistema sin nadie que reparta roles y quedar como el único que administra.
Y «Sin permiso» muestra el correo de quien todavía no entró a cualquiera con sesión.

| # | Punto | Gravedad |
|---|---|---|
| 23 | Con solo «Administrar personas», cambiar el correo o dar de alta le da a otra cuenta el rol de esa persona | **Frena** |
| 24 | «Borrar» no pasa por el control de § 19: deja al sistema sin «Administrar roles» | **Frena** |
| 25 | «Sin permiso» muestra el correo de quien no entró y a personas dadas de baja | **Frena** |
| 26 | La memoria de permisos: una lectura en vuelo y la memoria de personas de `sign-in`, que no se enteran | Mejora |
| 27 | Quien tiene menos permisos puede dar de baja o cortar una y otra vez a los Administradores | Mejora (decide Carlos) |
| 28 | Una ruta nueva sin su paso: nada lo detecta salvo la prueba que escribe quien la agrega | Mejora |
| 29 | Lo que entra: listas con repetidos, cuántos roles, nombres que se ven iguales, `system`, el límite | Mejora |
| 30 | La auditoría: el tope de `forbidden`, `confirm-first`, lo que suma el arranque | Mejora |
| 31 | El arranque borra los permisos que no conoce: volver a una versión anterior los pierde | Mejora |

### 23 · Con solo «Administrar personas», cambiar el correo o dar de alta le da a otra cuenta el rol de esa persona (§ 18 «Cambian las de la etapa a»; R3.3, R3.6, R7.1) — **Frena**

R3.3 dice que autorizar pide los dos permisos «como da permisos», y R3.8 ya reconoce que «cambiar el
correo de alguien que nunca entró es, en la práctica, autorizar a otra cuenta». Pero § 18 deja
cambiar el correo y dar de alta solo con `users.manage`.

**El ataque por el correo**, de un Encargado con «Administrar personas» y sin «Administrar roles»:

1. Mira la lista (tiene `users.view`, que viene incluido) y ve a alguien con la pastilla
   «Administrador» y «Todavía no entró»: es lo normal recién autorizado, hasta que esa persona entra.
2. Le cambia el correo por una segunda cuenta de Gmail suya. El servidor le pide confirmar: pone su
   propia huella o su propio Google, y pasa (R3.8 pide que sea él, no que pueda dar el rol).
3. Entra con esa segunda cuenta: la persona es suya, con el rol Administrador.
4. Desde ahí se da todo a sí mismo. La auditoría lo deja como `user.email-changed`, que no dice que
   hubo un cambio de permisos.

**El ataque por el alta**, del mismo Encargado: los roles de quien está dado de baja se quedan
(§ 15 no los borra y el traspaso de R7.10 le da Administrador a todos los que ya estaban, también a
los dados de baja). Si controla una cuenta dada de baja con un rol más alto (su correo viejo, que se
dio de baja como dice R3.6 al cambiar de cuenta, o la de un compañero que se fue y le pasa el
acceso), la da de alta y entra con más de lo que tiene.

**Qué propondría a Carlos**, una de dos (cambia R7.1, que es regla):

- **a)** cambiar el correo y dar de alta piden también «Administrar roles», como autorizar. Lo más
  simple: dos líneas en § 18 y sus pruebas. Media hora.
- **b)** se pueden con «Administrar personas» solo si la persona afectada no tiene ningún permiso que
  quien lo hace no tenga; si no, `403 forbidden` con el permiso que falta. Más fino; una consulta más
  (los permisos de la persona afectada, que la memoria de § 17 ya tiene). Una hora.

En los dos casos, la línea de la auditoría suma los roles de la persona (`user.email-changed` y
`user.activated` con `roles`), así se ve que fue acceso.

### 24 · «Borrar» no pasa por el control de § 19 (§ 5 «Borrar no necesita el bloqueo», § 19) — **Frena**

§ 5 dice que borrar no necesita bloquear «porque quien borra está activo y la persona borrada nunca
entró». Valía cuando todos eran Administrador. Ahora quien borra puede no tener «Administrar roles»,
y § 19 cuenta a las personas activas que tienen cada permiso **aunque nunca hayan entrado**.

**El ataque**, del mismo Encargado con «Administrar personas» (sin «Administrar roles»), cuando hay
un Administrador A que entra y otro B recién autorizado que todavía no entró:

1. Da de baja a A. § 19 cuenta: queda B activo con los dos permisos, así que pasa.
2. Borra a B, que nunca entró. Borrar no bloquea ni cuenta: pasa.
3. Ya no hay ninguna persona activa con «Administrar roles». Nadie puede darle ni quitarle roles a
   nadie, ni a él. A no puede volver: darla de alta es de «Administrar personas», y el único que lo
   tiene es él. Queda como el único que administra, y solo se arregla tocando la base.

Sin el ataque pasa lo mismo por error: un Administrador recién autorizado con el correo mal escrito
cuenta como administrador, aunque nunca vaya a poder entrar.

**Qué propongo:** que borrar pase por el control de § 19 (el mismo bloqueo y la misma cuenta) y que
la cuenta de § 19 solo cuente a quien **ya entró**; lo segundo es de la regla (R1.3 dice «persona
activa») y lo decide Carlos. Recién instalado no traba nada: con una sola persona no hay nada que
dar de baja. Una prueba que haga los tres pasos y espere `last-administrator` en el segundo. Una
hora.

### 25 · «Sin permiso» muestra el correo de quien no entró y a personas dadas de baja (§ 18 `GET /api/permissions/:id/holders`, § 21) — **Frena**

§ 21 dice que la ruta da «nombres (no correos)». Pero el nombre que se muestra (R3.4,
`users/rules.ts:displayName`) es el escrito, si no el de Google y **si no el correo**: quien se
autorizó sin nombre y todavía no entró se muestra con su correo. Y § 18 no dice que sean solo las
personas activas.

**El ataque:** cualquiera con sesión, sin «Ver las personas» (un Cajero), pide
`GET /api/permissions/users.view/holders`, `…/roles.manage/holders` y así cada permiso de la lista,
que es pública (está en el código de la aplicación). Recibe los nombres de casi todo el personal y el
correo de cada persona autorizada sin nombre que todavía no entró, más los de quienes ya se fueron si
la baja no los saca. Es justo lo que R7.1 reserva a «Ver las personas».

**Qué propongo:** la ruta da solo personas activas, y de cada una el nombre escrito o el de Google;
sin ninguno de los dos, «Alguien que todavía no entró» y nunca el correo. Una prueba con una persona
sin nombre y una dada de baja. Media hora.

### 26 · La memoria de permisos (§ 17 «La memoria de permisos», § 20 «Saber que cambió», R7.6, R7.8, R7.9) — Mejora

Dos cosas.

**a) Una lectura en vuelo.** § 17 borra los permisos de la memoria «al confirmar». Es el mismo caso
del punto 1 de la etapa a, más chico: un pedido de esa persona que no la encontró en memoria empieza
a leer de la base **antes** de que se confirme el cambio, la base le da lo de antes, el cambio se
confirma, la memoria se borra y recién entonces ese pedido guarda lo que leyó. La persona queda con
los permisos viejos **sin vencimiento**, hasta el próximo cambio de roles o un reinicio. Hace falta
que no esté en memoria justo en ese momento (otro cambio de hace instantes, un reinicio), así que no
se provoca a voluntad; si pasa, el servidor deja de cumplir R7.6 sin que nadie lo note. **Qué
propongo:** el mismo contador que ya usa la memoria de sesiones (§ 6): lo leído se guarda solo si no
hubo un cambio mientras se leía. Una prueba que mete un pedido en ese momento. Una hora.

**b) La memoria de personas de `sign-in` no se entera.** Hoy `sign-in/context.ts` guarda en memoria
la persona que devuelve `/api/start` y solo la olvida con `user.deactivated` y `user.renamed`. § 17
dice que esa persona pasa a llevar roles, permisos y el último cambio, pero no dice que esa memoria
se borre al cambiar roles. Si no se borra:

- la cabecera `p=` cambia (si sale de la memoria de `users`), la aplicación vuelve a pedir
  `/api/start` y recibe los permisos de antes: no se ve «Ya no tenés permiso» (R7.8, E48);
- esa persona vieja es la que el celular guarda en el dispositivo para trabajar sin conexión
  (R7.9): sin conexión sigue viendo lo que ya no puede;
- si `offline: true` se decide con esa persona, un celular al que le sacaron «Trabajar sin
  conexión» lo sigue recibiendo hasta que se reinicie el servidor.

El servidor igual rechaza (el paso de § 17 mira la otra memoria), así que no es un acceso; es que la
regla no se cumple. **Qué propongo:** una sola memoria (la de `users`, que `sign-in` lee por la
fachada) o un evento `user.roles-changed` que `sign-in` escucha como `user.renamed`, publicado por
cada camino de § 19 a todas las personas que tocó (un cambio de los permisos de un rol toca a todos
los que lo tienen). Y `canWorkOffline` lee `offline.work` de esa misma memoria. Media hora y la
prueba de E48 hecha contra `/api/start`, no solo contra una ruta con permiso.

### 27 · Quien tiene menos permisos puede dar de baja o cortar una y otra vez a los Administradores (R1.3, R5.3, R7.1; § 18) — Mejora, lo decide Carlos

Con roles, «Administrar personas» y «Cortar sesiones y huellas» se pueden dar a alguien que no es
Administrador, y valen contra cualquiera:

- un Encargado con «Cortar sesiones y huellas» toca «Cerrar todas» sobre el Administrador cada vez
  que entra, y le quita la huella: el Administrador no puede trabajar mientras ese Encargado tenga el
  permiso, y para sacárselo tiene que entrar. El límite es de 60 por minuto, más que suficiente.
- un Encargado con «Administrar personas» da de baja a todos los Administradores menos uno (R1.3
  solo exige que quede uno).

No da acceso a nada que no tenga (por eso no frena), pero es una forma de que alguien de adentro
deje sin trabajar a quien está por encima. **Qué propondría a Carlos:** que dar de baja, cerrar
sesiones, quitar celulares, cambiar el correo y dar de alta a alguien con un permiso que quien lo
hace no tiene, pida ese permiso (la opción b del punto 23, que resuelve los dos). Lo mismo que el
punto 23 b: una hora. Si prefiere dejarlo como está, que quede dicho en el manual que esos dos
permisos son de confianza.

### 28 · Una ruta nueva sin su paso (§ 21 «Quién puede») — Mejora

§ 21 reconoce el riesgo y lo cubre con una prueba por ruta que pide sin permiso. Eso protege las
rutas de hoy; una ruta que agregue otro módulo sin su paso y sin su prueba pasa `pnpm check` sin que
nadie lo note, y la constitución pide que los límites se controlen con herramientas. **Qué
propongo:** una prueba que recorre las rutas registradas en Hono (`http.routes`) y las compara con
una tabla escrita a mano, `ruta → permiso | 'session' | 'public'`: una ruta que no está en la tabla
o que no lleva el paso que la tabla dice, falla. Cada módulo que llega suma sus filas. Una hora.

### 29 · Lo que entra de afuera (§ 18, § 21 «Lo que entra de afuera») — Mejora

- **Ids repetidos.** `{ permissions: ['users.view', 'users.view'] }` o `{ roles: [id, id] }` chocan
  con la clave de `role_permissions` o de `user_roles` y dan 500 con traza en el registro, uno por
  pedido. Que el contrato los saque (`new Set`) o los rechace con 400. Cinco minutos.
- **Cuántos.** «Acotadas» no dice cuánto: tope para `permissions` (los de la lista) y para `roles`
  (por ejemplo 50), y un tope total de roles (por ejemplo 100), así nadie llena la tabla ni hace
  pesada `GET /api/roles`. Diez minutos.
- **Nombres que se ven iguales.** El índice sobre `lower(name)` no ve iguales «Acción» escrito con la
  tilde junta y con la tilde aparte, ni «Cajero» con una «а» cirílica. Con eso alguien con
  «Administrar roles» puede armar un «Cajero» que en realidad es casi un Administrador para que otro
  se lo dé a alguien sin darse cuenta. Como ese alguien ya puede darse todo, es poco; pero normalizar
  a NFC antes de guardar y comparar cuesta una línea (`.normalize('NFC')` en `cleanName`, que sirve
  también a los nombres de las personas, como ya decía el punto 10) y resuelve el caso de las
  tildes. La letra de otro alfabeto no la resuelve NFC: para eso no propongo nada, porque cuesta
  más de lo que protege; la pantalla de los roles de una persona ya muestra qué suma cada rol.
- **`system`.** Que el contrato de crear y cambiar un rol sea estricto: un `system: true` en el
  cuerpo se rechaza, así nadie arma un segundo rol que reciba solo los permisos nuevos (R7.4). Con su
  prueba. Cinco minutos.
- **«Agrega» se decide en el servidor y dentro de la transacción.** Si el pedido da algún rol (o
  algún permiso, contando lo incluido) que no estaba, pide confirmar (R3.8). La comparación tiene que
  ser contra lo que hay en la base con esa `version`, no contra lo que dice la aplicación: un
  intercambio (sacar A y poner B) es dar. Que § 18 lo diga y que E50 tenga el caso del intercambio.
- **El límite de 60 cambios por minuto** de la etapa a no figura en las rutas de roles: que § 18 lo
  diga (el mismo `limited`).

### 30 · La auditoría (§ 18 «Sin el permiso», § 21 «La auditoría», § 16 «Un permiso nuevo») — Mejora

- **El tope de `forbidden`.** El de la etapa a usa la clave `motivo:persona afectada`
  (`users/routes.ts`, `answer`), y en las rutas sin persona (los roles) la persona es `new`. Con
  `forbidden`, el primer intento de cualquiera tapa por un minuto los de todos los demás: si un Cajero
  se equivoca primero, el que prueba rutas a propósito no queda anotado. Además el rechazo sale del
  paso de la plataforma, que no es de `users`. **Qué propongo:** que el paso anote
  `permission.rejected` con quién, el permiso, la ruta y la dirección, con la clave
  `quién:permiso`. Quince minutos.
- **`confirm-first`** no se anota. Un intento de dar acceso desde una sesión vieja es justo lo que
  R3.8 quiere frenar: que quede una línea, con el mismo tope. Cinco minutos.
- **Lo que suma el arranque.** Cuando el servidor le suma un permiso nuevo al rol Administrador
  (R7.4) cambia los permisos de un rol, y R6.1 pide que eso quede. Que anote `role.changed` sin
  `userId` («el sistema»), con lo que sumó. El traspaso de la migración, igual, una vez.

### 31 · El arranque borra los permisos que no conoce (§ 16 «Un permiso que ya no está en la lista… lo borra el arranque») — Mejora

Si alguna vez se despliega una versión anterior (para deshacer un error), su arranque no conoce los
permisos de la nueva y los borra de todos los roles y, si los saca también de `known_permissions`, al
volver a la nueva los cuenta como nuevos y se los da solo al Administrador. Los roles que los tenían
los pierden sin que nadie los toque, y sin línea en la auditoría. No da acceso (pierde), pero deja a
gente sin poder trabajar y no se nota de dónde vino. **Qué propongo:** que el arranque solo ignore
los que no conoce, sin borrarlos ni de `role_permissions` ni de `known_permissions`; se borran recién
cuando un capítulo saca un permiso a propósito, con una migración. Diez minutos.

### Lo demás, punto por punto

- **Entrar sin permiso:** nada nuevo además de los puntos 23 y 24. El rol `system` lo da solo el
  comando, la carga de `e2e` y el traspaso; ninguna ruta crea a alguien sin sesión.
- **Permisos y lo ajeno:** § 19 cubre sacarse a sí mismo por los cuatro caminos que nombra (y el 24
  suma el quinto). Que una cuenta dada de baja no pueda nada lo da la etapa a (sus sesiones se
  cierran); `permissionsOf` de una persona dada de baja devuelve nada, que conviene probar igual.
  Una pantalla que la aplicación esconde se puede pedir igual al servidor: la cubre E47. Lo que
  devuelve `403 forbidden` (el id del permiso que falta) no revela nada que la lista pública no diga.
- **La cabecera `p=`:** es de los permisos de quien pide; no da nada de otro. Ocho caracteres alcanzan
  para notar un cambio. Si llega a faltar en una respuesta (un pedido sin sesión), la aplicación no
  tiene que tomarlo como «cambió».
- **La aplicación en el navegador:** los nombres de rol y las descripciones van como texto (Preact
  escapa) y con las reglas de texto de la etapa a. Los permisos guardados en el dispositivo
  (`localStorage`, junto a la persona que ya se guarda) los puede cambiar quien tiene el celular: solo
  le muestran botones, el servidor rechaza. Al salir se olvidan con la sesión. «Copiar el pedido» pone
  nombres de compañeros en el portapapeles por decisión de quien lo toca; no sale nada solo. La
  política de contenido y `frame-ancestors` no cambian.
- **Datos personales:** fuera del punto 25, nada nuevo sale del servidor. `last_roles_change` guarda
  ids de roles y de quien cambió, y lo ve solo la persona.
- **Abuso:** el bloqueo de § 19 lo toman cambios cortos; quien tiene «Administrar roles» podría
  encadenar cambios, pero con el límite del punto 29 son pocos. `GET /api/permissions/:id/holders`
  no tiene tope (dos consultas, gente de adentro): se puede dejar así.
- **Sin conexión:** la entrada sin conexión se juzga con `offline.work` en el momento de confirmarla,
  que es lo correcto. Cuando lleguen las ventas sin conexión (15, etapa b), su diseño tiene que decir
  contra qué permisos se juzga lo hecho sin conexión: el servidor no puede creerle la hora al
  celular, así que lo más simple es los permisos que tenía la persona en su último contacto con
  sesión.
- **El despliegue:** no cambia (Caddy, puertos, contenedores, `.env`). Salvo el punto 31.
- **Dependencias:** el diseño no suma ninguna biblioteca. No corrí `pnpm audit` en este paso: no hay
  código nuevo.
- **Para quien revise el diseño, fuera de seguridad:** quien tiene «Administrar roles» sin «Ver las
  personas» no puede leer `GET /api/users`, y la pestaña Roles necesita los nombres de quiénes tienen
  cada rol y elegir a quién dárselo (pantalla 2). Si se arregla devolviendo nombres en
  `GET /api/roles`, que sean los mismos datos que el punto 25 (sin correos).

### Qué tiene que tener una prueba (para el paso 7)

| Riesgo | Qué intenta la prueba |
|---|---|
| Cada ruta pide su permiso | El inventario del punto 28 y, por ruta, sin el permiso: `403 forbidden`, nada cambia, la sesión sigue (E47) |
| Escalar por el correo o el alta (23) | Con solo `users.manage`, cambiar el correo de un Administrador que no entró y dar de alta a uno dado de baja: rechazado según lo que elija Carlos |
| Dejar sin «Administrar roles» (24) | Baja de A con B sin entrar, y después borrar a B: rechazado |
| Sacarse a sí mismo (E56) | Por los cinco caminos: sacarse el rol, quitarle el permiso al rol propio, borrarlo, darse de baja y, si aplica, cambiarse los roles por otros sin el permiso |
| «Sin permiso» sin correos (25) | Una persona sin nombre que no entró y una dada de baja con el permiso: ninguna da su correo; la dada de baja no figura |
| La memoria de permisos (26) | Un pedido que lee la base mientras se confirma un cambio no deja los permisos viejos; después de sacar un rol, `/api/start` ya no los trae y `offline` deja de venir sin `offline.work` |
| Dar acceso pide confirmar (E50) | Dar un rol, intercambiar uno por otro y agregar un permiso que trae otro incluido, con una sesión vieja: `confirm-first`; sacar, no |
| Lo que entra (29) | Ids repetidos dan 400, no 500; `system: true` en el cuerpo se rechaza; dos nombres iguales en NFC y NFD chocan |
| La auditoría (30) | Dos `forbidden` de dos personas en el mismo minuto dejan dos líneas; `confirm-first` deja la suya; el arranque que suma un permiso deja `role.changed` |
| El bloqueo de § 19 | A mano, contra PostgreSQL, con dos conexiones, como dice § 19 |

## Paso 7: el código

Revisión del código de la etapa b contra las secciones 14 a 24 del [diseño](users.md), desde el
punto de vista de alguien con sesión y pocos permisos que quiere darse acceso, ver lo que no le toca,
actuar sobre quien tiene más o dejar el sistema sin quien administre. Leí los commits desde «Roles y
permisos en el servidor de Usuarios» hasta el del paso 7: `platform/{permissions,memory,session,events,http}.ts`;
en `users`, `index.ts`, `access.ts`, `roles.ts`, `role-changes.ts`, `roles-data.ts`,
`roles-writing.ts`, `roles-routes.ts`, `routes.ts`, `people.ts`, `data.ts` y la migración
`003-roles`; en `sign-in`, `context.ts`, `index.ts`, `access/{routes,lost,confirm}.ts`,
`sessions/{require,rules}.ts`, `google/routes.ts`, `passkeys/*-routes.ts` y `offline/`; los contratos
`permissions`, `can`, `roles`, `users`, `sign-in` y `server-header`; la prueba que recorre las rutas;
y en la aplicación `sign-in/session.ts`, `offline/option.ts`, `permissions-watch.ts`, el marco
(`NoPermission`, `Lost`) y `users/state.ts`.

Además de leer, corrí las pruebas del servidor que tocan esto (12 archivos, 63 pruebas, todas pasan)
y **sondas propias** contra el servidor de prueba (PGlite), con un programa aparte fuera del
repositorio, sin tocar el código: borrar a un Administrador que no entró con solo «Administrar
personas»; qué rechazos de R7.11 y R3.8 quedan anotados; «Sin permiso» con una persona dada de baja;
quien solo tiene «Administrar roles» sacándole todo a un Administrador; y una baja y un cambio de rol
pedidos por alguien que ya perdió el permiso. Lo que dicen las sondas está en cada punto. El bloqueo de
§ 19 contra PostgreSQL de verdad, con dos conexiones, **no lo pude comprobar** (PGlite atiende una a la
vez y no hay una base PostgreSQL en esta máquina), y no encontré constancia de que se haya hecho a mano
como pide § 19. `pnpm audit --prod`: «No known vulnerabilities found». La etapa no suma
dependencias.

### Resumen

Lo que más importaba quedó bien hecho. Cada ruta de `/api` dice lo que pide y una prueba lo controla
contra las rutas que tiene Hono: sin el permiso da `403 forbidden` antes de leer el cuerpo y sin
cerrar la sesión, y el paso falla cerrado si nadie le dio cómo saber los permisos. Los cuatro puntos
que frenaban el diseño se cerraron: cambiar el correo, dar de baja y de alta y cortar no se pueden
sobre quien tiene más (R7.11, comprobado con la sonda: los cuatro dan `outranked`); R1.3 cuenta solo a
quien ya entró, así borrar a quien nunca entró no puede dejar sin quien administre; «Sin permiso» da
solo nombres de personas activas, nunca correos (comprobado también con una dada de baja); y las dos
memorias de permisos (la del paso y la persona de `/api/start`) se olvidan al confirmar, con el
contador que no deja guardar una lectura vieja. Dar acceso pide Google o la huella recientes, y si un
cambio da algo se decide dentro de la transacción, contra la base (también el intercambio de un rol
por otro). La entrada sin conexión ya no cuenta como confirmación reciente.

**No encontré nada que frene.** Quedan mejoras: la más seria es que el permiso de quien pide se mira
una sola vez, fuera de la transacción, así un pedido que estaba en camino cuando le sacaron el permiso
(o cuando lo dieron de baja) se guarda igual; con tres o más personas que administran, eso rompe E05.
Las demás son de auditoría (los rechazos de R7.11 y de R3.8 en las rutas de personas no quedan
anotados, y un rol renombrado pierde su nombre de antes), lo que R7.11 no nombra (borrar y renombrar a
quien tiene más) y dos detalles chicos.

| # | Punto | Gravedad |
|---|---|---|
| 32 | Un pedido que pasó el control antes de perder el permiso se guarda igual: rompe E05 con tres o más | Mejora |
| 33 | Con solo «Administrar personas» se puede borrar o renombrar a quien tiene más | Mejora (decide Carlos) |
| 34 | Los rechazos `outranked` y `confirm-first` de las rutas de personas no quedan en la auditoría | Mejora |
| 35 | La auditoría de un rol no guarda su id, ni el nombre ni la descripción de antes | Mejora |
| 36 | Dar de alta no avisa que cambiaron los permisos de esa persona | Mejora |
| 37 | La prueba que recorre las rutas no mira las registradas para todos los métodos | Mejora |
| 38 | No hay tope de cuántos roles se crean | Mejora |

### 32 · Un pedido que pasó el control antes de perder el permiso se guarda igual (`users/people.ts:106-142`, `users/role-changes.ts:44-74`, `users/roles-data.ts:127-155`) — Mejora

El permiso de quien pide lo mira el paso de la plataforma (`platform/permissions.ts:47-50`), con la
memoria, **antes** de la transacción. Dentro de la transacción de § 19 no se vuelve a mirar si quien
pide sigue activo y con el permiso de la ruta: solo se compara «antes» y «después» para `self` y se
cuenta para `last-administrator`. Las funciones de `users` lo dejan pasar; lo comprobé llamándolas
directo:

- `people.deactivate(B, A, versión)` con B **ya dado de baja** y una tercera persona C que
  administra: A queda dada de baja.
- `roleChanges.change(B, …)` con B al que ya le sacaron el rol Administrador y le quedó «Cajero»:
  le suma «Administrar roles» y «Administrar personas» a «Cajero», y B vuelve a tenerlos.

Por la API eso solo pasa con un pedido que ya pasó la sesión y el permiso cuando el otro cambio
confirma, en el tiempo que va del paso a la transacción (la consulta de R7.11 y leer el cuerpo: unos
milisegundos). Cómo se da:

1. A, B y C tienen «Administrar personas». A y B se dan de baja uno al otro casi a la vez (E05).
2. El pedido de B pasa el paso; antes de que abra su transacción, la de A confirma: B queda de baja.
3. La transacción de B empieza **después**: su primera cuenta ya ve a B dado de baja, así que «antes»
   y «después» dicen que B no administra y no hay `self`; queda C, así que no hay
   `last-administrator`. A queda dada de baja también. E05 dice que solo una de las dos se guarda.

Si la transacción de B empezó **antes** de que A confirmara (esperando el bloqueo), hoy se salva de
casualidad: la primera cuenta, `lockAndCount`, toma la foto de la base al empezar la sentencia, antes
de esperar el bloqueo (así trabaja PostgreSQL con `read committed`; lo sé por cómo funciona, no lo
pude probar), así que «antes» todavía ve a B con el permiso, «después» no, y sale `self`. Es frágil:
cualquier cambio que separe el bloqueo de la cuenta lo deja pasar también.

Con los roles es igual: un pedido de B que suma permisos a un rol que tiene, en camino cuando A le saca
el rol Administrador, se guarda (la versión que mira es la del rol, que el cambio de A no tocó). No da
a B nada que no tuviera un instante antes y la ventana es de milisegundos, por eso no frena; pero es
exactamente el «una cuenta dada de baja sigue pudiendo algo» que no debería pasar.

**Qué propongo:** dentro de la transacción de § 19, después de tomar el bloqueo, una cuenta nueva (una
sentencia aparte, así ve lo confirmado) que diga si quien pide sigue activo y con el permiso que la
ruta pide (`users.manage` para la baja, `roles.manage` para los roles); si no, `forbidden` y se
deshace. Esa misma cuenta sirve de «antes» y deja de depender de la foto vieja. Una prueba que llame a
la baja y al cambio de rol con alguien que ya lo perdió y espere el rechazo. Media hora.

### 33 · Con solo «Administrar personas» se puede borrar o renombrar a quien tiene más (`users/routes.ts:173-203`; R7.11) — Mejora, lo decide Carlos

R7.11 nombra cambiar el correo, dar de baja y de alta y cortar; no borrar ni cambiar el nombre. La
sonda lo confirma: un Encargado con «Administrar personas» y «Cortar sesiones y huellas» borra a un
Administrador recién autorizado que todavía no entró (`200 { removed: true }`), y la prueba E58 ya
muestra que lo renombra. La aplicación muestra esos botones, así que coincide con el servidor.

- **Borrar:** Carlos autoriza a un encargado nuevo como Administrador; antes de que entre, el
  Encargado lo borra. Para volver a autorizarlo hace falta «Administrar personas» y «Administrar
  roles». No le da acceso a nada y R1.3 no se rompe (quien no entró no cuenta), pero es sacar a quien
  tiene más, que es lo que R7.11 quiere evitar.
- **Renombrar:** le cambia el nombre al Administrador («Cajero Pedro») o se pone a sí mismo el de él.
  Ese nombre es el que ven todos en «Sin permiso», en «Lo tienen», en «Ya no tenés permiso» («Te lo
  sacó…») y en la lista. Sirve para engañar a un compañero sobre a quién pedirle un permiso o quién
  le sacó uno. La auditoría guarda el cambio de nombre, así que se puede rastrear.

**Qué propondría a Carlos:** sumar borrar y cambiar el nombre a la lista de R7.11 (en el servidor es
el mismo `notOutranked` en dos rutas más y su prueba; en la aplicación, `manageOver` en esos dos
botones): media hora. Si prefiere dejarlo, que el manual diga que «Administrar personas» puede
renombrar y borrar a cualquiera que no entró.

### 34 · Los rechazos `outranked` y `confirm-first` de las rutas de personas no quedan en la auditoría (`users/routes.ts:76-81`, `:151-155`, `:166`, `:178`, `:220`) — Mejora

En las rutas de personas, `outranked` (el paso `notOutranked` y `emailRefused`) y `confirm-first`
(autorizar, cambiar el correo y dar de alta) contestan con `fail` directo, sin pasar por `answer`. La
sonda lo muestra: el Encargado intenta cambiarle el correo, darlo de baja y de alta a un
Administrador, y cerrarle las sesiones; los cuatro dan `outranked` y solo el último (que es de
`sign-in`, `access/routes.ts:124-134`) queda anotado. Lo mismo con `confirm-first` al autorizar y al
cambiar el correo: ninguna línea. En las rutas de roles, en cambio, sí se anotan
(`roles-routes.ts:58-69`). § 21 dice que `confirm-first` «también se anota», y un intento de R7.11 es
justo el de alguien que quiere actuar sobre quien tiene más: es lo primero que hay que poder ver.

Además el tope de las líneas de rechazo de las personas sigue con la clave `motivo:persona afectada`
(`routes.ts:131-132`; en autorizar, `new`): el primer rechazo de cualquiera tapa por un minuto los del
mismo motivo de todos los demás sobre esa persona. Las de roles y la del paso ya usan quién pide.

**Qué propongo:** que esos rechazos pasen por `answer` (o por el mismo `refuse` que usa `sign-in`), con
la clave `motivo:quién pide`. Una prueba que haga los cuatro intentos y cuente cuatro líneas. Quince
minutos.

### 35 · La auditoría de un rol no guarda su id, ni el nombre ni la descripción de antes (`users/roles-routes.ts:70-73`, `users/role-changes.ts:115-124`) — Mejora

`role.changed` anota `{ target: <nombre nuevo>, before: <permisos>, after: <permisos> }`.
Renombrar o cambiar la descripción deja una línea con los mismos permisos antes y después, y sin el
nombre de antes ni el id del rol. Quien tiene «Administrar roles» puede cambiarle el nombre al rol
Administrador por «Cajero» y al Cajero por «Administrador» (para que otro con ese permiso le dé el rol
equivocado a alguien), y la auditoría muestra dos líneas `role.changed` con un nombre cada una y nada
que diga de cuál a cuál; como no está el id, tampoco se pueden seguir las líneas de un mismo rol a
través de sus nombres. R6.1 pide «con lo que había antes y lo que quedó». `role.created` tampoco guarda
el id.

**Qué propongo:** sumar a `role.created`, `role.changed` y `role.deleted` el id del rol, y a
`role.changed` el nombre y la descripción de antes y de después. Diez minutos y su prueba.

### 36 · Dar de alta no avisa que cambiaron los permisos de esa persona (`users/people.ts:68-72`) — Mejora

La baja publica `users.permissions-changed`; el alta no. Si en el instante de la baja llega un pedido
de esa persona que la memoria guarda ya sin permisos (el mismo caso del punto 26, a la inversa), al
darla de alta sigue sin poder nada (todo `403 forbidden`, con el menú armado con lo de `/api/start`)
hasta el próximo cambio de roles o un reinicio. No es un acceso, es alguien que queda trabado sin que
se vea por qué; no lo pude provocar por la API (hace falta ese instante). **Qué propongo:** que el alta
publique `users.permissions-changed` con esa persona, como la baja. Cinco minutos.

### 37 · La prueba que recorre las rutas no mira las registradas para todos los métodos (`src/server/routes-permissions.test.ts:66`) — Mejora

La prueba deja afuera las rutas con método `ALL`, porque así figuran los pasos comunes
(`platform/http.ts:73-78`). Una ruta que un módulo registre con `http.all('/api/…')`, o un `use` que
conteste, no está en la tabla y pasa sin que nadie lo note. Hoy no hay ninguna. **Qué propongo:** en vez
de sacar todas las `ALL`, comparar las `ALL` contra la lista de los pasos comunes que se esperan.
Cinco minutos.

### 38 · No hay tope de cuántos roles se crean (`users/role-changes.ts:99-112`) — Mejora

El paso 4 (punto 29) proponía un tope total. Quien tiene «Administrar roles» puede crear roles de a 60
por minuto por sesión, con varias sesiones, y cada uno se suma a `GET /api/users` (la lista de roles
para las pastillas), a `GET /api/roles` y a «Sin permiso». Es gente de adentro que ya puede darse todo,
así que es poco; un tope (por ejemplo 100, `409 too-many-roles`) cuesta diez minutos.

### Cómo quedó cada punto del paso 4 (etapa b)

| # | Cómo quedó |
|---|---|
| 23 | Resuelto con R7.11: cambiar el correo, dar de baja y de alta piden que la persona no tenga más (`routes.ts:76-81`, `:151-155`, `:213`). Prueba E58 y sonda. El correo y el alta, además, piden confirmar |
| 24 | Resuelto: R1.3 cuenta solo a quien ya entró (`roles-data.ts:145`) y borrar es solo de quien nunca entró, así no baja la cuenta. Prueba E59 (por el camino de los roles); el de la baja con alguien que nunca entró no tiene prueba propia |
| 25 | Resuelto: solo personas activas y «Sin nombre» en vez del correo (`access.ts:79-104`). La prueba mira que no haya `@`; la de una persona dada de baja no está (la sonda lo comprobó) |
| 26 | Resuelto: la memoria con contador (`platform/memory.ts`), con su prueba; `sign-in` olvida a la persona con `users.permissions-changed` (`sign-in/index.ts:92`) y «Trabajar sin conexión» mira el permiso en los cinco lugares (pruebas E48 contra `/api/start` y E52). Queda el alta (punto 36) |
| 27 | Resuelto para la baja, el alta y cortar (R7.11, también en «Se perdió un celular»). Queda borrar y renombrar (punto 33). Quien tiene «Administrar roles» le puede sacar los roles a un Administrador (la sonda lo hizo): es lo que § 21 acepta, porque igual se puede dar todo |
| 28 | Resuelto con la prueba que recorre las rutas, salvo las de todos los métodos (punto 37) |
| 29 | Resuelto: repetidos y `system` dan 400, con tope de permisos y de 50 roles por persona, nombres en NFC, «da algo» dentro de la transacción (prueba E50, con el intercambio) y el límite de 60 por minuto en las rutas de roles (`roles-routes.ts:92`). Falta el tope total (punto 38) |
| 30 | El paso anota `permission.denied` con quién, el permiso, la ruta y la dirección, con la clave `quién:permiso`; el arranque anota `role.permissions-added`. `confirm-first` se anota en los roles pero no en las personas (punto 34) |
| 31 | Resuelto en el arranque: no borra los permisos que no conoce (prueba E51). Pero guardar los permisos de un rol borra todos y escribe los que manda la aplicación (`roles-writing.ts:79-85`), que solo conoce los de su lista: en una versión anterior, editar un rol le saca los permisos de la nueva. No da acceso; lo anoto para quien revise el diseño |

### Lo demás, punto por punto

- **Entrar sin permiso:** nada nuevo. Ninguna ruta crea a alguien sin sesión; el rol del sistema lo
  dan solo la migración, el comando y la carga de las pruebas de punta a punta. La computadora que
  entró con el código QR no tiene confirmación (`confirmedAt` nulo) y la entrada sin conexión tampoco
  (`sessions/open.ts:63`), así que ninguna de las dos da acceso sin pasar por Google o la huella.
- **Permisos y lo ajeno:** cortar un celular o cerrar una sesión de otro mira que el celular o la
  sesión sean de la persona de la dirección (`access/routes.ts:141`, `:160`), así no se puede poner a
  alguien de menos en la dirección y el celular de un Administrador en el cuerpo. La lista de Usuarios
  y la tarjeta muestran correos y sesiones de quien tiene más a quien tiene «Ver las personas»: es lo
  que dice R7.1. Lo que la aplicación esconde (`users/state.ts:105-117`) coincide con lo que el
  servidor rechaza, salvo lo del punto 33, que tampoco esconde.
- **Carreras:** los cambios que pueden dejar sin quien administre pasan de a uno detrás de la fila del
  rol del sistema; dos cambios sobre la misma persona o el mismo rol los frena la versión (cambiar los
  roles sube la de la persona); dos roles con el mismo nombre los frena el índice. Borrar un rol
  (sin bloqueo) a la vez que se le da a alguien termina, por cómo funcionan las claves foráneas, en un
  `500` para uno de los dos, sin dejar nada a medias; no lo pude probar con dos conexiones.
- **Memorias:** las dos se olvidan después de confirmar y el contador no deja guardar lo que se leía
  mientras tanto (lo revisé caso por caso: una lectura que termina antes del olvido la borra el olvido,
  una que termina después no se guarda). No vencen nunca: si alguien arregla roles tocando la base a
  mano, el servidor sigue con lo de antes hasta reiniciarse. Conviene que lo diga la operación del
  servidor (el ADR-014 o el manual de quien administra la máquina).
  Las dos tienen como tope la cantidad de personas.
- **Lo que entra de afuera:** contratos estrictos; ids UUID; permisos contra la lista; nombres y
  descripciones sin caracteres de control y en NFC; las consultas nuevas en SQL van con parámetros
  (`profileOf`, el alta con roles, el arranque). `GET /api/permissions/:permission/holders` valida el
  permiso contra la lista (404 si no está).
- **La aplicación en el navegador:** nombres de roles y personas como texto (Preact escapa; no hay
  `innerHTML` nuevo). Los roles y permisos guardados en el dispositivo (la sesión y la opción sin
  conexión, sin el correo) solo deciden qué botones se ven. La cabecera `p=` es de los propios
  permisos y la aplicación pide `/api/start` una sola vez por huella nueva, así no entra en un ciclo.
- **Datos personales:** «Sin permiso» sin correos (comprobado). En «Ya no tenés permiso», quién le
  cambió los roles se muestra con `displayName`, que cae al correo si esa persona no tiene nombre
  escrito ni de Google; quien cambia roles ya entró con Google, así que es raro, y lo ve solo la
  persona afectada. Se arregla igual que en «Sin permiso» («Sin nombre»), en `users/index.ts:129`.
- **Abuso:** «Sin permiso» lee a todas las personas en cada pedido, sin tope; es de gente con sesión y
  ya se aceptó en el paso 4. Lo demás tiene el límite de 60 cambios por minuto por sesión.
- **Sin conexión:** confirmar una entrada sin conexión mira «Trabajar sin conexión» en ese momento, y
  vincular la huella sin el permiso no lo ofrece (pruebas E52). Lo hecho sin conexión todavía no
  existe (15, etapa b).
- **Auditoría:** además de los puntos 34 y 35, `user.email-changed` y `user.activated` no dicen los
  roles de la persona (el paso 4 lo proponía para ver que fue un acceso); con R7.11 pesa menos, porque
  ya no se le puede hacer a quien tiene más.
- **El despliegue:** no cambia.
- **Dependencias:** ninguna nueva; `pnpm audit --prod` limpio.

### Las pruebas que faltan

| Riesgo | Qué intentaría la prueba |
|---|---|
| Un pedido en camino (32) | La baja y el cambio de rol llamados con alguien que ya perdió el permiso o está de baja: rechazados |
| R7.11 en borrar y renombrar (33) | Si Carlos lo suma: con solo «Administrar personas», borrar y renombrar a un Administrador que no entró dan `outranked` |
| Rechazos anotados (34) | Cuatro intentos `outranked` y dos `confirm-first` sobre personas dejan sus líneas, también de dos personas distintas en el mismo minuto |
| «Sin permiso» y la baja (25) | Una persona dada de baja con el permiso no figura en «Lo tienen» ni en quién lo puede dar |
| Borrar no deja sin quien administre (24) | Dar de baja al único que entró, con otro Administrador que nunca entró: `last-administrator` |
| El bloqueo de § 19 | A mano, contra PostgreSQL, con dos conexiones, como dice § 19, y anotado dónde quedó |

# Pantalla de roles rehecha (diseño)

Revisión de lo que cambió en el [diseño](users.md) para R7.12 (buscar un rol) y R7.13 (armar un rol de
una vez), con E61 a E65 de las [reglas](../../chapters/02-users/rules.md): `give` y `take` en
`POST /api/roles` y `POST /api/roles/:id` (§ 18), la transacción y el bloqueo de § 19, confirmar una
sola vez (R3.8, § 13), la auditoría (§ 21), lo que entra, y en la aplicación la búsqueda y la guarda
del router (§ 20). Lo de antes no se repite. Leí además el código del que parte la pantalla
(`platform/router.ts`, `frame/menu.ts`, `Frame.tsx`, `users/screens/Users/Users.tsx`,
`sign-in/session.ts`, `platform/settings.ts`); no hay código nuevo para correr ningún ataque.

## Resumen

Lo central está bien pensado: `give` y `take` dicen solo qué cambia, van dentro de la misma
transacción y detrás del mismo bloqueo que cualquier cambio de roles, con los mismos controles
(quedar sin quien administre, sacarse a sí mismo, confirmar al dar) y con el permiso de quien pide
mirado de nuevo bajo el bloqueo (cierra el punto 32 también por este camino). Si el pedido da algo se
decide contra la base, así un intercambio o una persona que ya tenía el rol no engañan al control; y
como se guarda todo junto, no hay forma de que la confirmación cubra una parte y otra quede sin
confirmar. Buscar no pide nada al servidor y usa datos que quien tiene «Administrar roles» ya ve con
«Ver las personas». Los topes (200 por lista, sin repetidos, sin el mismo id en las dos) entran
holgados en el límite de 64 KB del cuerpo (`platform/settings.ts:3`).

**No encontré nada que frene.** Quedan mejoras: lo que dice el servidor cuando la persona ya no está,
los cambios que no cambian nada, de qué se acuerda la aplicación cuando la pantalla se va, lo que no se
marca como privado y lo que la hoja de confirmar no dice.

| # | Punto | Gravedad |
|---|---|---|
| 39 | Darle el rol a una persona borrada mientras se armaba da `500`, no un error con su nombre | Mejora |
| 40 | Lo que no cambia nada no tiene que subir la versión, ni anotar, ni decir «te cambió los roles» | Mejora |
| 41 | El borrador y la guarda: cuándo mueren y qué navegación no preguntan | Mejora |
| 42 | Lo nuevo que muestra nombres y correos no está marcado `data-private` | Mejora |
| 43 | La hoja de confirmar no dice qué se va a dar | Mejora |
| 44 | Duplicar no dice que arranca sin personas | Mejora |
| 45 | La auditoría de `give` y `take`: el rechazo `person-inactive` y cómo se juntan las líneas | Mejora |

### 39 · Darle el rol a una persona borrada mientras se armaba da `500` (§ 18 «Las personas de un rol», § 21 «Las personas de un rol») — Mejora

§ 21 dice «solo personas que existen (UUID y clave foránea)», y § 18 que la primera consulta bloquea
las filas y trae si cada una está activa. No dice qué pasa con un id que no trae ninguna fila.

**Cómo se da**, sin mala intención: A arma el rol «Cajero» y elige a Juan, que nunca entró. B, con
«Administrar personas», borra el alta de Juan (R3.7). A toca «Guardar rol»: la consulta que bloquea no
trae a Juan, el control de «activa» no lo ve (no hay fila que mirar), el `insert` choca con la clave
foránea y la transacción termina en `500`, con la traza en el registro y «Algo salió mal» en la
pantalla en vez del renglón de Juan. A propósito, cualquiera con «Administrar roles» llena el registro
de trazas mandando ids inventados (con el límite de 60 por minuto). No guarda nada a medias.

**Qué propongo:** que la consulta que bloquea compare lo que trajo con lo pedido y un id que falta dé
`409 person-inactive` (o uno propio, `person-gone`) con su `userId`, antes de escribir. En `take`, un
id que no existe no cambia nada, como sacar un rol que no tiene. Una prueba de E65 con un id que no
existe. Diez minutos.

### 40 · Lo que no cambia nada no tiene que subir la versión, ni anotar, ni decir «te cambió los roles» (§ 18 «Las personas de un rol», § 21 «La auditoría») — Mejora

§ 18 dice que dar un rol que ya tiene o sacar uno que no tiene «no cambia nada», pero que hay una
consulta que «sube su `version` y anota `roles_changed_by`», y § 21 una `user.roles-changed` «por
cada persona a la que se le dio o se le sacó». No dice que eso sea solo para las que cambiaron de
verdad.

**Si se hace con la lista entera:** quien tiene «Administrar roles» manda `give` con todas las
personas que ya tienen el rol. A cada una le sube la versión (la tarjeta que otro tiene abierta da
`409 changed` al guardar), le pone su nombre en `roles_changed_by` (la persona ve, si algo le cambia
después, que se lo cambió él), y la auditoría muestra cambios de roles con antes igual a después, que
tapan los de verdad. También publica `users.permissions-changed` sin motivo. No da acceso, pero
ensucia justo lo que sirve para saber quién le dio qué a quién.

**Qué propongo:** que el `insert` y el `delete` devuelvan las filas que de verdad tocaron
(`returning user_id`) y que la versión, `roles_changed_by`, la línea de la auditoría y el aviso de la
memoria vayan solo a esas; si un pedido no cambia nada del rol ni de nadie, no deja línea. Sigue en un
número fijo de consultas. Una prueba: `give` de alguien que ya lo tiene no sube su versión ni deja
línea. Diez minutos.

### 41 · El borrador y la guarda: cuándo mueren y qué navegación no preguntan (§ 20 «Lo que se arma», «Salir sin guardar»; `users/screens/Users/Users.tsx:78`) — Mejora

§ 20 dice dónde vive la regla del borrador (`role-draft.ts`) y que la pantalla pone la guarda «mientras
hay cambios», pero no dónde vive el borrador armado, ni que la guarda y el aviso de `beforeunload` se
saquen cuando la pantalla se va por algo que no es salir a mano.

**Dos casos que se ven en el código de hoy:**

1. **La computadora del mostrador.** A arma un rol, le da «Encargado» a alguien y no guarda. Toca
   «Salir» (`sign-in/session.ts:93`: no recarga la página, solo deja de haber persona) o le cierran la
   sesión desde otro dispositivo. B entra en la misma pestaña. Si el borrador vive en un estado del
   módulo (como `users/state.ts`) y no en la pantalla, B abre Roles y encuentra el rol de A a medio
   armar, con «Guardar rol» encendido; lo guarda creyendo que es suyo y confirma con su Google. Si la
   guarda sigue puesta, B tampoco puede salir de esa pestaña sin que le pregunte por cambios que no
   hizo.
2. **Le sacan «Administrar roles» y conserva «Ver las personas».** Usuarios sigue permitido, así que no
   aparece «Ya no tenés permiso» (`Frame.tsx:132` mira la opción, no la pestaña), y la pestaña Roles se
   dibuja con solo `tab === 'roles'`, sin mirar `may.roles` (`Users.tsx:78`). Sigue viendo los roles
   y su borrador, y la guarda le pregunta si sale. El servidor rechaza todo lo que guarde (por eso no
   frena), pero R7.8 no se cumple.

**Qué propongo:** que § 20 diga que el borrador vive en la pantalla del rol (se pierde al desmontarla),
que la guarda y `beforeunload` se sacan al desmontarla, que la pestaña Roles se cierra cuando la persona
deja de tener `roles.manage`, y que las navegaciones que fuerza el marco (`goToFirst` de «Ya no tenés
permiso» y «Sin permiso», la entrada al cerrarse la sesión, salir) no pasan por la guarda (un
`navigate(path, { force: true })`). Pruebas: del router, `force` no pregunta; de la pantalla, salir con
cambios y entrar de nuevo deja la lista sin borrador; sacarle `roles.manage` cierra la pestaña. Media
hora.

### 42 · Lo nuevo que muestra nombres y correos no está marcado `data-private` (§ 20 «La pestaña Roles»; § 8 «`data-private`») — Mejora

Los puntos 11 y 19 mostraron que la regla general de § 8 no alcanza si no se nombra cada lugar. La
pantalla nueva suma varios que § 20 no nombra: el buscador de la lista (donde se escribe un nombre o
un correo, R7.12), el renglón de cada persona en «Quiénes lo tienen» y su «Deshacer» (un botón cuya
etiqueta lleva el nombre), el buscador «Darle este rol a…» y sus resultados, las iniciales de la
tarjeta del rol, el aviso de arriba que «dice quién» (E65) y la vista previa si nombra personas.

**Cómo se filtra:** algo falla con el rol abierto; «Algo salió mal» guarda la captura y los últimos
pasos («Tocó «Deshacer Juan Pérez»», el buscador con «juan@gmail.com» escrito) y el módulo 12 los manda
afuera, contra 00 · R9.4.

**Qué propongo:** que § 20 liste esos lugares con `data-private` (el renglón entero, no solo el texto,
como pide el punto 11) y que el aviso de error con nombre lo lleve también. Una prueba de la pantalla
que toque «Deshacer» de una persona y mire que el paso no tiene su nombre, y una de captura que mire
que el buscador sale tapado. Media hora.

### 43 · La hoja de confirmar no dice qué se va a dar (§ 18 «Lo que da acceso pide confirmar», § 13 «La aplicación») — Mejora

Con la pantalla nueva, un solo «Guardar rol» puede llevar muchos cambios, y uno solo de ellos (una
persona más en «Quiénes lo tienen», un permiso tildado en un grupo plegado) es el que pide confirmar.
La hoja de § 13 dice que hay que confirmar, no qué.

**El ataque**, en la computadora del mostrador con la sesión del Encargado abierta desde la mañana:

1. Un Cajero abre Roles › «Encargado», corrige la descripción que el Encargado le había pedido y, de
   paso, se agrega a sí mismo en «Quiénes lo tienen».
2. «Guardar rol» da `confirm-first` y aparece la hoja. Le dice al Encargado: «te pide confirmar lo de
   la descripción».
3. El Encargado toca «Continuar con Google» y la aplicación repite el pedido sola: el Cajero queda con
   «Encargado».

Hace falta engañar al Encargado (y el punto 21 ya dice que, con su cuenta de Google abierta en esa
computadora, ni siquiera eso), por eso no frena; pero la hoja es el último lugar donde se ve.

**Qué propongo:** que la hoja, cuando viene del rol, diga lo que da según el borrador («Le das
«Encargado» a Pedro Gómez», «Suma «Administrar roles»»); el servidor sigue decidiendo si hace falta.
Que `role-draft` lo arme (una función pura más, con su prueba). Media hora.

### 44 · Duplicar no dice que arranca sin personas (§ 20 «Lo que se arma») — Mejora

E38 dice que el duplicado tiene «sus mismos permisos»; § 20 dice que el borrador «sale de duplicar
uno» y que arranca encendido, sin decir si trae a quienes tienen el original en `give`. Si los trae,
duplicar «Administrador» y guardar le da a cada Administrador una copia; después, sacarle
«Administrador» a uno (por ejemplo, a quien se va) no le saca nada, porque la copia le da lo mismo, y
quien lo hace no lo nota en la tarjeta de esa persona sin mirar rol por rol.

**Qué propongo:** una línea en § 20: el duplicado arranca sin personas (`give` vacío). Una prueba de
`role-draft`. Cinco minutos.

### 45 · La auditoría de `give` y `take` (§ 21 «La auditoría») — Mejora

- **`person-inactive` no se anota.** § 21 lleva a `users.rejected` `confirm-first`, `outranked` y
  `no-roles`, no `person-inactive`. Darle un rol a alguien dado de baja es el primer paso para
  devolverle acceso con un alta; que quede su línea, con el mismo tope. Cinco minutos.
- **Las líneas de un mismo guardado.** Un pedido deja la línea del rol y hasta 400 de personas. Que
  todas lleven el mismo identificador del pedido (o que las de personas digan el rol y que vinieron
  de la pestaña Roles), así se lee como un solo cambio; y que se escriban en una sola sentencia, como
  promete el número fijo de consultas de § 18 (si la auditoría escribe de a una línea, ese número no
  se cumple y el bloqueo de § 19 se alarga con cada persona). Diez minutos.

### Lo demás, punto por punto

- **Entrar sin permiso:** nada nuevo. Las dos rutas siguen pidiendo `roles.manage` y una sesión.
- **Permisos y lo ajeno:** `give` y `take` aceptan cualquier persona, también quien tiene más: es lo
  que § 21 ya acepta (quien tiene «Administrar roles» se puede dar todo). Sacarle un rol a 200
  personas de una vez, sin confirmar, desde una sesión vieja ya se podía de a una con el límite de 60
  por minuto; no cambia lo que se puede hacer. La `version` del rol frena dos guardados del mismo rol;
  la de cada persona no se mira, pero el conteo de «sin roles» se hace bajo el bloqueo, así una
  tarjeta y la pestaña no pueden dejar a alguien sin roles entre las dos.
- **Lo que entra de afuera:** contratos estrictos (`take` en crear da `400`), ids UUID, 200 por lista,
  sin repetidos ni el mismo id en las dos; entra en 64 KB. Nada más que agregar, salvo el punto 39.
- **La aplicación en el navegador:** buscar es en la aplicación, sin pedidos y sin poner lo escrito
  en la dirección (conviene que siga así: un correo en la dirección queda en el historial). Nombres y
  descripciones como texto (Preact escapa). Lo demás, en los puntos 41 y 42.
- **Datos personales:** buscar por correo usa lo que «Ver las personas» ya trae; nada nuevo sale del
  servidor. Lo que puede salir, en el punto 42.
- **Abuso:** el bloqueo de § 19 se toma con un número fijo de consultas para cualquier cantidad de
  personas (si se cumple lo del punto 45); el `for update` de las personas no se traba con otro cambio
  de roles porque todos esperan primero la fila del rol `system`.
- **Sin conexión:** la pestaña Roles no se usa sin conexión (`inert`); nada nuevo.
- **El despliegue y las dependencias:** no cambian; el diseño no suma bibliotecas.

### Qué tiene que tener una prueba (para el paso 7)

| Riesgo | Qué intenta la prueba |
|---|---|
| Confirmar al dar (E50, E62) | Con una sesión vieja: `give` de alguien sin el rol da `confirm-first` y no guarda nada; `give` de alguien que ya lo tiene y `take` solos, no lo piden; crear con `give`, sí |
| Sacarse a sí mismo y dejar sin quien administre | `take` de sí mismo en un rol con `roles.manage` da `self`; `take` del último que entró con el permiso da `last-administrator`; en los dos, el nombre del rol que venía en el mismo pedido no cambia |
| Personas que no pueden (E65, 39) | Una dada de baja y un id que no existe dan su error con `userId`, no `500`, y no se guarda nada |
| Lo que entra | 201 ids, un id repetido, el mismo id en `give` y `take`, un id que no es UUID y `take` al crear: `400` |
| Un pedido en camino | Quien perdió `roles.manage` mientras el pedido esperaba el bloqueo: `forbidden` y nada cambia |
| Lo que no cambia nada (40) | `give` de quien ya lo tiene no sube su versión, ni deja línea, ni cambia `roles_changed_by` |
| La auditoría (45) | Un guardado con nombre, permisos y dos personas deja una línea del rol y dos de personas, con el mismo pedido; `person-inactive` deja su línea |
| La guarda (41) | Del router: `force` no pregunta; de la pantalla: salir y volver a entrar no deja borrador; sin `roles.manage` la pestaña se cierra |
| Privado (42) | El paso de «Deshacer» y el buscador no llevan nombres ni correos |

# Pantalla de roles rehecha (código)

Revisión del código de la etapa b (`git diff 03e3875..HEAD -- src tests`): `give` y `take` en
`POST /api/roles` y `POST /api/roles/:id` (`roles/holding.ts`, `changes.ts`, `lock.ts`, `routes.ts`,
`writing.ts`, `shared/contracts/roles.ts`), la pestaña nueva (`app/modules/users/roles/`), la hoja de
confirmar y la guarda del router. Corrí `npx vitest run src/server/modules/users/roles
src/app/platform/router.test.ts src/app/modules/users`: 21 archivos, 147 pruebas, todas pasan.
`pnpm audit --prod`: sin fallas conocidas; el cambio no suma dependencias. No probé nada contra
PostgreSQL ni en el navegador: lo que digo de la sesión cerrada a distancia (punto 46) y del disco
(punto 48) sale de leer el código, no de correrlo.

## Resumen

El servidor hace lo que dice el diseño: `give` y `take` corren dentro del bloqueo de `lock.ts`, con el
permiso de quien pide mirado de nuevo bajo el bloqueo; la persona que falta o está dada de baja da
`409` con su `userId` antes de escribir; solo cuenta quien cambió de verdad (`returning user_id`); dar
a alguien sin confirmación reciente se deshace entero, nombre incluido; los contratos son estrictos y
con tope. Del lado de la aplicación, la hoja de confirmar dice qué da, el duplicado arranca sin
personas, lo que nombra personas lleva `data-private` y las salidas que impone el marco usan
`force`. **No encontré nada que frene.** Queda un camino que la guarda no cubre (la sesión cerrada a
distancia o vencida, punto 46) y faltan pruebas de varios riesgos que el diseño da por cubiertos.

| # | Punto | Gravedad |
|---|---|---|
| 46 | El rol a medio armar sobrevive a la sesión cerrada a distancia o vencida y lo guarda quien entra después | Mejora |
| 47 | El rechazo de una persona no dice cuál en la auditoría; las líneas de personas no dicen el rol | Mejora |
| 48 | Un guardado escribe hasta 401 líneas de auditoría, cada una con su escritura a disco, en el hilo del servidor | Mejora |
| 49 | Riesgos cubiertos sin la prueba que los intenta | Mejora |

## Los puntos de la revisión del diseño

| # | Qué pedía | Cómo quedó |
|---|---|---|
| 39 | La persona que ya no está: error con su id, no `500` | Resuelto: `holding.ts:17` da `person-missing` con `userId`, antes de escribir; prueba `holding.test.ts` «una persona dada de baja o que no existe», también al crear. `take` de un id que no existe también lo rechaza (no «no cambia nada»): el diseño corregido (§ 21, tabla de E65) lo acepta así |
| 40 | Lo que no cambia nada no sube versiones ni deja líneas | Resuelto: `writing.ts` `giveRole`/`takeRole` con `returning`, `markRolesChanged` solo a esas; `changes.ts:154` sin línea del rol si no cambió nada suyo. Prueba de versión y de líneas; `roles_changed_by` no se mira (punto 49) |
| 41 | El borrador muere con la pantalla; `force` en las salidas del marco; la pestaña se cierra sin el permiso | En parte: el borrador vive en `RoleScreen` (`useState`, línea 93), `goToFirst` y `useRolesTabClosing` usan `force`, con pruebas (`router.test.ts` «lo que fuerza el marco no pregunta», `users-roles.test.tsx` «users-E48»). Falta la sesión cerrada a distancia o vencida: punto 46 |
| 42 | `data-private` en todo lo que nombra personas | Resuelto en el código: buscador de la lista, iniciales (`RoleRow.tsx`), cada renglón de «Quiénes lo tienen» con su «Deshacer», la línea de las dadas de baja, «Darle este rol a…» con su buscador y sus resultados, el aviso de errores (`Problems.tsx`) y la lista de la hoja de confirmar (`ConfirmSheet.tsx`). `crash.ts` saca de los pasos todo botón dentro de algo marcado. Sin prueba: punto 49 |
| 43 | La hoja de confirmar dice qué da | Resuelto: `gives.ts` y `ConfirmSheet` `what`; lo que se confirma es lo que se repite (`RoleScreen.tsx:74` guarda la función con el mismo borrador). Prueba `users-roles-confirm.test.tsx` «dice qué da, confirma una vez y lo repite» |
| 44 | El duplicado arranca sin personas | Resuelto: `duplicateOf`; pruebas en `draft.test.ts` y `users-roles-confirm.test.tsx` «users-E38, E39» |
| 45 | `person-inactive` en la auditoría; las líneas de un guardado, juntas | En parte: el rechazo deja `users.rejected` (camino general de `routes.ts:84`) y las líneas llevan el mismo `save` (`routes.ts:67`); falta quién en el rechazo y prueba: puntos 47 y 49. Las líneas se escriben después de la transacción, así no alargan el bloqueo |

### 46 · El rol a medio armar sobrevive a la sesión cerrada a distancia o vencida (`roles/screens/RoleScreen.tsx:93`; `App.tsx:178`; `sign-in/session.ts:45`) — Mejora

El diseño (§ 20, «Lo que se arma») promete que el borrador «se pierde al salir de ella o al «Salir», así
en la computadora del mostrador nadie encuentra un rol a medio armar de otro», y que la sesión cerrada
a distancia usa `force`. Con «Salir» se cumple: `person` queda vacío y el marco se desmonta. Con la
sesión cerrada desde otro dispositivo o vencida, no: `api.ts:78` solo pone `sessionClosed`, la entrada
aparece encima y el marco sigue montado debajo con la persona de antes (`App.tsx:178`, sin `key`). El
módulo tiene el mecanismo para esto (E26: `discardWork()` en `session.ts:45` cuando entra otra
persona), pero la pantalla del rol no se anota con `registerWork`.

**Cómo se da**, en la computadora del mostrador:

1. A, con «Administrar roles», abre «Encargado», le da el rol a Pedro y no guarda (o queda abierta la
   hoja de confirmar, que vive en `users.retry`).
2. Desde el celular, alguien cierra la sesión de esa computadora (R5.3), o la sesión vence.
3. B, que también tiene «Administrar roles», entra en esa misma pestaña. `enter()` llama a
   `discardWork()`, que no conoce el borrador; el marco no se rehace; la dirección sigue en
   `/users/roles/<id>`. B ve el rol con «Le das «Encargado» a Pedro» marcado y «Guardar rol» encendido.
4. B toca «Guardar rol». Como acaba de entrar con Google, su sesión cuenta como confirmada
   (`users/routes.ts:136`): no aparece ni la hoja que diría qué da. Pedro queda con «Encargado», con
   `roles_changed_by` y la auditoría a nombre de B.

No da a nadie algo que A no pudiera dar, por eso no frena; pero hace que un cambio que da acceso quede
firmado por quien no lo decidió, justo lo que § 20 dice evitar, y contradice E26.

**Qué propongo:** que `RoleScreen` se anote con `registerWork({ pending: () => dirty, discard })`,
donde `discard` cierra la hoja de confirmar pendiente (`users.confirmed()`) y vuelve a la lista con
`navigate(listPath, { replace: true, force: true })`; con la misma persona (E25) sigue donde estaba.
Alternativa más amplia: `key={who.userId}` en el `Frame` de `App.tsx`, que descarta todo lo de la
persona anterior en cualquier módulo (pero rompe E25 si no se cuida). Una prueba de la pantalla: con
cambios sin guardar, entrar como otra persona deja la lista sin borrador y sin hoja; como la misma, el
borrador sigue. Media hora.

### 47 · El rechazo de una persona no dice cuál en la auditoría; las líneas de personas no dicen el rol (`roles/routes.ts:84`, `routes.ts:71`) — Mejora

- `users.rejected` anota `{ target: <id del rol>, reason }` pero no el `detail.userId` que ya tiene el
  rechazo. Darle un rol a alguien dado de baja (el primer paso para devolverle acceso, punto 45) queda
  como «`person-inactive` en el rol X», sin saber a quién se lo quisieron dar.
- Si un guardado solo cambia personas, no hay línea del rol (correcto, punto 40) y las de personas
  tienen `save`, `before` y `after` con nombres, pero no el `roleId`: el `save` no se puede juntar con
  nada que diga qué rol fue, y si dos roles se llamaron igual en distintos momentos no se distinguen.

**Qué propongo:** sumar `...outcome.detail` a la línea de `users.rejected` y `roleId` a cada línea
`user.roles-changed` que sale de `recordDone`. Diez minutos, con la prueba del punto 49.

### 48 · Un guardado escribe hasta 401 líneas de auditoría, cada una con su escritura a disco (`platform/storage/audit.ts:82`) — Mejora

Con `give` y `take` de 200 personas cada uno, un pedido deja una línea del rol y 400 de personas. El
registro las junta de a 100 (`batchSize`) pero `write` hace un `insert` suelto por línea, sin
transacción: en SQLite cada uno es su propia transacción, con su sincronización a disco, y corre
sincrónico en el hilo de Node. Quien tiene «Administrar roles» puede alternar dar y sacar el mismo rol a
200 personas (cambios de verdad, así el punto 40 no los frena) hasta 60 veces por minuto por sesión:
unas 24 000 escrituras a disco por minuto que frenan al servidor entero mientras tanto. No medí
cuánto tarda cada una en la máquina del local (depende del disco); el riesgo es de disponibilidad y lo
corre alguien de confianza, por eso es mejora. El mismo `write` sirve para todo el sistema.

**Qué propongo:** que `flush` escriba la tanda dentro de `BEGIN … COMMIT` (una sincronización por tanda)
con la sentencia preparada una sola vez. Cinco minutos, con una prueba de `audit.test.ts` que escriba
una tanda y la lea completa.

### 49 · Riesgos cubiertos sin la prueba que los intenta (`holding.test.ts`, `limits.test.ts`, `users-roles*.test.tsx`) — Mejora

El código hace lo correcto en todos estos casos (lo leí), pero ninguna prueba lo intenta:

| Riesgo (tabla de la revisión del diseño) | Qué falta |
|---|---|
| Confirmar al dar | Con la confirmación vieja: `take` de una persona real (la prueba usa `take: []`) y `give` de quien ya lo tiene no la piden |
| Sacarse a sí mismo y quedar sin quien administre | `take` del último que entró con el permiso da `last-administrator`; en `self` y en ese, con un `name` en el mismo pedido, el nombre no cambia |
| Lo que entra | `take` al crear (`POST /api/roles`) da `400` |
| Un pedido en camino | Lo mismo que `limits.test.ts` «seguridad 32», con `change` y `give` en vez de `create` |
| Lo que no cambia nada (40) | `roles_changed_by` no cambia al dar a quien ya lo tiene |
| La auditoría (45, 47) | Las líneas de un guardado llevan el mismo `save`; `person-inactive` deja `users.rejected` con su `userId` |
| La sesión que cambia (46) | Entrar como otra persona descarta el borrador |
| Privado (42) | Tocar «Deshacer» y elegir en «Darle este rol a…» no dejan pasos con nombre (`crash.ts`), y el buscador y los renglones llevan `data-private` |

Una hora, todas unitarias o de la pantalla.

### Lo demás, punto por punto

- **Entrar sin permiso:** las rutas siguen detrás de `sessions.require`, `roles.manage` y el límite de
  60 por minuto; nada nuevo.
- **Permisos y lo ajeno:** el permiso se mira de nuevo bajo el bloqueo (`lock.ts:91`); `give` sin
  confirmación se deshace aunque el nombre o los permisos hayan pasado (`holding.ts:45` dentro de la
  transacción; prueba «users-E62 … confirmar una sola vez»). Quien se quedaría sin roles, más de 50
  roles, sacarse lo suyo: rechazados con quién o qué permiso, con pruebas.
- **Lo que entra:** UUID, 200 por lista, sin repetidos ni el mismo id en las dos; todo cabe en 64 KB.
  Un UUID en mayúsculas pasa el contrato y `apart`, pero no coincide con la fila que trae la base y da
  `person-missing`: no sirve para saltar los controles. Las consultas nuevas de `writing.ts` van con
  parámetros (`sql` de Kysely), sin texto armado a mano.
- **La aplicación en el navegador:** buscar no pide nada al servidor ni pone lo escrito en la
  dirección; los nombres se muestran como texto (Preact escapa). «Crear el rol «…»» lleva lo buscado
  en `history.state` y como nombre del rol nuevo, sin `data-private`: si alguien buscó un correo que
  ningún rol tiene y tocó ese botón, el correo queda como título del rol. Es el nombre que eligió para
  un rol y no merece más que saberlo.
- **Datos personales:** nada nuevo sale del servidor; lo que se ve en la pantalla, en el punto 42.
- **Abuso:** el bloqueo se toma con un número fijo de consultas (cuatro para las personas); lo del
  disco, en el punto 48.
- **Sin conexión:** la pestaña queda `inert` sin conexión; nada nuevo.
- **Auditoría:** cada cambio de verdad deja su línea, con antes y después por nombre; los rechazos, una
  vez por minuto por motivo y persona. Lo que falta, en el punto 47.
- **El despliegue y las dependencias:** no cambian; `pnpm audit --prod` sin fallas.
