# ADR-028: Entre módulos: fachada hacia atrás, puertos y eventos hacia adelante, y los registros

**Estado:** aceptado

## Contexto

Los módulos que faltan se cruzan mucho: vender descuenta stock, suma a la cuenta corriente del
cliente y entra en la caja; comprar suma stock, aparta lo de un pedido de cliente y suma deuda con el
proveedor; unir dos productos mueve el stock, los combos y los pedidos. Los diseña un grupo de
arquitectos en paralelo y se construyen por entregas, en un orden que fija Carlos. Hace falta una
regla que diga, para cada cruce, quién llama a quién, sin ciclos, que permita construir un módulo antes
que otro que lo usa y que no obligue a tocar un módulo cerrado cada vez que llega uno nuevo.

Ya existen las piezas: la fachada de cada módulo (`index.ts`), los eventos dentro del proceso con la
transacción de quien publica (`platform/events.ts`), los puntos con nombre (ADR-020) y las funciones
que conecta `server/modules.ts` (como `costSourceOf`, que el catálogo recibe de las listas).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Fachada hacia atrás, puerto o evento hacia adelante** | Sin ciclos; el orden de construcción es el de las dependencias; el módulo de antes no conoce al de después | Hay que decidir, para cada cruce, cuál va antes |
| Todo por eventos | Nadie conoce a nadie | Lo que tiene que contestar (¿le alcanza el límite al cliente?) no es un evento; el flujo de una venta queda escondido en reacciones |
| Todo por fachadas, en cualquier sentido | Directo | Ciclos (ventas ↔ clientes, ventas ↔ compras); un módulo no se construye sin el otro |
| Un módulo de «orquestación» por proceso | El proceso se lee en un lugar | Un módulo más que conoce a todos; la regla queda fuera de su capítulo |

## Decisión

**Cada cruce tiene un sentido, que sale del orden de las dependencias** (la tabla de la arquitectura,
«Lo que cruza entre módulos»):

1. **Hacia atrás, por la fachada.** Un módulo llama a la fachada de los que van antes que él. Lo que
   escribe en otro módulo lo escribe esa fachada, dentro de la transacción de quien llama (ADR-001):
   la venta llama a `stock.take(trx, …)` y a `customers.accounts.charge(trx, …)`. La fachada controla
   sus propias reglas y puede rechazar: entonces la transacción entera se deshace.
2. **Hacia adelante, por un puerto.** Si un módulo necesita **una respuesta** de uno que va después
   (la búsqueda del catálogo muestra el stock), define una interfaz con nombre en su `context.ts`
   (`StockReader`) y `server/modules.ts` la llena con la fachada del otro. Sin el otro módulo, el
   puerto tiene un valor que no rompe nada (sin stock, «sin contar»), así el de antes se construye y se
   prueba solo.
3. **Hacia adelante, por un evento.** Si un módulo de después tiene que **reaccionar** a lo que pasó
   en uno de antes (unir dos productos mueve el stock), el de antes publica un evento dentro de su
   transacción y el de después lo escucha. El evento lleva identificadores y lo justo para reaccionar;
   quien escucha lee lo demás de la fachada. Lo que reacciona corre en la misma transacción; lo que
   va después de confirmar (una memoria, la auditoría) lo devuelve (`AfterCommit`).
4. **Lo que un módulo genérico necesita de la ferretería** (sus permisos, sus ajustes, sus tipos de
   anomalía, sus grupos de la auditoría, sus opciones del menú, sus usos de la IA, sus funciones para
   una IA conectada, sus comandos sin conexión, sus documentos) **se registra**: el módulo genérico
   ofrece el registro y la ferretería lo llena al armar la aplicación (`src/shared/assembly/`,
   `src/server/modules.ts`, `src/app/main.ts`). Es el punto 2 a escala del monolito: lo genérico va
   siempre antes.

**Reglas que valen para todos:**

- **Cada tabla tiene un solo dueño,** el módulo de su esquema, y solo él la escribe y la lee con SQL.
  Nadie consulta el esquema de otro, tampoco para leer: lo pide a su fachada, en lote.
- **El dueño de un dato es el módulo que lo usa en sus consultas,** aunque lo defina otro capítulo:
  los sectores son de `stock` porque la lista de stock se ordena por sector, aunque los defina
  Conteos (16). Quien lo define escribe por la fachada del dueño, con su permiso.
- **Una referencia a otro módulo es un identificador**, sin clave foránea entre esquemas: el dueño de
  lo referido no se puede borrar mientras se use, y eso lo controla su fachada (`inUse`).
- **Lo que algo «tiene apartado» de otro módulo lleva un dueño opaco** (`holder: 'sales:order-line:<id>'`):
  el stock aparta para un pedido sin saber qué es un pedido; cuando lo pierde, publica el evento y el
  dueño del pedido reacciona.
- **Los nombres:** una función de fachada es un verbo sobre su cosa (`stock.take`,
  `customers.accounts.charge`); un evento es `<module>.<cosa>-<participio>` (`catalog.products-merged`);
  un puerto, un sustantivo (`StockReader`, `CustomerActivity`).
- **Los números de dinero** van en centavos (`bigint`); los costos, en millonésimos (`src/shared/money/`).
  Cada renglón de una venta guarda el costo con que se vendió (14 · R12).
- **Todo comando que atiende clientes o proveedores ya nace listo para trabajar sin conexión**
  (constitución, IV; ADR-007), aunque 15b llegue después: lleva un identificador que genera el
  dispositivo (UUID v7, repetirlo no lo duplica), la hora estimada del servidor y si está confirmada, y
  su regla no depende de nada que el dispositivo no tenga.

## Consecuencias

- El orden de las entregas queda atado a la tabla de dependencias: si Carlos invierte dos módulos, el
  cruce entre ellos cambia de forma (fachada por puerto) y eso se corrige en la arquitectura antes de
  construir.
- Un módulo nuevo nunca cambia la fachada de uno cerrado salvo para sumarle una función; los cerrados
  no se tocan para escuchar a los nuevos.
- Lo que se calcula sumando lo de varios módulos (la caja, «Cómo va el negocio») lo calcula el de
  después leyendo las fachadas de los de antes, no copiando sus datos: así un módulo que llega tarde
  no pierde lo que pasó antes de que existiera.
- Un diseño de módulo que necesita una función de otro la pide en su sección «Lo que cambia en otros
  módulos»; el dueño la suma a su diseño (plan de la etapa 3, «Reglas para no pisarse»).
