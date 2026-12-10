# ADR-100: El servidor MCP: el SDK oficial, por HTTP y sin estado, dentro del servidor

**Estado:** propuesto (etapa 3, grupo G7)

## Contexto

«Conectar una IA» (Zócalo 11; 19) deja que la IA de una persona use funciones de la aplicación por
MCP, el protocolo estándar para eso. La IA se conecta por internet al servidor de la ferretería (R3.1,
R10.1). Lo que hace falta del protocolo es poco: presentarse (`initialize`), listar las herramientas
(`tools/list`) y llamarlas (`tools/call`). Las funciones las registra cada módulo (arquitectura, «Los
registros»), y el servidor controla cada pedido (R11.2). Con varias copias del servidor algún día
(constitución, IX), nada del pedido tiene que vivir en la memoria de una sola copia.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **El SDK oficial de TypeScript (`@modelcontextprotocol/sdk`), con su transporte HTTP («Streamable HTTP») en modo sin estado y respuestas JSON, un servidor y un transporte nuevos por pedido** | Sigue al protocolo cuando cambia de versión; probado con los clientes reales; los esquemas de entrada salen de Zod, que ya usamos (ADR-012) | Una dependencia más, con avisos de seguridad conocidos (abajo) |
| Escribir el JSON-RPC a mano | Ninguna dependencia; unas 200 líneas | Cada versión nueva del protocolo (la negociación, los campos nuevos de las herramientas) hay que seguirla a mano |
| Un proceso aparte para el MCP | Aísla la IA del servidor | Otro contenedor; las funciones viven en los módulos del servidor y tendría que llamarlos por red |
| Con estado (sesiones de MCP y SSE abiertos) | Permite avisos del servidor a la IA | Ninguna regla los pide; ata cada IA a una copia del servidor y deja conexiones abiertas |

## Decisión

- **`@modelcontextprotocol/sdk`**, la última 1.x al programar, con la versión fija, **nunca menos de
  1.32.0** (corrige CVE-2025-66414, la falta de protección contra el *DNS rebinding*; CVE-2026-25536,
  la mezcla de respuestas entre clientes al reusar un servidor o un transporte; CVE-2026-111768, la
  memoria agotada al validar argumentos con muchos elementos, y GHSA-f897-62hf-6gxq, el cuerpo y los lotes
  sin tope), bajo el control de
  fallas conocidas de `pnpm check` (ADR-016). Solo el lado del servidor; no llega a la aplicación.
- **`POST /mcp`, sin estado:** cada pedido arma su servidor y su transporte, con las herramientas que
  la persona puede ver ahora (§ 3.1 del [diseño](../modules/mcp.md)), y contesta con JSON, sin SSE. No
  se reusa nada entre pedidos: así no se mezclan respuestas entre clientes.
- **El transporte va sobre `Request` y `Response` estándar,** que Hono ya da; si la versión elegida
  solo trae el de Node, se usa con lo que Hono deja de Node, sin Express.
- **Los topes, antes del SDK:** el servidor rechaza un cuerpo de más de 64 KB y los lotes de JSON-RPC
  (un pedido, un mensaje) antes de dárselo al SDK, y pone `maxToolInputElements` chico (las funciones de
  leer reciben un período o un texto): actualizar solo no alcanza. Sin las tareas experimentales del SDK
  (`InMemoryTaskStore`). Una prueba manda un `tools/call` de 60 KB con 50.000 elementos y mira que se
  rechaza sin pasar de un tope de memoria.
- **La autorización no es del SDK:** es propia (ADR-101), porque el SDK la trae armada para Express y
  porque las conexiones son del módulo `mcp`. El SDK recibe el pedido ya autorizado.
- **`Host` y `Origin`:** `/mcp` acepta solo el dominio de la instalación y pide siempre
  `Authorization`, sin cookies: un sitio que haga *DNS rebinding* no tiene nada que usar.

## Consecuencias

- Una dependencia nueva del servidor, que se mira en cada entrega como las demás.
- Sin avisos del servidor a la IA: si algún día una regla los pide, se revisa el modo sin estado.
- Probar `/mcp` es mandar JSON-RPC por HTTP: las pruebas usan el cliente del mismo SDK contra el
  servidor de prueba.
