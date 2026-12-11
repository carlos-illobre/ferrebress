# 06 · Administración: reglas

Lo que Ferrebress pone en Administración de Zócalo: sus ajustes para todos, en sus grupos, sus tipos
de anomalía y lo que las resuelve, sus pantallas de Administración y la IA. La pantalla,
cómo se guarda un ajuste, los ajustes de Zócalo y las anomalías son de Zócalo
([capítulo 06 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/06-administration/rules.md)). Los números de las reglas son los mismos que en
Zócalo; R3, R4, R8, R10, R12 y R14 a R20 son solo de Ferrebress, y R13, la IA, es entera de Ferrebress.

**Estado:** aprobado y programado; R8 y los tipos de anomalía, con el capítulo 08; R12 (las fotos de
los productos), aprobada.

## 1. La pantalla

- **R1.2** **Qué roles pueden cambiar los ajustes** (Zócalo 06 · R1.2): a quien no tiene «Cambiar los
  ajustes», la pantalla le dice arriba los nombres de los roles que lo tienen (por ejemplo,
  «Administrador»), aunque no tenga «Ver las personas»: es la excepción a 02 · R9.2, para que sepa a quién
  pedírselo. Los nombres de las personas que tienen esos roles, y quién da el permiso, siguen pidiendo «Ver
  las personas».
- **R1.3** **Los grupos de Ferrebress** (punto «Los ajustes para todos»), antes de los de Zócalo: los
  precios (el redondeo, los márgenes rápidos, los días de un costo viejo, R14.4, y las fotos de los
  productos, R12), las listas de precios (R8, con la cotización del dólar y los días sin cambiarla,
  R14.1 a R14.3), vender (R15), la factura (R16), el depósito (R17), las compras (R18), los clientes
  (R19) y la caja y los números del negocio, con las categorías de gastos (R20): ocho grupos. Con los
  cuatro de Zócalo (el negocio; el acceso; sin conexión; y mejoras y errores y procesos) son 12 grupos
  y unos 60 ajustes. Los datos del negocio (R16.2) van en el grupo «El negocio» de
  Zócalo.
- **R1.4** **Lo que solo cambia el Superadministrador** (punto «Los permisos del
  Superadministrador»), además de la clave de la IA: el CUIT y el certificado de ARCA (R16.3).
- **R1.10** **Las pantallas de Administración de Ferrebress,** con su acceso directo: Archivos de
  listas (R10) y Lectores (08 · R5.8).

## 2. Cómo se guarda un ajuste

- **R2.1** **Piden confirmación** el redondeo (R3.4) y la cotización del dólar (R14.2).

## 3. El redondeo

- **R3.1** **El precio de venta que calcula el sistema se redondea siempre para arriba**, al
  múltiplo siguiente del paso elegido. Un precio que ya es múltiplo queda igual. Con el paso de
  $ 1.000: $ 15.001 pasa a $ 16.000, y $ 15.000 queda en $ 15.000.
- **R3.2** **Se elige solo el paso,** de esta lista: sin redondeo, $ 0,05, $ 0,10, $ 0,50, $ 1,
  $ 5, $ 10, $ 50, $ 100, $ 500, $ 1.000, $ 5.000 o $ 10.000 (un 1 o un 5 seguido de ceros, entre
  un centavo y diez mil pesos). «Sin redondeo» es el paso de un centavo: el peso no tiene fracciones
  de centavo. De arranque, $ 1.000. La dirección no se elige: siempre para arriba.
- **R3.3** **Dónde se aplica lo dice cada capítulo que calcula un precio** (el catálogo, la venta).
  El precio que alguien escribe a mano no se redondea, ni el de un servicio, que es el que está
  escrito en la lista propia (08 · R14.5; 10 · R7.7). La excepción es el cobro con un recargo
  por medio de pago o por cuotas (no con un descuento): ahí se redondea todo el total que
  se cobra, también esos precios (10 · R3.8).
- **R3.4** **Cambiar el paso recalcula en ese momento todos los precios de venta guardados.** Antes
  de guardar, se ve cuántos precios cambian y se confirma con «Cambiar 3.412 precios» o se cancela: es
  una de las dos confirmaciones de la pantalla, con la de la cotización del dólar (R14.2), porque
  cambia de golpe todos los precios del negocio. Si no
  cambia ningún precio, se guarda sin preguntar. Este ajuste no lleva «Deshacer»: para volver se
  elige el paso anterior, que muestra de nuevo cuántos cambian. Si entre que se vio el número y se
  confirmó cambió cuántos precios cambian, no se aplica: se vuelve a preguntar con el número nuevo.
- **R3.5** **Todos los precios quedan con el mismo redondeo:** no hay precios con el paso viejo y
  otros con el nuevo. Si recalcular falla, no cambia nada: ni el paso ni ningún precio.
- **R3.6** **Los precios se muestran con los decimales del paso:** con pasos de $ 1 o más, sin
  decimales («$ 16.000»); con $ 0,10 o $ 0,50, con un decimal; con $ 0,05 o sin redondeo, con dos
  («$ 1.201,37»). Los costos y la cuenta de un precio («Así se calcula») muestran siempre sus
  centavos, para que la cuenta cierre. No hay otro ajuste para ver los importes con decimales.
- **R3.7** **Los ejemplos del panel:** con «Ver costos» (08 · R1.2), unos productos del catálogo con su
  precio calculado y cómo queda con el paso que se mira; sin él, ejemplos inventados, porque con el
  precio calculado y el margen se podría sacar el costo.

## 4. Los márgenes rápidos

- **R4.1** **Son los cinco márgenes que se eligen de un toque para un producto** (capítulo 07), del
  primero al quinto; con «Atajos de teclado» (Zócalo 13), sus atajos de arranque son Alt + 1 a Alt + 5
  (07, pantallas). De arranque: 300, 200, 100, 50 y 25 %.
- **R4.2** **Siempre son cinco,** enteros de 1 a 10.000 %, sin repetirse. Se ordenan solos de mayor
  a menor: el primero es siempre el más alto.
- **R4.3** **Cambiar un margen rápido no cambia ningún producto:** el margen de cada producto queda
  guardado en el producto, y los márgenes rápidos solo sirven para elegirlo. Cambiar el margen de muchos
  productos a la vez no se hace desde acá.

## 8. Las listas de precios

- **R8.1** **Cuánto tiene que cambiar un costo para marcarlo «para revisar»** al ver qué cambia una
  lista (08 · R6.4): un porcentaje entero de 1 a 1.000; de arranque, 50 %.
- **R8.2** **Cuántos productos de un proveedor tiene que dar de baja una lista para avisarlo antes
  de aplicar** (08 · R6.5): un porcentaje entero de 1 a 100; de arranque, 20 %.
- **R8.3** **El tamaño máximo del archivo de una lista** (08 · R4.2): de 1 a 100 MB; de arranque,
  30 MB.
- **R8.5** **Desde cuántas filas se avisa antes de leer una planilla** (08 · R4.12): un entero de
  1.000 a 10.000.000; de arranque, 200.000. No es un tope: es cuándo se pregunta.
- **R8.6** **Cuánto pueden ocupar entre todos los archivos de las listas** (08 · R4.4): de 10 MB a
  100.000 MB; de arranque, 100 MB. Al pasarlo, se borran los más viejos; el más nuevo queda siempre.
- **R8.7** **A los cuántos días se borra el archivo de una lista que nunca se aplicó** (08 · R4.4): de
  1 a 3.650; de arranque, 30.
- **R8.4** **Valen desde la lista siguiente que se sube;** una lista que ya está en espera se vuelve
  a mirar con los valores nuevos.

## 10. Los archivos de las listas

- **R10.1** **Más → Administración → Archivos de listas** muestra los archivos que se guardan (08 ·
  R4.4), del más nuevo al más viejo: de qué proveedor, de qué lista y su estado, cuándo se subió y
  cuánto ocupa; y arriba, cuánto ocupan entre todos contra el tamaño de R8.6.
- **R10.2** **Quien tiene «Cambiar los ajustes» puede borrar uno a mano,** con «Deshacer» durante 5
  segundos (R2.1). El de una lista que se está leyendo o aplicando no se puede borrar. Borrar uno va a
  Quién hizo qué.
- **R10.3** **La ve quien tiene «Ver costos»** (08 · R1.2): muestra de qué proveedores son las listas.

## 12. Las fotos de los productos

Van en el grupo de los precios (R1.3).

- **R12.1** **El tamaño máximo del archivo de una foto** (07 · R8.4): de 1 a 30 MB; de arranque, 20 MB.
- **R12.2** **Vale desde la foto siguiente que se pone;** las ya guardadas quedan como están. El
  máximo cuida la memoria del servidor: más grande no entra en lo que tiene para abrir fotos.
- **R12.3** **En qué tamaño se guarda la foto no es un ajuste:** lo fija el sistema, para ocupar en
  el disco lo menos posible (07 · R8.5).

## 14. El dólar y los costos viejos

- **R14.1** **La cotización del dólar** es un ajuste de Listas de precios (08 · R15.3), que es el
  capítulo que la define; Vender solo la usa. Es una sola para todo el negocio: cuántos pesos vale
  un dólar, mayor que 0 y hasta $ 1.000.000, con hasta dos decimales. No tiene valor de arranque:
  se carga. Sin cotización, lo que viene en dólares dice «sin precio» y su lista no se aplica
  (08 · R15.4).
- **R14.2** **Cambiarla recalcula los precios de lo que tiene el costo en dólares, y se confirma
  antes,** como el redondeo (R3.4): se ve cuántos precios cambian y se confirma con «Cambiar N
  precios» o se cancela; si no cambia ninguno, se guarda sin preguntar. Todo o nada, y sin
  «Deshacer»: para volver se carga la anterior (08 · R15.3). La cambia quien tiene «Cambiar los
  ajustes».
- **R14.3** **Los días sin cambiar la cotización** desde los que queda la anomalía «Cotización sin
  actualizar», si hay productos con el costo en dólares (08 · R15.9), también de Listas de precios:
  de 1 a 90; de arranque, 7.
- **R14.4** **Los días desde los que un costo es viejo** y no cuenta para elegir el proveedor más
  barato (07 · R10.3): de 7 a 730; de arranque, 90.

## 15. Vender

- **R15.1** **Los ajustes de Vender** (10 · R9.5), con las reglas de cualquier ajuste (R2). Valen
  desde la venta siguiente: una venta ya cobrada no cambia.

  | Ajuste | Qué fija | Rango | De arranque |
  |---|---|---|---|
  | Tope de descuento | Hasta qué porcentaje descuenta cualquiera con «Vender», sin «Hacer descuentos sobre el tope» (10 · R3.4) | Un entero de 0 a 100 %; con 0, todo descuento pide el permiso | 10 % |
  | Ventas en espera | Cuántas a la vez por dispositivo (10 · R2.11) | De 1 a 20 | 5 |
  | Recargo o descuento por medio de pago | Un porcentaje para Efectivo, Débito, Transferencia o QR y Cuenta corriente (10 · R5.5) | Cada uno, de 50 % de descuento a 100 % de recargo, con hasta dos decimales | 0 % cada uno |
  | Cuotas de Crédito | La lista de cantidades de cuotas, cada una con su recargo (10 · R5.6) | De 1 a 12 renglones; cada cantidad, de 1 a 24 cuotas, sin repetirse; cada recargo, de 0 a 200 %, con hasta dos decimales | 1, 3 y 6 cuotas, con 0 % cada una |
  | Vigencia de los presupuestos | Los días que vale un presupuesto, y el precio de un pedido de cliente (10 · R17.3) | De 1 a 90 días | 7 días |
  | Días para retirar un pedido de cliente | Desde el aviso hasta «Sin retirar» (10 · R18.10) | De 1 a 365 días | 30 días |
  | Plazo de cambios y devoluciones | Los días desde la venta (10 · R15.2) | De 1 a 365 días | 15 días |
  | Garantía de lo fallado | Los meses en que se acepta algo fallado (10 · R15.3) | De 1 a 60 meses | 6 meses |
  | Diferencia de precio sin conexión | El porcentaje desde el que una venta hecha sin conexión va a las anomalías (10 · R8.4) | Un entero de 1 a 100 % | 10 % |

- **R15.2** **Las horas para vender sin conexión** no son un ajuste aparte: son las de la entrada
  (Zócalo 06 · R11.1; Zócalo 08 · R4.3). **La cotización del dólar y sus días** tampoco son de Vender: son de Listas
  de precios (R14.1, R14.3).

## 16. La factura

- **R16.1** **Los ajustes de la factura** (10 · R9.5):

  | Ajuste | Qué fija | Rango | De arranque |
  |---|---|---|---|
  | Monto para identificar al comprador | El total desde el que una venta a consumidor final pide el DNI (10 · R10.3) | Un importe en pesos enteros, de $ 1 a $ 1.000.000.000 | No tiene: se carga al instalar; mientras falta, no se pide el DNI y hay una anomalía (10 · R10.3) |
  | Plazo de una factura pendiente | Los días que se reintenta sola antes de la anomalía «Factura sin emitir» (10 · R10.7) | De 1 a 10 días | 5 días |
  | Días del enlace a la factura | A los cuántos días vence el enlace al PDF (10 · R11.4) | De 1 a 365 días | 30 días |

- **R16.2** **Los datos del negocio** que llevan la factura y su PDF se cargan acá, con «Cambiar los
  ajustes»: la razón social, el nombre de fantasía, el domicilio, la condición frente al IVA, el
  número del punto de venta (un entero de 1 a 99.999), el logo y el teléfono (10 · R10.1, R11.6). No
  tienen valor de arranque.
  - La razón social y el domicilio, de hasta 120 letras; el teléfono, de hasta 30. Ninguno vacío.
  - El nombre de fantasía, lo que dice el cartel del negocio («Ferretería El Tornillo»), es opcional,
    de hasta 120 letras; si está vacío, en su lugar va la razón social.
  - El país no es un dato que se carga: Ferrebress es de Argentina.
  - La condición frente al IVA se elige entre Responsable inscripto, Monotributista y Exento.
  - El logo es un PNG o un JPG de hasta 1 MB; el sistema lo achica para la factura.
- **R16.3** **El CUIT del negocio y el certificado de ARCA** los carga y los cambia solo quien tiene
  «Cargar el certificado de ARCA», del rol Superadministrador (10 · R10.13; 02 · R7.4). El
  certificado no se vuelve a mostrar: se ve si está cargado y hasta cuándo vale, con «Cambiar» y
  «Probar». Cargarlo va a Quién hizo qué, sin el certificado.

## 17. El depósito

- **R17.1** **El ajuste grande de stock** (09 · R5.8): el porcentaje y la cantidad que tienen que
  pasarse, las dos a la vez, para que un ajuste vaya a las anomalías; el porcentaje, un entero de
  1 a 1.000 %, y la cantidad, un entero de 1 a 10.000; de arranque, 50 % y 10, en la unidad del
  producto. Es también el tope de las diferencias de un conteo (16 · R9.3). Vale desde el ajuste
  siguiente.
- **R17.2** **Los ajustes de los conteos** (16 · R7.8):

  | Ajuste | Rango | De arranque |
  |---|---|---|
  | Días de ventas que se miran para ordenar los productos | De 30 a 365 | 90 |
  | Cuánto de lo que se mueve son los A | Un entero de 50 a 95 % | 80 % |
  | Cuánto de lo que se mueve son los B | Un entero de 1 a 49 % | 15 % |
  | Cada cuántos meses se cuentan los A | De 1 a 12 | 1 |
  | Cada cuántos meses se cuentan los B | De 1 a 24 | 3 |
  | Cada cuántos meses se cuentan los C | De 1 a 36 | 6 |
  | A los cuántos días un conteo abierto va a las anomalías (16 · R5.5) | De 1 a 90 | 7 |

  Los porcentajes de A y B juntos no pasan de 100 %. Valen desde la próxima vez que se abre «Para
  contar».

## 18. Las compras

- **R18.1** **Los ajustes de Compras:**

  | Ajuste | Rango | De arranque |
  |---|---|---|
  | A los cuántos días de enviado un pedido a un proveedor dice «Atrasado» (11 · R4.9) | De 1 a 90 días | 7 días |
  | Desde qué diferencia entre el total de un comprobante y la suma de sus renglones va a las anomalías (11 · R6.4) | En pesos enteros, de $ 0 a $ 1.000.000; con 0, cualquier diferencia va | $ 1.000 |
  | Cuántas fotos puede tener un comprobante (11 · R7.3) | De 1 a 30 | 10 |
  | El tamaño máximo del PDF de un comprobante (11 · R7.3) | De 1 a 50 MB | 10 MB |

- **R18.2** **El porcentaje «para revisar»** de las listas (R8.1) es también el que usa Compras para
  comparar lo pagado con la lista (11 · R2.3).

## 19. Los clientes

- **R19.1** **Los días desde los que una deuda está «Atrasada»** (13 · R5.5): de 1 a 365; de
  arranque, 30; con 30, una deuda está atrasada desde el día 31.

## 20. La caja y los números del negocio

- **R20.1** **Los ajustes de la caja y de «Cómo va el negocio»:**

  | Ajuste | Rango | De arranque |
  |---|---|---|
  | Hasta qué diferencia un cierre de caja se guarda sin ir a las anomalías; vale también para la comparación con el posnet y el banco (14 · R4.6, R6.3) | En pesos enteros, de $ 0 a $ 1.000.000; con 0, cualquier diferencia va | $ 1.000 |
  | El fondo para el cambio que se propone dejar al cerrar (14 · R5.1) | En pesos enteros, de $ 0 a $ 10.000.000 | No tiene: se carga al instalar |
  | A los cuántos días sin cerrar la caja queda la anomalía «La caja no se cerró» (14 · R7.5) | De 1 a 30 días | 2 días |
  | Los días sin ninguna venta desde los que un producto con stock «no rota» (14 · R13.4) | De 30 a 730 días | 90 días |

- **R20.2** **Las categorías de gastos** son una lista corta que arma quien tiene «Cambiar los
  ajustes» (14 · R14.1): se agrega una y se la da de baja. De arranque:
  Sueldos, Alquiler, Servicios, Impuestos, Flete, Mantenimiento, Limpieza, Librería, Comida y Otros. Es una sola lista para los gastos de la caja y los que no salen de
  ella.
- **R20.3** **Una categoría con gastos no se borra: se da de baja,** deja de ofrecerse y sus gastos
  la conservan; una sin gastos se borra. El nombre no se repite, y siempre queda al menos una
  (14 · R14.2). Cada cambio va a Quién hizo qué (14 · R17.1).

## 9. Las anomalías

- **R9.8** **Los tipos de anomalía** (punto «Los tipos de anomalía»; Zócalo 06 · R9.8), cada uno con lo
  que muestra y cómo se cierra en su capítulo:

  | Capítulo | Tipos |
  |---|---|
  | Listas de precios (08 · R9.2, R16.2) | «No se pudo leer la lista» · «Filas salteadas» · «Oferta grande» · «Cotización sin actualizar» |
  | Stock (09 · R10.4) | «No inventariado» · «Ajuste grande» |
  | Vender (10 · R9.4) | «Precio a mano por debajo del costo» · «Factura sin emitir» · «Datos de factura sin verificar» · «Cambio sin la venta» · «Combo sin precio» · «Precio distinto sin conexión» · «Falta el monto para pedir el DNI» |
  | Compras (11 · R12.2) | «Precio distinto al de la lista» · «Recibido sin producto» · «El total no da» · «La anulación dejó el stock en 0» |
  | Clientes (13 · R12.2) | «Se pasó del límite de cuenta corriente» · «Venta sin conexión sobre el límite» · «Posible cliente duplicado» |
  | Números del negocio (14 · R17.2) | «Diferencia de caja» · «Diferencia con el posnet o el banco» · «Ventas que llegaron después del cierre», que conserva ese nombre aunque junta también los cobros de cuenta corriente y los movimientos de caja que llegaron después · «La caja no se cerró» |
    | Conteos (16 · R9.3) | «Diferencia grande en un conteo» · «Conteo abierto hace mucho» · «Encontrado sin producto» |

  Mejoras y errores (Zócalo 09) y Procesos (17) no suman anomalías. **Una «hora no confirmada» que es
  posible no es una anomalía:** queda solo como marca en Quién hizo qué (Zócalo 05 · R2.2); va a las
  anomalías solo la imposible, como «Hora imposible» (Zócalo 08 · R7.6). **Un renglón recibido «sin producto» que
  corresponde a un pedido de cliente hecho por descripción** no suma «Recibido sin producto»
  (11 · R5.15).
- **R9.10** **Una anomalía puede ofrecer lo que la resuelve** (punto «Lo que resuelve una anomalía»;
  Zócalo 06 · R9.10), para quien tiene el permiso de eso:
  desde «No inventariado» se abre el «Hay N» de ese producto, con «Ajustar stock» (09 · R7.4); desde
  «Posible cliente duplicado», unir los dos clientes (13 · R12.2).

## 13. La IA

La clave, los modelos, el tope mensual, los interruptores y cómo sigue todo sin la IA. La aplicación
funciona entera sin IA (constitución, XIV): la IA ahorra trabajo, con un tope de gasto que nunca se
pasa.

- **R13.1** **Más → Administración → IA** junta todo lo de la IA del sistema, en un solo lugar: la
  clave, el interruptor general y el de cada funcionalidad (R13.7), el modelo de cada uso, el tope
  mensual (R13.12) y lo gastado en el mes, en total y por uso. La ve quien tiene «IA» (R13.20), como
  Administración (R1), sin la clave, y necesita conexión: sin ella se ve gris, con «Reintentar».
- **R13.2** **La clave de la IA la pone, la cambia, la quita y la prueba solo quien tiene «Cambiar la
  clave de la IA»,** un permiso propio del grupo «Administración» que no se le suma al rol
  Administrador. Lo tiene el rol **«Superadministrador»**: todo lo del Administrador más los permisos
  que solo él tiene, este y «Cargar el certificado de ARCA» (R1.4). Al instalar, el rol lo recibe el
  primer Administrador, y esos permisos los da solo quien los tiene (02 · R7.4, R7.14).
- **R13.3** **El modelo de cada uso** (los lectores, el chat con la IA, los comprobantes de compra, los
  duplicados y buscar con una foto) se elige de la lista de modelos de Claude, en el renglón de su uso
  (R13.7), con «Cambiar los ajustes», y vale desde el próximo pedido. **Estas reglas no le escriben un
  valor de arranque:** para cada uso va el modelo más barato que alcance, y cuál es lo fija el diseño
  técnico, probándolo con datos reales.
- **R13.12** **El tope mensual de la IA** es un importe en dólares, para todos los usos juntos: un
  entero de US$ 1 a US$ 500; de arranque, US$ 20. Lo fija quien tiene «Cambiar los ajustes». El mes es
  el del calendario, en la zona del negocio. Lo gastado se calcula con lo que consumió cada pedido a
  Claude, y la pantalla lo muestra en total y por uso. Al llegar al 80 % avisa (R13.15), y alcanzado el
  tope lo que usa IA deja de usarla (R13.16).
- **R13.4** **Además del tope del mes (R13.12), un tope por persona y por día,** en
  dólares, para todos sus usos juntos: un entero de US$ 1 a US$ 100; de arranque, US$ 2. Lo cambia quien
  tiene «Cambiar los ajustes», como el tope del mes, en la misma pantalla, debajo de él; quien solo
  tiene «IA» lo ve sin poder cambiarlo. Una persona que lo alcanza deja
  de usar la IA hasta el día siguiente, con lo mismo que pasa con el tope del mes alcanzado (R13.16)
  pero solo para ella; los demás siguen. Lo que la IA hace sola, sin que nadie la pida, no
  cuenta para ninguna persona.
- **R13.5** **Los intentos de la IA para corregir un lector** (08 · R10.4): de 1 a 10; de arranque,
  3.
- **R13.6** **Cada cambio va a Quién hizo qué** (05 · R1.1), en el grupo «Administración»: poner,
  cambiar, quitar y probar la clave, sin la clave; cambiar un modelo o el tope, con el valor anterior
  y el nuevo; prender o apagar la IA o uno de sus usos (R13.11).
- **R13.7** **La aplicación funciona entera sin IA, y la IA se prende y se apaga acá**
  (constitución, XIV). Arriba hay un **interruptor general,** «Usar la IA», con lo gastado en el mes
  entre todas las funcionalidades frente al tope (R13.12). Debajo, un renglón por cada funcionalidad
  que usa IA, cada uno con su interruptor, lo que lleva gastado en el mes, en dólares, y el modelo
  con que trabaja (R13.3):

  | Funcionalidad | Qué hace la IA | Apagada |
  |---|---|---|
  | Lectores de listas | Escribe el lector de una planilla o de un PDF que ningún lector reconoce (08 · R10, R12.3) | Las listas se leen con los lectores que ya hay y con el lector automático; la que ninguno lee espera un lector de una versión nueva, que es la única excepción a que todo se pueda hacer sin IA (08 · R10.16) |
  | Chat con la IA | Pregunta sus dudas al escribir un lector y recibe lo que se le pide corregir (08 · R10.7 a R10.11) | No se chatea: la lista «Con una pregunta» espera, y un lector que lee mal no se corrige desde la aplicación (08 · R10.17) |
  | Duplicados | Compara las descripciones parecidas (07 · R11.3) | Se sugieren solo con reglas (07 · R11.4) |
  | Buscar con una foto | Describe la pieza de la foto, en Catálogo y en Vender (07 · R15; 10 · R2.16) | Se busca tipeando (07 · R15.3) |
  | Comprobantes de compra | Lee la foto o el PDF de un remito o una factura (11 · R7) | El comprobante se carga a mano (11 · R7.8) |

  Son las cinco funcionalidades que usan IA. **De arranque están todos prendidos,** el general y los
  cinco: sin clave cargada no gastan nada, y al cargarla ya andan. Una funcionalidad nueva que la use
  suma acá su renglón, con su camino sin IA escrito en su capítulo.
- **R13.8** **Con el interruptor general apagado, todas las funcionalidades quedan apagadas,** sin
  perder cómo estaba cada una: sus interruptores se ven como estaban, sin poder tocarse, y al
  prender el general cada una vuelve a su estado. Una funcionalidad usa la IA solo si están
  prendidos el general y el suyo.
- **R13.9** **Apagar vale desde el próximo pedido:** no sale ningún pedido nuevo a Claude por esa
  funcionalidad, y uno que ya salió, termina. Apagar no cambia la clave, el tope ni el modelo, y lo
  gastado en el mes se sigue contando y mostrando por uso.
- **R13.10** **Apagada, una funcionalidad sigue por su camino sin IA** (la tabla de R13.7), igual
  que con el tope alcanzado (R13.16), con una diferencia: **no es un error.** No suma ninguna
  anomalía de la IA (R13.19), y cada lugar dice «La IA está apagada» en vez del aviso del tope. Con la
  funcionalidad prendida y sin clave, o con el tope alcanzado, vale lo de siempre (R13.16 a R13.18).
- **R13.11** **Los interruptores los cambia quien tiene «Cambiar los ajustes»,** como el modelo y
  el tope, con las reglas de cualquier ajuste (R2): se guardan al tocarlos, con «Deshacer». Cada
  cambio va a Quién hizo qué, con el interruptor, cómo estaba y cómo quedó.
- **R13.13** **El servicio es Claude, con una clave de API** (constitución, XIV). El servidor es el
  único que habla con Claude: la clave se guarda cifrada y nunca llega a la aplicación.
- **R13.14** **La clave nunca se vuelve a mostrar:** se ven solo sus últimos 4 caracteres, con
  «Cambiar», «Quitar» y «Probar» para quien tiene «Cambiar la clave de la IA» (R13.2). «Probar» le
  hace a Claude un pedido mínimo y dice el resultado: «La clave anda», «La clave no vale», «La cuenta
  no tiene crédito» o «No se pudo llegar a Claude».
- **R13.15** **Al llegar al 80 % del tope, avisa:** en la pantalla de la IA y con una anomalía
  (R13.19).
- **R13.16** **Alcanzado el tope, lo que usa IA deja de usarla y lo dice,** hasta el mes siguiente o
  hasta que se suba el tope: cada uso sigue por su camino sin IA (la tabla de R13.7). Un pedido que ya
  salió, termina. Nada de lo que no usa IA se frena: nada del mostrador.
- **R13.17** **Sin clave** pasa lo mismo que con el tope alcanzado, y cada lugar dice «Falta cargar la
  clave de la IA».
- **R13.18** **Si Claude rechaza la clave o la cuenta se queda sin crédito,** lo que usa IA se
  comporta igual, dice cuál fue, y queda una anomalía (R13.19).
- **R13.19** **Las anomalías de la IA** (R9):
  - **«La IA llegó al 80 % del tope»** y **«Se alcanzó el tope de la IA»:** con lo gastado por uso.
    Se cierran solas al empezar el mes siguiente o al subir el tope.
  - **«La clave de la IA no anda»:** Claude la rechazó o la cuenta no tiene crédito. Se cierra sola
    cuando un pedido vuelve a andar.
  - Un uso apagado no suma ninguna de estas (R13.10).
- **R13.20** **Toda la IA es del permiso «IA»** (02 · R9.2): quien no lo tiene no usa nada con IA y
  no ve la pantalla IA de Administración. Con él, la ve aunque no tenga «Administración completa».

## 23. Lo que ve cada rol

- **R23.1** **Lo de Ferrebress en la versión simplificada de Administración,** que ve cualquiera que entra a Administración: el redondeo (R3), los márgenes rápidos (R4), los datos del negocio, el CUIT y el certificado de ARCA y el monto para pedir el DNI (R16.1), las categorías de gastos (R20.2, R20.3) y el fondo para el cambio (R20.1), que cada cierre de caja propone (14 · R5.1); y el acceso a Lectores (08).
- **R23.4** **Con el permiso «Administración completa»** (02 · R9.2): los demás ajustes de Ferrebress (R8, R12, R14.4, R15, R17 a R19, R20.1 salvo el fondo para el cambio, y los demás de R16.1: el plazo de una factura pendiente y los días del enlace a la factura) y Archivos de listas (R10). Quien no lo tiene no los ve ni los cambia; valen igual, con el valor que tengan, y cada archivo de una lista se borra solo, como dice R8. Si igual pide cambiar uno, armando el pedido a mano, el servidor contesta como si el ajuste no existiera y anota el intento como rechazado en Quién hizo qué (Zócalo 06 · R1.5; 05 · R1.2).
- **R23.6** **La cotización del dólar y los días sin cambiarla (R14.1 a R14.3):** los ve quien tiene el permiso «Productos en dólares» (02 · R9.2).

## Escenarios

- **E96** **Dado** Administración, **cuando** se abre el grupo de los precios, **entonces** están el
  redondeo, los márgenes rápidos, los días de un costo viejo y el tamaño máximo de la foto de los
  productos.
- **E09** **Dado** quien tiene el permiso, **cuando** cambia un margen rápido, **entonces** se guarda
  sin tocar ningún botón, aparece el aviso con «Deshacer» y en Quién hizo qué queda quién, el ajuste,
  el valor anterior y el nuevo.
- **E10** **Dado** E09, **cuando** toca «Deshacer» antes de los 5 segundos, **entonces** el margen
  vuelve al valor anterior y en Quién hizo qué queda otro cambio, del nuevo al anterior.
- **E13** **Dado** dos personas con la pantalla abierta, **cuando** una cambia el redondeo y la otra
  los días del vínculo, **entonces** se guardan los dos.
- **E15** **Dado** el paso de $ 1.000, **cuando** el sistema calcula un precio de $ 15.001,
  **entonces** queda en $ 16.000; y uno de $ 15.000 queda en $ 15.000.
- **E16** **Dado** el paso de $ 50, **cuando** el sistema calcula un precio de $ 1.201, **entonces**
  queda en $ 1.250.
- **E17** **Dado** «sin redondeo», **cuando** el sistema calcula un precio de $ 1.201,003,
  **entonces** queda en $ 1.201,01 y se muestra «$ 1.201,01».
- **E17b** **Dado** el paso de $ 0,50, **cuando** el sistema calcula un precio de $ 1.201,20,
  **entonces** queda en $ 1.201,50 y se muestra «$ 1.201,5».
- **E17c** **Dado** el paso de $ 10.000, **cuando** el sistema calcula un precio de $ 3.630,
  **entonces** queda en $ 10.000.
- **E17d** **Dado** el paso de $ 1.000, **cuando** se mira la cuenta de un precio de costo
  $ 1.649,14, **entonces** el costo se muestra «$ 1.649,14» y el precio que se cobra, «$ 4.000».
- **E18** **Dado** precios guardados, **cuando** se elige otro paso, **entonces** antes de guardar se
  ve cuántos precios cambian, con «Cambiar <cuántos> precios» y «Cancelar».
- **E19** **Dado** E18, **cuando** se confirma, **entonces** todos los precios de venta guardados
  quedan redondeados con el paso nuevo, y en Quién hizo qué queda el cambio con cuántos precios
  cambiaron.
- **E20** **Dado** E18, **cuando** se cancela, **entonces** no cambia ni el paso ni ningún precio.
- **E21** **Dado** que con el paso nuevo no cambia ningún precio (o no hay precios guardados),
  **cuando** se elige, **entonces** se guarda sin preguntar.
- **E22** **Dado** que recalcular los precios falla a mitad, **cuando** se confirma, **entonces** no
  cambia ni el paso ni ningún precio, y se dice que no se pudo guardar, con «Reintentar».
- **E23** **Dado** un cambio de redondeo, **cuando** se mira el aviso de abajo, **entonces** no tiene
  «Deshacer».
- **E24** **Dado** un pedido al servidor con un paso que no está en la lista (por ejemplo, $ 300),
  **cuando** llega, **entonces** se rechaza sin cambiar nada.
- **E41** **Dado** E18, **cuando** antes de confirmar cambian los costos y con el paso nuevo pasan a
  cambiar otros precios, **entonces** no se aplica y se vuelve a ver cuántos cambian ahora, para
  confirmar de nuevo.
- **E25** **Dado** los márgenes de arranque, **cuando** se cambia el 100 por 150, **entonces** quedan
  300, 200, 150, 50 y 25, y el tercero elige 150.
- **E26** **Dado** los márgenes de arranque, **cuando** se cambia el 25 por 400, **entonces** se
  ordenan solos: 400, 300, 200, 100 y 50, y el primero elige 400.
- **E27** **Dado** los márgenes de arranque, **cuando** se cambia el 50 por 200, **entonces** no se
  guarda y se dice que ya hay un margen rápido de 200 %.
- **E28** **Dado** un margen rápido, **cuando** se escribe 0, 10.001, un número con decimales o se
  deja vacío, **entonces** no se guarda y se dice que va un entero entre 1 y 10.000.
- **E29** **Dado** productos con margen de 100 %, **cuando** se cambia el margen rápido de 100 por
  120, **entonces** esos productos siguen con 100 % y su precio no cambia.
- **E42** **Dado** quien tiene «Cambiar los ajustes», **cuando** escribe 0, 1.001 o un número con
  decimales en el porcentaje para revisar, **entonces** no se guarda y se dice «Entre 1 y 1.000 %».
- **E43** **Dado** el porcentaje para revisar en 50 % y una lista en espera con un costo que sube 40
  %, **cuando** se cambia el ajuste a 30 % y se vuelve a mirar la lista, **entonces** ese costo
  aparece «para revisar».
- **E44** **Dado** el tamaño máximo, **cuando** se escribe 0 o 101, **entonces** no se guarda y se
  dice «Entre 1 y 100 MB».
- **E53** **Dado** quien tiene «Cambiar los ajustes», **cuando** borra un archivo en Archivos de
  listas, **entonces** se borra, aparece «Deshacer» y queda en Quién hizo qué; la lista se sigue
  viendo con «Ya no se guarda el archivo».
- **E54** **Dado** una lista leyéndose, **cuando** se quiere borrar su archivo, **entonces** no se
  puede, y se dice por qué.
- **E55** **Dado** 80 MB de archivos y el tamaño en 100 MB, **cuando** se abre Archivos de listas,
  **entonces** arriba dice «80 MB de 100 MB».
- **E99** **Dado** tres archivos de listas subidos el 01/12, el 05/12 y el 09/12, **cuando** se abre
  Archivos de listas, **entonces** el primero es el del 09/12 y el último, el del 01/12.
- **E97** **Dado** quien tiene «Revisar las anomalías» y «Ver costos», en Anomalías, **cuando** usa
  el acceso directo a Archivos de listas, **entonces** se abre Archivos de listas sin pasar por Más,
  y desde ahí llega igual a los ajustes, a IA y a Lectores; quien no tiene «Revisar las anomalías»
  no ve el acceso a Anomalías.
- **E91** **Dado** Administración en el celular, **cuando** se abre, **entonces** se ve la lista de
  los grupos; **cuando** se toca «Vender», **entonces** se abre una página con solo los ajustes de
  Vender, y «‹ Atrás» vuelve a la lista.
- **E60** **Dado** quien tiene el permiso, **cuando** pone el tamaño máximo de una foto en 10 MB,
  **entonces** una foto de 12 MB no se guarda y dice «Una foto JPEG, PNG o WebP de hasta 10 MB»; las
  fotos ya guardadas siguen.
- **E61** **Dado** quien tiene el permiso, **cuando** escribe 31 en el tamaño máximo de una foto, **entonces**
  no se guarda y se dice el rango.
- **E64** **Dado** productos con el costo en dólares y la cotización en $ 1.000, **cuando** se la
  cambia a $ 1.100, **entonces** antes de guardar se ve cuántos precios cambian, con «Cambiar
  <cuántos> precios» y «Cancelar»; al confirmar, cambian todos y el aviso no tiene «Deshacer».
- **E65** **Dado** E64, **cuando** se cancela, **entonces** no cambia la cotización ni ningún
  precio.
- **E66** **Dado** ningún producto con el costo en dólares, **cuando** se carga la cotización,
  **entonces** se guarda sin preguntar.
- **E67** **Dado** una instalación nueva, **cuando** se abre Administración, **entonces** la
  cotización del dólar, el monto para identificar al comprador y los datos del negocio están sin
  cargar y lo dicen; los demás ajustes tienen su valor de arranque.
- **E68** **Dado** una persona con «Cambiar los ajustes» y sin el rol Superadministrador,
  **cuando** abre Administración, **entonces** ve que el certificado de ARCA está cargado y hasta
  cuándo vale, y no lo puede cambiar; si lo manda al servidor, lo rechaza (10 · R10.13).
- **E69** **Dado** una instalación nueva, **cuando** se miran los ajustes de Vender, **entonces** el
  tope de descuento es 10 %, las cuotas de Crédito son 1, 3 y 6 con 0 % cada una, los días para
  retirar un pedido son 30 y la diferencia de precio sin conexión es 10 %.
- **E70** **Dado** el tope de descuento en 10 %, **cuando** se lo pasa a 15 %, **entonces** se
  guarda con «Deshacer», y desde la venta siguiente quien tiene solo «Vender» descuenta hasta 15 %.
- **E71** **Dado** las categorías de gastos de arranque, **cuando** se agrega «Publicidad»,
  **entonces** se ofrece al cargar un gasto; **cuando** se quiere agregar otra «publicidad»,
  **entonces** no se guarda y se dice que ya existe.
- **E72** **Dado** la categoría «Flete» con gastos cargados, **cuando** se la da de baja,
  **entonces** deja de ofrecerse y sus gastos la conservan; **dado** una sola categoría activa,
  **cuando** se la quiere dar de baja, **entonces** no se puede, y se dice por qué.
- **E74** **Dado** un envío de tres ventas hechas sin conexión por alguien dado de baja, **cuando**
  quien tiene «Revisar las anomalías» abre la anomalía, **entonces** ve el dispositivo, la persona,
  la hora en que se hizo y la de llegada, cada venta con por qué no pasó, y «Aceptar» y «Rechazar»
  en cada una y, a la vista, «Aceptar las 3» y «Rechazar las 3» del envío entero; no hay «Revisada».
- **E77** **Dado** una anomalía «No inventariado» y una persona con «Revisar las anomalías» y
  «Ajustar stock», **cuando** la abre, **entonces** puede abrir el «Hay N» de ese producto desde
  ahí; sin «Ajustar stock», solo la marca «Revisada».
- **E78** **Dado** quien tiene «Cambiar los ajustes», **cuando** escribe 150 en el tope de
  descuento, 0 en las ventas en espera o 0 en los días de un pedido «Atrasado», **entonces** no se
  guarda, se dice el rango en el lugar («Entre 0 y 100 %», «Entre 1 y 20», «Entre 1 y 90 días») y
  el ajuste sigue con el valor que tenía.
- **E79** **Dado** los A en 80 % y los B en 15 %, **cuando** se quiere pasar los B a 30 %,
  **entonces** no se guarda: juntos pasarían de 100 %.
- **E80** **Dado** la lista de cuotas de Crédito con 1, 3 y 6, **cuando** se agrega otra vez 3
  cuotas o una de 30 cuotas, **entonces** no se guarda y se dice por qué.
- **E62** **Dado** una persona con «Cambiar los ajustes» y sin «Cambiar la clave de la IA»,
  **cuando** abre Más → Administración → IA, **entonces** ve los últimos 4 caracteres de la clave,
  lo gastado en el mes y el tope de US$ 20, cambia el modelo de un uso y el tope, y no ve «Cambiar»,
  «Quitar» ni «Probar» de la clave.
- **E63** **Dado** el Superadministrador, **cuando** cambia la clave de la IA, **entonces** se
  guarda, se ven solo sus últimos 4 caracteres y en Quién hizo qué queda el cambio, sin la clave.
- **E83** **Dado** la pantalla de la IA, **cuando** se la mira, **entonces** arriba está el
  interruptor general con lo gastado en el mes frente al tope («US$ 6,40 de US$ 20»), y debajo los
  cinco renglones (Lectores de listas, Chat con la IA, Duplicados, Buscar con una foto y
  Comprobantes de compra),
  cada uno con su interruptor, lo que lleva gastado en el mes y su modelo.
- **E84** **Dado** Duplicados apagado y las otras cuatro prendidas, **cuando** quien tiene «Cambiar
  los ajustes» apaga el interruptor general, **entonces** ninguna funcionalidad le pide nada a
  Claude y los cinco interruptores se ven como estaban, sin poder tocarse; **cuando** lo vuelve a
  prender, Duplicados sigue apagado y las otras cuatro, prendidas.
- **E85** **Dado** «Comprobantes de compra» apagado, **cuando** se abre Anomalías, **entonces** no
  hay ninguna anomalía por eso, y al recibir se carga a mano (11 · R7.8).
- **E86** **Dado** una persona con «IA» y sin «Cambiar los ajustes», **cuando** abre la pantalla de
  la IA, **entonces** ve los interruptores, lo gastado y los modelos sin poder tocarlos; si le manda el
  cambio al servidor, lo rechaza diciendo qué permiso falta.
- **E87** **Dado** quien tiene «Cambiar los ajustes», **cuando** apaga «Buscar con una foto»,
  **entonces** se guarda con «Deshacer», queda en Quién hizo qué con cómo estaba y cómo quedó, y lo
  gastado en el mes por esa funcionalidad se sigue viendo.
- **E88** **Dado** una lectura de comprobante que ya salió a Claude, **cuando** se apaga
  «Comprobantes de compra», **entonces** esa lectura termina y la siguiente ya no sale.
- **E89** **Dado** una instalación nueva, sin clave de la IA, **cuando** se abre la pantalla de la
  IA, **entonces** el interruptor general y los cinco de las funcionalidades están prendidos, lo
  gastado es US$ 0 y cada lugar dice «Falta cargar la clave de la IA»; **cuando** se carga la
  clave, las cinco andan sin tocar ningún interruptor.
- **E90** **Dado** «Lectores de listas» prendido y «Chat con la IA» apagado, **cuando** se mira la
  pantalla, **entonces** cada uno muestra su gasto del mes y su modelo por separado.
- **E116** **Dado** quien tiene «Cambiar la clave de la IA», **cuando** carga una clave,
  **entonces** queda guardada, se ven solo sus últimos 4 caracteres y Quién hizo qué dice que la
  puso, sin la clave.
- **E117** **Dado** una clave cargada, **cuando** cualquiera pide la pantalla de la IA o lo que sea
  al servidor, **entonces** nunca recibe la clave entera.
- **E118** **Dado** un Administrador sin «Cambiar la clave de la IA», **cuando** abre la pantalla,
  **entonces** cambia los modelos y el tope, y no ve «Cambiar», «Quitar» ni «Probar»; si manda una
  clave al servidor, la rechaza.
- **E119** **Dado** una instalación nueva, **cuando** se miran los roles, **entonces** el primer
  Administrador tiene el rol «Superadministrador», y el rol Administrador no tiene «Cambiar la clave
  de la IA».
- **E120** **Dado** una clave que no vale, **cuando** se toca «Probar», **entonces** dice «La clave
  no vale»; con una cuenta sin crédito, «La cuenta no tiene crédito».
- **E121** **Dado** el tope en US$ 20 y US$ 16 gastados en el mes, **cuando** se abre la pantalla,
  **entonces** avisa que se llegó al 80 %, y hay una anomalía «La IA llegó al 80 % del tope».
- **E122** **Dado** el tope alcanzado, **cuando** se pide algo que usa IA, **entonces** no sale ningún
  pedido a Claude, ese uso sigue por su camino sin IA y dice por qué, y lo que no usa IA anda como
  siempre.
- **E123** **Dado** E122, **cuando** empieza el mes siguiente o se sube el tope, **entonces** la IA
  vuelve a usarse y la anomalía del tope se cierra sola.
- **E124** **Dado** quien tiene «Cambiar los ajustes», **cuando** escribe un tope negativo o un
  texto, **entonces** no se guarda y se dice en el lugar por qué.
- **E125** **Dado** una clave cargada, **cuando** se toca «Quitar», **entonces** lo que usa IA deja
  de usarla y cada lugar dice «Falta cargar la clave de la IA».
- **E126** **Dado** el modelo de un uso, **cuando** se lo cambia, **entonces** el próximo
  pedido de ese uso sale con el nuevo, y queda en Quién hizo qué el anterior y el nuevo.
- **E100** **Dado** un Administrador sin «Administración completa», **cuando** abre Más → Administración, **entonces** ve el redondeo, los márgenes rápidos, la zona horaria, los datos del negocio y la factura (el monto para pedir el DNI), las categorías de gastos, el fondo para el cambio, Anomalías y Lectores, y nada más.
- **E101** **Dado** el tope de descuento sin cambiar, **cuando** quien no tiene «Administración completa» vende con un descuento del 12 %, **entonces** vale el tope de arranque, 10 %, aunque no lo pueda ver ni cambiar.
- **E103** **Dado** una persona con «Administración completa» y «Conteos», **cuando** abre Administración, **entonces** está el grupo del depósito con los ajustes de los conteos.
- **E106** **Dado** una persona sin «Administración completa» y el ajuste sin cambiar, **cuando** busca Archivos de listas, **entonces** no está, y un archivo de una lista que nunca se aplicó se borra solo a los 30 días.
- **E107** **Dado** el tope de descuento cambiado a 15 % y un rol al que se le sacó «Administración completa», **cuando** alguien con ese rol vende con 12 % de descuento, **entonces** vale el 15 %; **y cuando** se le da de nuevo el permiso, **entonces** ve el ajuste en 15 %.
- **E112** **Dado** los datos del negocio cargados sin nombre de fantasía, **cuando** se lee el nombre
  del negocio para la factura, **entonces** es la razón social; **y con** «Ferretería El Tornillo»
  cargado, es ese.
- **E111** **Dado** una persona con «IA» y sin «Cambiar los ajustes», **cuando** abre la pantalla
  de la IA, **entonces** ve el tope por persona sin poder cambiarlo; por fuera de la pantalla, el
  servidor lo rechaza (R13.4).
- **E110** **Dado** el tope por persona en US$ 2 y una persona que gastó US$ 2 hoy, **cuando** busca con una foto, **entonces** se busca como con la IA apagada, y otra persona que no llegó a su tope sí usa la IA; **y al** día siguiente la primera vuelve a usarla.
- **E113** **Dado** una persona sin «Cambiar los ajustes» ni «Ver las personas», **cuando** abre
  Administración, **entonces** arriba dice que hace falta «Cambiar los ajustes» y qué roles lo tienen
  (por ejemplo, «Administrador»), sin los nombres de las personas, y no queda ningún intento rechazado en
  Quién hizo qué (R1.2).
- **E114** **Dado** una persona sin «Administración completa», **cuando** le manda al servidor un cambio
  de un ajuste de la versión completa, **entonces** no cambia nada, el servidor contesta como si el
  ajuste no existiera y en Quién hizo qué queda el intento rechazado, una vez aunque insista (R23.4).
