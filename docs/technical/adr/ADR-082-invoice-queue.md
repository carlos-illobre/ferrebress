# ADR-082: La factura se emite de fondo, por una cola en la base

**Estado:** propuesto (etapa 3, grupo G5)

## Contexto

Cada venta se factura sola al cobrar, de fondo, y nunca frena el mostrador aunque ARCA tarde o no conteste
(10 · R10.2). Las facturas salen en el orden en que se cobraron (R10.15) y ARCA numera cada tipo de
comprobante de a uno, sin huecos: pide el número siguiente al último autorizado. Lo que no sale se reintenta
solo hasta un plazo (R10.7), lo hecho sin conexión se factura al llegar (R10.8), y un corte en el medio no
puede dejar dos facturas (ADR-032). Hay una sola instalación por ferretería (ADR-024), con un solo proceso del
servidor (ADR-001).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una cola en la base** (`sales.invoices` en `pending`, tomada por un trabajador del mismo proceso) | La factura pendiente nace en la transacción de la venta: no se pierde ni se duplica; sobrevive a un reinicio; el orden es el de la tabla | Un trabajador que mira la tabla |
| Llamar a ARCA al cobrar | Simple | Frena el mostrador; un corte deja la venta sin saber si se facturó |
| Una cola aparte (Redis, un servicio de colas) | Hecho para esto | Otra pieza que operar para unas cientos de facturas por día; la factura y la venta ya no se escriben juntas |

## Decisión

- **La factura o la nota de crédito se inserta `pending`** en la misma transacción que la causa (cobrar,
  anular, corregir, cambiar, devolver, la seña, el retiro, cancelar), con lo que factura ya fijado (`content`)
  y un `seq` que da el orden.
- **Un solo trabajador** en el proceso del servidor, despertado al confirmar una venta y cada minuto: toma la
  primera vencida por `seq` con `for update skip locked`, la pasa a `sending` y confirma; llama a ARCA sin
  transacción abierta; guarda el resultado en otra.
- **El número sin duplicar:** antes de pedir, pregunta el último autorizado; si el intento anterior quedó sin
  respuesta, consulta ese número y, si es su comprobante, lo toma (ADR-032).
- **Reintento** cada vez más espaciado (1, 2, 5, 15 minutos, después cada hora). Pasado el plazo del ajuste
  desde el primer intento, la anomalía «Factura sin emitir»; un rechazo que reintentar no arregla (los datos,
  la fecha) sale de la cola como `rejected` con su anomalía enseguida, y las siguientes siguen.
- **Una que nunca sale no frena todas:** si una factura falla 5 veces seguidas sin respuesta clasificada
  mientras la consulta del último autorizado anda (ARCA contesta, pero no a esa), pasa a `rejected` con
  «Factura sin emitir» y las siguientes salen. Si la consulta tampoco anda, ARCA está caída y la cola espera
  en orden.
- **Lo emitido guarda su foto** (`snapshot`) y el PDF se arma solo de ahí (ADR-029).

## Consecuencias

- Cobrar suma una inserción; la venta queda cobrada aunque ARCA no exista (sin certificado, la cola espera).
- Con ARCA caída, ninguna factura sale y el orden se conserva; al volver, salen todas en orden.
- La cola se prueba con un `InvoiceIssuer` de mentira que tarda, falla, se corta o rechaza; y el adaptador,
  contra respuestas grabadas de homologación (ADR-032).
- Si un día hubiera más de un proceso, `skip locked` y el estado `sending` ya impiden que dos tomen la misma;
  el orden por tipo de comprobante lo sigue dando ARCA con el último autorizado.
