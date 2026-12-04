// Cambiar un dato del proveedor (08 · R1.7, R2.1): se guarda al cambiarlo, con el valor que se vio, y
// «Deshacer» lo vuelve a como estaba. Lo que no vale se dice en el lugar; si otra persona lo cambió
// antes, se muestra el de ahora.
import {
  type FieldChanged,
  type SupplierField,
  type SupplierResponse,
  supplierValue,
} from '@ferrebress/shared/contracts/price-lists';
import { saveChoice } from '../../../platform/view/save-choice.ts';
import { suppliersApi } from '../api.ts';
import { priceListsSettings } from '../settings.ts';
import { supplierTexts as texts } from './texts.ts';

export type FieldDeps = {
  id: string;
  now: () => SupplierResponse | undefined;
  put: (supplier: SupplierResponse) => void;
  say: (field: SupplierField, text: string | undefined) => void;
};

const invalidOf = (field: SupplierField) =>
  field === 'name'
    ? texts.invalid.name
    : field === 'email'
      ? texts.invalid.email
      : texts.invalid.other;

const refusedText = (refusal: { error: string; value?: string | null }) => {
  if (refusal.error === 'field-changed') return texts.fieldChanged(refusal.value ?? texts.empty);
  if (refusal.error === 'supplier-exists' || refusal.error === 'supplier-inactive')
    return texts.exists;
  return texts.failed;
};

export async function changeField(
  deps: FieldDeps,
  field: SupplierField,
  raw: string,
): Promise<void> {
  const supplier = deps.now() as SupplierResponse;
  const before = supplier[field] ?? null;
  const value = supplierValue(field, raw);
  if (value === undefined) return deps.say(field, invalidOf(field));
  deps.say(field, undefined);
  if (value === before) return;
  await saveChoice(
    {
      send: (seen, next) => suppliersApi.change(deps.id, { field, before: seen, value: next }),
      saved: deps.put,
      refused(refusal) {
        const now = deps.now() as SupplierResponse;
        if (refusal.error === 'field-changed')
          deps.put({ ...now, [field]: (refusal as unknown as FieldChanged).value ?? undefined });
        deps.say(field, refusedText(refusal as unknown as FieldChanged & { error: string }));
      },
      words: texts.saved(texts.fields[field]),
      undo: { label: texts.undo, ms: priceListsSettings.undoMs },
    },
    before,
    value,
  );
}
