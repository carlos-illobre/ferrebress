# ADR-023: Las fotos se achican en el servidor, con sharp en un proceso aparte

**Estado:** propuesto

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
| **sharp** (libvips) **en un proceso aparte reforzado** | El estándar en Node: rápido, poca memoria (abre la JPEG ya achicada), gira según el EXIF y no copia los datos del archivo salvo que se le pida; binarios ya armados para Alpine en x64 y ARM, sin guiones de instalación. En otro proceso, sin las claves del servidor y con su tope de memoria, una falla o un exceso tira ese proceso y no el servidor | Código nativo; una dependencia más que hay que tener al día. Una falla que ejecute código queda en el mismo contenedor que el servidor |
| sharp en un contenedor aparte, sin red ni claves | Cierra lo que queda: ni la base, ni los archivos, ni las claves | Uno o dos días más y un servicio más que desplegar. Carlos eligió el proceso reforzado |
| sharp en el mismo proceso | Más simple | Una imagen que hace fallar a libvips tira el servidor entero, con las ventas |
| wasm-vips (libvips en WebAssembly) | La memoria de libvips queda encerrada, como los lectores en QuickJS (ADR-021) | Experimental; de 2 a 4 veces más lento; unos 5 MB más |
| Jimp u otra librería en JavaScript | Sin código nativo | Lenta y con mucha memoria para una foto de 12 MP; no escribe WebP |
| Achicar en el dispositivo y que el servidor solo guarde | Sube unos 300 KB | El servidor no puede creerle al dispositivo: igual tendría que abrir la imagen. Carlos eligió subirla entera |

## Decisión

**sharp (0.35.6 o más nueva), en procesos hijos del servidor**, con el mismo grupo de procesos que los
lectores de las listas, que pasa a la plataforma (`src/server/platform/workers/`, sin nada del
negocio). Las fotos usan su propio grupo, de un proceso:

- **Reforzado como los lectores:** arranca sin variables de entorno (`env: {}`: la clave de la base no
  llega), con `serialization: 'advanced'`, sin entrada, con `oom_score_adj` en 1000 (si falta memoria,
  muere él y no el servidor) y un tope de memoria de todo el proceso (`rss`, mirado cada 100 ms: libvips
  usa memoria fuera del motor de JavaScript). Un trabajo por vez; a los 30 s, o pasado el tope, o si se
  cae, se lo termina y se arranca otro, y la foto dice que no se pudo leer. Se cierra al apagar el
  servidor.
- **Solo tres lectores de imágenes:** al arrancar, `sharp.block({ operation: ['VipsForeignLoad'] })` y
  `sharp.unblock` solo de los de JPEG, PNG y WebP. Así un archivo que dice ser PNG y es SVG, TIFF, HEIF
  o GIF no llega a su lector: libvips no lo abre.
- **Lo que mira antes y al abrirla:** los primeros 16 bytes (JPEG, PNG o WebP; HEIC aparte, por su
  mensaje); al abrir, que el formato que dice libvips sea el mismo, `limitInputPixels` de 50 millones
  (menos para la PNG si la medición de la peor no entra en el tope de memoria), `failOn` el de omisión
  (`'warning'`), `pages: 1` (solo el primer cuadro de una imagen animada) y `sequentialRead`.
- **Lo que guarda nunca es lo que llegó:** siempre una WebP nueva, armada por libvips, sin los datos del
  archivo (ni EXIF, ni XMP, ni IPTC, ni ICC). El servidor mira lo que devuelve el proceso: que empiece
  como WebP, pese menos de 1 MB y no pase del tamaño pedido. El original se borra al terminar.
- **sharp con `concurrency(1)` y sin su caché:** el proceso usa poca memoria y no se queda con nada.
- **Al arrancar, el servidor achica una imagen chica de prueba:** las pruebas corren con el binario de
  glibc y la máquina con el de musl; así un binario que no anda en la máquina se ve en el arranque y
  no con la primera foto.

## Consecuencias

- Una dependencia nativa en el servidor: los binarios de sharp vienen del registro de npm, con su suma
  en el lockfile y sin guiones de instalación. Se actualiza apenas salga un aviso (ADR-016).
- La imagen del servidor sigue siendo Alpine: sharp trae libvips armado para musl.
- Contra una falla que ejecute código, lo que protege es tener sharp al día y los tres lectores: el
  proceso aparte protege que el servidor siga andando. Si hace falta más, el contenedor aparte es el
  paso siguiente, y serviría también para la factura de compra (11) y la captura de un ticket (12).
- El grupo de procesos de la plataforma lo usan las listas y las fotos; los lectores de las listas no
  cambian lo que hacen.
