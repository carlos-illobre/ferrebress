# 06 · Administración: resumen

Lo que un Administrador fija para todos y cumplen todos los dispositivos, en Más → Administración, en
dos etapas: a. ajustes para todos; b. anomalías. También la IA, los archivos de las listas y el acceso
a Lectores. Reglas completas en [rules.md](rules.md).

**Estado:** aprobado y programado; los ajustes de las listas (R8) y los tipos de anomalía, con el
capítulo 08.

**Lo que ve cada rol:** la versión simplificada, quien entra a Administración; lo demás,
quien tiene además «Administración completa» (R23; 02 · R9.2). La pantalla IA y todo lo que usa IA, quien
tiene «IA» (R13.20).

## Cada regla en una línea

- **La pantalla:** en el celular y en la computadora; la ve cualquiera con sesión, y la cambia solo
  quien tiene «Cambiar los ajustes», que tiene el rol Administrador, salvo la clave de la IA, el CUIT y
  el certificado de ARCA, solo del Superadministrador; sin el permiso, dice qué roles lo tienen;
  12 grupos: precios (con las fotos de los productos), listas, vender, factura, depósito, compras,
  clientes, y caja y negocio, y después el negocio, el acceso, sin conexión, y mejoras y errores y
  procesos; a la vista, cada ajuste con su rango corto, y la línea que explica qué cambia, en su ayuda
  «?»; sin conexión, gris; en la computadora, con «Atajos de teclado», Alt + G lleva a los grupos,
  cada grupo con su letra sola, sin Alt, ↑ ↓ para sus ajustes y ← → para sus opciones; en el celular,
  una página por grupo; los ajustes, Anomalías, IA, Archivos de listas y Lectores tienen un acceso
  directo de una a otra (R1).
- **Guardar:** al cambiarlo, con «Deshacer» 5 segundos y sin confirmación, salvo el redondeo y la
  cotización del dólar; un número fuera de su rango no se guarda y se dice el rango; si dos cambian lo
  mismo a la vez, el segundo ve el valor nuevo y decide de nuevo; los dispositivos lo reciben con su
  próximo pedido, sin aviso en vivo; cada cambio, con el valor anterior y el nuevo, a Quién hizo qué
  (R2).
- **El redondeo:** siempre para arriba al múltiplo del paso (un 1 o un 5 seguido de ceros, de
  $ 0,05 a $ 10.000; «sin redondeo» es un centavo; $ 1.000 de arranque); los precios se muestran con
  los decimales del paso, y los costos y su cuenta, con centavos; el precio a mano no se redondea; cambiarlo recalcula en ese
  momento todos los precios, después de ver cuántos cambian y confirmar con «Cambiar N precios»; todo o nada (R3).
- **Los márgenes rápidos:** siempre cinco, enteros de 1 a 10.000 %, sin repetirse, ordenados de mayor
  a menor, del primero al quinto; de arranque 300, 200, 100, 50 y 25; cambiarlos no toca ningún
  producto (R4).
- **Las listas de precios:** cuánto cambia un costo para marcarlo «para revisar» (50 % de arranque),
  cuántas bajas avisa una lista antes de aplicar (20 %), el tamaño máximo del archivo (30 MB), desde
  cuántas filas se avisa antes de leer (200.000), cuánto ocupan entre todos los archivos (100 MB) y a
  los cuántos días se borra el de una lista que nunca se aplicó (30) (R8).
- **Las fotos de los productos,** en el grupo de los precios: el tamaño máximo del archivo (de 1 a 30 MB, 20 de arranque), que vale
  para las fotos nuevas. En qué tamaño se guarda la foto lo fija el sistema (R12).
- **Los archivos de las listas:** en Más → Administración → Archivos de listas, cuánto ocupan y
  cada uno, el más nuevo adelante; quien tiene «Cambiar los ajustes» borra uno a mano (R10).
- **La zona horaria:** se fija al instalar; acá solo se ve, con la hora actual del negocio (R5).
- **Los tiempos de la sesión:** sin uso, 15, 30, 60 (de arranque) o 120 minutos; tope, 4, 8 (de
  arranque), 12 o 24 horas; valen en el momento para todas las sesiones y para todos los roles (R6).
- **Los días del vínculo:** de 1 a 365, 30 de arranque; valen en el momento para todos los vínculos
  (R7).
- **Las anomalías:** lo que el sistema encontró y alguien tiene que mirar, en Más → Administración →
  Anomalías, con el permiso «Revisar las anomalías»; abiertas, revisadas (con una nota opcional, en
  una hoja corta con «Listo», Alt + M en la computadora con «Atajos de teclado») o cerradas solas;
  cuántas hay abiertas se ve en el menú, en Más y en Administración (no es una opción de Más); cada
  capítulo suma las suyas (R9.8); «Ventas que llegaron después del cierre» junta también cobros y
  movimientos; «Hecho sin conexión» no se marca revisada: cada cosa se acepta o se rechaza, nunca por
  quien la hizo, y no se deshace; una «hora no confirmada» posible es solo una marca, y la imposible
  sí es anomalía, «Hora imposible»; lo que las resuelve, como «Hay N» o unir dos clientes (R9).
- **La entrada:** las horas para entrar sin conexión (24 de arranque), los intentos por minuto con
  Google y con la huella (10 y 20) y los fallidos por hora (20) (R11).
- **La IA:** Más → Administración → IA, con «IA»: un interruptor general, con lo gastado frente al
  tope, y uno por uso, con lo gastado en el mes y su modelo, todos prendidos de arranque; con el
  general apagado quedan todos apagados sin perder cómo estaba cada uno; apagado, cada uso sigue por
  su camino sin IA y no es un error ni suma anomalías; los cambia quien tiene «Cambiar los ajustes»,
  con «Deshacer», y van a Quién hizo qué (R13.1, R13.6 a R13.11, R13.20). El servicio es Claude, con
  una clave de API que solo usa el servidor, cifrada, que nunca se vuelve a mostrar (sus últimos 4
  caracteres, con «Cambiar», «Quitar» y «Probar»); la cambia solo el Superadministrador (R13.2,
  R13.13, R13.14). El tope mensual, en dólares, para todos los usos juntos, de US$ 1 a 500, 20 de
  arranque: al 80 % avisa, y alcanzado, cada uso sigue sin IA hasta el mes siguiente o hasta subirlo;
  sin clave o con la clave rechazada, lo mismo; las anomalías del 80 %, del tope y de la clave que no
  anda (R13.12, R13.15 a R13.19).
- **Los usos de la IA:** Lectores de listas, Chat con la IA, Duplicados, Buscar con una foto y
  Comprobantes de compra, cada uno con su camino sin IA (la única excepción: una lista que ningún
  lector lee espera un lector de una versión nueva); el modelo de cada uso, el más barato que
  alcance, que fija el diseño técnico probando con listas reales; de 1 a 10 intentos de la IA para
  corregir un lector, 3 de arranque; el tope por persona y por día, US$ 2 de arranque, lo cambia
  quien tiene «Cambiar los ajustes» (R13).
- **El dólar y los costos viejos:** la cotización y los días sin cambiarla son ajustes de Listas
  de precios, y Vender solo los usa; la cotización, una sola, hasta $ 1.000.000 y sin valor de
  arranque, al cambiar muestra cuántos precios cambian y se confirma, sin «Deshacer»; de 1 a 90 días
  sin cambiarla para la anomalía (7 de arranque); un costo es viejo a los 90 días (de 7 a 730)
  (R14).
- **Vender:** tope de descuento 10 %, 5 ventas en espera, recargo por medio 0 %, cuotas 1, 3 y 6 con
  0 %, presupuestos 7 días, 30 días para retirar un pedido, cambios 15 días, garantía 6 meses y 10 %
  de diferencia de precio sin conexión, cada uno con su rango (R15).
- **La factura:** el monto para pedir el DNI (se carga al instalar), 5 días de una factura pendiente
  antes de la anomalía, 30 días del enlace al PDF, los datos del negocio, y el CUIT y el certificado
  de ARCA, solo del Superadministrador; cada número, con su rango (R16).
- **El depósito:** ajuste grande, 50 % y 10 a la vez; los conteos: 90 días de ventas, A 80 %, B
  15 %, cada 1, 3 y 6 meses, y 7 días para un conteo abierto; cada uno con su rango (R17).
- **Las compras:** pedido «Atrasado» a los 7 días, $ 1.000 de diferencia en el total de un
  comprobante, 10 fotos y 10 MB por comprobante; cada uno con su rango (R18).
- **Los clientes:** deuda «Atrasada» a los 30 días (de 1 a 365) (R19).
- **La caja y el negocio:** $ 1.000 de diferencia de caja, el fondo para el cambio (se carga al instalar), 2 días sin cerrar la caja,
  90 días para «no rota», cada uno con su rango, y las categorías de gastos, una sola lista para la caja y
  Negocio (de arranque, Sueldos, Alquiler, Servicios, Impuestos, Flete, Mantenimiento, Limpieza, Librería, Comida y Otros), que con gastos se dan de baja y no se borran
  (R20).
- **Sin conexión:** las horas para trabajar y vender son las de entrar; copia vieja a los 3 días;
  luz roja a las 4 horas sin mandar (R21).
- **Mejoras y errores, y procesos:** 3 fotos por aviso, 90 días para borrar capturas, 50 procesos y
  60 pasos por dibujo (R22).
- **Afuera:** cambiar la zona horaria desde la aplicación, un tiempo por rol y «Volver a los valores
  de arranque».

## Lo que ve cada rol

- Sin permisos extra, el redondeo, los márgenes rápidos, los datos del negocio y el monto para pedir el DNI,
  las categorías de gastos, el fondo para el cambio y Lectores; con «Administración completa», los demás ajustes y Archivos de listas; la
  cotización, con «Productos en dólares»; la pantalla IA, con «IA» (R13.20); las anomalías, con
  «Revisar las anomalías», sin filtros ni las revisadas salvo con «Administración completa»; la hora
  de actualizar (3 de arranque) y los ajustes de conectar una IA, con «Administración completa» (R23).
  Lo que no ve quien no tiene el permiso vale igual,
  para todos.

## Lo que falta decidir

Nada.
