# ADR-032: ARCA directo, con un adaptador propio

**Estado:** aceptado

## Contexto

Vender emite la factura electrónica y la nota de crédito de ARCA (10, «La factura»), y Clientes trae
los datos de un CUIT del padrón (13). ARCA ofrece servicios SOAP: WSAA (identificarse con el
certificado del negocio y recibir un pase de 12 horas), WSFEv1 (pedir el CAE de cada comprobante) y el
padrón. El certificado y su clave los carga el Superadministrador (10 · R10.13) y se guardan cifrados
(ADR-030).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Hablar directo con ARCA, con un adaptador propio** | Gratis; ningún tercero ve las facturas ni los clientes; sin otra cuenta por ferretería | Hay que mantener el adaptador cuando ARCA cambie, y probarlo en su ambiente de homologación |
| Un servicio intermediario | Más rápido de programar | Se paga por mes; otra empresa ve cada factura y cada CUIT; una dependencia de afuera para vender |

## Decisión

- **Un adaptador, `src/server/adapters/arca/`,** que cumple los puertos `InvoiceIssuer` (de `sales`) y
  `TaxIdRegistry` (de `customers`). Es de la ferretería: lo genérico no lo nombra.
- **El pase de WSAA** vive solo en memoria y se renueva al vencer (ADR-030). El ambiente (homologación
  o producción) va en el `.env`.
- **Un comprobante se pide una sola vez:** si una respuesta no llega, el adaptador pregunta a WSFEv1 el
  último número autorizado antes de reintentar, así un corte no deja dos facturas. Lo que no se pudo
  emitir queda «Para facturar» y se reintenta solo (10).
- **El XML de afuera** se lee con un lector que no resuelve entidades ni DTD, con tope de tamaño de la
  respuesta y de tiempo.
- **TLS con la verificación siempre prendida.** Si los servidores de ARCA piden bajar el nivel de
  seguridad de TLS, se baja solo en el agente HTTPS del adaptador y solo para los nombres de ARCA, con
  una prueba que lo comprueba; nunca para todo el proceso.
- **El padrón no es un buscador de personas:** cada consulta tiene un límite por persona y por día y
  queda anotada con quién y el cliente que resultó o la huella del CUIT con sal, nunca el número (13 · R12.3). Lo que devuelve se valida como lo que escribe una persona (largo,
  caracteres) antes de guardarlo o ponerlo en un documento.
- **Los errores de ARCA se anotan armados a mano** (el código y el mensaje), nunca la respuesta entera.

## Consecuencias

- Hace falta el certificado de homologación de ARCA para probar en el ambiente de pruebas (T166).
- Las pruebas usan un `InvoiceIssuer` y un `TaxIdRegistry` de mentira; el adaptador se prueba contra
  respuestas grabadas de homologación.
- El servidor sale a los nombres de ARCA, como ya sale a Google.
