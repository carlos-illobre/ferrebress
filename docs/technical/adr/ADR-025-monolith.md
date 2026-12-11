# ADR-025: Un monolito, en un solo repositorio, con lo genérico separado por un control

**Estado:** aceptado

## Contexto

Buena parte de Ferrebress no tiene nada de ferretería: entrar, las personas y sus permisos, quién hizo
qué, el vínculo del celular con la computadora, la configuración del dispositivo, los ajustes para
todos, trabajar sin conexión, avisar errores, la IA, los procesos, conectar una IA, los atajos de
teclado y el marco de la aplicación. Esas partes valen igual para cualquier negocio, y Carlos quiere
poder usarlas en los proyectos que arme después. Al mismo tiempo, la ferretería es la única aplicación
que existe hoy.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Lo genérico en un repositorio y una versión aparte, con extensiones que se instalan | La segunda aplicación lo toma hecho | Se diseña y se versiona para aplicaciones que no existen; dos repositorios, dos versiones y dos controles para una sola aplicación |
| **Un monolito en un solo repositorio, con lo genérico separado por un control** | Un solo lugar para las reglas, el código y las pruebas; mover un módulo después es barato porque no conoce a la ferretería | El código genérico vive en Ferrebress hasta que haga falta en otra parte |
| Todo mezclado, y copiar cuando haga falta | Lo más rápido hoy | Lo genérico se mezcla con la ferretería; separarlo después es caro y cada arreglo se hace dos veces |

## Decisión

- **Ferrebress es un monolito, en un solo repositorio:** todas sus reglas están en sus capítulos
  (`docs/chapters/`), y todo su código, con la plataforma, el kit visual y las maquetas, vive y se
  programa acá, con una sola versión y un solo `pnpm check`.
- **No hay extensiones que se instalen.** En el servidor está todo instalado, y lo que ve y usa cada
  rol lo deciden los roles y los permisos que habilita el Administrador (02 · R9). La tienda, el
  catálogo firmado y el precio de las extensiones quedan fuera de esta etapa (ADR-024).
- **Lo genérico no importa nada de la ferretería.** El código de los módulos que sirven para cualquier
  negocio (en el servidor y en la aplicación: `sign-in`, `users`, `device-link`, `device-settings`,
  `audit-log`, `administration`, `anomalies`, `frame`, `manual`, `tickets`, `offline`, `processes`,
  `mcp`, `ai`, `documents`, `keyboard-shortcuts`, y `platform/`, `keyboard/` y `packages/`) no importa
  ningún módulo propio de la ferretería (`catalog`, `price-lists`, `stock`, `sales`, `purchases`,
  `customers`, `business-overview`, `stock-counts`) ni sus contratos de `src/shared/`. Lo que un
  módulo genérico necesita de la ferretería (un permiso, un ajuste, un tipo de anomalía, una
  función para la IA conectada) se lo da la ferretería por los puntos con nombre de ADR-020: la
  ferretería conoce a lo genérico, nunca al revés. Lo controla `pnpm imports` (dependency-cruiser),
  con una regla más junto a «`platform/` sin negocio», y la lista de los módulos genéricos está en un
  solo lugar, la configuración de ese control.

## Consecuencias

- Un solo repositorio para programar, con una sola versión y un solo `pnpm check`.
- Una regla nueva o distinta, genérica o de la ferretería, se escribe en el capítulo que corresponde.
- Llevar un módulo genérico a otro proyecto es mover sus carpetas: el control asegura que no arrastra
  nada de la ferretería.
- Las extensiones vuelven, si vuelven, con la tienda: los permisos de 02 · R9 son la lista de lo que
  cada una agrega.

## Lo que falta decidir

Nada.
