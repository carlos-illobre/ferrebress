# ADR-023: Las fotos se achican con sharp, en un contenedor aparte

**Estado:** aceptado

## Contexto

07 · R8 pide que la foto de un producto llegue como sale (JPEG, PNG o WebP, hasta el tope de
Administración) y que se guarde achicada, en dos tamaños, derecha y sin los datos del archivo (la
ubicación, el modelo del celular). Carlos eligió que el dispositivo la mande entera y que el servidor
la achique.

Abrir una imagen que manda otro es de lo más atacado que hay: los decodificadores de imágenes están
escritos en C y cada tanto tienen una falla que deja leer o escribir memoria con un archivo armado a
propósito (sharp publicó tres avisos altos en 2026, en sus lectores de GIF, TIFF, HEIF y SVG). Una
imagen chica también puede decir que mide 50.000 × 50.000 y pedir gigas al abrirla. Lo que se sirve
después a los navegadores, además, no tiene que ser el archivo que mandó alguien: un archivo puede ser
a la vez una imagen y otra cosa. Y la imagen la puede elegir alguien de afuera: se pega desde
cualquier página.

## Opciones comparadas

| Opción | A favor | En contra |
|---|---|---|
| **sharp** (libvips) **en un contenedor aparte, sin red ni claves** | El estándar en Node: rápido, poca memoria (abre la JPEG ya achicada), gira según el EXIF y no copia los datos del archivo salvo que se le pida; binarios ya armados para Alpine en x64 y ARM, sin guiones de instalación. Una falla que ejecute código queda encerrada: no llega a la base, ni a los archivos, ni a las claves, ni a internet | Código nativo; una dependencia más que hay que tener al día. Un servicio más que desplegar, y la imagen viaja por la red interna |
| sharp en un proceso aparte, en el contenedor del servidor | Una falla o un exceso tira ese proceso y no el servidor | Una falla que ejecute código queda en el mismo contenedor que el servidor: ve sus archivos y su red |
| sharp en el mismo proceso | Más simple | Una imagen que hace fallar a libvips tira el servidor entero, con las ventas |
| wasm-vips (libvips en WebAssembly) | La memoria de libvips queda encerrada, como los lectores en QuickJS (ADR-021) | Experimental; de 2 a 4 veces más lento; unos 5 MB más |
| Jimp u otra librería en JavaScript | Sin código nativo | Lenta y con mucha memoria para una foto de 12 MP; no escribe WebP |
| Achicar en el dispositivo y que el servidor solo guarde | Sube unos 300 KB | El servidor no puede creerle al dispositivo: igual tendría que abrir la imagen. Carlos eligió subirla entera |

## Decisión

**sharp (0.35.6 o más nueva), en el contenedor `images`**, que corre la misma imagen que el servidor
con otro comando (`src/server/platform/images/serve.ts`). Adentro, el mismo grupo de procesos que los
lectores de las listas (`src/server/platform/workers/`, sin nada del negocio), de un proceso.

- **El contenedor no ve nada:** está solo en la red `photos`, interna (sin salida a internet), a la
  que llega el servidor y nada más; no tiene la configuración del servidor (ni la clave de la base, ni
  las de Google), ni sus archivos. Sin privilegios (`cap_drop: ALL`, `no-new-privileges`), con el disco
  de solo lectura salvo una carpeta temporal en memoria de 100 MB, 768 MB de memoria y 64 procesos como
  mucho.
- **Cómo le habla el servidor:** por HTTP (`POST /shrink`), con la imagen en el cuerpo y en la cabecera
  `X-Image-Job` el formato y los tamaños. El contenedor mira todo de nuevo: que el trabajo sea válido,
  que no pida más píxeles que su tope, que el cuerpo no pese más de lo permitido y que llegue a tiempo.
  Con la cola llena contesta 503 antes de recibirla. Devuelve las WebP; el servidor mira lo que vuelve
  antes de creerle (que empiece como WebP, pese menos de 1 MB y no pase del tamaño pedido) y, si el
  contenedor no contesta, se cae o contesta otra cosa, la foto no se pudo leer. Sin el contenedor (las
  pruebas), el servidor usa el mismo grupo en un proceso propio.
- **El proceso de adentro, reforzado como los lectores:** arranca sin variables de entorno, con
  `serialization: 'advanced'`, sin entrada, con `oom_score_adj` en 1000 y un tope de memoria de todo el
  proceso (400 MB de `rss`, mirado cada 100 ms: libvips usa memoria fuera del motor de JavaScript) y
  otro, de 128 MB, para el motor de JavaScript. La peor PNG permitida usa 247 MB. Un trabajo
  por vez; a los 30 s, o pasado el tope, o si se cae, se lo termina y se arranca otro.
- **Solo tres lectores de imágenes:** al arrancar, `sharp.block({ operation: ['VipsForeignLoad'] })` y
  `sharp.unblock` solo de los de JPEG, PNG y WebP. Así un archivo que dice ser PNG y es SVG, TIFF, HEIF
  o GIF no llega a su lector: libvips no lo abre.
- **Lo que mira antes y al abrirla:** los primeros 16 bytes (JPEG, PNG o WebP; HEIC aparte, por su
  mensaje); al abrir, que el formato que dice libvips sea el mismo, `limitInputPixels` de 50 millones,
  `failOn` el de omisión (`'warning'`), `pages: 1` (solo el primer cuadro de una imagen animada) y
  `sequentialRead`.
- **Lo que guarda nunca es lo que llegó:** siempre una WebP nueva, armada por libvips, sin los datos del
  archivo (ni EXIF, ni XMP, ni IPTC, ni ICC), de 800 px de lado más largo y 60 KB como mucho (baja la
  calidad y, si no alcanza, el tamaño), y su miniatura de 192. El original se borra al terminar, en el
  servidor y en el contenedor.
- **sharp con `concurrency(1)` y sin su caché:** el proceso usa poca memoria y no se queda con nada.
- **Al arrancar, el servidor achica una imagen chica de prueba** por el contenedor: un binario de sharp
  que no anda en la máquina se ve en el arranque y no con la primera foto.

## Consecuencias

- Una dependencia nativa en el servidor: los binarios de sharp vienen del registro de npm, con su suma
  en el lockfile y sin guiones de instalación. Se actualiza apenas salga un aviso (ADR-016).
- La imagen del servidor sigue siendo Alpine: sharp trae libvips armado para musl.
- Contra una falla que ejecute código, protegen tener sharp al día, los tres lectores y el contenedor
  sin red ni claves: lo peor que puede hacer es devolver imágenes falsas, y el servidor las mira antes
  de guardarlas. El contenedor no sabe de qué son las imágenes: le sirve a cualquier otra que haga
  falta achicar.
- El grupo de procesos de la plataforma lo usan las listas y las fotos; los lectores de las listas no
  cambian lo que hacen.
