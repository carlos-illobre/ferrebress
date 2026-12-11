# 00 · La aplicación: resumen

Lo que vale en toda la aplicación: el marco, el menú y sus números, el ojo, el foco y «Otras cosas»,
los textos, la conexión, la versión nueva, el manual, las esperas, los formatos, los errores y lo
privado, el ambiente de pruebas, el modo claro y oscuro con las paletas, los colores de los medios de
pago, la marca y la lista de atajos. Reglas completas en [rules.md](rules.md).

**Estado:** aprobado.

**Lo que ve cada rol:** el capítulo entero, para cualquiera, salvo las pestañas que pide un permiso de
02 · R9.2, que no aparecen para quien no lo tiene, sin hueco ni «Pronto»; sin «Trabajar sin conexión»,
nada del negocio se guarda en el dispositivo; sin «Atajos de teclado», todo se hace con el mouse (R12).

## Cada regla en una línea

- **Menú:** Vender · Caja · Catálogo · Depósito · Negocio · Más; en el celular, Caja es una pestaña
  de Vender, fija al lado de Vender, y nunca va a «Más» (Vender: Vender · Ventas del día ·
  Presupuestos · Pedidos de clientes; Caja: Caja · Cierres; Catálogo: Productos · Listas · Duplicados
  · Ítems libres; Depósito: Stock · Fallados · Para comprar · Pedidos a proveedores · Recibir ·
  Conteos; Negocio: Resumen · Ventas · Compras · Inventario · Gastos · Para el contador · Clientes ·
  Proveedores · Lo que no se vendió; Más: Procesos · Mejoras y errores · Usuarios · Configuración ·
  Administración · Manual) (R1.1, R1.2).
- **Marco:** las pestañas son la vista, no la forma (pestañas, cajones u objetos, cada una con su
  número); las que no entran van a un «Más» al final de la tira; lo que falta dice «Pronto»; siempre
  abre en la primera opción y no recuerda nada; una sola acción principal por pantalla (en una lista
  con una acción por renglón, solo la del primero); el menú de la persona tiene «Avisar» y «Salir»;
  una sola aplicación que se adapta a cualquier pantalla (R1).
- **Números del menú:** Duplicados, stock bajo en Depósito, facturas vencidas en Negocio y en
  Proveedores, las anomalías en Más y Administración, lo nuevo en Mejoras y errores (sin sumarse al de
  Más) y lo que pide una IA conectada (R1.9).
- **El ojo:** uno solo, en la barra de arriba; oculta como «$ ••••» los costos, los márgenes, la
  ganancia, la caja y sus cierres, las ventas del día, la deuda con proveedores, las cuentas corrientes
  y «Cómo va el negocio»; los precios de venta y el total de la venta en curso, siempre a la vista;
  Vender no tiene ojo propio; queda como lo dejó la persona en ese dispositivo; está siempre para quien
  entró; no es un permiso; lo que se manda o se imprime sale completo (R1.13 a R1.16).
- **El foco y «Otras cosas»:** en la computadora, el cursor en la caja principal; en el celular, nunca
  en una caja; lo que se usa menos va en «Otras cosas» del renglón, de la ficha (o su dorso) o de la
  pantalla; un filtro de un toque o una acción principal puede estar además a la vista; sin «Atajos de
  teclado», el teclado hace solo lo del navegador (R2).
- **Textos:** cortos en la computadora y en el celular; lo que explica va en una ayuda «?», igual en
  los dos; lo que una regla obliga a mostrar se ve siempre, corto; una lista vacía muestra su título y
  la acción; los números que filtran muestran solo los que tienen algo, salvo un selector; la
  excepción es la entrada (R3).
- **Conexión:** una luz con tres estados y el detalle de lo pendiente (en la computadora, la tarjeta
  aparece sola mientras hay algo pendiente o el vínculo caído; en el celular, solo cuando no está todo
  en línea), en rojo si algo lleva demasiado sin mandarse; sin conexión, lo que no anda se pone gris y
  solo deja salir y avisar; sin consultas propias (R4).
- **Versión nueva:** recién abierta se actualiza sola; en uso avisa y se puede cerrar; en segundo
  plano y sin nada a medio hacer, se actualiza sola; si el servidor ya no la entiende, se bloquea con
  «Actualizar» (R5).
- **Manual:** desde la entrada y desde Más → Manual; selector de dispositivo, buscador, capítulos
  plegables, «pronto» para lo que falta, también en producción; cada paso con su captura, lo señalado
  en un color propio del manual; necesita internet (R6).
- **Esperas:** nada antes de 300 ms, marca de espera después, qué se está haciendo pasado 1 s;
  búsquedas con 150 ms de espera y cancelando la anterior (R7).
- **Formatos:** todo número calculado dice cómo se calcula; «$ 45.500», los precios con los decimales
  del paso de redondeo (los costos y los importes de un comprobante de compra, con centavos); las
  deudas y los totales, en pesos enteros si el paso es de $ 1 o más, y si no, con los decimales del
  paso, redondeados la mitad para arriba, nunca cortados; el total que se cobra y la deuda con
  proveedores, siempre exactos; cantidades con su unidad («3 un.», «1,5 kg», «2 m», «0,5 L»); la hora
  del servidor en la zona del negocio; las fechas, en las listas «hoy», «ayer» y dd/mm, y en fichas,
  planillas e impresos dd/mm/aaaa; cada persona elige solo el formato de la hora (R8).
- **Si algo falla:** «Algo salió mal» con «Avisar y seguir» y «Seguir sin avisar», el código y la
  hora; el aviso va a Mejoras y errores con la captura tapada y los últimos pasos, y sin mandar no se
  borra al salir (R9).
- **Lo privado:** la captura tapa todos los datos personales de 13 · R12.3 (también la razón social)
  y todo lo que pide un permiso para verse: costos, ganancia, deuda con proveedores, cierres de caja y
  datos de clientes (R9.4).
- **Ambiente de pruebas:** cinta de obra amarilla y negra fija y cartel (R10).
- **Modo claro y oscuro, y las paletas:** un botón de sol y luna siempre a la vista; arranca como el
  dispositivo y, una vez tocado, el dispositivo recuerda la elección (no la persona, no se espeja); el
  cambio es un fundido; «Volver a como viene» de Configuración lo devuelve a como está el dispositivo;
  cada paleta tiene su claro y su oscuro, y modo y paleta se eligen por separado; lo impreso sale en
  claro y con colores neutros (R11.1 a R11.9).
- **Medios de pago y señales:** cada medio de pago con su color, en las cuatro paletas (R11.10), a una
  distancia de color de 20 o más de los otros, de las señales y de la acción (R11.12); el texto pasa
  4,5:1 en todas (R11.11); el color de error deja leer la letra blanca encima (R11.13).
- **La marca:** el nombre «Ferrebress», el logo oficial (la F de cintas) y «Ferrebress pruebas» en el
  ambiente de pruebas; las paletas son las cuatro de «Colores» (R13).
- **Atajos de teclado:** la lista agrupa por dónde está cada acción («Más · <pestaña>», «Otras
  pantallas»; R14.1); Esc mientras espera avisa «Esa tecla es para moverse» (R14.2); una acción sin
  tecla dice «Sin tecla» (R14.3).

## Lo que falta decidir

- Nada.
