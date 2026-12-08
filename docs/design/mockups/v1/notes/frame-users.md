# Notas del bloque «marco y usuarios» (v1, computadora)

Pantallas hechas: `users` (con el diálogo `person-roles`), `roles` y `device-settings` (con
`my-devices` y `offline-settings` adentro). Cada una tiene su `screenshot.png` en su carpeta.

**Para que se pueda navegar**, `desktop/ready.js` tiene que sumar `users`, `roles` y
`device-settings` (no lo toqué porque lo editan otros diseñadores).

Lo que quedó afuera:

- **00:** todo lo de este bloque ya estaba hecho; el manual está fuera de la etapa 2.
- **03 `photo-request`:** vive dentro de `product-detail`, que no es de este bloque.
- **04 `install-prompt`:** es solo del celular.

## Lo que Carlos tiene que mirar

### `users` (Usuarios)

- La lista a la izquierda (Vos, activas y de baja, con buscador `Alt B`, filtros y rol `Alt R`) y
  la ficha de la persona a la derecha: roles, sesiones abiertas y celulares con huella.
- **Autorizar a alguien** (`Alt A`): primero el correo, el nombre es opcional y los roles empiezan
  sin marcar. Avisa si el correo está mal escrito o ya existe (sin importar mayúsculas).
- **Se perdió un celular** (`Alt S`): se elige la persona y el celular, se ve qué se va a cortar y
  `Alt C` corta; queda un comprobante en rojo.
- **Cambiar los roles** (`Alt L`, diálogo `person-roles`): muestra qué suma y qué pierde la persona
  con el cambio; guarda con `Alt G`. No deja dejarla sin roles ni sacarse a uno mismo el permiso
  de administrar personas o roles.
- Dar de baja pide confirmar (botón rojo lleno); dar de alta y dar acceso piden «Confirmá que sos
  vos» con Google, que vale 5 minutos.
- Borrar solo existe para quien todavía no entró, y no pide confirmación.
- Estados (en la dirección): `?as=no-roles`, `?as=no-cut`, `?as=view-only`, `?as=super` (Héctor),
  `?fresh=yes` (ya confirmó que es él), `?race=yes` (otro cambió la persona a la vez),
  `?lost=yes` (perdió el permiso mientras miraba: aviso y cuenta de 5 segundos),
  `?persona=seller`. Todos se cambian también desde el panel «Estados».

### `roles` (Roles)

- La lista: el buscador encuentra por nombre, descripción, permiso o persona y dice por qué
  apareció cada rol. Si no hay ninguno, ofrece crear el rol con ese nombre.
- El rol (`?role=<id>` o `?role=new`): 1 Información, 2 Asignar permisos (por grupos; un permiso que
  incluye a otro lo marca y lo traba, «Lo incluye…»), 3 Quiénes lo tienen. A la derecha, la vista
  previa como la ve quien asigna roles, con lo que cambió sin guardar.
- Guardar (`Alt G`) se habilita con un cambio. Si algo no se puede guardar, lo dice todo junto en
  «No se guardó nada». Si se va con cambios sin guardar, pregunta si los descarta.
- Superadministrador y Administrador no se borran; el Superadministrador es de solo lectura para
  quien no lo tiene.
- Estados: `?as=no-roles`, `?as=super` (Héctor), `?role=superadmin`, `?role=new`, `?fresh=yes`.

### `device-settings` (Configuración)

- Arriba, «Así la tenés»: cómo está configurada en una línea, y «Volver a como viene» (`Alt V`) solo
  si algo cambió. Todo vale para esa persona en esa computadora.
- **Esta computadora:** nombre (`Alt N`), animaciones (`Alt A`), formato de la hora (`Alt H`
  alterna), instalar (`Alt I`) y trabajar sin conexión (`Alt T`, `offline-settings`) con lo que
  ocupa, de cuándo es la copia, qué queda sin mandar y hasta cuándo sirve.
- **Lo tuyo en otros dispositivos** (`my-devices`): sesiones y huellas por dispositivo, «Cerrar
  todas» (`Alt C`) y «Se me perdió», que al apuntarlo marca en rojo lo que se va a cortar.
- Sin conexión, esa parte queda gris con «Reintentar» (`Alt R`); no se recarga sola.
- Estados: `?offopt=off|downloading|on|old|nospace`, `?install=can|installed|none`,
  `?system=reduce` (el sistema pide menos movimiento), `?conn=offline`, `?persona=seller`.

## Reglas que parecen malas para el diseño

- **Las pestañas de Usuarios usan todas el permiso «users» en el kit.** La pestaña Roles se esconde
  desde la pantalla a quien no administra roles; convendría que el kit acepte un permiso por pestaña.
- **Las preferencias de animaciones y formato de la hora valen para toda la aplicación**, pero el
  kit no las lee: acá solo cambian esta pantalla. Las tendría que aplicar el marco.
- **«Solo el primer grupo desplegado» en el rol**, tomado al pie de la letra: para revisar un rol
  hay que abrir grupo por grupo. Sería mejor abrir los grupos que tienen algún permiso marcado.
- **Héctor (el único superadministrador) y R7.11:** si se le cortan las sesiones o se le da de baja,
  nadie más puede dar la clave de la IA ni el certificado. Se muestra un aviso, pero la regla no dice
  si se impide.
- **El Superadministrador como solo lectura** para quien no lo tiene es una interpretación; la regla
  solo dice que sus dos permisos los da quien los tiene.
- **Borrar a alguien que nunca entró no tiene Deshacer** ni confirmación; un error obliga a
  autorizarlo de nuevo.
- **Cambiar el nombre a alguien con más permisos que uno** está permitido por la regla; quizás
  debería pedir lo mismo que cambiarle los roles.
- **El rol Cajero no tiene descripción** (es opcional): en la lista queda «Sin descripción» y se ve
  peor que el resto. Conviene pedirla siempre.
- **La pregunta de los datos móviles** para ponerse al día no tiene sentido en la computadora; se
  muestra solo como el botón «Ponerla al día con datos».
- **Las letras de los atajos:** `Alt L` para los roles (la R es del filtro de roles) y `Alt H` que
  alterna el formato de la hora en lugar de dos teclas.

## Piezas que agregué (fuera del kit, en la carpeta de la pantalla)

- `users/people.js`: los datos compartidos de las tres pantallas (grupos y permisos, roles,
  personas, quién mira con `?as=`), el diálogo «Confirmá que sos vos» y un envoltorio que limpia la
  marca al abrir un diálogo (para que `Enter` no actúe sobre lo que quedó atrás). Agrega íconos de
  Lucide a `window.ICONS`: shield-check, key-round, mail, laptop, hard-drive, app-window y scissors.
- `users/users.css`, que usan las tres: `.tile` (ícono en cuadro), `.pill.sm`, `.avatar.xs/.lg/.off`
  y `.avatars`, `.role-opt` (el rol como opción elegible, también en la vista previa),
  `.receipt` (comprobante rojo de lo cortado) y `.btn-danger.strong` (rojo lleno para confirmar algo
  que no se deshace).
- `device-settings/device-settings.css`: `body.motion-off`, que apaga las animaciones salvo la marca
  de espera y la barra de avance.
- Las preferencias de la computadora se guardan en el navegador (`fb-v1-prefs-<persona>`).
