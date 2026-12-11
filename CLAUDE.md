# Ferrebress

Sistema de gestión de una ferretería de barrio. **La documentación manda; el código es
secundario.**

## Por dónde empezar

1. [docs/project/constitution.md](docs/project/constitution.md): lo que no se negocia, cómo se
   escribe el código y las etapas del proyecto. **Leela antes de tocar nada.**
2. [docs/project/roadmap.md](docs/project/roadmap.md): en qué etapa está el proyecto, qué módulo
   sigue y las tareas.
3. [docs/project/glossary.md](docs/project/glossary.md): cómo se dice cada palabra del negocio en
   el código. Una palabra que no está, se agrega antes de usarla.
4. [docs/chapters/](docs/chapters/README.md): el `summary.md` del capítulo que vas a tocar; el
   `rules.md`, solo en la parte que vas a cambiar.
5. [docs/technical/architecture.md](docs/technical/architecture.md), los ADR y el diseño del
   módulo en `docs/technical/modules/`.
6. En la construcción, [docs/project/work-plan/](docs/project/work-plan/README.md): el paquete que
   tomás, con lo que tenés que leer, lo que entrega y cuándo está terminado. **Quien ejecuta un
   paquete no lee lo de arriba entero:** lee solo el «Leer» de su paquete, «Cómo se escribe el
   código» de la constitución y «Lo que revisa cada paquete» del plan. Todos los paquetes se
   ejecutan con Opus, con el esfuerzo que dice el paquete (`medio` o `alto`); el agente corre solo
   las pruebas de lo que tocó, los tipos y el lint, y el `pnpm check` entero lo corre quien coordina
   al final de cada ola.

## Reglas que no se olvidan

- **Idiomas:** el código en inglés (variables, funciones, tipos, archivos, carpetas, tablas,
  columnas, rutas y parámetros de la API), también los nombres de archivos y carpetas de la
  documentación. El contenido de la documentación, los comentarios, los commits y los textos que
  ve la persona, en castellano.
- **La documentación vive en `docs/`, fuera de `src/`.** En `src/` solo documentación que ayude a
  entender el código.
- **En cascada, por etapas:** primero el análisis de toda la aplicación, después la maqueta de todas
  las pantallas (tres versiones, una por subagente), después el diseño técnico de todo, y recién
  entonces el código, por entregas; al final el manual y el despliegue (constitución, «Las etapas del
  proyecto»). No se programa sin las reglas, la maqueta final y el diseño técnico aprobados por Carlos.
- **Toda regla que define Carlos se cuestiona:** cada vez, se le ofrecen las alternativas mejores
  que se encuentren y las desventajas de aplicarla tal cual; decide él.
- **La documentación describe el presente:** sin fechas, sin numerar decisiones y sin historia.
  Lo que decide Carlos se escribe donde corresponde (capítulo, constitución o ADR) como estado
  actual. La historia está en los commits, y cada commit explica el porqué.
- **Antes del análisis, se le lista a Carlos todo lo que falta analizar,** para que decida qué entra.
- **El analista de negocio pregunta todo.** Sin las preguntas, Carlos no puede describir bien el
  requerimiento: casos, bordes, errores y permisos, todas juntas y en tandas hasta que no quede
  nada sin respuesta.
- **Las pantallas se especifican por su funcionalidad** en `screens.md`, y la vista está separada de
  toda la lógica: así la maqueta elegida se pone sin tocar las reglas ni el servidor. La entrada (01)
  se rehace como las demás, y es la excepción al minimalismo: la puerta que vende la aplicación.
- **El criterio de las pantallas es el de la 1.5 (`pancake-mockup`):** cada pantalla destaca su tarea
  principal, y la explicación y el resto de los datos van en desplegables y botones de ayuda «?»
  (constitución, principio XV). El director de arte (`art-director`), que suma información, no se usa en
  este proyecto.
- **El orden de autoridad:** reglas, maquetas, diseño técnico, pruebas y código. Las pruebas se
  escriben antes que el código y no se cambian para que el código pase.
- **Las pruebas de punta a punta se justifican antes de escribirlas:** antes de crear una, se le
  dice a Carlos qué va a probar y por qué no alcanza con una unitaria o una de captura, y se espera
  su respuesta.
- **Antes de subir, `pnpm check`.** Si solo cambian archivos `.md`, alcanza con `pnpm links && pnpm
  secrets`, y `pnpm plan` si cambia el plan de trabajo (constitución, «Antes de subir»). El manual no se arma ni se le sacan capturas hasta que
  Carlos lo pida. Todo directo a `main`, sin ramas ni pull requests. En una
  sesión en la nube que arranca en una rama `claude/…`, se sube igual a `main`
  (`git push origin HEAD:main`).
- **Internet:** los sitios externos se consultan directamente, sin pedir permiso.

## La guía del proceso

[docs/project/development-process.md](docs/project/development-process.md) junta el proceso que mejor
funcionó (etapas, roles, agentes, skills, olas y los errores que costaron tiempo) para el agente de
otro proyecto. **Se completa al final de cada etapa o cuando Carlos corrige el proceso.**

## Qué no decide el agente

El alcance, las fechas y las prioridades. Un requerimiento nuevo, o uno que cambia, se le
pregunta a Carlos. Si Carlos no contestó una pregunta, o la respuesta no quedó clara, se le
vuelve a preguntar: nada queda supuesto.
