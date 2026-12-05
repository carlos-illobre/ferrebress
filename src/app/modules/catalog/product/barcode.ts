// El código de barras en la ficha (07 · R7.1 a R7.4; diseño de 07b1, § 4), sin tecnología: lo que dice
// (el código o «Sin código de barras», si lo cargó alguien a mano y qué otros productos lo tienen) y
// lo que se puede cargar: lo tipeado o leído, sin los signos y de 4 a 32 letras y números.
import { barcodeOf } from '@ferrebress/shared/catalog/barcode';
import type { Product } from '@ferrebress/shared/contracts/catalog';
import { catalogTexts as texts } from '../texts.ts';

export { barcodeOf };

// Del producto, lo del código: el renglón de la lista no trae los repetidos.
type WithBarcode = Pick<Product, 'barcode' | 'barcodeManual'> &
  Partial<Pick<Product, 'sameBarcode' | 'sameBarcodeMore'>>;

export function barcodeLines(product: WithBarcode) {
  return {
    value: product.barcode ?? texts.noBarcode,
    has: product.barcode !== null,
    manual: product.barcodeManual ? texts.barcodeManual : undefined,
    // Los otros productos con el mismo código, con su acceso (R7.4); los demás, cuántos.
    same: (product.sameBarcode ?? []).map((one) => ({
      id: one.id,
      text: one.discontinued
        ? texts.sameBarcodeGone(one.description)
        : texts.sameBarcode(one.description),
    })),
    sameMore: product.sameBarcodeMore ? texts.sameMore(product.sameBarcodeMore) : undefined,
  };
}

export type BarcodeLines = ReturnType<typeof barcodeLines>;
