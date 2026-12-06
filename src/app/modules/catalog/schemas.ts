// La forma de lo que el catálogo pone en valores con nombre (ADR-019): lo buscado y los filtros, con
// los topes del contrato (07 · R3.1), y la primera página con la forma de sus renglones. Lo que llega
// del otro dispositivo sin esa forma no entra.
import {
  type ProductChangeResponse,
  type ProductsPage,
  photoSha,
  productId,
  searchLimits,
  units,
  vats,
} from '@ferrebress/shared/contracts/catalog';
import * as z from 'zod/mini';

const text = z.string().check(z.maxLength(searchLimits.letters));

// Lo que entra del otro dispositivo tiene la forma que manda el servidor: un importe mal escrito
// tiraría la pantalla (los importes, en centavos o millonésimos, son números escritos).
const amount = z.string().check(z.regex(/^-?\d{1,20}$/));
const short = z.string().check(z.maxLength(500));
const side = z.int().check(z.minimum(1), z.maximum(4096));
const row = z.object({
  id: short,
  code: short,
  barcode: z.nullable(short),
  description: short,
  brand: z.nullable(short),
  unit: z.enum(units),
  vat: z.union(vats.map((vat) => z.literal(vat))),
  vatManual: z.boolean(),
  barcodeManual: z.boolean(),
  // La foto que llega del otro dispositivo: sus huellas, y un tamaño que no puede romper la pantalla.
  photo: z.nullable(z.object({ sha: photoSha, thumb: photoSha, width: side, height: side })),
  sale: z.optional(amount),
  state: z.enum(['priced', 'no-price', 'no-cost']),
  discontinued: z.boolean(),
  version: z.int().check(z.minimum(0)),
  margin: z.optional(z.nullable(z.int())),
  cost: z.optional(z.nullable(amount)),
});
const count = z.int().check(z.minimum(0));
const page = z.object({
  products: z.array(row).check(z.maxLength(200)),
  next: z.optional(short),
  total: count,
  noPrice: count,
  noPhoto: count,
  stepCents: z.int().check(z.minimum(1)),
  discontinuedTotal: z.optional(count),
  discontinuedNoPhoto: z.optional(count),
  byCode: count,
  // Para abrir una ficha: un UUID, así no arma otra dirección.
  byCodeId: z.optional(productId),
  byCodeGone: z.optional(
    z.object({ id: productId, description: short, discontinued: z.boolean() }),
  ),
});

export const catalogSchemas = {
  max: searchLimits.letters,
  q: text,
  brand: z.nullable(text),
  show: z.enum(['all', 'noPrice', 'discontinued']),
  noPhoto: z.boolean(),
  // El último producto cambiado en un dispositivo, para que el otro lo vea (R6.1, E68).
  changed: z.nullable(
    z.extend(row, { stepCents: z.int().check(z.minimum(1)) }),
  ) as z.ZodMiniType<ProductChangeResponse | null>,
  page: page as z.ZodMiniType<ProductsPage>,
};
