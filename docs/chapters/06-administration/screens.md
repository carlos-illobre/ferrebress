# 06 · Administración: pantallas

Las pantallas de Administración son las de Zócalo 06 ([pantallas de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/06-administration/screens.md))
con lo que pone Ferrebress ([reglas](rules.md)). Además, Ferrebress suma
la IA y Archivos de listas (abajo), y Lectores (08 · pantalla 5), con su acceso directo (R1.10).

**Lo que Ferrebress pone en las de Zócalo:** en Administración, sus grupos (el redondeo, los márgenes
rápidos, las listas de precios, las fotos de los productos, la cotización del dólar, que antes de
guardar muestra cuántos precios cambian y se confirma con «Cambiar N precios», R14.2, los días de un
costo viejo, Vender y la factura, con la lista de cuotas de Crédito y sus recargos y los datos del
negocio, el depósito, las compras, los clientes, la caja y el negocio), armar las categorías de
gastos (R20.2, R20.3) y, con «Cargar el certificado de ARCA», cargar y probar el CUIT y el
certificado; sin él, ver solo si está cargado y hasta cuándo vale (R16.3). En Anomalías, sus tipos
(más de 30, por eso se filtra por capítulo y tipo), el detalle de cada uno (como cuántas filas se
saltearon y por qué, cada fila con lo que traía, con «Ver costos» además, 08 · R9.2) y lo que los
resuelve: desde «No inventariado», «Hay N» con «Ajustar stock», y desde «Posible cliente duplicado»,
unir los dos clientes (R9.10).

Sus maquetas siguen en Ferrebress hasta que se muden a Zócalo (plan, etapa 2c): Administración
([computadora](../../design/mockups/v15/desktop/administration/), [celular](../../design/mockups/v15/phone/administration/)),
Anomalías ([computadora](../../design/mockups/v15/desktop/anomalies/), [celular](../../design/mockups/v15/phone/anomalies/))
e IA ([computadora](../../design/mockups/v15/desktop/ai-settings/), [celular](../../design/mockups/v15/phone/ai-settings/)).

| # | Pantalla | Qué se tiene que poder hacer | Maqueta |
|---|---|---|---|
| 3 | Más → Administración → Archivos de listas (celular y computadora), con «Ver costos» | Arriba, cuánto ocupan los archivos contra el tamaño de R8.6 («80 MB de 100 MB»); debajo, cada archivo del más nuevo al más viejo, con su proveedor, su lista y su estado, cuándo se subió y cuánto ocupa, y bajarlo; con «Cambiar los ajustes», «Borrar» en cada uno (no en el de una lista que se lee o se aplica), con «Deshacer». Vacía: «No hay archivos guardados». Con «Atajos de teclado» (Zócalo 13): ↑ ↓ recorren; «Bajar» y «Borrar», en «Otras cosas» de cada archivo (R10; Zócalo 00 · R2.14) | **Versión 1.5:** [computadora](../../design/mockups/v15/desktop/list-files/) y [celular](../../design/mockups/v15/phone/list-files/) |
| 4 | Más → Administración → IA (celular y computadora), con «IA» | Ver el interruptor general «Usar la IA», con lo gastado en el mes frente al tope, y un renglón por cada uno de los cinco usos (R13.7), con su interruptor, lo gastado en el mes y su modelo; con «Cambiar los ajustes», prender y apagar cada uno, con «Deshacer»; con el general apagado, los demás se ven como estaban, sin poder tocarse (R13.7 a R13.11). Ver la clave con solo sus últimos 4 caracteres, o que falta cargarla; el modelo de cada uso; el tope mensual y lo gastado en el mes, en total y por uso, con el aviso del 80 % (R13.12, R13.15); el tope por persona y por día (R13.4) y los intentos de la IA para corregir un lector (R13.5). Con «Cambiar los ajustes», elegir el modelo de cada uso y cambiar los topes y los intentos; con «Cambiar la clave de la IA», «Cambiar», «Quitar» y «Probar» la clave, que dice el resultado (R13.2, R13.14). Sin conexión, gris con «Reintentar». Tiene acceso directo a las demás pantallas de Administración (R1.10) | **Versión 1.5:** [computadora](../../design/mockups/v15/desktop/ai-settings/) y [celular](../../design/mockups/v15/phone/ai-settings/) |
