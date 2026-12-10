# Diseño técnico de cada módulo

Un archivo por módulo o por etapa de un módulo, `<module>.md`, que escribe el arquitecto en la etapa
3 y aprueba Carlos con el diseño final (constitución, «Las etapas del proyecto»). Qué diseños faltan,
quién escribe cada uno y en qué orden, en el [plan del diseño técnico](../design-plan.md). Las
revisiones de la etapa 3 son del diseño entero (`docs/technical/design-review.md`,
`security-review.md` y `performance-review.md`); las de cada entrega, en `docs/technical/reviews/`.
Los diseños de los módulos ya hechos guardan junto a ellos sus revisiones, con el nombre del módulo.

Si se borra `src/`, con este diseño y el capítulo se reconstruye el módulo igual.

## Qué tiene cada diseño

1. **Qué resuelve:** el capítulo que implementa y sus escenarios.
2. **Entidades:** tablas de su esquema, con sus columnas y sus índices, y por qué cada índice.
3. **API:** cada ruta, qué recibe, qué devuelve, qué permiso pide (`Need`) y qué errores da.
4. **Eventos:** qué publica (y su texto para la auditoría) y qué escucha.
5. **Conexiones:** qué usa de `realtime` y en qué forma, con el `need` de cada tema y de cada campo
   de la cabecera.
6. **Sin conexión:** qué baja y qué acciones puede encolar, si aplica.
7. **Pantallas:** las piezas de cada pantalla, lo que se espeja de cada una y cómo (valores con nombre;
   lo que trae el servidor, en `forward` o `refetch`), y lo que queda local.
8. **Seguridad:** qué datos toca, quién puede hacer cada cosa, qué entra de afuera y cómo se
   valida, qué secretos usa y qué queda en la auditoría.
9. **Metas de performance:** consultas por pedido, milisegundos, bytes que baja (comprimido). Valen las de
   [performance-review.md](../performance-review.md), «Las metas de cada pantalla»: el diseño las copia o
   las enlaza. Muchos identificadores van como un solo parámetro `uuid[]`, y una fachada no recibe «todos».
10. **Lo que ofrezco:** su fachada, sus eventos, los puertos que llena, sus lugares con nombre y lo
    que registra en los genéricos (con la forma y el `need` que fija la
    [arquitectura](../architecture.md), «Lo que cruza entre módulos»).
11. **Lo que pido a otros módulos:** una función más en una fachada, un evento, un permiso, un lugar o
    un dato en la pantalla de otro, y lo que la base no le alcanza. No se escribe en el diseño ajeno: lo
    junta la 3d.
12. **Tareas:** en orden, con sus dependencias.

## Los módulos genéricos

Zócalo está en pausa (ADR-025): los diseños de todos los módulos, también los genéricos, se escriben y
se siguen acá, como el código. El día que otra aplicación necesite un módulo, su diseño no se muda tal
cual: se rehace sin palabras de ferretería en Zócalo (plan, T148, en pausa). Son genéricos: `sign-in`, `users`,
`device-link`, `device-settings` (con `device-settings-b`), `audit-log`, `administration` (lo
genérico; los ajustes de la ferretería quedan acá), `offline`, `manual`, `frame`, `keyboard-shortcuts`,
`anomalies`, `tickets`, `ai`, `documents`, `processes` y `mcp` (arquitectura, «Lo genérico y lo de la
ferretería»), con sus
revisiones, lo genérico de [`mobile-data.md`](../mobile-data.md) y la
[revisión de la separación de la vista](../ui-separation-review.md). Los del catálogo (`catalog*`) y
de las listas de precios (`price-lists`) quedan en Ferrebress; del lector y de la foto que pide la
computadora (`catalog-barcode`, `catalog-photo-request`), lo del vínculo va a Zócalo (03).
