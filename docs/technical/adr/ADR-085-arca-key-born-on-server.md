# ADR-085: La clave del certificado de ARCA nace en el servidor

**Estado:** propuesto (etapa 3, grupo G5)

## Contexto

Para facturar, ARCA pide un certificado de la ferretería: se arma una clave privada, con ella un pedido de
certificado (CSR) que se pega en la página de ARCA, y ARCA devuelve el certificado. Lo carga solo el
Superadministrador (10 · R10.13; 06 · R16.3), se guarda cifrado (ADR-030) y no se vuelve a mostrar. Quien lo
carga no suele saber usar `openssl`, y una clave que pasa por su computadora puede quedar copiada ahí.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **El servidor arma la clave y el pedido; la persona pega el pedido en ARCA y sube el certificado** | La clave nunca sale del servidor ni pasa por otra computadora; no hace falta `openssl`; se comprueba que el certificado sea de esa clave | Un paso más en la pantalla (el pedido) |
| La persona arma la clave y sube la clave y el certificado | Lo que dicen las guías de ARCA | Necesita `openssl`; la clave queda en su computadora y viaja por la red |

## Decisión

- `POST /api/sales/arca/request { cuit }` arma una clave RSA de 2048 bits con `node:crypto`, la guarda sellada
  (ADR-030) como pendiente y devuelve el CSR con el CUIT y el nombre del negocio.
- `PUT /api/sales/arca { certificate }` recibe el certificado que dio ARCA, comprueba que su llave pública sea
  la de la clave pendiente y que sea de ese CUIT, y lo guarda sellado; la clave pasa de pendiente a vigente.
  El certificado anterior sigue valiendo hasta que se carga el nuevo.
- Las dos piden `sales.arca-certificate` y reautenticarse; quedan en Quién hizo qué sin el certificado ni la
  clave.

## Consecuencias

- El manual explica los tres pasos con capturas de la página de ARCA.
- Cambiar el certificado antes de que venza es el mismo camino, sin cortar la facturación.
- Hacen falta pruebas de que la clave nunca aparece en una respuesta, un registro ni Quién hizo qué.
