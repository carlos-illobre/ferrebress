# 15 · Sin conexión: resumen

Trabajar sin internet, en dos etapas: entrar sin conexión y trabajar sin conexión. Reglas completas
en [rules.md](rules.md); las pantallas, en [screens.md](screens.md).

**Estado:** etapa a (entrar sin conexión): Carlos la probó y anda, falta el manual. Etapa b
(trabajar sin conexión): reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** el capítulo entero, quien tiene el permiso «Trabajar sin conexión» (R1.2,
R14; 02 · R9.2); «Hecho sin conexión», quien tiene «Revisar las anomalías» (R11.4).

## Cada regla en una línea

### Etapa a: entrar sin conexión

- **La idea:** el sistema no frena, revisa: sin conexión deja entrar a quien conoce y, al volver la
  conexión, el servidor lo confirma. Lo que ya pasó en el mostrador no se frena.
- **La opción:** «Trabajar sin conexión», en Configuración del celular y de la computadora; solo con
  el permiso (al empezar, el Administrador y el Superadministrador). En el celular, solo si la huella
  está vinculada (sin ella, apagada y dice por qué); la computadora no pide huella y no deja entrar
  sin conexión. Se apaga sola si la cuenta se da de baja o pierde el permiso (R1).
- **Entrar sin conexión:** con la huella (las horas se cuentan con el tiempo medido en el celular,
  no con su reloj), solo la cuenta vinculada a ese celular, si estaba activa en el último contacto,
  hasta 24 horas después de ese contacto y no si la sesión se cerró desde otro dispositivo (R2).
- **Al volver la conexión:** el servidor revisa la prueba de la huella; si pasa, se sigue sin volver
  a entrar; si no, aparece la entrada encima, sin perder nada (R3).

### Etapa b: trabajar sin conexión

- **Sin conexión se puede** vender, anular, corregir, cambiar, vender en cuenta corriente y anotar «No
  llevó» (10); cobrar pagos de clientes y el alta rápida (13); anotar retiros, gastos e ingresos de la
  caja y cerrarla (14); recibir mercadería a mano (11); contar (16); y mandar un aviso de error o de
  mejora (12). **Necesita conexión:** ajustar stock, pedidos, pagos a proveedores, la foto de un
  comprobante, datos de clientes, presupuestos, pedidos de clientes y empezar o cerrar un conteo (R4).
- **El tope de horas** que fija Administración, de arranque 24, cuenta para entrar y para trabajar, y
  también lo controla el servidor; pasado el tope, solo se ve, y una venta sin cobrar queda en la
  pantalla (R4.3, R4.4).
- **La computadora también tiene la opción,** con el mismo permiso: no para entrar sin conexión, sino
  para seguir con la sesión ya abierta, con las mismas reglas y el mismo tope (R5).
- **La copia:** el catálogo sin costos, con el stock y la oferta; los proveedores, solo el nombre; los
  clientes activos con el nombre, el teléfono, el CUIT (excepción, por la factura A sin conexión), la
  condición frente al IVA, el saldo, el límite, el descuento y «atrasado», sin DNI, razón social,
  domicilio, correo, notas ni compras; las fotos de los productos, no. Se pone al día sola solo por
  Wi-Fi; pasados los días que fija Administración, de arranque 3, avisa y ofrece «Ponerla al día con
  datos» (R6).
- **Va cifrado:** en el celular, con la huella, que se pide una vez por apertura, cuando hace falta;
  un celular que no cifra con la huella no prende la opción ni entra sin conexión, y dice por qué; en
  la computadora, la clave la da el servidor, y recargar la pestaña sigue andando y cerrarla no
  (R6.7).
- **Al apagar la opción, dar de baja la cuenta o denunciar el celular,** la copia se borra; lo que
  estaba sin mandar no: se manda (R6.9). Perder lo no enviado es un riesgo aceptado (R6.10).
- **Mandar lo hecho:** sale solo apenas vuelve la conexión, también con datos móviles, en el orden en
  que se hizo, sin duplicarse; la hora es la del servidor más lo que midió el cronómetro, y es la que
  queda en la venta, en su factura y en la caja; si no alcanza, «hora no confirmada», y si es
  imposible, «Hora imposible» (R7).
- **La factura** de una venta hecha sin conexión se emite al volver, con la fecha de la venta; si ARCA
  ya no la acepta, se emite sola con la fecha del día (R7.7).
- **Lo que llega más de 30 días después** de cerrada su sesión se rechaza y se avisa (R7.5).
- **«Salir» con cosas sin mandar** avisa cuántas hay y deja salir; se mandan cuando esa persona
  vuelve a entrar ahí con conexión (R7.8).
- **Lo que revisa el servidor:** precio distinto o debajo del costo, venta sobre el límite, cliente
  repetido y lo que llega después del cierre de caja pasan con anomalía; dos ventas del mismo
  producto pasan las dos; de dos correcciones de lo mismo, se aplica la que llega primero y la otra va
  a revisión; lo de un producto unido va al unido; lo contado en un conteo cerrado se pierde, con
  aviso (R8).
- **Va a revisión** lo hecho por alguien dado de baja o desde un celular denunciado, en una entrada no
  confirmada, con un permiso perdido mientras tanto, con una sesión cortada con «Cortar sesiones y
  huellas» y después del tope de horas (R8.2, R9).
- **Los avisos:** de lo rechazado, de lo perdido y también de lo que va a revisión; lo de los demás
  se ve como estaba en el último contacto; «Sin mandar» en «Ventas del día», en la caja y en cada
  lista; la luz en rojo pasadas las horas que fija Administración, de arranque 4 (R10).
- **«Hecho sin conexión»** lo revisa quien tiene «Revisar las anomalías», que no decide lo propio;
  agrupado por envío, con «Aceptar» y «Rechazar» sueltos o para todo el envío; un cierre de caja que
  chocó con otro tiene solo «Rechazar» y «Visto», y se avisa a quien lo cerró (R11).
- **Rechazar:** de una venta, la mercadería igual salió y el dinero igual entró: el stock se ajusta y
  el dinero queda como diferencia de caja; un cobro de cuenta corriente no baja la deuda y el dinero
  queda como diferencia de caja; una recepción no suma stock, que se corrige con un «Hay N» o un
  conteo; un retiro, un gasto, un ingreso o un cierre de caja quedan como diferencia de caja (R11.5).
- **Quién hizo qué:** cada acción hecha sin conexión, con su marca y sus dos horas; lo que no pasó, y
  aceptar o rechazar, con quién (R12).

## Lo que falta decidir

Nada.
