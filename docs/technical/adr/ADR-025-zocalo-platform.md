# ADR-025: Zócalo en pausa; Ferrebress, un monolito con lo genérico separado

**Estado:** aceptado. La versión genérica de la plataforma, para cualquier aplicación, es el [ADR-022 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-022-zocalo-platform.md),
en pausa con Zócalo.

## Contexto

Buena parte de Ferrebress no tiene nada de ferretería: entrar, las personas y sus permisos, quién hizo
qué, el vínculo del celular con la computadora, la configuración del dispositivo, los ajustes para
todos, trabajar sin conexión, avisar errores, la IA, los procesos, conectar una IA, los atajos de
teclado y el marco de la aplicación. Carlos quiere usar todo eso en los proyectos que arme después.

Las reglas de todo eso ya están escritas en Zócalo (`carlos-illobre/zocalo`), sin palabras de
ferretería, y Ferrebress las cita («Zócalo 02 · R7.4»). Separar también el código, el kit visual y
las maquetas antes de seguir programando demora a Ferrebress por aplicaciones que todavía no
existen.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Una plataforma aparte desde ahora, con su código, su versión y sus extensiones | Lo genérico nace aparte; la segunda aplicación lo toma hecho | Se diseña y se versiona para aplicaciones que no existen; Ferrebress se demora mientras se separa |
| **Zócalo en pausa: Ferrebress, un monolito, con lo genérico separado por un control** | Ferrebress avanza sin esperar; las reglas genéricas ya escritas no se pierden; mover un módulo después es barato porque no conoce a la ferretería | El código genérico vive en Ferrebress hasta que haga falta en otra parte; las reglas genéricas quedan quietas |
| Todo de Ferrebress, y copiar cuando haga falta | Lo más rápido hoy | Lo genérico se mezcla con la ferretería; mudarlo después es caro y cada arreglo se hace dos veces |

## Decisión

- **Zócalo queda en pausa.** Ferrebress se construye entero como un monolito, en su repositorio:
  también el código de lo que dicen los capítulos de Zócalo, con el MCP (Zócalo 11 y el capítulo 19)
  como cualquier módulo.
- **Las reglas genéricas se quedan en Zócalo, congeladas como están en su `main`.** Ferrebress las
  sigue citando como «Zócalo NN · Rx»; no se copian ni se mueven, y las citas no cambian. Cada
  capítulo de Ferrebress que tiene par en Zócalo guarda solo lo que pone la ferretería en él. La
  constitución, el glosario y la arquitectura de Zócalo valen igual, como están.
- **No hay extensiones ni tienda en esta etapa.** En el servidor está todo instalado, y cada extensión
  de Zócalo y de Ferrebress es un permiso de rol, con la equivalencia en el capítulo 02 de Ferrebress
  (02 · R9): donde Zócalo dice «la extensión X», vale «el permiso X». La tienda, el catálogo firmado y
  el precio de las extensiones quedan fuera de esta etapa (ADR-024).
- **Lo genérico no importa nada de la ferretería.** El código de los módulos que vienen de capítulos
  de Zócalo (en el servidor y en la aplicación: `sign-in`, `users`, `device-link`, `device-settings`,
  `audit-log`, `administration`, `anomalies`, `frame`, `manual`, `tickets`, `offline`, `processes`,
  `mcp`, y `platform/`, `keyboard/` y `packages/`, que ya no conocen el negocio) no importa ningún
  módulo propio de la ferretería (`catalog`, `price-lists`, `stock`, `sales`, `purchases`,
  `customers`, `business-overview`, `stock-counts`) ni sus contratos de `src/shared/`. Lo que un
  módulo genérico necesita de la ferretería (un permiso, un ajuste, un tipo de anomalía, una
  función para la IA conectada) se lo da la ferretería por los puntos con nombre de ADR-020: la
  ferretería conoce a lo genérico, nunca al revés. Lo controla `pnpm imports` (dependency-cruiser),
  con una regla más junto a «`platform/` sin negocio», y la lista de los módulos genéricos está en un
  solo lugar, la configuración de ese control.
- **Un módulo pasa a Zócalo recién cuando otra aplicación lo necesite,** de a uno: entonces se retoma
  la separación (el plan, etapa 2c), con su diseño técnico. Lo que quedó a medio hacer está en la rama
  `pausa-librerias` de los dos repositorios.

## Consecuencias

- Un solo repositorio para programar, con una sola versión y un solo `pnpm check`.
- Una regla genérica no se cambia en Zócalo mientras esté en pausa; lo que Ferrebress necesite distinto
  se escribe en su capítulo, como lo que pone la ferretería.
- Mover un módulo a Zócalo es mover sus carpetas: el control asegura que no arrastra nada de la
  ferretería.
- Las extensiones vuelven, si vuelven, con la tienda: los permisos de 02 · R9 son la lista de lo que
  cada una agrega.

## Lo que falta decidir

Nada.
