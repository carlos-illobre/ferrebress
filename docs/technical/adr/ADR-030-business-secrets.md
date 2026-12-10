# ADR-030: Los secretos que carga el negocio, cifrados en la base

**Estado:** propuesto. Falta que Carlos elija dónde vive la clave que los cifra (plan de la etapa 3,
«Lo que falta decidir»).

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

- **`platform/secrets.ts`, sin nada del negocio:** `seal(text)` devuelve el texto cifrado con
  AES-256-GCM, un nonce de 12 bytes al azar por cada vez y el número de la clave; `open(sealed)` lo
  descifra o falla. Lo cifrado se guarda en la tabla del módulo dueño (la de `ai` y la de `sales`),
  nunca en Quién hizo qué ni en una respuesta.
- **La clave es `SECRETS_KEY` del `.env`** (32 bytes en base64), distinta en cada ambiente y en cada
  ferretería; `SECRETS_KEY_OLD` deja cambiarla: lo que se abre con la vieja se vuelve a cifrar con la
  nueva al arrancar. Sin `SECRETS_KEY`, el servidor no arranca.
- **Qué se ve de un secreto:** solo que está cargado, sus últimos 4 caracteres (la clave de la IA) o
  su vencimiento y su CUIT (el certificado), y quién lo cargó y cuándo.
- **Se descifra solo para usarlo,** en la memoria del proceso que llama a la IA o a ARCA, y no se
  escribe en ningún registro.

## Consecuencias

- El `.env` de cada ferretería se respalda aparte de la base (con T107): perderlo es volver a cargar
  los dos secretos, no perder datos.
- Una copia robada de la base no tiene ni la clave de la IA ni el certificado en claro.
- Pasar a un servicio de claves más adelante cambia solo `platform/secrets.ts`.
