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
- **Cada módulo declara sus usos** como `AiUseDef { id, name, group, withoutAi, need, model, maxTokens }` en
  `src/shared/contracts/ai-uses/<module>.ts`, que junta `src/shared/assembly/ai-uses.ts`
  ([ADR-050](ADR-050-ai-settings-and-uses.md)); `need` es el permiso del uso, que incluye «IA», y `group`,
  el grupo de Quién hizo qué. Los ajustes de la IA son `SettingDef` que guarda `administration`:
  `price-lists.readers`, `price-lists.chat`, `catalog.duplicates`, `catalog.photo-search` y
  `purchases.voucher-photo`.
- **Una sola puerta:** `ai.run(use, actor, request)` mira, en este orden, el `need` del uso para quien
  pide, el interruptor general y el del uso, la clave, el tope del mes y el tope de esa persona en el día (06 ·
  R13.4; lo cambia quien tiene «Cambiar los ajustes»). Si algo no deja, contesta por qué (`off`, `no-key`,
  `cap-reached`, `no-permission`; y, al llamar, `no-credit` o `unavailable` si el proveedor no atiende) y el módulo sigue por su camino sin IA, que no
  es un error (Zócalo 10 · R1). Si deja:
  - **reserva antes** el gasto máximo del pedido (los tokens de entrada más `max_tokens`, por el precio
    del modelo) en la misma transacción que mira el tope del mes y el de la persona, así diez pedidos a la vez no pasan el tope
    diez veces; al volver, ajusta la reserva a lo que contestó el proveedor;
  - llama al adaptador y, al cruzar el 80 % o el tope, abre la anomalía (Zócalo 10 · R3);
  - anota el uso en Quién hizo qué: quién, qué uso y cuánto gastó, sin lo que se mandó;
  - el pedido puede llevar imágenes y PDF (el adaptador los manda como documento, sin convertirlos) y pedir un JSON con su esquema (`output: { schema }`), y recibe un
    `AbortSignal` para cortarlo; el cambio del modelo de un uso se anota con el anterior y el nuevo
    ([ai.md](../modules/ai.md)).
- **El adaptador** (`src/server/adapters/anthropic/`) cumple la interfaz `AiProvider` que define `ai`:
  manda el pedido con el SDK oficial de Anthropic para TypeScript y devuelve el texto o los datos y los
  tokens usados. Lo que cuesta cada modelo por token está en el `settings.ts` del adaptador, con la
  fuente; el modelo de cada uso, el más barato que alcance, lo fija el diseño de cada uso probando con
  documentos reales (06 · R13).
- **Lo que sale hacia la IA** lo arma el módulo que la usa, con lo justo para su tarea: nunca datos
  personales que no hagan falta (13 · R12.3) ni la clave de nada. El diseño de cada uso dice qué datos
  personales lleva (la foto de un comprobante trae el CUIT y el nombre del proveedor, que puede ser una
  persona) y cómo lo sabe quien la usa.
- **Lo que vuelve de la IA es texto de afuera:** se valida con el mismo esquema que lo que escribe una
  persona y nunca decide un permiso ni un importe sin que alguien lo confirme. Los lectores que escribe
  corren encerrados (ADR-021).

## Consecuencias

- Los grupos que diseñan 07c, 08b y 11 usan `ai.run` y no diseñan otra puerta.
- El SDK de Anthropic (`@anthropic-ai/sdk`, no paquetes de nombre parecido) es una dependencia nueva
  del servidor, con la versión fija, nunca menos de 0.91.1, y sin la herramienta de memoria en
  archivos; no llega a la aplicación.
- Además del tope del mes hay uno por persona y por día (06 · R13.4), reservado en la misma transacción:
  una persona sola no gasta el tope del mes de todos.
- Las pruebas usan un `AiProvider` de mentira: no llaman a la IA ni gastan.
- Que la IA ande sin conexión no se pide: sin conexión, cada uso va por su camino sin IA.
