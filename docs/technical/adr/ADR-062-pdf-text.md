# ADR-062: El texto de un PDF se saca con pdf.js, en el proceso lector

**Estado:** propuesto

## Contexto

Una lista de precios puede llegar en PDF con texto (08 · R12): cada formato tiene su lector, que recibe
las páginas con sus renglones y devuelve los productos, con la misma comprobación que una planilla. Un
PDF escaneado, entero o en parte, se rechaza al subirlo, diciendo qué páginas lo son (R12.4, E162); uno
dañado o con contraseña queda «No se pudo leer» (R12.5). El PDF viene de afuera, como la planilla: lo
abre el proceso lector, con tope de memoria y sin nada del servidor (ADR-021).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **`pdfjs-dist` (pdf.js de Mozilla), la versión para Node, en el proceso lector** | TypeScript sobre Node, sin binarios; da cada texto con su posición, que alcanza para armar renglones; sabe si una página tiene texto o solo imágenes, y si pide contraseña | Grande (unos MB, solo en el servidor); tuvo una falla grave con la evaluación de letras (CVE-2024-4367), que se cierra con su opción |
| `pdf-parse` | Simple | Trae una copia vieja de pdf.js, con esa falla y sin arreglo |
| `pdftotext` (poppler) en el contenedor | Muy probado | Un binario nativo más en la imagen y otro proceso que lanzar; su salida en texto plano pierde las columnas |
| Pedirle a la IA que lea el PDF | Nada que programar | La IA no lee precios (R10.3): solo escribe el lector |

## Decisión

- **`pdfjs-dist`, con la versión fija y nunca menos de la 6.2.108** (CVE-2024-4367 y CVE-2026-16633), con
  `enableScripting: false`, `isEvalSupported: false`, `disableFontFace: true`, sin `worker` aparte (corre dentro del proceso
  lector, que ya está aislado) y sin bajar nada de afuera (letras y mapas de caracteres, de la copia
  local). Se usa solo en `price-lists/reading/pdf.ts`.
- **Un PDF se vuelve una planilla:** cada página es una hoja, cada renglón (los textos con la misma
  altura, con una tolerancia) es una fila, y cada texto separado por un espacio mayor que su letra, una
  celda `{ v, t }` con el texto. Así el lector de un PDF cumple el mismo contrato que el de una planilla
  (`ReaderModule`, diseño de 08, § 4) y la comprobación es la misma: todo precio está escrito en una
  celda.
- **Escaneado:** una página sin ningún texto y con una imagen es escaneada. Se mira al subir, antes de
  crear la lista, con un trabajo corto del proceso lector (`pdf-check`): si hay alguna, el archivo se
  borra y la subida contesta `422 pdf-scanned` con las páginas (R12.4).
- **Con contraseña o dañado:** «No se pudo leer» con el motivo `pdf-locked` o `damaged`.
- **Topes:** las del proceso lector (memoria del sistema y tiempo por bloque) y, además, 2.000 páginas
  como mucho (un tope técnico contra un PDF armado para colgar el proceso).

## Consecuencias

- Una dependencia nueva del servidor, bajo el control de fallas conocidas (ADR-016). No llega a la
  aplicación.
- El lector automático no intenta los PDF (R12.3): los lee un lector de un programador o uno que escribe
  la IA ([ADR-064](ADR-064-ai-written-readers.md)).
- Si un formato de PDF arma mal los renglones con la tolerancia elegida, el lector de ese formato puede
  pedir las celdas crudas con su posición (`x`, `y`) en la misma hoja: no hace falta otra forma.
