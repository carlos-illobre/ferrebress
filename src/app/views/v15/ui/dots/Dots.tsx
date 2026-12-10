// «Otras cosas», el «…» de un renglón, de una ficha o de la pantalla (Zócalo 00 · R2.14, R2.15): se abre
// al lado de lo que lo abrió, tocar afuera lo cierra sin hacer nada, y elegir una opción lo cierra y hace
// lo mismo que su botón. Recibe las acciones con nombre del modelo, ya agrupadas; qué va acá y qué a la
// vista lo decide la pantalla.
import { useId, useState } from 'preact/hooks';
import { useOutside } from '../../../../platform/view/page.ts';
import { Icon } from '../icon/Icon.tsx';
import type { NamedActionGroup } from './action.ts';
import { MenuItems } from './MenuItems.tsx';
import './dots.css';

export type DotsProps = {
  // El nombre del botón («Otras cosas» o el de lo que abre).
  label: string;
  groups: readonly NamedActionGroup[];
};

export function Dots({ label, groups }: DotsProps) {
  const [open, setOpen] = useState(false); // vista: si el menú está abierto
  const id = useId();
  useOutside(open, `[data-dots="${id}"]`, () => setOpen(false));
  return (
    <span class="dots" data-dots={id}>
      <button
        type="button"
        class="dots-btn"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="ellipsis" />
      </button>
      {open && (
        <div class="dots-menu" role="menu" aria-label={label}>
          <MenuItems
            groups={groups}
            onChosen={(action) => {
              setOpen(false);
              action.run();
            }}
          />
        </div>
      )}
    </span>
  );
}
