# Plan de trabajo de la construcción

Cómo se construye Ferrebress entero (etapa 4 de la [constitución](../constitution.md)): los hitos, las
entregas, los paquetes de trabajo de cada una y de qué depende cada paquete. Lo arma el jefe de
proyecto a partir del diseño técnico aprobado, y lo ejecutan los agentes, de a un paquete por sesión.

El plan no repite las reglas ni el diseño: dice **qué se hace, en qué orden, qué se lee para hacerlo y
cuándo está terminado**. Si el plan y el diseño no coinciden, manda el diseño, y el plan se corrige.

## Los hitos

Un hito es un momento en que la ferretería puede hacer algo nuevo. Lo cierra la última entrega que
lo forma: el hito llega cuando Carlos aprueba esa entrega en el ambiente de pruebas (4c, en el
paquete de cierre de cada una).

| Hito | Lo cierran | Qué se puede hacer en la ferretería al llegar | Lo aprueba |
|---|---|---|---|
| H0 · Plan aprobado | Este plan | Nada nuevo todavía: los agentes empiezan a tomar paquetes | Carlos |
| H1 · La base nueva | [E1a](E1a.md) | En el ambiente de pruebas, con la cara de la 1.5: Usuarios con Roles, Quién hizo qué y Administración; los roles fijos, los atajos de teclado y el costo tapado sin «Ver costos» | Carlos (E1a.43) |
| H2 · Todo lo hecho en la 1.5 | [E1b](E1b.md) | Todo lo que se usa hoy (entrar, el vínculo con el celular, el catálogo, las listas, Anomalías, entrar sin conexión), con la cara nueva y en una sola aplicación; los documentos en PDF y por WhatsApp; el CUIT de los proveedores | Carlos (E1b.30) |
| H3 · Stock, mejoras y clientes | [E2](E2.md), [E3](E3.md) y [E4](E4.md) | Ver y corregir el stock por sector, anotar fallados; avisar errores y pedir mejoras; los clientes con su cuenta corriente y cobrarles con **Cobrar** | Carlos (E2.26, E3.10 y E4.20) |
| H4 · Vender | [E5](E5.md) | Vender en el mostrador y con el celular, cobrar con todos los medios, en cuenta corriente, ventas del día, anular, corregir, cambios y devoluciones | Carlos (E5.27) |
| H5 · Caja, factura y pedidos | [E6](E6.md), [E7](E7.md) y [E8](E8.md) | Abrir, mover y cerrar la caja; facturar en ARCA (la factura real necesita el certificado de homologación de Carlos, T166); presupuestos, pedidos de clientes con seña y «No llevó» | Carlos (E6.15, E7.17 y E8.12) |
| H6 · Listo para usar en la ferretería | [E9](E9.md) | Comprar: qué pedir, el pedido al proveedor, recibir, lo que se le debe y los pagos. Con H6 está todo lo necesario para usarlo de verdad: E9.25 espera también a los cierres de E1a a E8 | Carlos (E9.25) |
| H7 · El negocio, los conteos y sin conexión | [E11](E11.md), [E12](E12.md), [E13](E13.md) y [E14](E14.md) | «Cómo va el negocio» con sus seis pestañas; contar por sector a ciegas; vender, cobrar, recibir y mover la caja sin internet; duplicados por reglas, unir y separar, y la historia del precio | Carlos (E11.16, E12.16, E13.23 y E14.16) |
| H8 · Lo que completa | [E16](E16.md), [E17](E17.md) y [E18](E18.md) | Ofertas, la lista propia, combos y dólares; los procesos dibujados; conectar una IA a la ferretería | Carlos (E16.14, E17.07 y E18.09) |
| H9 · La IA | [E10](E10.md) y [E15](E15.md) | La clave de Claude con sus topes; la foto del remito o la factura llena la recepción; duplicados con Claude y buscar un producto con una foto; los lectores que escribe la IA y las listas en PDF | Carlos (E10.11 y E15.11) |

Las entregas de E10 a E18 empiezan cuando cerró E9 (sus paquetes de la primera ola dependen de E9.25):
lo necesario para la ferretería va primero. **Lo que necesita la clave de IA va al final de todo:** E10 y
E15 empiezan cuando cerraron todas las demás (E11 a E14 y E16 a E18), y ninguna otra entrega depende de
ellas.

## Las entregas

| Entrega | Qué deja | Depende de | Paquetes | Olas | Hito |
|---|---|---|---|---|---|
| [E1a · La base de la 1.5](E1a.md) | El marco, el kit y las paletas de la 1.5, los registros, el catálogo de permisos con `Need`, los roles fijos, `reauth` y las piezas comunes del servidor | — | 67 | 17 | H1 |
| [E1b · Lo hecho, en la 1.5](E1b.md) | Lo de hoy en la 1.5, Anomalías, los documentos y el CUIT del proveedor; se borra `views/basic/` | E1a | 30 | 6 | H2 |
| [E2 · Stock (09)](E2.md) | Stock con sectores, fallados y el stock en el catálogo; las funciones de proveedores | E1b | 22 | 7 | H3 |
| [E3 · Mejoras y errores (12)](E3.md) | Avisar errores y mejoras, y atenderlos | E1b | 10 | 5 | H3 |
| [E4 · Clientes (13), con Cobrar](E4.md) | Clientes, su cuenta corriente y **Cobrar** | E1b | 19 | 6 | H3 |
| [E5 · Vender (10, primera parte)](E5.md) | Vender, cobrar, ventas del día, anular, corregir y cambiar | E2 y E4 | 26 | 8 | H4 |
| [E6 · La caja (14, primera parte)](E6.md) | La caja: movimientos, cierres y ajustes | E5 | 14 | 8 | H5 |
| [E7 · La factura (10, segunda parte)](E7.md) | La factura en ARCA y las notas de crédito | E5 y E4 | 12 | 5 | H5 |
| [E8 · Presupuestos y pedidos (10, tercera parte)](E8.md) | Presupuestos, pedidos de clientes con seña y su factura, «No llevó» | E5; E7 (E7.05, E7.07 y E7.08b) | 13 | 5 | H5 |
| [E9 · Compras (11, sin IA)](E9.md) | Compras: pedir, recibir, deber y pagar; lo propio | E2, E6 y E8; los cierres de E1a a E8 | 24 | 9 | H6 |
| [E11 · Cómo va el negocio y lo demás de 14](E11.md) | «Cómo va el negocio» y los gastos | E9, E7 y E14 (E14.01) | 15 | 6 | H7 |
| [E12 · Los conteos (16)](E12.md) | Los conteos por sector | E9, E13 (E13.04, E13.07, E13.08) y E14 (E14.01, E14.07) | 16 | 8 | H7 |
| [E13 · Trabajar sin conexión (15 b)](E13.md) | Trabajar sin conexión | E9 | 22 | 9 | H7 |
| [E14 · Duplicados e historia (07 c)](E14.md) | Duplicados por reglas, unir, separar y la historia del precio | E9 y E13 (E13.03) | 13 | 8 | H7 |
| [E16 · Otros formatos, propios, combos y dólares (08 c)](E16.md) | Ofertas, lista propia, combos y dólares | E13 y E14 | 16 | 6 | H8 |
| [E17 · Los procesos (17)](E17.md) | Los procesos dibujados | E9 | 11 | 5 | H8 |
| [E18 · Conectar una IA (19)](E18.md) | Conectar una IA a la ferretería | E9 y E13 (E13.03) | 12 | 6 | H8 |
| [E10 · La IA y la foto de la factura de compra](E10.md) | La IA con su clave y sus topes; la foto del comprobante de compra; duplicados con Claude y buscar con una foto | Los cierres de E11 a E14 y de E16 a E18 | 11 | 8 | H9 |
| [E15 · Los lectores con IA (08 b)](E15.md) | Los lectores de listas que escribe la IA y las listas en PDF | E10 y los cierres de E11 a E14 y de E16 a E18 | 11 | 6 | H9 |
| **Total** | | | **364** | **138** | |

Las filas van en el orden en que se construyen: E10 y E15, las de la IA, van últimas. «Depende de» dice
qué entregas tienen que estar hechas, o qué paquetes de ellas; el número exacto de cada dependencia está
en el paquete. Las olas son de cada entrega: un paquete de la ola 1 puede esperar también a paquetes de
otra entrega.

### Lo que va a la vez

- **E1a y E1b** se pisan al final de E1a: un paquete de E1b empieza cuando están los de E1a que nombra,
  sin esperar el cierre.
- **E2, E3 y E4** van a la vez, cuando está la vista única de E1b (E1b.22).
- **E6, E7 y E8** van a la vez, cuando está lo de E5 que cada una nombra. Se ordenan entre ellas donde
  tocan el mismo código común: E8.01 espera a E7.05 (los contratos de `sales`), E8.07 a E7.08b y E6.09 a
  E8.07 (los puertos del armado del servidor), E8.08b a E6.10 (`menu.ts`). La seña facturada (E8.11)
  espera a la cola de facturas de E7 (E7.07).
- **E9** empieza con sus contratos apenas están los de E5 a E8 (E9.01) y cierra cuando cerraron todas
  las anteriores (E9.25).
- **E11 a E14 y E16 a E18**, después de E9.25: E11, E13, E14, E17 y E18 empiezan enseguida; E12 espera a
  E11.02, E14.01 y lo de E13 que nombra; E16, a E13 y E14; E14.06 y E18.03b, a E13.03.
- **E10 y E15**, las de la IA, al final: empiezan cuando cerraron todas las demás. E15 espera a la IA de E10
  (E15.01 a E10.08, el último paquete de la IA que toma `src/shared/`), así que va casi entera después;
  E15.03 empieza con E10.

Dos paquetes que toman el mismo código común nunca van a la vez: uno depende del otro, y el paquete
dice cuál va primero y por qué. Lo comprueba el script del plan con el «Código común» de cada paquete.

**Los índices y los kits de prueba también son código común,** aunque ningún paquete los nombre: el
`index.ts` y el `model.ts` de cada módulo, los kits de prueba (`*-kit.ts`, `*-kit.tsx`) y
`src/server/testing/` y `src/app/testing/`. Dos paquetes de la misma ola que necesitan tocar uno se lo
reparten así: cada uno solo **suma** sus líneas (una exportación, una ruta de prueba, un dato del kit),
sin mover ni cambiar las que ya están, y lo dice en su informe. Si tiene que cambiar algo que ya
estaba, para y se lo dice a quien coordina, que se lo da a uno solo de los dos y hace esperar al otro.

### La ruta crítica

La cadena de paquetes más larga de punta a punta tiene **53 pasos** (cada paso es un paquete que
espera al anterior):

E1a.01 → E1a.11 → E1a.15 → E1a.25 → E1a.34 → E1a.50 → E1a.59 → E1a.60 → E1a.64 → E1a.65 → E1a.66 → E1a.67 → E1a.55 → E1a.58 → E1b.22 → E2.02 → E2.04 → E2.07 → E2.10 → E2.14 → E2.20 → E5.05 → E5.08 → E8.05 → E8.07 → E9.06 → E9.07 → E9.08 → E9.09 → E9.14 → E9.15 → E9.25 → E14.01 → E14.02 → E14.03 → E14.05 → E14.07 → E14.08 → E16.04a → E16.06 → E16.09 → E16.14 → E10.01 → E10.03 → E10.04 → E10.06 → E10.08 → E15.01 → E15.02 → E15.04a → E15.04b → E15.05 → E15.11

Pasa por la base y la biblioteca de la 1.5 con las pantallas que ya estaban (E1a), la vista única
(E1b.22), el stock (E2), Vender (E5), los pedidos de clientes (E8.05 y E8.07, que «Para comprar» lee), Compras entera (E9), después del cierre de E9 el catálogo de 07 c
(E14) y el costo efectivo de 08 c (E16), y al final la IA: la clave y la puerta `ai.run`, la foto del
comprobante y los duplicados con Claude (E10), y los lectores con IA (E15). Un atraso en cualquiera de esos
paquetes atrasa el final; los demás tienen margen. E9.25 llega en el paso 32: es el primer momento en que
se puede usar en la ferretería. Lo que no es de la IA termina en el paso 42 (E16.14).

### Lo que espera a Carlos

- **El certificado de homologación de ARCA (T166 del roadmap).** Lo necesitan E7.08a y E7.08b, para
  grabar las respuestas de ARCA, y la prueba de E7.17. Lo demás de E7 avanza con el `InvoiceIssuer` de
  mentira.
- **Las 20 fotos de remitos y facturas de la ferretería (T168).** Con ellas E10.06 elige el modelo de
  arranque que lee los comprobantes. Hacen falta antes de E10, la entrega de la IA, que va al final.
- **La prueba con Claude de E18.01.** Carlos conecta su Claude a un servidor de prueba para confirmar la
  autorización de ADR-101; hasta entonces no empieza E18.02.
- **Las pruebas de punta a punta**, que se le justifican antes de escribirlas (qué prueban y por qué no
  alcanza con una unitaria o una de captura): las de los cierres E1a.43, E2.26, E3.10, E5.27, E6.15,
  E12.16, E13.23, E17.07 y E18.09.
- **La prueba de cada entrega en el ambiente de pruebas (4c)**, en su cierre: E1a.43, E1b.30, E2.26,
  E3.10, E4.20, E5.27, E6.15, E7.17, E8.12, E9.25, E11.16, E12.16, E13.23, E14.16, E16.14, E17.07,
  E18.09, E10.11 y E15.11.
- **Dos preguntas abiertas:** la meta del PDF de un proceso (E17.02: el diseño la pone en el
  dispositivo y la revisión de performance en el servidor), y si cortar las sesiones de una persona
  corta también sus IA conectadas (E1a.06, hallazgo 12 de la revisión de seguridad). Ninguna se
  programa hasta que Carlos conteste.

## Cómo se ejecuta un paquete

Un paquete es lo que un agente hace en una sola sesión, con su contexto. Si no entra, se parte en dos
antes de empezar y se anota en el plan.

1. **Se toma.** El agente elige un paquete «Libre» cuyos paquetes previos estén «Hecho», cambia su
   estado a «En curso», hace commit y sube, antes de tocar nada más. Si al subir otro ya lo había
   tomado, trae `main` y elige otro (constitución, «Trabajo en paralelo»). Si el paquete dice que
   toma código común, nadie más lo toca mientras dure.
2. **Se lee solo lo que dice «Leer», en ese orden.** El agente no lee la documentación entera: el
   índice del paquete nombra las secciones, las reglas, los escenarios, los ADR, las palabras del
   glosario y las pantallas de la maqueta que necesita, y nada más. Siempre suma dos cosas fijas:
   «Cómo se escribe el código» de la constitución y «Lo que revisa cada paquete», abajo. Leer de más
   gasta contexto y empeora el trabajo. Si al trabajar falta algo que el índice no nombra, el agente
   lo busca, lo lee y lo suma al «Leer» del paquete, así el siguiente no lo tiene que buscar.
   Nunca se escribe una prueba sin haber leído el escenario que prueba.
3. **Primero las pruebas:** una por escenario de «Terminado cuando» y las que miden sus metas de
   performance, todas fallando. Después el código que las hace pasar.
4. **Se revisa contra «Lo que revisa cada paquete»** y se corren solo las pruebas de lo que se tocó
   (`pnpm vitest related <archivos> --run`, o lo equivalente), más `pnpm types` y `pnpm lint`. El
   `pnpm check` completo, también el que nombra «Terminado cuando», lo corre quien coordina, una vez al
   final de cada ola, antes de la revisión de la ola. Los comandos se corren con salida mínima: solo
   los errores.
5. **Se cierra.** El estado pasa a «Hecho», con el commit; si quedó algo afuera, va como paquete nuevo
   o como tarea del [plan del proyecto](../roadmap.md), nunca en silencio. Si hizo falta cambiar una
   regla o el diseño, se para y se le pregunta a Carlos (una entrega no cambia reglas).
   Al mudar, partir o cerrar un paquete, `pnpm plan` tiene que dar verde (la tabla y los paquetes
   coinciden, las dependencias existen y van hacia atrás, sin ciclos, y ningún paquete fuera de E10 y
   E15 depende de uno de E10 o E15, que van al final porque necesitan la clave de IA); `pnpm plan
   --route` muestra la ruta crítica y cuántos pasos hay hasta el cierre de cada entrega.

Quien coordina puede darle a un solo agente varios paquetes de la misma ola que leen los mismos
documentos: los hace uno tras otro, con un commit por paquete. El informe del agente es corto: los
commits, si pasaron los controles y qué quedó dudoso.

Cuando están hechos todos los paquetes de una entrega, se cierra la entrega: las revisiones de código
y de seguridad (4b), las pruebas de punta a punta que Carlos aprobó, y Carlos la prueba en el ambiente
de pruebas (4c).

## Lo que revisa cada paquete

Antes de cerrarlo, el agente mira cada punto. Los límites que se pueden medir los controla `pnpm
check`; los demás, el agente y después la revisión 4b.

1. **Las capas.** La regla del negocio está en el `rules.ts` del módulo, sin el framework, la base ni
   el navegador. La pantalla tiene su lógica en el modelo y la vista solo muestra (constitución, «La
   vista es intercambiable»). Lo tecnológico vive en `platform/`, sin una sola palabra del negocio.
   Los módulos genéricos no importan nada de la ferretería (ADR-025).
2. **Reutilizar antes de escribir.** Antes de escribir algo, se busca en `src/shared/`, en los
   `platform/` del servidor y de la aplicación, en las piezas de la 1.5 y en los registros, puertos y
   lugares con nombre de la [arquitectura](../../technical/architecture.md). Lo que falte y sea
   tecnología se escribe en `platform/` como pieza para cualquier proyecto: sin nombres del negocio,
   con su propia prueba y su comentario de para qué sirve.
3. **Poca complejidad.** Funciones cortas, un archivo por responsabilidad, una tabla o una estrategia
   en lugar de una cadena de `if`, una máquina de estados para cada proceso con pasos. Dentro de los
   límites del ADR-016.
4. **Rápido.** Una cantidad fija de consultas por pedido, todo en lote, un índice para cada búsqueda
   frecuente, y las metas de la pantalla ([revisión de performance](../../technical/performance-review.md),
   «Las metas de cada pantalla») medidas por una prueba.
5. **Pocos datos.** Cada respuesta trae solo lo que muestra la pantalla, en páginas y comprimida; lo ya
   bajado no se vuelve a bajar si no cambió; las imágenes, al tamaño en que se ven. Un pedido que la
   aplicación hace sola, solo si está en [los datos del celular](../../technical/mobile-data.md).
6. **La batería.** Nada consulta la red con un temporizador; con la aplicación oculta no corre nada; la
   cámara, el lector y el tiempo real se apagan al salir de la pantalla; las animaciones, solo de
   transformar y de transparencia; lo pesado, en un proceso aparte y una sola vez.
7. **Seguro.** Lo que dice la sección «Seguridad» del diseño del módulo: cada ruta declara su permiso,
   lo que entra de afuera se valida con su esquema, lo ajeno no se ve ni se cambia, y queda en la
   auditoría lo que la regla pide. Cada riesgo cubierto tiene una prueba que lo intenta.
8. **Probado.** Una prueba por escenario, escrita antes que el código, y cobertura del 100 %.
9. **El código de la maqueta.** Cada pantalla que toca el paquete se arma con los componentes de la
   biblioteca de la 1.5 (`views/v15/ui/` y el marco) siguiendo el HTML de su maqueta, y lo que es solo suyo se
   copia de su HTML y su CSS, con la misma estructura, clases y textos (constitución, principio XV; ADR-034).
   La maqueta no se toca: lo que se limpia o se parte, se hace en la copia, sin cambiar cómo se ve. Los datos y
   las acciones son los del modelo. Ninguna hoja propia pisa una regla tomada de la maqueta. Si algo choca con
   una regla o una prueba, se frena y se le pregunta a Carlos.
10. **La documentación sigue cierta.** Si el código obligó a precisar algo del diseño, se escribe en el
   diseño del módulo; el comentario de cada archivo dice para qué existe.

## Con qué esfuerzo

Todos los agentes que ejecutan paquetes usan Opus; lo que cambia entre paquetes es el esfuerzo, cuánto
piensa el modelo antes de responder. Opus da la calidad y el esfuerzo regula el costo. Cada paquete dice
en «Esfuerzo» con cuál se programa, y su fila de la tabla dice lo mismo. Quien lanza la sesión de un
paquete usa ese esfuerzo.

- **`alto`:** lo que es difícil de hacer bien o caro de hacer mal: los cobros y el dinero (Cobrar, la
  caja, la factura, las notas de crédito, la cuenta corriente), lo que anda sin conexión, los permisos,
  la seguridad (sesiones, claves y cifrado, lo que entra de afuera con riesgo, el MCP y su OAuth), la
  concurrencia (los conteos a ciegas, unir y separar productos, las reservas de stock) y el código común
  que usan muchos paquetes (los contratos base, el catálogo de permisos, los registros, las plataformas,
  `packages/` y el armado). El paquete que cierra cada entrega va con `alto`, y sus revisiones 4b
  (`code-reviewer` y `security-reviewer`), también.
- **`medio`:** lo demás.

La primera ola de E1a sirve para calibrar: si la revisión encuentra muchos problemas en lo que se hizo
con `medio`, se pasan más paquetes a `alto`, y el cambio se anota en el paquete y en su fila. `pnpm
plan` controla que cada paquete diga su esfuerzo, que empiece con `medio` o `alto`, que el cierre sea
`alto` y que la tabla diga lo mismo.

## Cómo está escrito cada paquete

Cada entrega tiene su archivo (`E1a.md`, `E2.md`…), con la tabla de sus paquetes, su estado y su esfuerzo
arriba, y después cada paquete así:

```markdown
### E2.03 · El mínimo y los avisos de reposición

- **Diseño:** `stock.md`, tareas 3 y 4.
- **Depende de:** E2.01 y E2.02; de otras entregas, E1a.05.
- **Ola:** 2 (va a la vez que E2.04 y E2.05).
- **Código común:** ninguno. (O: toma `src/server/platform/`, y nadie más lo toca mientras dure.)
- **Esfuerzo:** medio. (O: alto: el motivo corto, como «la cuenta corriente y su límite al vender».)
- **Leer:**
  1. `docs/chapters/09-stock/summary.md`; `rules.md` R3 a R5.
  2. `docs/technical/modules/stock.md` § 2, 3, 4 y 9.
  3. ADR-061 (por qué el mínimo se calcula así).
  4. Maqueta: `docs/design/mockups/v15/desktop/inventory/` y `phone/inventory/`.
  5. Reutiliza: `clock.onBusinessDay` (`src/server/platform/clock.ts`), la pieza de la lista.
- **Entrega:** lo que queda funcionando, dicho para quien lo prueba.
- **Terminado cuando:** los escenarios E10 a E25 con su prueba en verde; las metas de «Stock» de la
  revisión de performance; `pnpm check`.
- **Ojo:** lo que es fácil hacer mal acá (un riesgo de seguridad, una decisión de Carlos, una trampa).
```

Las olas dicen qué va a la vez: todos los paquetes de una ola pueden hacerse en paralelo, y una ola
empieza cuando terminó lo que necesita de la anterior.

Los estados son «Libre», «En curso» y «Hecho».
