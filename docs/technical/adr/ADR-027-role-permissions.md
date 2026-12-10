# ADR-027: Los permisos de rol en el código, en lugar de las extensiones

**Estado:** aceptado

## Contexto

En esta etapa no hay extensiones: todo está instalado y cada extensión es un permiso de rol, o un
grupo de permisos (02 · R9; ADR-024, ADR-025). Los permisos que reemplazan a las extensiones son
permisos como cualquier otro, pero traen tres cosas nuevas:

- **Muchos más permisos, de muchos módulos,** con inclusiones que cruzan grupos («Ver la ganancia»
  incluye «Ver costos» y «Ver la deuda con proveedores», 02 · R7.1) y una inclusión que un módulo
  genérico no puede conocer: «Ver quién hizo qué» (Zócalo 05) incluye «Ver costos» (08).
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
  nombre, explicación, los que incluye y tres marcas: `superadmin` (solo del Superadministrador,
  Zócalo 02 · R7.4), `personal` (un «Para vos», 02 · R9.5) y `sensitive` (deja ver un importe que tapa
  el ojo, Zócalo 00 · R1.15).
- Una inclusión sobre un permiso de otro módulo la declara quien la necesita: el archivo de
  `price-lists` dice que «Ver quién hizo qué» incluye «Ver costos» (`extends`). El permiso genérico no
  lo sabe.
- **El catálogo** (`createPermissionCatalog`, genérico) junta las declaraciones, cierra las
  inclusiones (también las encadenadas) y falla al arrancar si un identificador se repite, si una
  inclusión nombra uno que no existe o si hay un ciclo. Lo arma la ferretería en
  `src/shared/assembly/permissions.ts` y lo reciben el servidor y la aplicación en su `main.ts`.
- **Los grupos y su orden** (Zócalo 02 · R7.1; 02 · R7.1 y E66) también se declaran: cada grupo con su
  nombre y su lugar, y la ferretería pone los suyos antes de Mejoras y errores.

**Cómo se pregunta por un permiso, siempre por su identificador:**

| Dónde | Cómo |
|---|---|
| Una ruta | `permissions.require(id)` o `permissions.requireAny([ids])` en sus pasos comunes, antes de la regla (ya existe `require`) |
| Una regla del servidor | Recibe `can(id)` de la ruta; no importa la plataforma. Lo que no se puede ver no se arma en la respuesta (por ejemplo, el costo sin «Ver costos») |
| Un tema del canal o un campo de la cabecera | Lo declara al registrarse, con el permiso que pide |
| Una opción del menú o una pestaña | `permission` o `anyOf` en su registro; sin él, no aparece (Zócalo 00 · R1.8) |
| Una parte de una pantalla | El modelo la expone como un dato (`showsCosts`, `canVoid`), calculado con `can(person, id)`; la vista nunca pregunta por un permiso |
| Una capa entera (un «Para vos») | La capa recibe del arranque una función `enabled()` que mira el permiso: el teclado con «Atajos de teclado», el espejo con «Espejo», las paletas y las demás preferencias con «Configuración completa» |

**El arranque de los roles,** cada vez que arranca el servidor, en una transacción (`users`):

1. Los permisos que el sistema todavía no conocía se le suman al Superadministrador, y al Administrador
   salvo los marcados `superadmin`; queda anotado en Quién hizo qué (Zócalo 02 · R7.4). Ya existe
   para el Administrador (`addNewPermissions`).
2. Cada rol recibe lo que incluyen sus permisos, aunque la inclusión sea más nueva que el rol (ya
   existe: `addIncluded`).
3. **Los roles fijos** se crean una sola vez, si faltan, buscándolos por su clave y no por su nombre
   (se pueden renombrar): `superadmin` y `admin` son de `users`; `seller` (Vendedor, con los permisos
   de 02 · R8.2) lo registra la ferretería en `src/shared/assembly/roles.ts`. Después, un rol fijo se
   cambia como cualquiera (02 · R9.2); el arranque no lo vuelve a sembrar.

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
- Un permiso que pide una pantalla con cualquiera de varios (Caja con «Mover dinero de la caja», «Ver
  los cierres de caja» o «Cerrar la caja», 14 · R1) es un `anyOf`, en el menú y en la ruta.
- «Sin permiso» nombra el primero que falta de un `anyOf`, con quién lo tiene.
- Cuando vuelva la tienda (18), una extensión es un grupo de permisos de este catálogo (ADR-025).
