# ADR-030: Los secretos que carga el negocio, cifrados en la base

**Estado:** aceptado

## Contexto

Dos secretos los carga una persona desde la aplicación, no quien instala: la clave de la API de la IA
(Zócalo 10 · R2.2, R2.3) y el certificado de ARCA con su clave privada (10 · R10.13). Las reglas piden
que se guarden cifrados y que no se vuelvan a mostrar. Los secretos de quien instala (la clave de la
base, las de Google) ya van en el `.env` (constitución, VIII). Las copias de la base salen del
servidor (T107): un secreto guardado tal cual en la base viaja con cada copia.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **AES-256-GCM en el servidor, con una clave del `.env`** | Sin costo ni servicios; una copia de la base no sirve sin el `.env`; Node lo trae (`node:crypto`) | Si se pierde el `.env`, hay que volver a cargar la clave de la IA y el certificado; la clave vive en la misma máquina que la base |
| Un servicio de claves en la nube (KMS) | La clave nunca está en la máquina; rotación y registro de uso | Costo por mes y por uso; una dependencia de afuera para facturar; cada ferretería, su cuenta |
| Guardarlos en el `.env` en vez de la base | Sin cifrado propio | Los carga una persona desde la aplicación (Zócalo 10, 10 · R10.13): no puede escribir el `.env` |
| Sin cifrar, solo con permisos | Lo más simple | Las reglas piden cifrado; una copia de la base alcanzaría para facturar a nombre del negocio |

## Decisión

- **`platform/secrets.ts`, sin nada del negocio:** `seal(text, { module, name })` devuelve el texto
  cifrado con AES-256-GCM, un nonce de 12 bytes al azar por cada vez y el número de la clave;
  `open(sealed, { module, name })` lo descifra o falla. `{ module, name }` va como dato asociado del
  cifrado: un cifrado copiado a otra fila o a otro secreto no se abre. Lo cifrado se guarda en la tabla
  del módulo dueño (la de `ai` y la de `sales`), nunca en Quién hizo qué ni en una respuesta. El mismo
  archivo da `last4(text)` y `derive(purpose, ...parts)`, la clave derivada para otro uso
  ([ADR-033](ADR-033-shared-platform-pieces.md)).
- **La clave es `SECRETS_KEY` del `.env`** (32 bytes en base64), distinta en cada ambiente y en cada
  ferretería; `SECRETS_KEY_OLD` deja cambiarla: lo que se abre con la vieja se vuelve a cifrar con la
  nueva al arrancar. Sin `SECRETS_KEY`, el servidor no arranca.
- **Qué se ve de un secreto:** solo que está cargado, sus últimos 4 caracteres (la clave de la IA; de
  un secreto de menos de 12, ninguno, porque serían todo o buena parte de él) o
  su vencimiento y su CUIT (el certificado), y quién lo cargó y cuándo.
- **Se descifra solo para usarlo,** en la memoria del proceso que llama a la IA o a ARCA, y no se
  escribe en ningún registro. El pase que devuelve ARCA al identificarse (WSAA: `token` y `sign`, 12
  horas) vive solo en memoria; si se pierde, se pide otro.
- **Cargar o cambiar un secreto pide volver a identificarse** (Google en la computadora, la huella en
  el celular), con el mismo paso que ya pide dar acceso (Zócalo 02 · R7.13): una sesión del
  Superadministrador abierta y sin nadie no alcanza.
- **Los errores de un proveedor se anotan armados a mano** (el código y el mensaje), nunca el objeto
  entero del SDK de Anthropic o del cliente de ARCA, que puede traer la configuración del pedido. Una
  prueba busca la clave en lo anotado.

## Consecuencias

- **El `.env` de cada ferretería se respalda en otro lugar que la base** (T107): si viajara con la copia
  de la base, el cifrado no protegería nada. Perderlo es volver a cargar los dos secretos, no perder
  datos.
- Que la llave esté en la misma máquina es un riesgo aceptado: quien entra al servidor y lee el `.env`
  la tiene. Un servicio de llaves no lo evitaría, porque el proceso igual le puede pedir que abra.
- Una copia robada de la base no tiene ni la clave de la IA ni el certificado en claro.
- Pasar a un servicio de claves más adelante cambia solo `platform/secrets.ts`.
- `platform/secrets.ts` se hace entero una sola vez, en la base (la tarea 14 del [diseño del
  marco](../modules/frame.md), con `SECRETS_KEY` y `SECRETS_KEY_OLD`): `ai`, la factura, `tickets` y sin
  conexión lo usan.
