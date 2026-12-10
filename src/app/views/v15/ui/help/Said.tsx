// Un texto de la 1.5 con sus dos formas (Zócalo 00 · R3.1, R3.2): a la vista va la corta, en la
// computadora y en el celular, también con la ventana angosta (E19); la larga va en su «?» al lado, y
// solo si dice algo más que la corta (R3.4).
import type { Words } from '../../../../platform/view/words.ts';
import { Help } from './Help.tsx';

export function Said({ words, ok }: { words: Words; ok: string }) {
  return (
    <>
      {words.short}
      <Help
        label={words.short}
        text={words.long === words.short ? undefined : words.long}
        ok={ok}
      />
    </>
  );
}
