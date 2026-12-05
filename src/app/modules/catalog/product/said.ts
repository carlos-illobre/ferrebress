// Lo que dice la ficha de un cambio que no se guardó (07 · R1.5, R7.1; diseño de 07b1, § 4): lo del
// código de barras, junto a su caja; lo demás, arriba de los datos. Es de la ficha que se mira.
import { useState } from 'preact/hooks';

export function useSaid(id: string, shownId: string | undefined) {
  // local: lo dicho, de la ficha que se mira
  const [said, setSaid] = useState<{ id: string; text: string; barcode: boolean }>();
  const sayAt = (barcode: boolean) => (text: string | undefined) =>
    setSaid(text === undefined ? undefined : { id, text, barcode });
  const now = said && said.id === shownId ? said : undefined;
  return {
    say: sayAt(false),
    sayBarcode: sayAt(true),
    said: now && !now.barcode ? now.text : undefined,
    barcodeSaid: now?.barcode ? now.text : undefined,
  };
}
