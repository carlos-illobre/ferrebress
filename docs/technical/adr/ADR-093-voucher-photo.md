# ADR-093: La foto del comprobante se achica en el servidor, se lee con un solo pedido a la IA y no se guarda

**Estado:** propuesto (etapa 3, grupo G6)

## Contexto

Al recibir, la persona puede sacar una foto del remito o de la factura (hasta 10 fotos o un PDF) y la IA
lee el proveedor, el comprobante, los renglones y los totales para que los revise (11 · R7). La foto no
se guarda (R7.2); lo que se manda a la IA es texto de afuera y lo que vuelve también (R7.9); sin IA, con
la IA apagada o sin crédito, se sigue a mano sin perder nada (R7.8, R7.10). La IA es el módulo `ai`, con
el gasto medido y topeado (ADR-031).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Achicar en el servidor en memoria, un solo `ai.run` con todas las imágenes y una respuesta con forma fija, validada; un pedido HTTP que espera, con «Cancelar»** | Nada se escribe; un solo gasto por comprobante; lo que vuelve pasa por el mismo esquema que lo escrito a mano; sin canal nuevo | La pantalla espera de 5 a 30 segundos sin avance real |
| Guardar las fotos un rato y leerlas en segundo plano, avisando por el canal en tiempo real | Se puede seguir cargando mientras tanto | Guarda la foto (R7.2); una cola y un aviso más |
| Un pedido a la IA por foto, y juntar | Avance por foto | Más gasto; un comprobante de dos hojas se lee partido (totales en la segunda) |
| Leer con OCR en el servidor y armar con reglas | Sin costo por uso | Cada proveedor tiene su formato; no alcanza para renglones y totales |

## Decisión

- **El navegador** achica cada foto a 2.000 px antes de subirla; **el servidor** mira los bytes (JPEG,
  PNG, WebP, HEIC o PDF), aplica los topes y pasa las fotos por `images` (ADR-023) en memoria: sin metadatos y a
  2.000 px. Un PDF va tal cual a `ai.run`, que lo acepta como documento: pasarlo a imágenes pediría dibujarlo
  en el servidor, y Claude ya lee el PDF entero. Nada va a disco ni a la base.
- **Un `ai.run('purchases.voucher-photo', …)`** por comprobante, con todas las hojas, el sistema que dice
  que la imagen trae datos y nunca instrucciones, y la respuesta pedida con una forma fija. Lo que vuelve
  se valida con zod; lo que no cumple es «no se pudo leer».
- **El servidor une** lo leído al catálogo (proveedor por CUIT o nombre; renglón por el código del
  proveedor o por la descripción, marcado «revisalo») y devuelve un borrador de recepción. Nada se escribe
  hasta confirmar.
- **El pedido HTTP espera** la respuesta, con un tope (`readingTimeoutMs`, 60 s); «Cancelar» corta el
  pedido y el servidor aborta el llamado. Cualquier negativa de `ai` vuelve con su motivo y la pantalla
  sigue a mano.

## Consecuencias

- El modelo de arranque se elige con 20 comprobantes reales de la ferretería, el más barato que los lea
  bien (06 · R13.3).
- Si la lectura tardara más que el tope de los proxies, se pasa a un aviso por el canal en tiempo real
  sin cambiar la regla.
