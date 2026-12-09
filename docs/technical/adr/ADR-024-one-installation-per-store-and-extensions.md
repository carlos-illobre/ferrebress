# ADR-024: Una instalación por ferretería, y las extensiones adentro de cada versión

**Estado:** aceptado

## Contexto

Ferrebress se ofrece a más de una ferretería (T102), con un núcleo que toda instalación tiene y
extensiones que cada ferretería instala o desinstala desde la tienda (capítulo 18). Hoy todas las
extensiones son propias y gratis; más adelante se podrán cobrar. Hay que decidir dónde corre cada
ferretería, cómo le llegan las versiones nuevas y las extensiones, cómo se verificará la licencia el
día que se cobre y cómo se prueba un sistema que anda con cualquier combinación de extensiones.

## Opciones

| Para | Opción | A favor | En contra |
|---|---|---|---|
| Dónde corre | **Un servidor por ferretería** | Los datos de cada una, aislados; una caída afecta a una sola; la arquitectura de hoy sirve tal cual (ADR-001) | Cada servidor se actualiza, se respalda, se vigila y se paga por separado; las versiones se pueden desparejar |
| | Un servidor para muchas ferreterías | Un solo mantenimiento | Cada dato tiene que decir de qué ferretería es y nunca mezclarse; una caída o un error afecta a todas |
| | Un servidor en el local | Gratis y cerca | Depende del internet intermitente del local (ADR-014) |
| Quién lo aloja | **Ferrebress, en la nube, a nombre de la ferretería** | Una sola forma de instalar, actualizar y respaldar | Ferrebress opera todos los servidores |
| | La ferretería contrata su máquina | Sin costo para Ferrebress | Cada máquina distinta; actualizar y respaldar depende de cada una |
| Cómo llegan las extensiones | **Adentro de cada versión; la tienda las prende y las apaga** | Sin código que se baje aparte, sin firmas ni compatibilidad entre versiones de extensiones; llegan con la actualización | El código de lo no instalado está igual en el servidor: sus rutas tienen que quedar apagadas de verdad |
| | Paquetes que se bajan de un catálogo central | Sirve para terceros | Un servidor central, firmas, compatibilidad de versiones e internet para instalar |
| La licencia, el día que se cobre | **Firmada por Ferrebress y verificable sin internet, y las extensiones pagas en un repositorio privado** | Anda sin internet; atada a la instalación, con vencimiento que se renueva; el código pago no queda a la vista | Hay que renovarla; el control vive en el servidor de la ferretería |
| | Verificar en línea en cada arranque | Se corta al instante | Depende de internet y de un servidor central |
| | Cobrar el servicio en vez del código | Sin control de licencia | No cobra por extensión |

## Decisión

- **Una instalación por ferretería:** su propio servidor, con sus contenedores, su base, su auditoría y
  sus archivos. Los datos no dicen de qué ferretería son, porque en cada instalación hay una sola.
  Ferrebress aloja cada servidor en la nube, a nombre de la ferretería.
- **Una imagen igual para todas, que se actualiza sola:** cada servidor baja la versión nueva fuera del
  horario del local, a la «Hora de actualizar» de Administración (06 · R23.10; de arranque, las 3) y vuelve a la anterior si no contesta bien, con el mismo mecanismo de ADR-014.
- **Un control central de salud:** cada servidor avisa a Ferrebress que está vivo y con qué versión,
  sin mandar nada del negocio. Las copias de la base, la auditoría y las fotos de cada servidor son
  automáticas (T107).
- **Las extensiones vienen adentro de cada versión,** y la tienda solo las prende y las apaga en esa
  instalación. Lo de una extensión apagada queda apagado de verdad en el servidor: sus rutas no
  responden, sus eventos no se escuchan y sus tareas no corren, para nadie (18 · R10.2). Cada módulo
  dice al registrarse de qué extensión es; el centro del código no conoce a las extensiones, que se
  enganchan en puntos con nombre (ADR-020).
- **La licencia, el día que se cobre:** un archivo firmado por Ferrebress, que el servidor verifica sin
  internet con la clave pública de Ferrebress, atado a la instalación y con vencimiento que se renueva.
  El código de las extensiones pagas va en un repositorio privado, porque el de Ferrebress es público
  (ADR-014). Hoy no se construye: todas las extensiones son gratis.
- **Las pruebas:** el núcleo solo, el núcleo con todas las extensiones, y cada extensión sola sobre el
  núcleo. No se prueban todas las combinaciones: cada extensión depende solo del núcleo y de las que
  declara (18 · R7.3).

## Consecuencias

- El mantenimiento crece con cada ferretería: por eso todo (actualizar, respaldar, vigilar) es
  automático y central.
- Agregar una extensión es agregar módulos a la versión y una fila a la tienda; quitarla de una
  instalación no borra código.
- Un error de una extensión apagada no puede tocar una instalación que no la tiene: sus rutas no
  existen ahí.

## Lo que falta decidir

- Dónde vive el control central de salud y qué avisa si un servidor no responde.
