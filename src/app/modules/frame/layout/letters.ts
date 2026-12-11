// Las letras solas del menú de la computadora (21 · R2.7; maqueta, frame.js): las del sol y la luna, el
// botón de minimizar, la persona y la luz, que son siempre las mismas; las de las partes, que trae cada
// una del registro (o, si no, salen de su nombre), y la de Más; y las de las opciones de Más, que es otro
// menú. Con la marca en el menú, cada una abre lo suyo.
import { pickLetters } from '../kit/letters.ts';

type Named = { id: string; name: { short: string }; letter?: string };

export const frameLetters = { theme: 'o', collapse: 'i', person: 'p', light: 'l', more: 'm' };

const byId = (items: readonly Named[], taken: readonly string[] = []) => {
  const letters = pickLetters(
    items.map((one) => ({ name: one.name.short, letter: one.letter })),
    taken,
  );
  return Object.fromEntries(items.map((one, index) => [one.id, letters[index] as string]));
};

export function menuLetters(parts: readonly Named[], more: readonly Named[]) {
  return {
    ...frameLetters,
    parts: byId(parts, Object.values(frameLetters)),
    options: byId(more),
  };
}
