# ADR-031: La IA, un módulo genérico con el gasto medido y topeado, y un adaptador por proveedor

**Estado:** aceptado

## Contexto

Usan la IA los lectores de listas y el chat (08b), los duplicados y buscar con una foto (07c) y los
comprobantes de compra (11 · R7): cinco usos, cada uno con su camino sin IA (06 · R13; constitución,
XIV). Las reglas generales son de Zócalo 10: un servicio, Claude, con una clave que solo usa el
servidor (ADR-030); un interruptor general y uno por uso; un modelo por uso; un tope mensual en
dólares para todos juntos, con aviso al 80 %; y todo con el permiso «IA» (02 · R9.2). Si cada módulo
llamara a la IA por su cuenta, el tope, los interruptores y lo gastado estarían repartidos.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Un módulo genérico `ai`, con un adaptador del proveedor** | El tope, los interruptores, el permiso y lo gastado en un solo lugar; los usos se registran; cambiar de proveedor es cambiar el adaptador | Un módulo más |
| Cada módulo con su llamada | Nada en común que diseñar | El tope y lo gastado no se pueden controlar juntos; la clave se descifra en cinco lugares |
| Un servicio de afuera que mida y tope | Menos código | Costo, y los datos del negocio pasan por un tercero más |

## Decisión

- **El módulo `ai`** (servidor y aplicación, genérico) es dueño de su esquema: los ajustes (el
  interruptor general, el de cada uso, el modelo de cada uso y el tope), la clave cifrada y lo gastado
  por mes y por uso (`ai.spend`: `month`, `use`, `micro_usd`, `calls`). Su pantalla es Más →
  Administración → IA (Zócalo 10).
- **Cada módulo registra sus usos** (`ai.uses.register({ id, name, withoutAi })`):
  `price-lists.readers`, `price-lists.chat`, `catalog.duplicates`, `catalog.photo-search` y
  `purchases.voucher-photo`.
- **Una sola puerta:** `ai.run(use, person, request)` mira, en este orden, el permiso «IA» de quien
  pide, el interruptor general y el del uso, la clave y el tope del mes. Si algo no deja, contesta por
  qué (`off`, `no-key`, `cap-reached`, `no-permission`) y el módulo sigue por su camino sin IA, que no
  es un error (Zócalo 10 · R1). Si deja, llama al adaptador, suma lo gastado con lo que contesta el
  proveedor y, al cruzar el 80 % o el tope, abre la anomalía (Zócalo 10 · R3).
- **El adaptador** (`src/server/adapters/anthropic/`) cumple la interfaz `AiProvider` que define `ai`:
  manda el pedido con el SDK oficial de Anthropic para TypeScript y devuelve el texto o los datos y los
  tokens usados. Lo que cuesta cada modelo por token está en el `settings.ts` del adaptador, con la
  fuente; el modelo de cada uso, el más barato que alcance, lo fija el diseño de cada uso probando con
  documentos reales (06 · R13).
- **Lo que sale hacia la IA** lo arma el módulo que la usa, con lo justo para su tarea: nunca datos
  personales que no hagan falta (13 · R12.3) ni la clave de nada.

## Consecuencias

- Los grupos que diseñan 07c, 08b y 11 usan `ai.run` y no diseñan otra puerta.
- El SDK de Anthropic es una dependencia nueva del servidor, con la versión fija; no llega a la
  aplicación.
- Las pruebas usan un `AiProvider` de mentira: no llaman a la IA ni gastan.
- Que la IA ande sin conexión no se pide: sin conexión, cada uso va por su camino sin IA.
