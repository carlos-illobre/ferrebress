# ADR-029: Los documentos que salen: PDF con pdfmake, planillas con SheetJS y enlaces que vencen

**Estado:** aceptado

## Contexto

Varios capítulos mandan o bajan documentos: la factura de ARCA y su nota de crédito, el presupuesto
(10 · R11, R17), el pedido al proveedor (11 · R4), el recibo y el resumen de cuenta del cliente
(13 · R7, R9), el resumen del cierre de caja (14 · R8), el sector para contar en papel (16) y la
planilla de cada tabla de «Cómo va el negocio» y de las compras para el contador (11 · R6; 14 · R16).
Por WhatsApp no se manda el archivo: se manda un enlace al PDF, imposible de adivinar, que vence a los
días que fija Administración (10 · R11.4). Lo impreso sale siempre en claro y con colores neutros
(Zócalo 00 · R11.8).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **pdfmake en el servidor** | Declarativo (el documento es un objeto: tablas, columnas, QR); corre en Node sin navegador; letra propia embebida | Una dependencia más; su motor (pdfkit) es grande, pero solo en el servidor |
| PDFKit directo | El motor de pdfmake, sin la capa | Imperativo: cada tabla se dibuja a mano |
| pdf-lib | Liviano | Muy bajo nivel: sin tablas ni saltos de página |
| Un navegador sin pantalla (Chromium) que imprime HTML | El PDF se ve como la pantalla | Cientos de MB en la imagen, lento al arrancar, otra superficie de ataque |
| Armar el PDF en el dispositivo | No carga al servidor | El enlace de WhatsApp necesita que el servidor lo sirva; cada dispositivo tendría que bajarse la librería |

Para las planillas: **SheetJS** ya está en el servidor para leer las listas (ADR-021) y escribe `.xlsx`.

## Decisión

- **Un módulo genérico, `documents`,** que no sabe de qué es cada documento:
  - cada módulo registra sus clases de documento con
    `documents.register(kind, { name, group, need, idSchema, canRead(person, can, id), describe(id), render(id),
    linkDays? })`: `kind` es `<module>.<cosa>`; `need` es el
    permiso de la clase; `canRead` decide con el dato, con la misma regla que usa la pantalla del
    módulo («la venta es de hoy o tengo `sales.other-days`»; el cierre que estoy haciendo o tengo «Ver
    los cierres de caja», 14 · R1.2); `render` devuelve la definición de pdfmake (con el nodo `qr` para el
    código de la factura), o `undefined` si el dato ya no existe, que contesta 404; sin `linkDays`, la clase
    solo se baja y no crea enlaces;
  - `GET /api/documents/<kind>/<id>`, con sesión, mira `need` y después `canRead`, y recién entonces
    llama a `render`. **Un `id` que no existe y uno que no se puede ver contestan igual, 404**, para no
    confirmar que existe. Una prueba por clase pide el `id` de otro día o de otro dueño y recibe el 404;
  - el PDF se arma cada vez que se pide, **en el proceso de los documentos** (`platform/workers/`: un
    `worker` aparte con 256 MB y 10 s como mucho por documento, así un PDF grande o una planilla no frena
    a quien cobra): no se guarda (constitución, V). La factura y la nota de crédito, que no cambian,
    salen con `ETag` (la huella de su `snapshot`): abrir el enlace de nuevo contesta `304` sin armar nada. **La factura y la nota de
    crédito se arman solo con lo que mostraron al emitirse,** que `sales` guarda con ellas (el
    receptor, los renglones, los importes y los datos del negocio de ese momento): son parte de la
    factura, no una copia del cliente, y no cambian si después cambia el cliente o se borra. Lo demás
    (el presupuesto, el resumen de cuenta) sale de los datos de hoy;
  - **el enlace para mandar** es `GET /d/<token>`, sin sesión:
    - crearlo pide lo mismo que bajar el documento (`need` y `canRead`), y queda anotado con quién, qué
      clase y qué dato;
    - el token tiene 128 bits al azar y la base guarda solo su SHA-256 (`documents.links`:
      `token_hash`, `kind`, `subject`, `expires_at`, `created_by`); vence a los días del ajuste de su
      clase, se puede cortar antes desde donde se creó, y los de una persona dada de baja se cortan (lo
      mira `users.isActive`);
    - como corre sin sesión, `render` no depende de quién abre: arma lo mismo que vio quien lo creó;
    - tiene un límite de pedidos por dirección y otro por token; uno que no existe contesta igual y
      tan rápido como uno vencido, que dice que se pida de nuevo sin decir de qué era;
    - responde con `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`,
      `Content-Security-Policy: sandbox` y un `Content-Disposition` sin datos personales en el nombre; la
      primera entrega prueba que el navegador del celular y el de la computadora muestran el PDF así, y si
      alguno no, la política pasa a `default-src 'none'; img-src 'self'; style-src 'unsafe-inline';
      frame-ancestors 'none'`, que tampoco deja correr nada;
    - Caddy no anota la ruta `/d/*` en sus registros, así el token no queda escrito;
    - cada apertura queda en Quién hizo qué de quien lo creó, con la dirección; los rechazos, una vez
      por ventana (`recordOnce`);
  - las planillas: `documents.sheet(rows, columns)` con SheetJS, con el mismo permiso con que se ve la
    tabla (14 · R16; Zócalo 00 · R1.15: sale completa aunque el ojo esté cerrado). Cada celda lleva su
    tipo y el texto va como texto: nunca una fórmula armada con lo que escribió alguien, y nunca CSV.
- **pdfmake, cerrado a lo de afuera:** la última 0.3.x, nunca menos de 0.3.12 (CVE-2026-26801 y la
  lectura de archivos por un SVG); `setUrlAccessPolicy` y `setLocalAccessPolicy` en «nada», puestos una
  vez en `documents`; las imágenes y las letras van siempre como bytes ya leídos por el servidor, nunca
  como un texto que venga de la base. El logo del negocio se guarda en PNG o WebP, pasado por `images`
  (ADR-023): sin SVG. Una prueba arma un documento con un SVG que apunta a un archivo y comprueba que
  no sale.
- **Una sola letra, Manrope, embebida,** y los colores neutros de la impresión; el logo y los datos del
  negocio, de Administración (06).
- **WhatsApp no es un servicio:** la aplicación abre `https://wa.me/<número>?text=<mensaje>` en el
  dispositivo, con el mensaje armado y el enlace, y la persona toca «Enviar» (10 · R11.2). Es una sola
  pieza para toda la aplicación (`platform/whatsapp.ts`), que arma el número con el código del país y
  sabe abrirlo en el celular y en la computadora.

## Consecuencias

- Una dependencia nueva del servidor, pdfmake, con la versión fija y bajo el control de fallas
  conocidas (ADR-016). Su peso no llega a la aplicación. SheetJS está copiado al repositorio
  (`src/server/vendor/`) y `pnpm audit` no lo ve: en cada entrega se miran a mano los avisos de
  SheetJS.
- Armar un PDF de una página tarda unos milisegundos, en el proceso del servidor; la meta de cada
  documento la fija la revisión de performance (3b), y si no se cumple, se arma en el grupo de procesos
  (`platform/workers/`).
- `/d/<token>` es la única ruta que sirve datos del negocio sin sesión: su revisión de seguridad
  (3c) mira el token, el límite de pedidos, que no se pueda listar y lo que dice un enlace vencido.
- Los PDF los arma el servidor también para lo que se imprime (el sector de 16): sin conexión no se
  imprime, como dice cada capítulo.
