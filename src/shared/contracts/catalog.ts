// Lo que entra y sale de las rutas del catálogo (07 · R1 a R4, R7 y R8; diseño de 07, § 3): lo
// comparten el servidor, que valida, y la aplicación, que muestra y valida antes de mandar.
import * as z from 'zod/mini';
import { barcodeInputMax } from '../catalog/barcode.ts';
import type { CostBasis } from '../pricing/basis.ts';

export const units = ['un.', 'kg', 'm', 'L'] as const;
export type Unit = (typeof units)[number];
// El IVA, en décimos: 21 %, 10,5 % y 27 % (R1.3).
export const vats = [210, 105, 270] as const;
export type Vat = (typeof vats)[number];
export const marginRange = { min: 1, max: 10_000 } as const;
// Lo que se busca (R3.1).
export const searchLimits = { letters: 80, words: 8 } as const;

const uuid = z
  .string()
  .check(z.regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/));
export const productId = uuid;

export const productsQuery = z.strictObject({
  q: z.optional(z.string().check(z.maxLength(searchLimits.letters))),
  brand: z.optional(z.string().check(z.maxLength(searchLimits.letters))),
  show: z.optional(z.enum(['noPrice', 'discontinued'])),
  // «Sin foto» (R8.7): se combina con la marca y con `show`.
  noPhoto: z.optional(z.literal('1')),
  // Dónde sigue: la posición en lo encontrado y el identificador del último («50:<id>»), para seguir
  // desde él si el servidor ya olvidó la búsqueda; con «Dados de baja», la clave y el identificador del
  // último.
  after: z.optional(z.string().check(z.maxLength(200))),
});
export type ProductsQuery = z.infer<typeof productsQuery>;

// Las sugerencias de marcas mientras se escribe: las que empiezan con `q`, de los que siguen o de los
// dados de baja.
export const brandsQuery = z.strictObject({
  q: z.optional(z.string().check(z.maxLength(searchLimits.letters))),
  show: z.optional(z.enum(['discontinued'])),
});
export type BrandsQuery = z.infer<typeof brandsQuery>;
export const brandsShown = 20;

const margin = z.nullable(z.int().check(z.minimum(marginRange.min), z.maximum(marginRange.max)));
export const marginBody = z.strictObject({ before: margin, value: margin });
export const unitBody = z.strictObject({ before: z.enum(units), value: z.enum(units) });
const vat = z.union([z.literal(210), z.literal(105), z.literal(270)]);
export const vatBody = z.strictObject({
  before: vat,
  value: vat,
  // «Deshacer» lo deja como estaba (R1.4): si era de la lista o puesto a mano. Sin esto, a mano.
  manual: z.optional(z.boolean()),
});
// El código de barras (R7.2): uno nuevo, tal como se escribió o se leyó (el servidor le saca los signos,
// barcodeOf), o `null` para sacarlo; o, para «Deshacer» hacia el de la lista, `fromList` (R7.3), y el
// servidor pone el que guardó de la lista.
const barcodeText = z.nullable(z.string().check(z.maxLength(barcodeInputMax)));
export const barcodeBody = z.union([
  z.strictObject({ before: barcodeText, value: barcodeText }),
  z.strictObject({ before: barcodeText, fromList: z.literal(true) }),
]);
export type BarcodeBody = z.infer<typeof barcodeBody>;

// La huella de una foto (su SHA-256), en 64 letras hexadecimales.
export const photoSha = z.string().check(z.regex(/^[0-9a-f]{64}$/));
// Los formatos que se aceptan (R8.4), como los dice el archivo que se elige.
export const photoTypes = ['jpeg', 'png', 'webp'] as const;
export type PhotoType = (typeof photoTypes)[number];
// Subir una foto: la de ahora como la vio quien sube (`none`, sin foto) y lo que dice ser el archivo.
export const photoQuery = z.strictObject({
  before: z.union([photoSha, z.literal('none')]),
  type: z.enum(photoTypes),
});
export type PhotoQuery = z.infer<typeof photoQuery>;
// Elegir una foto ya guardada (R8.2): `null` la quita; una huella vuelve a la de antes («Deshacer»).
export const photoChoice = z.strictObject({
  before: z.nullable(photoSha),
  value: z.nullable(photoSha),
});
export type PhotoChoice = z.infer<typeof photoChoice>;

// La foto de un producto (R8.1): la huella de la grande, la de su miniatura y el tamaño de la grande,
// para dejarle su lugar antes de que llegue.
export type ProductPhoto = { sha: string; thumb: string; width: number; height: number };
export type MarginBody = z.infer<typeof marginBody>;
export type UnitBody = z.infer<typeof unitBody>;
export type VatBody = z.infer<typeof vatBody>;

// Por qué no tiene precio (R2.4): lo ve cualquiera.
export type ProductState = 'priced' | 'no-price' | 'no-cost';

export type ProductRow = {
  id: string;
  code: string;
  barcode: string | null;
  description: string;
  brand: string | null;
  unit: Unit;
  vat: Vat;
  // El IVA lo puso alguien a mano: ninguna lista lo cambia.
  vatManual: boolean;
  // El código de barras lo cargó o lo sacó alguien a mano: ninguna lista lo cambia (R7.3).
  barcodeManual: boolean;
  // Su foto, o ninguna (R8.1).
  photo: ProductPhoto | null;
  // En centavos, como texto; sin él, `state` dice por qué.
  sale?: string;
  state: ProductState;
  discontinued: boolean;
  // Sube con cada cambio del producto: lo que llega del otro dispositivo se aplica si es más nuevo.
  version: number;
  // Con «Ver costos» (R4.1).
  margin?: number | null;
  // En millonésimos, como texto.
  cost?: string | null;
};

export type ProductsPage = {
  products: ProductRow[];
  next?: string;
  total: number;
  noPrice: number;
  // Cuántos sin foto, de todo el catálogo o de la marca, como `noPrice` (R8.7).
  noPhoto: number;
  // El paso del redondeo, para los decimales del precio (R2.3).
  stepCents: number;
  // Con «Dados de baja», cuántos hay (E38), con la marca si hay, y cuántos de ellos sin foto.
  discontinuedTotal?: number;
  discontinuedNoPhoto?: number;
  // Cuántos productos activos tienen entero el código buscado, sin mirar los filtros, con el producto
  // si es uno solo (R7.5, R7.6); si ninguno, el dado de baja que lo tiene (E52).
  byCode: number;
  byCodeId?: string;
  byCodeGone?: SameBarcode;
};

// Un producto con su cuenta, para quien ve los costos (R2.6).
export type Product = ProductRow & {
  stepCents: number;
  // Con «Ver costos»: su proveedor, la cuenta del costo y el precio sin redondear, en centavos.
  supplier?: { id: string; name: string } | null;
  basis?: CostBasis | null;
  raw?: string | null;
  // Dado de baja: desde cuándo y por qué, con «Ver costos».
  gone?: Gone;
  // Los márgenes rápidos de Administración, con «Cambiar márgenes» (E32).
  quickMargins?: number[];
  // Los otros productos con el mismo código de barras, hasta 3, y cuántos más (R7.4).
  sameBarcode: SameBarcode[];
  sameBarcodeMore: number;
};

// Otro producto con el mismo código de barras (R7.4), o el dado de baja que lo tiene (E52).
export type SameBarcode = { id: string; description: string; discontinued: boolean };

// Lo que contesta un cambio, y su choque: el renglón y el paso de ahora.
export type ProductChangeResponse = ProductRow & { stepCents: number };

// Por qué un producto está dado de baja: una lista lo dejó de traer (con su fecha, si se sabe) o se
// dio de baja su proveedor (R1.6, E33).
export type Gone = { cause: 'list'; since?: string } | { cause: 'supplier' };

// Lo que dicen las listas del costo de un producto: su proveedor, la cuenta del costo y, si ya no
// viene, por qué.
export type CostSource = {
  supplier: { id: string; name: string };
  basis: CostBasis | null;
  gone?: Gone;
};

export type BrandsResponse = { brands: string[] };

// Un cambio que otro hizo antes (R1.5): el producto como está ahora.
export type ProductChanged = { error: 'product-changed'; product: ProductChangeResponse };
