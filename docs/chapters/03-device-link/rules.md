# 03 · Celular y computadora: reglas

Lo que Ferrebress pone en el vínculo de Zócalo: qué fotos pide cada dispositivo al espejar, qué
pantallas leen códigos de corrido y qué pantallas le piden una foto al celular. El vínculo, el espejo,
el lector y las fotos son de Zócalo ([capítulo 03 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/03-device-link/rules.md)).
Los números de las reglas son los mismos que en Zócalo.

**Estado:** aprobado.

## 6. El espejo (punto «Las fotos»)

- **R6.2** **Las fotos de los productos las pide cada uno** al espejar por la conexión directa
  (07 · R8.9): es la excepción que Zócalo 03 · R6.2 deja a la aplicación.

## 9. El lector de códigos (punto «El lector»)

- **R9.1** **Los códigos que se leen son los de los artículos** (EAN-13, EAN-8, UPC-A, UPC-E, Code 128
  y Code 39), como dice Zócalo 03 · R9.1.
- **R9.2** **En Vender y al contar escaneando, la cámara queda abierta:** lee un código tras otro hasta
  que se la cierra, y qué hace con cada lectura lo dice su capítulo (10 · R6.3, 16 · R4.4). Vale
  también cuando lee para la computadora (Zócalo 03 · R9.5).
- **R9.8** **Lo que se hace con lo leído va a la auditoría si su capítulo lo dice,** como cargarle el
  código a un producto (07 · R5.1).

## 10. Las fotos para la computadora (punto «Las fotos»)

- **R10.1** **Las pantallas que le piden una foto al celular:** la ficha de un producto (07 · R8.12),
  «Buscar con una foto» en Productos y en Vender (07 · R15.1), el comprobante de compra (11 · R7.3) y
  la captura de Mejoras y errores (Zócalo 09). Para qué la pide lo dice la pantalla: «de Martillo
  carpintero». La cámara es la misma con la que se le saca la foto a un producto desde el celular
  (07 · R8.3).
- **R10.3** **El tamaño:** para un producto, 1.200 píxeles de lado más largo; para el comprobante de
  compra, 2.000, para que la IA lea la letra chica de un remito (11 · R7.3), a confirmar en el diseño
  técnico con remitos reales. Las fotos aceptadas son las de 07 · R8.4.
- **R10.7** **Una foto que llega después de cancelar** la decide la pantalla que la pidió (07 · R8.12).
- **R10.9** **Lo que se hace con la foto va a la auditoría si su capítulo lo dice,** como ponérsela a
  un producto (07 · R5.1).

## Escenarios

- **E61** **Dado** Zócalo 03 · E59 por el servidor (sin conexión directa), **cuando** se manda una foto de 5 MB,
  **entonces** llega entera, achicada a 1.200 píxeles de lado más largo, y el servidor no la guarda.
- **E68** **Dado** el lector abierto en Vender o en «Contar escaneando», **cuando** lee un código,
  **entonces** la cámara sigue abierta y lee el siguiente sin volver a tocar «Escanear»; se cierra
  cuando la persona la cierra, o sola a los 2 minutos sin leer nada.
- **E72** **Dado** una persona sin «Espejo», con su celular y su computadora vinculados, **cuando** en la computadora se abre Catálogo, **entonces** el celular sigue en su pantalla.
- **E73** **Dado** una persona sin «Espejo», con su celular y su computadora vinculados, **cuando** en Vender de la computadora se pide leer un código, **entonces** el celular abre la cámara, lo lee y el código llega a la venta de la computadora.
- **E75** **Dado** la computadora recibiendo un comprobante de compra, **cuando** le pide la foto al
  celular vinculado, **entonces** la foto llega con 2.000 píxeles de lado más largo; la de un producto,
  con 1.200.
- **E74** **Dado** una persona sin «Espejo», con su celular y su computadora vinculados, **cuando** la computadora le pide la foto de un producto al celular, **entonces** el celular la saca y la manda, como dice R10.
