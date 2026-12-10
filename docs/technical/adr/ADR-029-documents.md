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
  - cada módulo registra sus clases de documento (`documents.register(kind, { permission, render })`),
    donde `render` devuelve la definición de pdfmake a partir de los datos de su fachada;
  - el PDF se arma cada vez que se pide, desde los datos de hoy: no se guarda (constitución, V). La
    factura no cambia una vez emitida, así que se arma igual;
  - `GET /api/documents/<kind>/<id>` lo baja quien tiene el permiso de esa clase, con sesión;
  - **el enlace para mandar** es `GET /d/<token>`, sin sesión: el token tiene 128 bits al azar, la base
    guarda solo su SHA-256 (`documents.links`: `token_hash`, `kind`, `subject`, `expires_at`,
    `created_by`), vence a los días del ajuste de su clase y tiene un límite de pedidos por dirección.
    Un enlace vencido dice que se pida de nuevo, sin decir de qué era;
  - las planillas: `documents.sheet(rows, columns)` con SheetJS, con el mismo permiso con que se ve la
    tabla (14 · R16; Zócalo 00 · R1.15: sale completa aunque el ojo esté cerrado).
- **Una sola letra, Manrope, embebida,** y los colores neutros de la impresión; el logo y los datos del
  negocio, de Administración (06).
- **WhatsApp no es un servicio:** la aplicación abre `https://wa.me/<número>?text=<mensaje>` en el
  dispositivo, con el mensaje armado y el enlace, y la persona toca «Enviar» (10 · R11.2). Es una sola
  pieza para toda la aplicación (`platform/whatsapp.ts`), que arma el número con el código del país y
  sabe abrirlo en el celular y en la computadora.

## Consecuencias

- Una dependencia nueva del servidor, pdfmake, con la versión fija y bajo el control de fallas
  conocidas (ADR-016). Su peso no llega a la aplicación.
- Armar un PDF de una página tarda unos milisegundos; la meta de cada documento la fija la revisión de
  performance (3b).
- `/d/<token>` es la única ruta que sirve datos del negocio sin sesión: su revisión de seguridad
  (3c) mira el token, el límite de pedidos, que no se pueda listar y lo que dice un enlace vencido.
- Los PDF los arma el servidor también para lo que se imprime (el sector de 16): sin conexión no se
  imprime, como dice cada capítulo.
