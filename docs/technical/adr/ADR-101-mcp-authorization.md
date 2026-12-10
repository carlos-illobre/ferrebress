# ADR-101: Autorizar una IA conectada: OAuth propio, con Google en ese momento y claves que solo sirven para el MCP

**Estado:** propuesto (etapa 3, grupo G7)

## Contexto

Para conectar una IA (Zócalo 11 · R3), la IA lleva a la persona a una página de la aplicación, donde
entra con Google **en ese momento**, aunque tenga una sesión abierta (R11.3), ve tres avisos, elige
«Solo leer» y autoriza (R3.2). La IA nunca recibe la sesión ni nada que sirva para entrar: solo una
clave que sirve para el MCP, que vence a los días de Administración y se corta (R3.4, R3.7, R11.1). El
protocolo MCP autoriza con OAuth 2.1: el cliente (la IA) descubre el servidor de autorización, puede
registrarse solo y usa el código con PKCE.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Un servidor de autorización propio, chico, en el módulo `mcp`: registro dinámico, código con PKCE `S256`, una clave opaca por conexión guardada como huella, sin claves de renovación** | Lo pide el protocolo y lo usan los clientes MCP; la clave se controla en cada pedido contra la tabla de conexiones (cortar es borrar la fila); sin servicios de afuera | Hay que escribirlo y probarlo con cuidado: unas 300 líneas |
| Google como servidor de autorización de la IA | No se escribe OAuth | La IA tendría una clave de Google de la persona, no de Ferrebress; no se puede limitar a «Solo leer» ni cortar desde la aplicación |
| Un servicio de identidad de afuera (Auth0 y parecidos) | Completo | Costo por ferretería, otra cuenta, y los datos de quién conectó qué afuera |
| Claves cortas con renovación | Una clave robada dura poco | El servidor ya controla la conexión en cada pedido: cortar anda en el momento igual; agrega una tabla y otro flujo sin ganar nada |
| Una clave que la persona copia y pega en su IA | Lo más simple | No es lo que hacen los clientes MCP; la clave queda escrita en lugares que no controlamos; no pide Google en ese momento |

## Decisión

- **Descubrimiento:** `/.well-known/oauth-protected-resource` (RFC 9728) y
  `/.well-known/oauth-authorization-server` (RFC 8414). `/mcp` sin clave válida contesta `401` con
  `WWW-Authenticate` que apunta al primero.
- **Registro dinámico** (RFC 7591) sin clave de cliente: nombre y direcciones de vuelta, `https` de un
  dominio de la lista que fija «Cambiar los ajustes» (de arranque, los de Claude; 19 · R3.2) o de la misma
  máquina (`localhost`, `127.0.0.1`). El nombre es texto de afuera: se limpia y se recorta. Un
  cliente que no llega a conectarse se borra al día. Con límite por dirección y un tope total de clientes sin conexión.
- **Autorizar:** `GET /mcp/authorize` valida el cliente, la dirección de vuelta exacta y el PKCE
  `S256` (sin `plain`); si el cliente o la vuelta no valen, no vuelve a ningún lado. La pantalla
  muestra grande el dominio adonde vuelve. Con 5 conexiones vigentes, la persona no autoriza otra (19 ·
  R3.3). El pedido queda 10 minutos en memoria (límite por dirección y un tope de pedidos abiertos: se
  descarta el más viejo) y la persona sigue en la aplicación (`/connect-ai`), con el número del pedido
  en el fragmento de la dirección, que no viaja al servidor ni queda en registros. Ahí entra con Google
  (la verificación es de `sign-in`, sin abrir sesión) y decide.
- **El código:** 128 bits al azar, 60 segundos, un solo uso, atado al cliente, a la vuelta y al
  `code_challenge`. Si llega por segunda vez, se rechaza y se corta la conexión que se creó con él (OAuth
  2.1: el código se filtró).
- **El emisor y las direcciones** de `/.well-known/*` salen del dominio configurado, nunca de `Host`. El
  `nonce` de Google de `/connect-ai` es de ese pedido: el pase de la entrada no sirve para autorizar.
- **La clave de la conexión:** 256 bits al azar, que se entrega una vez en `POST /mcp/token`; la base
  guarda su SHA-256. Vale lo que dura la conexión (los días de Administración, de arranque 30); sin
  renovación: al vencer, la IA vuelve a autorizar. Cortar, la baja de la persona, «Cerrar todas» o
  «Se perdió un celular» de esa persona (02 · R5.4) o el vencimiento borran la fila y la clave deja de servir en el pedido siguiente.
- **En cada pedido** se busca la conexión por la huella de la clave (en memoria), y se miran el
  interruptor, la persona, sus permisos de ese momento y el tope (R11.2).
- **La clave no sirve para otra cosa:** `/api` no lee `Authorization`; la sesión es la cookie de
  siempre (ADR-015) y nunca llega a la IA.

## Consecuencias

- El servidor sale de su forma de siempre (todo con sesión, en `/api`): `/mcp`, `/mcp/*` y
  `/.well-known/oauth-*` corren sin sesión, con sus límites, y Caddy los pasa al servidor.
- Antes de programar se prueba con el conector de Claude que el registro dinámico y el PKCE andan como
  se espera (tarea 1 del diseño).
- Si algún día se pide que la IA renueve sola sin volver a autorizar, se suman las claves de
  renovación sin cambiar la tabla de conexiones.
