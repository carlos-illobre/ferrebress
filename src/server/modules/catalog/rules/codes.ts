// Cuándo lo escrito en la búsqueda se mira además entre los dados de baja (07 · R7.5, E52; diseño de
// 07b1, § 3), sin tecnología: si parece un código de barras entero, sin espacios en el medio y con algún
// número. Así una palabra («clavo») no hace una consulta de más en cada búsqueda. Un código cargado a
// mano solo de letras («ABCD») no se busca entre los dados de baja: en la ferretería, todos llevan
// números.
import { barcodeKeyOf } from '@ferrebress/shared/search/words';

// La clave del código escrito (`barcode_key`), o `null` si no parece un código.
export function wholeCode(q: string | undefined): string | null {
  const text = (q ?? '').trim();
  return /\s/.test(text) || !/[0-9]/.test(text) ? null : barcodeKeyOf(text);
}
