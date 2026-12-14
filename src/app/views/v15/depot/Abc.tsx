// La letra de un producto en Conteos (16 · R7; v15-components.md § 4.12; «.abc» de depot.css y
// depot-phone.css): `span.abc` con la A llena y la B suave; y cuántos hay de cada una, en una fila
// (`span.abc-split`, cada letra con su número). Qué letra y cuántos los da el modelo.
import { Fragment } from 'preact';

export type AbcLetter = 'A' | 'B' | 'C';

const looks = { A: 'abc a', B: 'abc b', C: 'abc' } as const;

export function Abc({ letter }: { letter: AbcLetter }) {
  return <span class={looks[letter]}>{letter}</span>;
}

export function AbcSplit({ counts }: { counts: readonly (readonly [AbcLetter, number])[] }) {
  return (
    <span class="abc-split">
      {counts.map(([letter, count]) => (
        <Fragment key={letter}>
          <Abc letter={letter} />
          <b class="num">{count}</b>
        </Fragment>
      ))}
    </span>
  );
}
