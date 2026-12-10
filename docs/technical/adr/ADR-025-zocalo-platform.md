# ADR-025: Lo genérico es Zócalo, una plataforma aparte

**Estado:** aceptado. Su versión genérica, para cualquier aplicación, es el [ADR-022 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-022-zocalo-platform.md).

## Contexto

Buena parte de Ferrebress no tiene nada de ferretería: entrar, las personas y sus permisos, quién hizo
qué, el vínculo del celular con la computadora, la configuración del dispositivo, los ajustes para
todos, trabajar sin conexión, avisar errores, los procesos, la tienda de extensiones, conectar una IA
y el marco de la aplicación. Carlos quiere usar todo eso en los proyectos que arme después, y que
las extensiones genéricas se instalen en cualquiera de ellos.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Prepararlo dentro de Ferrebress, en su capa, y separarlo cuando llegue otro proyecto | No se paga hoy algo que quizá no llegue | Lo genérico vive mezclado con el negocio en el repositorio y en la documentación |
| **Una plataforma aparte desde ahora, Zócalo, en su repositorio** | Lo genérico nace sin palabras de ferretería; la segunda aplicación no lee reglas de una ferretería | Se diseña para aplicaciones que no existen; dos números de versión; un repositorio más; Ferrebress se demora mientras se separa |
| Todo de Ferrebress, y copiar cuando haga falta | Lo más rápido hoy | Cada arreglo se hace dos veces |

## Decisión

- **Zócalo** (`carlos-illobre/zocalo`, público, como Ferrebress) es la plataforma: el centro del
  código, el marco de la aplicación, los capítulos genéricos (sus reglas y sus pantallas), el lenguaje
  visual y sus piezas, la tienda y el catálogo de extensiones, y las extensiones genéricas. No conoce a
  ninguna aplicación: cada una se engancha en sus puntos con nombre (ADR-020) y pone su logo, sus
  colores, su menú, sus permisos y lo suyo en cada extensión genérica (qué funciones le ofrece a una IA,
  qué se guarda sin conexión).
- **Ferrebress es una aplicación sobre Zócalo** y documenta solo lo de la ferretería. Usa Zócalo como
  **con número de versión**, como submódulo de git fijado en una etiqueta (Zócalo ADR-022): elige cuándo pasa a una versión nueva.
- **La documentación genérica está en Zócalo,** reescrita sin palabras de ferretería: sus capítulos,
  su constitución, su glosario, su arquitectura, sus ADR (de 001 a 020 con los mismos números, y la
  instalación y las extensiones en su ADR-021) y su lenguaje visual. Ferrebress nombra la regla de
  Zócalo cuando la necesita («Zócalo 02 · R7.4»), en vez de repetirla, y cada uno de sus capítulos que
  tiene par en Zócalo guarda solo lo que pone la ferretería en él. El kit visual, las maquetas genéricas
  y el código siguen en Ferrebress hasta que se muden (plan, etapa 2c), con el diseño técnico de la
  separación aprobado antes. **El kit visual viaja con Zócalo,** con su versión (Zócalo
  ADR-022): las maquetas de Ferrebress y el visor publicado lo toman de la carpeta de Zócalo.
  **Al servidor de una ferretería va solo el núcleo** de Zócalo y de Ferrebress: el código de una
  extensión llega recién cuando se instala (ADR-024). Los diseños
  técnicos de los módulos genéricos se rehacen en Zócalo con la etapa 3, sin mudarse tal cual.
- **La división:**
  - **Zócalo, en el núcleo:** el marco, entrar, Usuarios simplificado, la configuración del dispositivo
    simplificada, Quién hizo qué, la administración simplificada (lo genérico), el vínculo del celular
    (lector de códigos y fotos) y la tienda.
  - **Zócalo, extensiones:** Usuarios completo, Configuración completa, Espejo, IA, Mejoras y errores,
    Procesos, Conectar una IA (el mecanismo) y Sin conexión (el mecanismo).
  - **Ferrebress, en el núcleo:** Listas, Catálogo, Vender, Caja, Stock, Compras, Clientes y «Cómo va
    el negocio» simplificado.
  - **Ferrebress, extensiones:** Duplicados e historia, Lectores generados por IA, Otros formatos y
    ofertas, Productos propios y combos, Productos en dólares, Conteos y Cómo va el negocio completo.
- **Las versiones:** las extensiones de Zócalo van en tren con Zócalo, y las de Ferrebress, con
  Ferrebress. Cada versión de Ferrebress dice con qué versión de Zócalo anda, y el catálogo instala el
  juego que corresponde (ADR-024; Zócalo ADR-021).
- **Se separa antes de seguir programando módulos de Ferrebress,** para no escribir más código
  genérico que después haya que mudar.

## Consecuencias

- Hay dos repositorios, cada uno con su documentación, su plan y sus pruebas. Una regla genérica se
  cambia en Zócalo; un cambio de Zócalo llega a Ferrebress cuando Ferrebress pasa a esa versión.
- Lo ya programado de lo genérico se muda a Zócalo, sin cambiar sus reglas.
- Las extensiones genéricas se prueban en Zócalo con una aplicación mínima de ejemplo, además de en
  Ferrebress.

## Lo que falta decidir

Nada: cómo toma Ferrebress a Zócalo y quién firma sus extensiones, en los ADR-021 y ADR-022 de
Zócalo. Ferrebress publica las extensiones de Zócalo en su catálogo, firmadas por Ferrebress.
