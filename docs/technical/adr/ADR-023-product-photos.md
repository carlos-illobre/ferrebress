# ADR-023: Las fotos se achican en el servidor, con sharp en un proceso aparte

**Estado:** propuesto

## Contexto

07 · R8 pide que la foto de un producto llegue como sale (JPEG, PNG o WebP de hasta 20 MB) y que se
guarde achicada, en dos tamaños, derecha y sin los datos del archivo (la ubicación, el modelo del
celular). Carlos eligió que el dispositivo la mande entera y que el servidor la achique.

Abrir una imagen que manda otro es de lo más atacado que hay: los decodificadores de imágenes están
escritos en C y cada tanto tienen una falla que deja leer o escribir memoria con un archivo armado a
propósito. Una imagen chica también puede decir que mide 50.000 × 50.000 y pedir gigas al abrirla.
Lo que se sirve después a los navegadores, además, no tiene que ser el archivo que mandó alguien: un
archivo puede ser a la vez una imagen y otra cosa.

## Opciones comparadas

| Opción | A favor | En contra |
|---|---|---|
| **sharp** (libvips) **en un proceso aparte** | El estándar en Node: rápido, poca memoria (abre la JPEG ya achicada), gira según el EXIF y no copia los datos del archivo salvo que se le pida; binarios ya armados para Alpine en x64 y ARM. En otro proceso, una falla o un exceso de memoria tira ese proceso y no el servidor | Código nativo; una dependencia más que hay que tener al día |
| sharp en el mismo proceso | Más simple | Una imagen que hace fallar a libvips tira el servidor entero, con las ventas |
| wasm-vips (libvips en WebAssembly) | La memoria de libvips queda encerrada en WebAssembly, como los lectores en QuickJS (ADR-021) | Experimental; de 2 a 4 veces más lento; unos 5 MB más |
| Jimp u otra librería en JavaScript | Sin código nativo | Lenta y con mucha memoria para una foto de 12 MP; no escribe WebP |
| Achicar en el dispositivo y que el servidor solo guarde | Sube unos 300 KB | El servidor no puede creerle al dispositivo: igual tendría que abrir la imagen para controlarla. Carlos eligió subirla entera |

## Decisión

**sharp, en un proceso hijo del servidor dedicado a las fotos** (`src/server/platform/images/`, sin
nada del negocio):

- **Un proceso, una foto por vez:** el servidor le pasa el camino del archivo recibido y recibe los dos
  tamaños en WebP. Si tarda más de 15 s, o el proceso se cae, se lo mata y se arranca otro; la foto
  dice que no se pudo leer. Con más de 4 fotos esperando, la siguiente contesta que está ocupado.
- **Lo que mira antes de abrirla:** los primeros bytes (JPEG, PNG o WebP; HEIC aparte, por su
  mensaje) y, al abrirla, que el formato que dice libvips sea el mismo y que no pase de 50 millones de
  píxeles (`limitInputPixels`), con `failOn: 'error'`. Solo el primer cuadro de una imagen animada.
- **Lo que guarda nunca es lo que llegó:** siempre una WebP nueva, armada por libvips, sin los datos
  del archivo. El original se borra al terminar.
- **sharp con `concurrency(1)` y sin su caché:** el proceso usa poca memoria y no se queda con nada.

## Consecuencias

- Una dependencia nativa en el servidor: los binarios de sharp vienen del registro de npm, con su suma
  en el lockfile. Las pruebas usan la misma.
- La imagen del servidor sigue siendo Alpine: sharp trae libvips armado para musl.
- El proceso de las fotos es una pieza de la plataforma: sirve para la factura de compra y la captura
  de un ticket, que también son fotos.
