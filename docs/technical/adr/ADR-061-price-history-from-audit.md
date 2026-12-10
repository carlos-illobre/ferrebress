# ADR-061: La historia del precio, de los cambios que anota el catálogo en Quién hizo qué

**Estado:** propuesto

## Contexto

«Historia», en la ficha del producto (07 · R14), muestra cada cambio del costo, del margen y del precio
de venta, con el valor de antes y el de después y qué lo causó (una lista, un margen, el IVA, el
redondeo, una oferta, la cotización o el proveedor en uso), y un gráfico del precio de venta en el
tiempo. Se lee de Quién hizo qué (constitución, V): la base guarda solo el presente.

Hoy Quién hizo qué tiene el costo de cada artículo (`lists.costs`, de a 80, diseño de 08, § 5) y los
cambios de margen y de IVA con sus dos precios, pero no el precio que resulta cuando cambia el costo, el
redondeo, la cotización, una oferta o el proveedor en uso. Con varios proveedores, además, el costo de un
artículo no es el del producto: es el del proveedor en uso.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **El catálogo anota cada precio que cambia, con su causa, de a 80 productos** | Cada renglón de la historia es un evento con su antes y su después; el gráfico es una consulta; lo que se ve sale de lo que pasó, no de una cuenta | Más filas en Quién hizo qué: un recálculo del redondeo con 100.000 precios son 1.250 eventos |
| Rehacer la historia al leerla, recorriendo los eventos (costos, márgenes, IVA, redondeo, cotización) y calculando el precio en cada paso | Nada nuevo que anotar | Hay que guardar todo lo que decide el precio en cada evento global y repetir la elección del proveedor en uso del pasado; un error en la cuenta cambia el pasado |
| Una tabla de precios por día en PostgreSQL | Rápida | La base guarda solo el presente (constitución, V) |

## Decisión

- **`products.prices-changed`:** cada escritura del catálogo que cambia el costo o el precio de venta de
  productos (`setCosts`, el recálculo del redondeo, unir y separar) anota, al confirmar, un evento por
  cada 80 productos que cambiaron, con cada producto como dato afectado (`targets`) y, en el mismo
  orden, el costo de antes y el de después, el proveedor en uso de antes y el de después, y el precio de
  antes y el de después; y la causa (`{ kind: 'list' | 'offer' | 'exchange-rate' | 'rounding' |
  'preferred' | 'merge' | 'unmerge' | 'stale', ref }`). Un producto cuyo precio y costo no cambiaron no
  suma nada.
- **El margen y el IVA** siguen con sus eventos de hoy (`products.margin-changed`, `products.vat-changed`),
  que ya llevan los dos precios.
- **La historia** pide a `audit-log` los eventos que nombran al producto (y a los que se unieron en él),
  de los tipos de cada filtro, de a 30, y el gráfico, los precios de después de los mismos eventos. El
  costo, el margen y el proveedor se tapan con `shownWith: 'price-lists.costs'`, como cualquier importe
  de Quién hizo qué (05 · R3.2).

## Consecuencias

- Quién hizo qué crece: con 20 proveedores de 5.000 artículos por semana, como mucho unos 1.300 eventos
  más por semana; un cambio del redondeo o de la cotización, como mucho uno por cada 80 precios. Se suma
  a la cuenta del ADR-004.
- `audit-log` necesita leer por dato afectado y por tipo, en lote y con índice: se lo pide el diseño
  de 07 c a G2.
- Lo que pasó antes de este cambio no tiene precio en la historia: tiene los costos de cada lista y los
  márgenes. La historia dice desde cuándo tiene precios.
