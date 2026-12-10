# ADR-102: El editor de procesos, un paquete aparte, con su propio acomodo y lo que se baja armado en el dispositivo

**Estado:** propuesto (etapa 3, grupo G7)

## Contexto

Procesos (Zócalo 12; 17) dibuja pasos, decisiones y flechas que **se acomodan solos**, de arriba hacia
abajo e iguales en el celular y en la computadora (R3.3), con un color fijo por rol (R3.4). El editor
**no sabe nada del negocio y se construye aparte para llevarlo a otros proyectos** (R4.8). El dibujo
se baja como PNG o PDF **armado en el dispositivo**, también sin conexión (R1.5, R5.8), y lo escrito
nunca se ejecuta (R3.6). Un dibujo tiene como mucho 300 cajas (Zócalo 06 · R22.4).

Hay que decidir dónde vive el editor, cómo se acomoda el dibujo y cómo se arman el PNG y el PDF.

## Opciones

**Dónde vive:**

| Opción | A favor | En contra |
|---|---|---|
| **Un paquete del espacio de trabajo, `packages/flow/`, puro (el dibujo, sus operaciones, su validación, el acomodo y lo que se baja), y la pieza que lo dibuja en `views/v15/ui/flow/`** | Lo usan el servidor (para validar) y la aplicación con una sola regla; se lleva a otro proyecto copiando el paquete; la vista sigue siendo intercambiable (ADR-019) | Un paquete más que mantener |
| Todo dentro del módulo `processes` | Menos piezas | El servidor validaría con otra copia de la regla, o importaría la aplicación; llevarlo a otro proyecto obliga a separarlo después |

**Cómo se acomoda:**

| Opción | A favor | En contra |
|---|---|---|
| **Un acomodo propio por capas:** cada caja en la capa del camino más largo desde el comienzo, sin contar las flechas que vuelven; en cada capa, el orden de sus padres | Unas 150 líneas, sin dependencias; el resultado se puede probar caja por caja; alcanza para 300 cajas de un dibujo de un solo comienzo | No cruza las flechas tan bien como un algoritmo completo en dibujos muy enredados |
| elkjs | El mejor acomodo | Más de 1 MB en la aplicación, para dibujos de decenas de cajas |
| dagre | Liviano y conocido | Sin mantenimiento desde hace años; su resultado cambia con el orden de entrada |

**Cómo se arma lo que se baja:**

| Opción | A favor | En contra |
|---|---|---|
| **El SVG armado con nodos (`createElementNS` y `textContent`), pasado a `canvas` para el PNG; el PDF, una página escrita por el paquete con esa imagen, sin compresión con pérdida (los píxeles comprimidos con `CompressionStream('deflate')`, que el PDF lee como `FlateDecode`)** | Sin bibliotecas; lo escrito es texto en todo el camino; anda sin conexión | El texto del PDF es imagen: no se puede seleccionar |
| jsPDF o pdfmake en la aplicación | PDF con texto | Cientos de KB que se bajan para una función que se usa poco |
| Pedir el PDF al servidor (ADR-029) | Una sola forma de PDF en el sistema | No anda sin conexión, y R1.5 pide bajarlo sin conexión |

## Decisión

- **`packages/flow/`**, genérico y sin nada de Ferrebress, con: el tipo `FlowGraph` (pasos, decisiones,
  respuestas y los roles con su color guardado), las operaciones del editor como funciones puras, la
  validación (`validateFlow`) y lo que falta para publicar (`missingToPublish`), el acomodo
  (`layoutFlow`), el recorrido con las flechas del teclado (`neighbors`) y lo que se baja
  (`exportFlow`). Los topes de texto de la regla van en su `limits.ts`; el de cajas lo recibe.
- **El color de cada rol se guarda en el dibujo,** asignado al primer uso del primer color libre de los
  cinco, y no se recalcula al mover o borrar pasos (R3.4).
- **La pieza `views/v15/ui/flow/`** dibuja el resultado del acomodo en SVG, con JSX y sin HTML armado.
- **El PNG y el PDF los arma `exportFlow` en el dispositivo,** como dice la tercera tabla.

## Consecuencias

- `pnpm imports` suma `packages/flow/` a los genéricos: no importa nada de `src/`.
- El servidor importa `packages/flow/` para validar: es TypeScript puro, sin el DOM (lo que lo usa,
  `exportFlow`, va en un archivo aparte que el servidor no importa).
- Si un dibujo real se ve enredado con el acomodo propio, se cambia solo `layoutFlow`, sin tocar el
  editor ni los datos.
