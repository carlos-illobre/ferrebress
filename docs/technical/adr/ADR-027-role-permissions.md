# ADR-027: Los permisos de rol en el código, en lugar de las extensiones

**Estado:** aceptado

## Contexto

En esta etapa no hay extensiones: todo está instalado y cada extensión es un permiso de rol, o un
grupo de permisos (02 · R9; ADR-024, ADR-025). Los permisos que reemplazan a las extensiones son
permisos como cualquier otro, pero traen tres cosas nuevas:

- **Muchos más permisos, de muchos módulos,** con inclusiones que cruzan grupos («Ver la ganancia»
  incluye «Ver costos» y «Ver la deuda con proveedores», 02 · R7.1), y condiciones de más de un
  permiso: Conteos se ve con «Conteos» y, además, «Contar stock» o «Ajustar stock» (16 · R1.3, R10.1).
- **Los «Para vos»** (Configuración completa, Espejo y Atajos de teclado, 02 · R9.5): prenden una capa
  entera de la aplicación (el teclado, el espejo, las paletas) para quien los tiene, y lo que la
  persona eligió vuelve si se los dan de nuevo.
- **Tres roles fijos:** Superadministrador y Administrador (Zócalo 02 · R7.4) y Vendedor (02 · R8.2),
  con permisos que solo tiene el Superadministrador («Cambiar la clave de la IA», «Cargar el
  certificado de ARCA»).

Hoy la lista de permisos es una sola, en `src/shared/contracts/permissions.ts`, y mezcla los genéricos
con los de la ferretería (rompe «Lo genérico y lo de la ferretería»); solo existe el rol Administrador.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Cada módulo declara sus permisos; el catálogo se arma al armar la aplicación** | Lo genérico no nombra a la ferretería; un módulo nuevo suma un archivo; las inclusiones de la ferretería sobre un permiso genérico se declaran del lado de la ferretería | Los identificadores de los genéricos dejan de ser un tipo cerrado para el código genérico: lo valida el catálogo al arrancar |
| Una sola lista, como hoy | Un solo archivo; el tipo de los identificadores es cerrado | Lo genérico importa lo de la ferretería; `pnpm imports` lo rechaza (T152) |
| Banderas de extensión aparte de los permisos | Se parece a la tienda que vendrá | Dos mecanismos para lo mismo; 02 · R9 dice que son permisos |

## Decisión

**El catálogo de permisos se arma con lo que declara cada módulo:**

- Cada módulo declara los suyos en `src/shared/contracts/permissions/<module>.ts`: identificador, grupo,
  nombre, explicación, los que incluye y dos marcas: `superadmin` (solo del Superadministrador,
  Zócalo 02 · R7.4) y `personal` (un «Para vos», 02 · R9.5). El ojo no depende de los permisos: está
  siempre para quien entró, porque todos ven algún importe sensible (13 · R1.3).
- Una inclusión sobre un permiso de otro módulo la declara quien la necesita (`extends`). Hoy no hay
  ninguna: «Ver quién hizo qué» no incluye «Ver costos» ni otro permiso de ver (05 · R3.1, R3.2).
  Cada acción muestra sus importes solo a quien tiene el permiso de la pantalla de donde viene, con una
  sola forma para todos los módulos: `shownWith` en cada campo con importe del grupo de la auditoría
  del módulo; sin el permiso, el servidor no manda el valor y la vista pone «$ •••». El código de hoy
  todavía incluye «Ver costos» en «Ver quién hizo qué» (el `extends` de `src/shared/assembly/permissions.ts`):
  se saca en E1a.
- **El catálogo** (`createPermissionCatalog`, genérico) junta las declaraciones, cierra las
  inclusiones (también las encadenadas) y falla al arrancar si un identificador se repite, si una
  inclusión nombra uno que no existe, si hay un ciclo o **si un permiso sin `superadmin` incluye,
  directo o encadenado, uno con `superadmin`**. Lo arma la ferretería en
  `src/shared/assembly/permissions.ts` y lo reciben el servidor y la aplicación en su `main.ts`.
- **Una prueba fija el catálogo cerrado** (cada permiso con todo lo que incluye) contra la tabla de la
  arquitectura: un `extends` o una inclusión nueva cambia la tabla y se ve en el commit y en la
  revisión, aunque el módulo dueño del permiso no se haya tocado.
- **Los grupos y su orden** (Zócalo 02 · R7.1; 02 · R7.1 y E66) también se declaran: cada grupo con su
  nombre y su lugar, y la ferretería pone los suyos antes de Mejoras y errores.

**Lo que pide permisos se escribe con una sola forma, `Need`:** un identificador, o
`{ all?: PermissionId[]; any?: PermissionId[] }` (todos los de `all` y, si hay `any`, alguno). La usan
el menú, las rutas, los temas, los registros y los modelos; «Sin permiso» nombra el primero de `all`
que falta o, si están todos, el primero de `any`.

**Cómo se pregunta:**

| Dónde | Cómo |
|---|---|
| Una ruta | `permissions.require(need)` en sus pasos comunes, antes de la regla |
| Una regla del servidor | Recibe `can` de la ruta; no importa la plataforma. Lo que no se puede ver no se arma en la respuesta (por ejemplo, el costo sin «Ver costos») |
| Un tema del canal o un campo de la cabecera | Su `need` al registrarse: el canal lo mira al suscribirse y lo vuelve a mirar con cada `users.permissions-changed`, en todos los temas; un tema que solo pide la sesión lo dice (`need: 'session'`) |
| Un registro que saca datos (documentos, funciones para una IA conectada, lugares de otra pantalla) | Su `need`; el genérico lo mira antes de usarlo |
| Una opción del menú o una pestaña | `need` en su registro; sin él, no aparece (Zócalo 00 · R1.8) |
| Una parte de una pantalla | El modelo la expone como un dato (`showsCosts`, `canVoid`), calculado con `can(person, id)`; la vista nunca pregunta por un permiso |
| Una capa entera (un «Para vos») | La capa recibe del arranque una función `enabled()` que mira el permiso: el teclado con «Atajos de teclado», el espejo con «Espejo», las paletas y las demás preferencias con «Configuración completa» |

**El arranque de los roles,** cada vez que arranca el servidor, en una transacción (`users`). Los
roles fijos se buscan **por su clave** (`superadmin`, `admin`, `seller`), no por la marca `system` ni
por su nombre (se pueden renombrar). Hoy `addNewPermissions` suma lo nuevo a todo rol `system` sin
mirar marcas y `addIncluded` no anota nada: los dos cambian así:

1. Los permisos que el sistema todavía no conocía se le suman al Superadministrador, y al Administrador
   salvo los marcados `superadmin`; a Vendedor y a los demás, nada. Queda anotado en Quién hizo qué
   (Zócalo 02 · R7.4).
2. Cada rol recibe lo que incluyen sus permisos, aunque la inclusión sea más nueva que el rol; lo que
   suma a cada rol queda anotado igual que lo del paso 1.
3. **Se sacan los permisos `superadmin` de todo rol que no sea el Superadministrador**, y se anota. Es
   la única vez que el arranque saca un permiso, y la pide la regla («es el único que los tiene»,
   Zócalo 02 · R7.4): así un error de una versión se corrige solo en la siguiente.
4. **Los roles fijos** que faltan se crean una sola vez: `superadmin` y `admin` son de `users`; `seller`
   (Vendedor, con los permisos de 02 · R8.2) lo registra la ferretería en `src/shared/assembly/roles.ts`.
   Después, un rol fijo se cambia como cualquiera (02 · R9.2); el arranque no lo vuelve a sembrar.

**Los permisos `superadmin` se controlan sobre lo cerrado** (Zócalo 02 · R7.14): al guardar un rol, el
servidor mira lo tildado más lo que incluye, también al duplicar el Superadministrador y al darle a
alguien un rol que, cerrado, tiene uno de esos permisos. Una prueba intenta cada camino: una inclusión,
el arranque y un rol duplicado. El Superadministrador lo recibe el primer Administrador, el que carga
el comando de arranque cuando no hay nadie; nunca un correo del `.env`.

**Sacar un permiso no borra nada** (02 · R9.6): el permiso decide quién ve y usa pantallas y acciones;
ningún dato se borra ni se esconde en la base al sacarlo. Lo que es del negocio entero (lo que hace el
servidor solo, los ajustes, los datos que quedaron) corre igual para todos (02 · R9.3). Lo que eligió
una persona con un «Para vos» (sus colores, sus teclas, el nombre del dispositivo) queda guardado y no
se usa: vale el de arranque (Zócalo 04 · R12.2) hasta que el permiso vuelve. La regla, en una función:
`effective(chosen, granted, initial)`.

## Consecuencias

- `src/shared/contracts/permissions.ts` se parte por módulo y el catálogo se arma en
  `src/shared/assembly/` (T152). El tipo `PermissionId` de la ferretería sigue siendo cerrado; el
  código genérico usa el tipo abierto y el catálogo lo valida.
- La aplicación recibe los permisos de la persona ya cerrados (con lo incluido), como hoy, y la huella
  de la cabecera avisa cuando cambian (Zócalo 02 · R7.8).
- Una pantalla que se abre con cualquiera de varios permisos (Caja con «Mover dinero de la caja», «Ver
  los cierres de caja» o «Cerrar la caja», 14 · R1) es un `{ any }`; una parte que pedía dos
  extensiones (02 · R9.3), como buscar con una foto (07 · R17.3), un `{ all }`.
- La paleta que se pinta antes de saber quién entró lee del dispositivo si la última persona tenía
  «Configuración completa»: es estética, no un control de seguridad.
- Cuando vuelva la tienda (18), una extensión es un grupo de permisos de este catálogo (ADR-025).
