# 19 · Conectar una IA: resumen

Una IA de afuera, la de la persona, se conecta a Ferrebress por MCP (el protocolo estándar para que
una IA use las funciones de otro sistema) y hace lo que la persona le pide. Reglas completas en
[rules.md](rules.md); las pantallas, en [screens.md](screens.md).

**Estado:** reglas y pantallas escritas con las respuestas de Carlos; por aprobar (etapa 1).

**Entrega:** extensión «Conectar una IA». Se construye después del núcleo, primero solo para leer.

## Cada regla en una línea

- **Qué es:** cualquier asistente que hable MCP, probado con Claude; la IA y su costo son de la
  persona, no usa la clave ni el tope de Administración, y lo que lee sale hacia esa IA (R1).
- **Permiso:** «Conectar una IA»; la IA actúa con los permisos de la persona en ese momento, y se
  puede limitar a «Solo leer» (R2).
- **Conectar:** por HTTPS al servidor de la ferretería, autorizando con Google en ese momento en una
  página de Ferrebress que dice todo; dura los días que fija Administración; la persona la ve y la
  corta en Configuración → Lo mío; quien tiene «Cambiar los ajustes» ve y corta las de todos; se
  corta también con la baja y al desinstalar (R3).
- **Leer:** productos con precio y stock, ventas y «Cómo va el negocio», lo que deben los clientes,
  la deuda con proveedores, los pedidos pendientes y las anomalías abiertas; nunca los datos
  personales de los clientes, las claves, el certificado, las sesiones ni las huellas (R4).
- **Interruptor:** en Administración → IA conectadas, prendido de arranque; apagado, ninguna IA anda,
  sin cortar las conexiones (R5).
- **Cambiar algo, después:** presupuestos, pedidos a proveedores y márgenes; nunca cobrar, anular,
  mover dinero, administrar personas ni instalar extensiones; siempre con la confirmación de la misma
  persona en Ferrebress (huella en el celular), que vence (R6).
- **Límites:** pedidos por minuto y renglones por respuesta, de Administración (R7).
- **Quién hizo qué:** todo, también lo que solo lee, «vía IA» y con el nombre de la IA (R8).
- **Lo de afuera:** los textos de afuera son datos marcados y recortados; nada sale de Ferrebress;
  nada cambia sin confirmar (R9).
- **Sin conexión y seguridad:** la IA va al servidor, no al local; la IA nunca recibe la sesión; el
  servidor controla todo en cada pedido (R10, R11).

## Lo que falta decidir

- El valor de arranque y el rango de los ajustes de 06 · R23.8: los minutos para confirmar, los
  pedidos por minuto, los renglones por respuesta y los días de una conexión.
- Dónde se entera la persona de que la IA le pide algo.
- Si cortar las conexiones de todos es de «Cambiar los ajustes» o de otro permiso.
