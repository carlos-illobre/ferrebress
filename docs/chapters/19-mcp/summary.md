# 19 · Conectar una IA: resumen

Una IA de afuera (un asistente con el que la persona conversa) se conecta a Ferrebress por MCP, el
protocolo estándar para que una IA use las funciones de otro sistema, y hace lo que la persona le
pide: consultar y, más adelante, cambiar cosas. Todavía sin reglas: este resumen dice qué es, lo
decidido y lo que falta decidir.

**Estado:** análisis pendiente (etapa 1).

**Entrega:** extensión. Se analiza y se diseña ahora, y se construye después del núcleo.

## Lo decidido

- **Primero, solo leer.** Las funciones que cambian algo llegan después.
- **La IA actúa como una persona, con su rol:** ve y hace solo lo que esa persona puede ver y hacer.
- **Cada acción que cambia algo, con la confirmación de la persona.**
- **Todo queda en Quién hizo qué (05),** marcado «vía IA».
- **Lo que llega de afuera no es una orden:** los datos que la IA lee (por ejemplo, los nombres de los
  productos de las listas de los proveedores, 08) pueden traer instrucciones escritas a propósito.
  Ferrebress los entrega como datos y nada de lo que la IA lea cambia algo sin la confirmación de la
  persona.
- **La IA es de la persona, no de Ferrebress:** no usa la clave de la IA de Administración ni cuenta
  en su tope (constitución, XIV).

## Lo que falta decidir

- Qué funciones de lectura van primero, y después cuáles que cambian algo.
- Con qué IA se conecta y cómo se conecta y se autoriza; cuánto dura la autorización y cómo se corta.
- Qué permiso hace falta y si se puede limitar a menos de lo que permite el rol.
- Qué confirma la persona, dónde y cómo.
- Qué datos no salen nunca hacia la IA (los datos personales de los clientes, los costos).
- Los límites: cuántos pedidos, cuántos datos por respuesta.
- Qué queda en Quién hizo qué: también lo que la IA solo leyó.
- Qué pasa sin conexión y con la extensión desinstalada.
- Cómo se cuida de las instrucciones escondidas en los datos.
