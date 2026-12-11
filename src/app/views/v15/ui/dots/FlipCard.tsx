// La ficha cuyo «Otras cosas» es su dorso (00 · R2.14): tocar «…» la da vuelta y muestra atrás
// sus acciones, con las mismas reglas de R2.15; tocar afuera, o elegir una, la vuelve al frente. Para el
// teclado es una ficha (data-card) y su dorso, una capa con letras propias (21 · R2.8): Alt + . la da
// vuelta y Esc la vuelve al frente.
import type { ComponentChildren } from 'preact';
import { useId, useState } from 'preact/hooks';
import { useOutside } from '../../../../platform/view/page.ts';
import { Icon } from '../icon/Icon.tsx';
import type { NamedActionGroup } from './action.ts';
import { MenuItems } from './MenuItems.tsx';
import './dots.css';

export type FlipCardProps = {
  // El nombre de su «…».
  label: string;
  groups: readonly NamedActionGroup[];
  children: ComponentChildren;
};

export function FlipCard({ label, groups, children }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false); // vista: si muestra el dorso
  const id = useId();
  useOutside(flipped, `[data-flip="${id}"]`, () => setFlipped(false));
  return (
    <div class={flipped ? 'flip-card is-flipped' : 'flip-card'} data-flip={id} data-card="">
      <div class="flip-front" hidden={flipped}>
        <button
          type="button"
          class="dots-btn flip-dots"
          aria-label={label}
          aria-expanded={flipped}
          data-dots=""
          onClick={() => setFlipped(true)}
        >
          <Icon name="ellipsis" />
        </button>
        {children}
      </div>
      {flipped && (
        <div class="flip-back" role="menu" aria-label={label} data-layer="" data-letters="">
          <MenuItems
            groups={groups}
            onClose={() => setFlipped(false)}
            onChosen={(action) => {
              setFlipped(false);
              action.run();
            }}
          />
        </div>
      )}
    </div>
  );
}
