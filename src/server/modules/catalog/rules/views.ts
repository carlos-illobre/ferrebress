// Qué ve cada uno de un producto (07 · R2.4, R4.1), sin tecnología: el precio de venta y por qué no
// tiene, cualquiera con sesión; el margen, el costo, el proveedor y la cuenta, solo con «Ver costos»,
// porque con el margen y el precio a la vista se sacaría el costo. Toda respuesta con un producto se
// arma acá, también la de un cambio y la de un choque.
import type {
  CostSource,
  Product,
  ProductRow,
  ProductState,
  SameBarcode,
  Unit,
  Vat,
} from '@ferrebress/shared/contracts/catalog';
import type { StoredProduct } from '../data/pages.ts';
import { catalogSettings } from '../settings.ts';

const stateOf = (stored: StoredProduct): ProductState => {
  if (stored.cost === null) return 'no-cost';
  return stored.margin === null ? 'no-price' : 'priced';
};

export function rowOf(stored: StoredProduct, seesCosts: boolean): ProductRow {
  return {
    id: stored.id,
    code: stored.code,
    barcode: stored.barcode,
    description: stored.description,
    brand: stored.brand,
    unit: stored.unit as Unit,
    vat: stored.vat as Vat,
    vatManual: stored.vatManual,
    barcodeManual: stored.barcodeManual,
    photo: stored.photo,
    ...(stored.sale !== null && { sale: stored.sale }),
    state: stateOf(stored),
    discontinued: stored.discontinued,
    version: stored.version,
    ...(seesCosts && { margin: stored.margin, cost: stored.cost }),
  };
}

// Lo que puede ver quien pide: los costos (R4.1) y si elige márgenes (los márgenes rápidos, E32).
export type Viewer = { seesCosts: boolean; setsMargins: boolean };

// El producto con su cuenta (R2.6); `source`, de dónde sale su costo y por qué se dio de baja, solo si
// ve los costos.
export function productOf(
  stored: StoredProduct & { same: SameBarcode[]; sameCount: number },
  viewer: Viewer,
  now: { stepCents: number; quickMargins: readonly number[] },
  source: CostSource | undefined,
): Product {
  return {
    ...rowOf(stored, viewer.seesCosts),
    stepCents: now.stepCents,
    sameBarcode: stored.same.slice(0, catalogSettings.sameShown),
    sameBarcodeMore: Math.max(0, stored.sameCount - catalogSettings.sameShown),
    ...(viewer.seesCosts && {
      supplier: source?.supplier ?? null,
      basis: source?.basis ?? null,
      raw: stored.raw,
      // Solo el de un producto dado de baja: si sigue, su artículo sigue (sourceOf lo trae primero).
      ...(source?.gone && { gone: source.gone }),
    }),
    ...(viewer.setsMargins && { quickMargins: [...now.quickMargins] }),
  };
}
