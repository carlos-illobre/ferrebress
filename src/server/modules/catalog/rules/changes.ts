// Qué hace cada cambio de un producto (07 · R1.4, R1.5, R2.7, R7.2, R7.3, R8.2), sin tecnología: choca
// solo si el valor que vio quien cambia ya no es el de ahora; un IVA cambiado queda puesto a mano, salvo
// «Deshacer», que lo deja como estaba, de la lista o a mano. Un código de barras cargado o sacado queda
// a mano, aunque sea el mismo que trae la lista; «Deshacer» hacia la lista pone el que guardó la lista.
// La foto se compara por su huella, tal cual, con `null` para «sin foto».
import type { MarginBody, UnitBody, VatBody } from '@ferrebress/shared/contracts/catalog';
import type { StoredProduct } from '../data/pages.ts';

export type ProductWrite =
  | { kind: 'margin'; margin: number | null }
  | { kind: 'unit'; unit: string }
  | { kind: 'vat'; vat: number; manual: boolean }
  | { kind: 'barcode'; barcode: string | null; manual: boolean }
  | { kind: 'photo'; photo: string | null };

// La foto elegida por su huella (la de la grande), o ninguna.
export type PhotoChange = { before: string | null; value: string | null };

// El código ya pasado por barcodeOf (R7.1), o volver al de la lista.
export type BarcodeChange =
  | { before: string | null; value: string | null }
  | { before: string | null; fromList: true };

export type Change =
  | { field: 'margin'; body: MarginBody }
  | { field: 'unit'; body: UnitBody }
  | { field: 'vat'; body: VatBody }
  | { field: 'barcode'; body: BarcodeChange }
  | { field: 'photo'; body: PhotoChange };

const now = (stored: StoredProduct, field: Change['field']) =>
  ({
    margin: stored.margin,
    unit: stored.unit,
    vat: stored.vat,
    barcode: stored.barcode,
    photo: stored.photo?.sha ?? null,
  })[field];

function barcodeWrite(stored: StoredProduct, body: BarcodeChange): ProductWrite | 'same' {
  const write =
    'fromList' in body
      ? { kind: 'barcode' as const, barcode: stored.barcodeFromList, manual: false }
      : { kind: 'barcode' as const, barcode: body.value, manual: true };
  const same = write.barcode === stored.barcode && write.manual === stored.barcodeManual;
  return same ? 'same' : write;
}

// El producto como queda con lo que se escribe, para calcular su precio.
export const pricedAfter = (stored: StoredProduct, write: ProductWrite) => ({
  id: stored.id,
  cost: stored.cost,
  margin: write.kind === 'margin' ? write.margin : stored.margin,
  vat: write.kind === 'vat' ? write.vat : stored.vat,
});

// Lo que se escribe, `'changed'` si otro lo cambió antes, o `'same'` si no cambia nada.
export function writeOf(stored: StoredProduct, change: Change): ProductWrite | 'changed' | 'same' {
  if (now(stored, change.field) !== change.body.before) return 'changed';
  if (change.field === 'barcode') return barcodeWrite(stored, change.body);
  if (change.body.value === change.body.before) return 'same';
  if (change.field === 'margin') return { kind: 'margin', margin: change.body.value };
  if (change.field === 'unit') return { kind: 'unit', unit: change.body.value };
  if (change.field === 'photo') return { kind: 'photo', photo: change.body.value };
  return { kind: 'vat', vat: change.body.value, manual: change.body.manual ?? true };
}
