# El proceso de desarrollo que mejor funcionó

Una guía para el agente que arranque **otro proyecto** con Carlos. Junta lo que, después de muchas
idas y vueltas en Ferrebress, dio mejores resultados: las etapas, los roles, los agentes, las skills y
cómo se coordinan, más los errores que costaron tiempo. Leela entera antes de empezar y adaptá los
nombres al proyecto nuevo. Se completa al final de cada etapa con lo que se aprenda.

## 1. Lo que no se negocia

- **Primero se decide todo, después se programa.** El análisis completo (todas las reglas, todas las
  pantallas), la maqueta de todas las pantallas y el diseño técnico, cada uno aprobado por Carlos, antes
  de la primera línea de código. Lo que se programa sin eso se rehace.
- **Todo el análisis vive en el repositorio del proyecto.** Ninguna regla se cita de otro repositorio,
  de otro proyecto o de un documento de afuera: si el proyecto la usa, está escrita en su capítulo.
  Aunque se piense reutilizar algo en el futuro, el proyecto se construye como si fuera el único
  (un monolito); separar lo genérico se hace después, módulo por módulo, cuando otro proyecto lo pida.
- **La documentación manda y describe el presente.** Sin fechas, sin historia, sin numerar decisiones;
  la historia está en los commits, y cada commit explica el porqué. El orden de autoridad: reglas,
  maqueta, diseño técnico, pruebas y código.
- **Lo que Carlos ordena se escribe con sus palabras** en el documento que manda (la constitución o el
  capítulo), y se le muestra el texto antes de seguir. Si lo que se escribe no dice literalmente lo que
  él dijo, se le pregunta.
- **Lo que Carlos pide eliminar no deja rastro:** ni en la documentación, ni en el código, ni en
  pruebas, controles o comentarios. La solución nunca depende de lo que se elimina.
- **El agente no decide alcance, fechas ni prioridades,** ni lo que las reglas no dicen.

## 2. Cómo hablarle a Carlos

- En castellano rioplatense, simple, sin jerga técnica innecesaria; también los informes cortos y los
  avisos.
- **Preguntas con opciones a/b y la recomendada primero,** con lo que gana y lo que pierde cada una;
  todas las de un tema juntas, en tandas, hasta que no quede nada sin responder.
- **Toda regla que él define se cuestiona:** se le ofrecen alternativas mejores y las desventajas de
  aplicarla tal cual; decide él. Si una respuesta no quedó clara, se le vuelve a preguntar.
- Si descarta una pregunta, no se insiste: se anota como pendiente y se sigue.
- **Una vez que autorizó seguir, no se espera su confirmación;** se le escribe solo cuando hay algo que
  decidir o algo para ver. Lo que se puede ver se muestra con capturas, no con descripciones.

## 3. La documentación

- **Un capítulo por tema del negocio** (`docs/chapters/NN-tema/`), con tres archivos:
  `summary.md` (una página, lo primero que se lee), `rules.md` (las reglas numeradas `R1.1` y sus
  escenarios `E01` en forma *dado / cuando / entonces*, con errores, bordes y seguridad) y `screens.md`
  (cada pantalla por su funcionalidad, no por su aspecto: qué muestra, qué hace cada rol, en el celular).
- Una constitución (`docs/project/constitution.md`) con los principios, cómo se escribe el código y las
  etapas; un glosario de cómo se dice cada palabra del negocio en el código; ADR para cada decisión
  técnica; el diseño técnico por módulo; un plan del proyecto (`roadmap.md`) con las tareas
  `[carlos]` / `[agente]`; el plan de trabajo por paquetes (`work-plan/`).
- Idiomas: el código, los nombres de archivos y carpetas, en inglés; el contenido de la documentación,
  los comentarios, los commits y los textos que ve la persona, en castellano.
- Lo que ve cada rol lo deciden **los roles y los permisos** que habilita el administrador; no hay
  pantallas armadas por perfil.

## 4. Las etapas

| Etapa | Rol (quién) | Qué deja | Aprueba Carlos |
|---|---|---|---|
| 0. Alcance | El agente principal | La lista de todo lo que falta analizar, para que Carlos elija qué entra | Sí |
| 1. Análisis | Analista de negocio (el agente principal, que es quien habla con Carlos) | Los capítulos completos. Pregunta **todo**: cada caso, borde, error, permiso y lo que cruza capítulos | Sí, capítulo por capítulo |
| 1b. Revisión del análisis | Subagente con el contexto limpio | Lo que no cierra entre capítulos: contradicciones, datos sin dueño, pantallas o permisos que faltan | Sí: cierra el análisis |
| 2. Maqueta | Diseñador con la skill `pancake-mockup` | La maqueta HTML de **todas** las pantallas, computadora y celular, con el criterio de § 5 | Sí |
| 2b. Maqueta final | Agente `mockup-builder` | La maqueta revisada pantalla por pantalla contra las reglas, corregida en su lugar, con su `changes.md` | Sí |
| 3. Diseño técnico | Arquitecto | Entidades, API, eventos, permisos, la lógica de cada pantalla separada de su vista, la sección «Seguridad», ADR | — |
| 3b. Performance | Subagente | Las metas de cada pantalla: consultas, bytes y milisegundos | — |
| 3c. Revisiones del diseño | Agentes `design-reviewer` y `security-reviewer` | Puntos débiles y riesgos, cada uno en su archivo | — |
| 3d. Diseño final | Arquitecto | El diseño corregido con las revisiones | Sí |
| 3e. Plan de trabajo | Jefe de proyecto | Paquetes de una sesión cada uno, con dependencias, olas y ruta crítica (§ 7) | Sí |
| 4. Construcción | Desarrolladores, un subagente por paquete, en olas (§ 8) | El código, con sus pruebas | — |
| 4b. Revisión de la entrega | Agentes `code-reviewer` y `security-reviewer` | Lo que no cumple las reglas, la maqueta o el diseño, y cómo atacarlo | — |
| 4c. Prueba | Carlos, en el ambiente de pruebas | Lo que no anda vuelve al desarrollador | Sí: cierra la entrega |

**Lo que costó tiempo y conviene saltear:** en Ferrebress se hicieron tres versiones completas de la
maqueta con criterios distintos (clásica, corporativa y artística) y una cuarta minimalista; ganó la
minimalista. En un proyecto nuevo se arranca directo con `pancake-mockup`, y si Carlos tiene una
referencia visual propio (un diseño suyo en Figma, por ejemplo), se parte de ella.

## 5. El criterio de las pantallas

- **Cada pantalla destaca su tarea principal** (una sola acción fuerte); la explicación y el resto de
  los datos van en desplegables y botones de ayuda «?», o más chicos y en un color secundario. Lo que una
  regla obliga a mostrar se muestra, plegado o corto. La única excepción es la pantalla de entrada, que
  vende la aplicación. Es el criterio de la skill `pancake-mockup`, escrito también en la constitución.
- **No se usa un director de arte** que sume información a la pantalla.
- **El código toma la maqueta, en este orden:** la maqueta no se toca; su HTML y su CSS se copian una vez a la
  aplicación y esa copia es el código. Un análisis de todas las pantallas encuentra lo que tienen en común;
  cada pieza común es un componente que dibuja el HTML de la maqueta con sus clases y sus reglas; recién
  después cada pantalla se arma con esos componentes y se conecta al servidor. Limpiar y partir la copia no
  cambia cómo se ve. Si una regla o una prueba choca con la maqueta, se le pregunta a Carlos.
- **Consistencia:** celular y computadora con las mismas reglas, la misma paleta y los mismos textos
  (largos en la computadora, resumidos en el celular); un color con significado es siempre el mismo.
- **La vista está separada de toda la lógica:** la pantalla tiene un modelo que decide y una vista que
  solo dibuja, así la maqueta elegida se pone o se cambia sin tocar reglas ni servidor.
- **Los colores cumplen contraste** (4,5:1 para el texto) en todas las paletas y modos, medido por una
  prueba.

## 6. Agentes y skills

| Agente o skill | Para qué | Cuándo |
|---|---|---|
| `pancake-mockup` (skill) | Maquetas HTML minimalistas, computadora y celular, claro y oscuro, paletas | Etapa 2 y todo cambio de pantalla |
| `mockup-builder` | Revisa la maqueta elegida contra las reglas y la corrige en su lugar | Etapa 2b y cambios de interfaz |
| `design-reviewer` | Revisión independiente del diseño técnico | Etapa 3c |
| `security-reviewer` | Revisión como atacante del diseño y del código | Etapas 3c y 4b |
| `code-reviewer` | Revisión independiente del código de cada ola y de cada entrega | Al final de cada ola y en la etapa 4b |
| Desarrollador (subagente sin archivo propio) | Uno o varios paquetes del plan, con el mensaje común de § 8 | Etapa 4 |
| Corrector (subagente) | Arregla todo lo que encontraron el control entero y la revisión, menos lo que decide Carlos | Al final de cada ola |

- **Todos los subagentes con el mismo modelo (el mejor disponible);** lo que cambia es el esfuerzo:
  `alto` para lo difícil o caro de hacer mal (dinero, permisos, seguridad, sin conexión, concurrencia,
  código común, cierres y revisiones), `medio` para lo demás.
- Cada subagente recibe su encargo con **rol, contexto, objetivo y entregables**, y lee solo lo que
  necesita.

## 7. El plan de trabajo

- Cada entrega se parte en **paquetes que un agente hace en una sola sesión**. Cada paquete dice:
  diseño, de qué depende, ola, **código común** que toma (con dueño único mientras dure), esfuerzo,
  «Leer» (el índice exacto de lo que se lee, nada más), «Entrega», «Terminado cuando» (los escenarios
  por número) y «Ojo».
- **Antes de aprobar el plan, se comprueba que cada paquete toma todo lo que tiene que tocar** para
  cumplir su «Terminado cuando»; un paquete mal cortado se descubre tarde y frena la ola.
- **Antes de la primera ola, se comprueba que cada regla y escenario que nombra el plan existe,
  aprobado, en un capítulo del proyecto.**
- Un control automático (`pnpm plan`) valida la tabla, las dependencias (hacia atrás, sin ciclos), las
  olas y el esfuerzo, y calcula la ruta crítica. Lo que depende de algo que todavía no hay (una clave de
  un servicio pago, por ejemplo) va al final.

## 8. La construcción, por olas

El agente principal coordina; no programa los paquetes. Cada ola:

1. Lanza un subagente por paquete (o uno para varios paquetes del mismo tema, con un commit por
   paquete), cada uno en su **worktree**. El mensaje es corto y apunta a un archivo común con las
   instrucciones (ver abajo): lo común primero, lo propio del paquete al final.
2. Cuando terminan, borra los worktrees (solo después de comprobar que su rama ya está en la principal).
3. Corre **el control entero** (`pnpm check`) una vez, y si se corta en un paso, corre los demás por
   separado para tener la lista completa.
4. Un `code-reviewer` independiente revisa la ola y deja su archivo, con los puntos Bloquea / Corregir /
   Mejora y una sección «Lo que decide Carlos».
5. Un corrector arregla todo lo que no es de Carlos; a Carlos se le pregunta lo suyo, con opciones, y la
   respuesta se le pasa al corrector.
6. La rama principal queda en verde (el CI corre el mismo control y es lo que despliega) antes de la
   ola siguiente.

**El mensaje común de los desarrolladores** (un archivo que todos leen) dice, en este orden:
preparar el worktree; tomar el paquete (estado «En curso», commit y subir antes de tocar nada; en un
rebase nunca pisar el estado de otros paquetes); leer solo lo que dice el paquete; **primero las
pruebas**, una por escenario, fallando; una prueba prueba lo que dice su nombre; tocar solo el código
común que el paquete toma; lo que las reglas no dicen no lo decide el agente, lo anota; la vista copia
la maqueta final, y lo que falta se suma con el criterio de § 5; controles acotados (las pruebas de lo
que tocó, tipos, lint y los controles rápidos), cobertura del 100 % y sin código muerto; cerrar el
paquete; commit en castellano con el porqué; **informe de cinco líneas como máximo.**

**Lo que ahorra tokens:** un solo archivo de instrucciones para todos los desarrolladores; cada agente
corre solo lo suyo y el control entero lo corre el coordinador una vez por ola; salidas de comandos en
silencio; informes cortos.

**Lo que hay que tener en cuenta:** muchos agentes a la vez cargan la máquina y algunas pruebas fallan
por tiempo; una prueba ajena que falla se corre sola antes de tocar nada. El límite de uso del modelo
corta a los agentes a mitad de camino: se los retoma con un mensaje cuando se renueva, y siguen desde
donde quedaron.

## 9. Los controles automáticos

Todo lo que se puede medir lo controla `pnpm check`, que corre en cada subida y en el CI antes de
desplegar: tipos, lint y formato, capas (lo que una vista puede importar, que la vista no tenga lógica),
código repetido, secretos, dependencias vulnerables, tamaño máximo de archivos y funciones, comentario
de cabecera en cada archivo, enlaces de la documentación, el plan de trabajo, todas las pruebas con
cobertura del 100 % y las capturas de las pantallas. Las pruebas de punta a punta se justifican ante
Carlos antes de escribirlas.

## 10. Errores que costaron tiempo

- Escribir en la constitución algo distinto de lo que Carlos ordenó, y construir cinco olas encima.
- Empezar a programar con reglas citadas de otro repositorio en lugar de escritas en el propio.
- Proponer, para no repetir un error, un control que dejaba en el repositorio lo que se quería sacar.
- Tener dos criterios de diseño de pantalla sin escribir cuál manda.
- Subagentes que decidieron textos, umbrales o comportamientos que las reglas no decían.
- Paquetes que no tomaban todo el código que necesitaban.
- Pruebas que nombraban escenarios que no comprobaban.
- Contestarle a Carlos en inglés.
- Dar por terminados paquetes de pantallas porque pasaban las pruebas de las reglas, sin compararlos con
  la maqueta: la pantalla programada no se parecía a la maqueta (faltaban piezas y la letra era otra).
- Reescribir de memoria el CSS y las piezas de la maqueta en lugar de tomarlos tal cual: miles de líneas
  propias que no se parecían, y una prueba de fidelidad que solo habría medido la diferencia.
- Pruebas escritas sobre la forma de una vista (sus pestañas, clases y letras) en lugar de sobre la
  regla: después impiden seguir la maqueta de otra vista.
