// El resumen en palabras de Negocio (14 · R10.5; v15-components.md § 4.12): frases fijas, sin IA. La primera a
// la vista y las demás plegadas en un desplegable («4 más»), con su ícono. Dos clases, la de cada hoja, con el
// mismo HTML: `div.words` en la computadora (business.css) y `div.bz-words` en el celular. Las frases y lo
// que dice el desplegable los da el modelo.
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { Disclosure } from '../ui/disclosure/Disclosure.tsx';
import { Icon } from '../ui/icon/Icon.tsx';

export type WordsProps = {
  first: string;
  more: readonly string[];
  // «4 más».
  moreLabel: string;
};

export function Words({ first, more, moreLabel }: WordsProps) {
  return (
    <div class={useNarrow() ? 'bz-words' : 'words'}>
      <span class="ico">
        <Icon name="sparkles" size="s" />
      </span>
      <div class="grow">
        <div class="w-first">{first}</div>
        {more.length > 0 && (
          <Disclosure summary={moreLabel}>
            <ul>
              {more.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Disclosure>
        )}
      </div>
    </div>
  );
}
