# 19 · Conectar una IA: resumen

Una IA de afuera, la de la persona, se conecta a Ferrebress por MCP (el protocolo estándar para que
una IA use las funciones de otro sistema) y hace lo que la persona le pide. Reglas completas en
[rules.md](rules.md); las pantallas, en [screens.md](screens.md).

**Estado:** reglas y maqueta 1.5 aprobadas. Primero solo para leer.

**Lo que ve cada rol:** quien tiene el permiso «Conectar una IA» (R2.1; 02 · R9.2); Administración →
IA conectadas, también quien tiene «Cambiar los ajustes» (R3.6).

## Cada regla en una línea

- **Qué es:** cualquier asistente que hable MCP, probado con Claude; la IA y su costo son de la
  persona, no usa la clave ni el tope de Administración, y lo que lee sale hacia esa IA (R1).
- **Permiso:** «Conectar una IA»; la IA actúa con los permisos de la persona en ese momento, y se
  puede limitar a «Solo leer» (R2).
- **Conectar:** por HTTPS al servidor de la ferretería, autorizando con Google en ese momento en una
  página de la aplicación que muestra bien grande el dominio al que vuelve la IA, con tres avisos,
  cada uno en un renglón corto con su «?»; solo se aceptan los dominios de la lista que fija quien
  tiene «Cambiar los ajustes» (de arranque, los de Claude); como mucho 5 IA conectadas por persona;
  dura los días que fija Administración; la persona la ve y la corta en Configuración → Lo tuyo (R3).
- **IA conectadas:** la ven quien tiene «Conectar una IA» o «Cambiar los ajustes»; cortar y el
  interruptor, solo el segundo. Se corta con «Cortar», al vencer y con la baja; quien pierde
  «Conectar una IA» conserva la conexión, que no anda hasta que se lo devuelvan (R3.6, R3.7).
- **Leer:** productos con precio y stock, ventas y «Cómo va el negocio», lo que deben los clientes,
  la deuda con proveedores, los pedidos pendientes y las anomalías abiertas; sin «Ver la ganancia»,
  sin ganancia; sin «Ver costos», sin costos (R4.1).
- **Nunca sale:** los datos personales de 13 · R12.3, salvo el nombre del cliente (las notas de los
  clientes tampoco salen); el certificado de ARCA, las claves, las sesiones y las huellas (R4.2).
- **Interruptor:** en Administración → IA conectadas, prendido de arranque; apagado, ninguna IA anda,
  sin cortar las conexiones (R5).
- **Cambiar algo, después:** presupuestos, pedidos a proveedores y márgenes; nunca cobrar, anular,
  mover dinero de la caja, administrar personas ni roles, ni cambiar ajustes; siempre con la
  confirmación de la misma persona en la aplicación (huella en el celular), con un número en el
  marco que lleva a «Lo que pide la IA», y vence a los 10 minutos de arranque (R6).
- **Límites:** 30 pedidos por minuto y 100 renglones por respuesta de arranque; la conexión dura
  30 días; todo en Administración (R7, R3.4).
- **Quién hizo qué:** todo, también lo que solo lee, «vía IA» y con el nombre de la IA (R8).
- **Lo de afuera:** los textos de las listas de los proveedores y los nombres de los clientes son
  datos marcados y recortados; nada sale de la aplicación; nada cambia sin confirmar (R9).
- **Sin conexión y seguridad:** la IA va al servidor, no al local; la IA nunca recibe la sesión; el
  servidor controla todo en cada pedido (R10, R11).

## Lo que falta decidir

Nada.
