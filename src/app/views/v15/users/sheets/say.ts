// Cuál de las dos formas de un texto se ve (00 · R3): la larga en la computadora, la corta en el celular.
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import type { Words } from '../../../../platform/view/words.ts';

export function useSay() {
  const phone = useNarrow();
  return { phone, say: (words: Words) => (phone ? words.short : words.long) };
}
