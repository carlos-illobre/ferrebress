// Los cambios de la ficha (07 · R1.4, R1.5, R2.7, R7.2): el margen, la unidad, el IVA y el código de
// barras, con la pieza común
// de guardar al elegir (el valor que se vio, «Deshacer» durante 5 s). Lo que contesta el servidor se
// dice en la ficha: otra persona lo cambió recién (con el valor de ahora ya puesto), una lista de su
// proveedor se está aplicando, el código no es de 4 a 32 letras y números (R7.1), falta un permiso, ya no está, muchos pedidos o no se pudo.

import type {
  ProductChanged,
  ProductChangeResponse,
  Unit,
  Vat,
} from '@ferrebress/shared/contracts/catalog';
import { catalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import { type Refusal, saveChoice } from '../../../platform/view/save-choice.ts';
import { catalogApi } from '../api.ts';
import { marginText } from '../products/lines.ts';
import { catalogSettings } from '../settings.ts';
import { catalogTexts as texts } from '../texts.ts';
import { vatText } from './lines.ts';

export type Field = 'margin' | 'unit' | 'vat' | 'barcode';

// Lo que la ficha le da a los cambios: el producto, cómo poner lo que llegó y cómo decir algo.
export type ChangeDeps = {
  id: string;
  apply: (row: ProductChangeResponse) => void;
  say: (text: string | undefined) => void;
  // Ya no está: en la computadora la ficha vuelve a «Elegí un producto».
  gone: () => void;
};

// Cómo se dice el valor de cada dato.
export const valueText: Record<Field, (row: ProductChangeResponse) => string> = {
  margin: (row) => marginText(row.margin),
  unit: (row) => row.unit,
  vat: (row) => vatText(row.vat),
  barcode: (row) => row.barcode ?? texts.noBarcode,
};

export const missing = (refusal: Refusal) =>
  texts.missing(
    catalog.permissions.find((one) => one.id === refusal.permission)?.name ??
      String(refusal.permission),
  );

// Lo que se dice tal cual, sin nada del producto.
const saidOf: Record<string, string> = {
  'list-applying': texts.listApplying,
  'invalid-barcode': texts.invalidBarcode,
  'too-many-attempts': texts.tooMany,
};

export function refusedOf(deps: ChangeDeps, field: Field) {
  return (refusal: Refusal) => {
    const code = refusal.error as string;
    if (code === 'product-changed') {
      const now = (refusal as unknown as ProductChanged).product;
      deps.apply(now);
      return deps.say(texts.changed(valueText[field](now)));
    }
    if (code === 'not-found') return deps.gone();
    if (code === 'forbidden') return deps.say(missing(refusal));
    deps.say(saidOf[code] ?? texts.failed);
  };
}

const undo = { label: texts.undo, ms: catalogSettings.undoMs };

function choiceOf<V>(
  deps: ChangeDeps,
  field: Field,
  send: (before: V, value: V) => ReturnType<typeof catalogApi.margin>,
) {
  return (shown: string) => ({
    send,
    saved: deps.apply,
    refused: refusedOf(deps, field),
    words: texts.saved[field](shown),
    undo,
  });
}

export function changesOf(deps: ChangeDeps) {
  const { id } = deps;
  const margin = choiceOf<number | null>(deps, 'margin', (before, value) =>
    catalogApi.margin(id, { before, value }),
  );
  const unit = choiceOf<Unit>(deps, 'unit', (before, value) =>
    catalogApi.unit(id, { before, value }),
  );
  type VatChoice = { vat: Vat; manual: boolean };
  // «Deshacer» deja el IVA como estaba: de la lista o puesto a mano (R1.4).
  const vat = choiceOf<VatChoice>(deps, 'vat', (before, value) =>
    catalogApi.vat(id, { before: before.vat, value: value.vat, manual: value.manual }),
  );
  // «Deshacer» deja el código como estaba (R7.3): si era el de la lista, se pide el de la lista.
  type BarcodeChoice = { barcode: string | null; manual: boolean };
  const barcode = choiceOf<BarcodeChoice>(deps, 'barcode', (before, value) =>
    catalogApi.barcode(
      id,
      value.manual
        ? { before: before.barcode, value: value.barcode }
        : { before: before.barcode, fromList: true },
    ),
  );
  return {
    // `value` ya pasado por barcodeOf (R7.1), o `null` para sacarlo.
    barcode: (before: BarcodeChoice, value: string | null) =>
      saveChoice(barcode(value ?? texts.noBarcode), before, { barcode: value, manual: true }),
    margin: (before: number | null, value: number | null) =>
      saveChoice(margin(marginText(value)), before, value),
    unit: (before: Unit, value: Unit) => saveChoice(unit(value), before, value),
    vat: (before: VatChoice, value: Vat) =>
      saveChoice(vat(vatText(value)), before, { vat: value, manual: true }),
  };
}
