// Un texto de la 1.5 con sus dos formas (00 · R3.1, R3.2): a la vista va la corta, en la
// computadora y en el celular, también con la ventana angosta (E19); la larga va en su «?» al lado, y
// solo si dice algo más que la corta (R3.4).
import type { Words } from '../../../../platform/view/words.ts';
import { HelpQ } from './HelpQ.tsx';

export function Said({ words, ok }: { words: Words; ok: string }) {
  const more = words.long !== words.short;
  return (
    <>
      {words.short}
      {more && ' '}
      <HelpQ label={words.short} body={more ? words.long : undefined} ok={ok} />
    </>
  );
}
