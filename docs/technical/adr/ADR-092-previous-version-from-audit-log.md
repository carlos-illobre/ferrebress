# ADR-092: «Ver lo que había» de una compra corregida sale de Quién hizo qué

**Estado:** propuesto (etapa 3, grupo G6)

## Contexto

Una compra corregida muestra «Ver lo que había»: la versión anterior debajo de la actual, que se levanta
mientras se la toca (11 · R10.6, E191). La base guarda solo el presente (constitución, V), y cada
corrección ya se anota completa en Quién hizo qué, con el antes y el después (R12.1).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Leer de Quién hizo qué la última corrección de esa compra, y mostrar su «antes»** | Nada nuevo que guardar; lo que se ve es lo que quedó anotado | `audit-log` tiene que leer por dato afectado con índice; si el registro se pierde, la compra no muestra lo que había |
| Una tabla de versiones de cada compra | Directo, en la misma base | Guarda historia en PostgreSQL (constitución, V); dos lugares con lo mismo |
| Guardar en la compra una copia de su versión anterior (`jsonb`) | Una sola lectura | La misma historia en la base, y solo la última |

## Decisión

- La corrección se anota con el cuerpo completo de la compra antes y después (renglones, comprobante y
  totales), en un evento `purchases.purchase-corrected` con la compra como dato afectado.
- `GET /api/purchases/purchases/:id` de una compra con la marca «corregida» pide a `audit-log` el último
  evento de ese tipo para esa compra y devuelve su «antes». Los importes se tapan como en cualquier evento
  (`shownWith`).
- Si el evento no está (se perdió el registro), la compra muestra «corregida» sin «Ver lo que había».

## Consecuencias

- `audit-log` (G2) ofrece en su fachada leer el último evento de un tipo para un dato afectado, con
  índice; es la misma lectura que pide la historia del precio (ADR-061).
- Solo se ve la versión anterior a la última corrección, que es lo que piden las reglas; las de antes
  están en Quién hizo qué.
