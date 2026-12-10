# ADR-070: Las cantidades, en centésimos enteros de la unidad

**Estado:** propuesto

## Contexto

El stock, las ventas, las compras, los pedidos, los fallados, lo apartado y los conteos llevan
cantidades con los decimales de la unidad del producto: por unidad, enteras; en kg, hasta dos
decimales; en m y L, hasta uno (09 · R3.1, R5.3; 11 · R5.3). Las cantidades se suman y se restan
todo el tiempo (cada venta descuenta, cada compra suma, cada conteo compara), y una suma de números
con coma flotante deja restos («0,1 + 0,2») que después se ven en pantalla o hacen fallar una
comparación con el mínimo (09 · R8.2). La plata ya resolvió lo mismo con centavos y millonésimos
enteros (`src/shared/money/`).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Centésimos enteros de la unidad** (`integer` en la base, `number` entero en TypeScript) | Cubre los dos decimales del kg, que es lo más fino que piden las reglas; suma y compara sin restos; `integer` llega a 21 millones de unidades, que sobra para una ferretería; Kysely lo devuelve como número | Si un día una unidad pide tres decimales, cambia la escala (una migración por tabla) |
| `numeric(12, 2)` en la base | Exacto en la base | Kysely lo devuelve como texto; en TypeScript hay que pasarlo a algo exacto igual; cada módulo lo convertiría a su manera |
| Milésimos enteros | Un decimal de sobra | Ninguna regla lo pide; la tercera cifra invita a cantidades que las reglas no aceptan |
| `number` con coma flotante | Lo más directo | Los restos de la coma flotante en sumas largas y en las comparaciones |

## Decisión

- **Toda cantidad de un producto se guarda y viaja en centésimos enteros de su unidad:** `12 un.` es
  `1200`; `3,25 kg`, `325`; `4,5 m`, `450`. En la base, `integer` con un `check` de rango donde
  corresponda; en la API, un número entero.
- **Una sola pieza, `src/shared/quantity/`,** que usan el servidor y la aplicación:
  - `decimalsOf(unit)`: 0 para `un.`, 2 para `kg`, 1 para `m` y `L` (09 · R3.1);
  - `parseQuantity(text, unit)`: lo que escribe la persona («2,55») a centésimos, o el motivo por el
    que no vale (un texto, un negativo, decimales de más), sin pasar por la coma flotante;
  - `quantityText(hundredths, unit)`: «12 un.», «3,25 kg», «4,5 m» (00 · R8.3);
  - `convert(hundredths, factor, unit)`: pasar a otra unidad con el factor de
    `catalog.unit-changed`, redondeando a los decimales de la unidad nueva.
- **El tope** de una cantidad es 10.000.000 de unidades (`1_000_000_000` centésimos): entra en un
  `integer` y deja lugar a sumarle una compra sin pasarse. Las sumas de muchas cantidades (la valuación
  de 14) se hacen en `bigint`.

## Consecuencias

- `stock` y `stock-counts` usan esta escala desde el principio; `sales`, `purchases` y lo que mandan a
  `stock.take` y `stock.receive` también, porque la fachada recibe centésimos (diseño de
  [stock](../modules/stock.md), «Lo que pido a otros módulos»).
- Las pantallas nunca muestran centésimos: todo pasa por `quantityText`.
- Las pruebas de `src/shared/quantity/` cubren los escenarios de decimales (09 · E16, E47; 16 · E24).
