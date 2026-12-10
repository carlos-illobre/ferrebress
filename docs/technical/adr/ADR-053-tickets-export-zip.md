# ADR-053: Los avisos que se bajan para quien programa van en un `.zip` armado con fflate

**Estado:** propuesto

## Contexto

Quien atiende baja uno o varios avisos en un archivo para pasárselos a quien programa (Zócalo 09 ·
R8.1): de cada uno, el número, el tipo, el texto, la captura, las fotos, los pasos, la versión, el
dispositivo, la pantalla, «Me frena el trabajo» y los mensajes, con quien lo mandó por su nombre y sin su
correo. Las capturas y las fotos son imágenes; un aviso puede llevar hasta diez fotos (R9.2), y se pueden
bajar varios avisos juntos. Quien programa lo lee con sus herramientas: tiene que poder abrir las imágenes
y leer el texto sin la aplicación.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Un `.zip` con un `avisos.json`, un `avisos.md` y las imágenes, armado con fflate en el servidor** | Se abre en cualquier sistema; las imágenes van como archivos; fflate no tiene dependencias y arma el zip de a partes, sin tenerlo entero en memoria | Una dependencia más del servidor |
| Un JSON con las imágenes en base64 | Sin dependencias | Un tercio más grande; las imágenes no se ven sin otro programa |
| Un PDF por aviso (ADR-029) | Ya hay quien los arma | Quien programa no saca el texto ni las imágenes con facilidad |
| Armar el zip a mano con `zlib` | Sin dependencias | Un formato que se escribe y se prueba a mano |

## Decisión

- **`GET /api/tickets/export?ids=…`** (con «Atender mejoras y errores», hasta 50 avisos por archivo)
  devuelve `avisos-<números>.zip` con:
  - `avisos.json`: los avisos con sus campos de R8.1 y sus mensajes, cada imagen nombrada por su archivo;
  - `avisos.md`: lo mismo para leer, un aviso por sección;
  - `<número>/captura.jpg` y `<número>/foto-<n>.<ext>`: las imágenes, sin comprimir de nuevo (ya lo están);
  - si una imagen ya se borró (R9.1), el aviso lo dice en su texto y no lleva el archivo (R8.3).
- **fflate** (la última 0.8.x, con la versión fija y nunca menos de 0.8.3; si se confirma que el aviso de
  VulnCheck incluye 0.8.3, la siguiente; solo comprime: nunca se usa para abrir un ZIP que llega de afuera) arma el zip en el servidor, de a un archivo, con
  `download()` de la plataforma (`platform/download.ts`), que ya pone `attachment` y `nosniff`. Los nombres
  de adentro los arma el servidor con el número del aviso: nunca con texto de la persona.
- **Bajar marca «En el plan»** los avisos que no estaban «Resuelto» ni «No se hace» (R8.2), en la misma
  transacción que lee lo que se baja, y queda en Quién hizo qué con sus números (R10.1).

## Consecuencias

- Una dependencia nueva del servidor, bajo `pnpm audit`; no llega a la aplicación.
- Un archivo de 50 avisos con sus fotos puede pesar decenas de MB: sale de a partes, sin tenerlo en
  memoria, y el límite de pedidos de la ruta es bajo (5 por minuto).
