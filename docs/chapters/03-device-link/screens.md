# 03 · Celular y computadora: pantallas

| # | Pantalla | Qué se tiene que poder hacer | Maqueta |
|---|---|---|---|
| 1 | El indicador del vínculo y su detalle | Saber siempre si el celular y la computadora trabajan juntos y cómo se hablan; desde el detalle, vincular, leer el código, desconectar, reconectar, probar la conexión directa y desvincular (R4, R5) | **Versión 1.5**, en su kit: el marco de cualquier pantalla ([computadora](../../design/mockups/v15/common/index.html), [celular](../../design/mockups/v15/common/phone.html)). De consulta, la maqueta anterior y lo que Carlos pidió de ella: [`mockups/device-link-indicator/final/`](../../design/mockups/device-link-indicator/final/), la variante 1 del director («La ficha») con la tira del día de la variante 2. En la computadora, la ficha de 620 px entra sin desplazarse en 1366×657; el aviso «No se pudo» reemplaza la frase de «Por el servidor». El tramo gris de la tira se llama «Separados» y, con «Atajos de teclado», Desvincular va con Alt X (excepción a la letra de la palabra, porque las libres ya las usa el marco). En el celular, después de reemplazar el vínculo al entrar con el celular, la tostada «Ahora este celular está vinculado a Chrome en Windows» con «Desvincular», que dura 6 s (R1.5) |
| 2 | El lector de códigos | Leer el código de un artículo con la cámara del celular, o tipearlo, para la pantalla que lo pide; en la computadora, pedírselo al celular vinculado (R9) | **Versión 1.5**, en su kit ([computadora](../../design/mockups/v15/common/index.html), [celular](../../design/mockups/v15/common/phone.html)) |
| 3 | La foto para la computadora | Sacar con el celular, o elegir de su galería, la foto que pide la computadora, y que llegue a la pantalla que la pidió (R10) | **Versión 1.5**, en su kit (el lector) y en la ficha del producto ([computadora](../../design/mockups/v15/desktop/products/), [celular](../../design/mockups/v15/phone/products/)) |

## 2. El lector de códigos

Se abre encima de la pantalla que lo pide, con «Escanear» (en la computadora, con «Atajos de teclado», también Alt + E), y se
cierra solo al leer uno; en Vender y al contar escaneando queda abierto y lee uno tras otro (R9.2). Cómo se ve, en la versión 1.5 (su kit).

**Muestra, en el celular:**

- La imagen de la cámara trasera, para apuntar al código.
- Una caja para tipear el código, con Enter para mandarlo (R9.3).
- «Cerrar».
- Sin cámara o sin permiso: «No se puede usar la cámara» y cómo darle permiso en ese navegador, en
  lugar de la imagen; la caja sigue (R9.4).
- Si lo pidió la computadora: «La computadora quiere escanear», con «Abrir la cámara» (R9.5).

**Muestra, en la computadora:**

- Con el celular vinculado y conectado: «Leyendo con el celular…» y la caja para tipear (R9.5).
- Sin celular vinculado: que el lector es la cámara del celular, con «Vincular el celular», y la caja
  para tipear (R9.6).
- Vinculado y sin conectar: «Abrí Ferrebress en el celular», y la caja para tipear (R9.6).
- Desconectados con «Desconectar»: «Están desconectados: reconectá para usar el celular», con «Reconectar», y la caja para tipear (R9.6).

**Teclado (computadora):** el cursor arranca en la caja y Enter manda lo tipeado, como cualquier
formulario; con «Atajos de teclado», Esc cierra (21).

**Se espeja:** abierto en la computadora, se abre en el celular, y cerrarlo en uno lo cierra en los
dos (R9.5, R9.6).

## 3. La foto para la computadora

Se abre encima de la pantalla que la pide, en los dos, cuando la computadora pide una foto (por ejemplo,
«Sacar con el celular» en la ficha de un producto), y se cierra sola al llegar la foto (R10.3). Cómo se
ve, en la versión 1.5 (su kit y la ficha del producto).

**Muestra, en el celular:**

- «La computadora quiere una foto» y para qué, como lo dice la pantalla que la pidió («de Martillo
  carpintero») (R10.1).
- «Sacar la foto» (la cámara propia del teléfono, R10.2), «Elegir de la galería» y «Cancelar».
- Mientras va: «Mandando la foto… 40 %» (R10.3).
- Si la foto no sirve: el mensaje de R10.4 (el formato, demasiado grande, no se pudo leer o no se pudo
  achicar), y el pedido sigue para elegir otra.
- Atrás cancela el pedido, como «Cancelar» (R10.7).
- Si se cortó en el camino: «No llegó la foto. Probá de nuevo.», y el pedido sigue (R10.5).

**Muestra, en la computadora:**

- Con el celular vinculado y conectado: «Esperando la foto del celular…», con «Cancelar»; mientras
  va, «Mandando la foto… 40 %» (R10.1, R10.3).
- Sin celular vinculado: que la foto se saca con el celular, con «Vincular el celular», que cierra el
  pedido y abre el vínculo; la pantalla que la pidió sigue ofreciendo elegir un archivo (R10.6).
- Vinculado y sin conectar: «Abrí Ferrebress en el celular», con «Cancelar» (R10.6); si el celular
  está con la cámara o la galería abierta, sigue «Esperando la foto del celular…».
- Desconectados con «Desconectar»: «Están desconectados: reconectá para usar el celular», con «Reconectar» (R10.6).
- Si se cortó en el camino: «No llegó la foto. Probá de nuevo.» (R10.5).

En la computadora es una franja abajo, encima de la pantalla que la pidió, que se puede seguir usando:
mientras se ve, la pantalla deja lugar abajo para correr arriba de la franja lo que tapa (en una ficha, su
acción principal).

**Atajos de arranque (computadora, con «Atajos de teclado», 21):** Esc cancela el pedido.

**Se espeja:** abierto en la computadora, se abre en el celular, y cancelarlo en uno lo cancela en los
dos; cambiar de pantalla en la computadora también lo cierra (R10.7).
