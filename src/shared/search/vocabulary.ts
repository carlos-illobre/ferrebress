// Los términos de un índice armado (built.ts): las palabras o los códigos, en orden, cada uno con los
// productos que lo tienen.

// Un vocabulario ordenado, cada entrada con los productos que la tienen (en orden de la lista), todos
// en un solo arreglo plano: los del término `i` van de `starts[i]` a `starts[i + 1]`. Así no hay un
// arreglo por término, que con 100.000 códigos pesa más que lo que guarda.
export type Vocabulary = { terms: string[]; starts: Uint32Array; flat: Uint32Array };

export const postingsOf = (vocabulary: Vocabulary, i: number): Uint32Array =>
  vocabulary.flat.subarray(vocabulary.starts[i], vocabulary.starts[i + 1]);

export function vocabularyOf(entries: Map<string, number[]>): Vocabulary {
  const terms = [...entries.keys()].sort();
  const starts = new Uint32Array(terms.length + 1);
  terms.forEach((term, i) => {
    starts[i + 1] = (starts[i] as number) + (entries.get(term) as number[]).length;
  });
  const flat = new Uint32Array(starts[terms.length] as number);
  terms.forEach((term, i) => {
    flat.set(entries.get(term) as number[], starts[i]);
  });
  return { terms, starts, flat };
}

export const add = (entries: Map<string, number[]>, term: string, ord: number) => {
  const list = entries.get(term);
  if (!list) entries.set(term, [ord]);
  else if (list.at(-1) !== ord) list.push(ord);
};

// El primer término que no es menor que `term`, por búsqueda binaria.
export function lowerBound(terms: readonly string[], term: string): number {
  let low = 0;
  let high = terms.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((terms[middle] as string) < term) low = middle + 1;
    else high = middle;
  }
  return low;
}

// Los términos que empiezan con `prefix`.
export function* withPrefix(vocabulary: Vocabulary, prefix: string): Generator<Uint32Array> {
  const { terms } = vocabulary;
  for (
    let i = lowerBound(terms, prefix);
    i < terms.length && (terms[i] as string).startsWith(prefix);
    i++
  )
    yield postingsOf(vocabulary, i);
}

// Los que tienen ese término entero.
export function exactly(vocabulary: Vocabulary, term: string): Uint32Array {
  const i = lowerBound(vocabulary.terms, term);
  return vocabulary.terms[i] === term ? postingsOf(vocabulary, i) : new Uint32Array();
}

export function lengthsOf(vocabulary: Vocabulary) {
  const byLength = new Map<number, number[]>();
  vocabulary.terms.forEach((term, i) => {
    const same = byLength.get(term.length);
    if (same) same.push(i);
    else byLength.set(term.length, [i]);
  });
  return byLength;
}
