// El código de barras de la ficha (07 · R7.2; diseño de 07b1, § 4): la caja con su texto, guardar con
// Enter o con lo leído por el lector, y «Sacar el código». Lo que no da un código de 4 a 32 letras y
// números se dice y no se manda (R7.1). Lo leído se guarda con el código que se vio al pedirlo: si
// otra persona lo cambió mientras tanto, es el choque de siempre (R1.5).
import { barcodeInputMax, barcodeOf } from '@ferrebress/shared/catalog/barcode';
import { useState } from 'preact/hooks';
import { catalogTexts as texts } from '../texts.ts';
import type { changesOf } from './changes.ts';
import type { Shown } from './lines.ts';

export type BarcodeDeps = {
  id: string;
  // El producto, si se puede tocar (con conexión, a la vista y con el permiso).
  dataOf: Shown | undefined;
  changes: ReturnType<typeof changesOf>;
  say: (text: string | undefined) => void;
  // El lector para la caja de este producto (lo abre la lista: un solo pedido por pantalla).
  scan: (id: string, onCode: (code: string) => void) => void;
};

export function useBarcode({ id, dataOf, changes, say, scan }: BarcodeDeps) {
  // local: lo escrito, de la ficha que se mira (como la caja del margen)
  const [typed, setTyped] = useState({ id, text: '' });
  const text = typed.id === id ? typed.text : '';
  const save = (before: Shown, value: string | null) => {
    if (before.barcode === value && before.barcodeManual) return;
    say(undefined);
    void changes.barcode({ barcode: before.barcode, manual: before.barcodeManual }, value);
  };
  // Lo tipeado o leído: sin los signos, o el aviso de R7.1.
  const saveText = (before: Shown, written: string) => {
    const code = barcodeOf(written);
    if (code === undefined) return say(texts.invalidBarcode);
    setTyped({ id, text: '' });
    save(before, code);
  };
  return {
    barcodeText: text,
    typeBarcode: (next: string) => setTyped({ id, text: next.slice(0, barcodeInputMax) }),
    submitBarcode: () => dataOf && saveText(dataOf, text),
    removeBarcode: () => dataOf && save(dataOf, null),
    // «Escanear el código»: lo leído se guarda al llegar, contra el producto como se vio al pedirlo.
    scanBarcode: () => {
      const before = dataOf;
      if (before) scan(id, (code) => saveText(before, code));
    },
  };
}
