# 00 · La aplicación: resumen

Lo que vale para toda la aplicación. Reglas completas en [rules.md](rules.md).

**Estado:** aprobado.

**Entrega:** Núcleo, entero. Lo que da una extensión no instalada no aparece, sin hueco ni «Pronto»; Más → Extensiones es la tienda (18); sin «Mejoras y errores», «Algo salió mal» solo dice qué pasó y sigue; sin «Sin conexión», nada se guarda en el dispositivo (R12).

## Cada regla en una línea

- **Marco:** menú Vender · Caja · Catálogo · Depósito · Negocio · Más, con pestañas por parte (la vista, no la forma: pueden ser pestañas, cajones u objetos, cada una con su número) (Vender:
  Vender · Ventas del día · Presupuestos · Pedidos de clientes; Caja: Caja · Cierres; Catálogo: Productos · Listas · Duplicados · Ítems
  libres; Depósito: Stock · Fallados · Para comprar · Pedidos a proveedores · Recibir · Conteos; Negocio: Resumen ·
  Ventas · Compras · Inventario · Gastos · Para el contador · Clientes · Proveedores · Lo que
  no se vendió); en el celular, Caja es una pestaña de Vender, fija al lado de Vender, y las
  pestañas que no entran van a un «Más» al final de la tira, nunca Caja; lo
  que falta dice «Pronto»; siempre abre en la primera opción y no recuerda nada;
  un número al lado de una opción dice cuánto hay para mirar (el de Más, solo lo que pide hacer algo;
  Mejoras y errores lleva el suyo sin sumarse); una sola acción principal por pantalla, la que más se
  destaca (en una lista con una acción por renglón, solo la del primero); el menú de la persona tiene «Avisar» y «Salir» (R1).
- **Una sola aplicación** que se adapta a cualquier pantalla (R1.5).
- **Teclado (solo computadora):** cursor con Tab, marca con las flechas; ← → pestañas y menú, ↑ ↓
  menú y listas; Enter activa, Esc cierra; como mucho 8 letras fijas por pantalla (Alt + letra),
  solo para las acciones principales, visibles mientras Alt está apretado y en la ayuda (sin fila
  fija al pie) y válidas solo en la pantalla que se ve; las «?» no llevan letra; Alt O cambia el
  modo en toda la aplicación; lo demás, en «Otras cosas» del renglón, de la ficha o de la pantalla, que se abre con
  Alt + . (el de una ficha puede ser su dorso, que se da vuelta), se recorre con ↑ ↓, se elige con Enter o con la letra de cada opción y se cierra con Esc;
  las letras solas de una lista a la que lleva una letra fija (los grupos de Administración) no
  cuentan en las 8; un filtro que se toca de una vez, o una acción principal sin letra que el capítulo
  nombra, puede estar además a la vista (R2).
- **Celular:** el cursor nunca arranca en una caja de texto (R2.12).
- **Textos:** cortos en la computadora y en el celular; lo que explica va en una ayuda «?» o en un
  desplegable, al lado de lo que explica, igual en los dos; lo que una regla obliga a mostrar
  (aviso, error, estado, bloqueo) se ve siempre, corto; una lista vacía muestra su título y la
  acción, con la explicación en «?»; los números que filtran muestran solo los que tienen algo, salvo
  un selector, que muestra todas sus opciones, también las que están en 0 («Vencido 0»); la
  excepción es la entrada, que vende la aplicación (R3, 01 · R7.1).
- **Conexión:** una luz con tres estados y el detalle de lo pendiente (en la computadora, en el menú
  solo la luz, y su tarjeta al tocarla, mientras hay algo pendiente o con el vínculo caído después de
  usarlo, salvo «Desconectar» tocado ahí; cerrada a mano, no vuelve hasta que cambie el estado; en
  el celular, solo cuando no está todo en línea), en rojo si algo lleva
  demasiado sin mandarse; sin conexión, lo que no anda se pone gris (se lee, no se toca) y solo deja
  salir y avisar; sin consultas propias (R4).
- **Versión nueva:** recién abierta se actualiza sola; en uso avisa y se puede cerrar; en segundo plano y
  sin nada a medio hacer, se actualiza sola; si el servidor ya no la entiende, se bloquea con
  «Actualizar» (R5).
- **Manual:** desde la entrada y desde Más → Manual; selector de dispositivo,
  buscador, capítulos plegables, «pronto» para lo que falta, también en producción; cada paso con su
  captura, lo señalado en un color propio del manual; como mucho 8 letras fijas; necesita
  internet (R6).
- **Esperas:** nada antes de 300 ms, marca de espera después, qué se está haciendo pasado 1 s; búsquedas con 150
  ms de espera y cancelando la anterior (R7).
- **Formatos:** «$ 45.500», los precios con los decimales del paso de redondeo (los costos y los
  importes de un comprobante de compra, con centavos); las deudas y los totales, en pesos enteros si el
  paso es de $ 1 o más, y si no, con los decimales del paso; el total que se cobra y la deuda con
  proveedores, siempre exactos, con sus centavos; cantidades con su unidad; la hora del
  servidor en la zona del negocio, igual para todos; las fechas, en las listas «hoy», «ayer» y dd/mm
  (dd/mm/aa si no es del año actual), y en fichas, planillas e impresos dd/mm/aaaa; cada persona elige solo el formato de la hora (R8).
- **Si algo falla:** «Algo salió mal» con un botón para avisarlo, con la captura tapada y los últimos
  pasos; el aviso va a Mejoras y errores (12) y, sin mandar, no se borra al salir (R9).
- **Ambiente de pruebas:** cinta de obra amarilla y negra fija y cartel (R10).
- **Modo claro y oscuro, y las paletas:** un botón de sol y luna siempre a la vista (menú lateral en la computadora,
  cabecera en el celular, un rincón en la entrada); arranca como el dispositivo y, una vez tocado, el
  dispositivo recuerda la elección (no la persona, no se espeja); el cambio es un fundido, en el acto
  sin animaciones; cada color tiene su versión oscura con el mismo significado; Alt O lo cambia en la
  computadora; «Volver a como viene» de Configuración lo devuelve a como está el dispositivo; cada
  paleta de colores (04 · R11) tiene su claro y su oscuro, y modo y paleta se eligen por separado;
  los medios de pago y las señales se reconocen en las cuatro paletas, y el texto pasa 4,5:1 en todas;
  lo impreso sale siempre en claro y con colores neutros, sea cual sea la paleta (R11).

## Lo que falta decidir

- Nada. Más adelante: importes en dólares para algunos productos (tarea T108).
