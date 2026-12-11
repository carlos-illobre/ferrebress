// La letra sola de cada opción de un menú (21 · R2.7, R2.9): la que trae la opción, si trae una; si no,
// de preferencia la primera de una de sus palabras y, si no, otra de su nombre, distinta de las demás
// del mismo menú y de las ya tomadas (`taken`); si no queda ninguna, la primera libre del abecedario. Sin
// acentos, así la letra es la de la tecla. Puro: la usan el modelo del marco para el menú y
// `groupActions` para «Otras cosas».
const alphabet = 'abcdefghijklmnopqrstuvwxyz';

export type Lettering = { name: string; letter?: string | undefined };

const plain = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function candidates(name: string): string[] {
  const words = plain(name)
    .split(/[^a-z]+/)
    .filter(Boolean);
  return [...words.map((word) => word.charAt(0)), ...words.join(''), ...alphabet];
}

export function pickLetters(items: readonly Lettering[], taken: readonly string[] = []): string[] {
  const used = new Set([...taken, ...items.flatMap((item) => (item.letter ? [item.letter] : []))]);
  return items.map((item) => {
    if (item.letter) return item.letter;
    const letter = candidates(item.name).find((one) => !used.has(one)) ?? '';
    used.add(letter);
    return letter;
  });
}
