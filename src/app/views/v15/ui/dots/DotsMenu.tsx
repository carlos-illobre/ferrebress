// «Otras cosas», el «…» de la pantalla o de una ficha (00 · R2.14, R2.15; v15-components.md § 4.3; maqueta,
// frame.js `openDots`): el botón `button.dots` en la cabecera (o arriba a la derecha de la ficha, `corner`)
// y, en la computadora, el menú flotante con su título, los grupos y las opciones; en el celular, el menú
// de acciones en una hoja. Se abre al lado de lo que lo abrió, tocar afuera lo cierra sin hacer nada y
// elegir una opción lo cierra y hace lo mismo que su botón. Recibe las acciones con nombre del modelo, ya
// agrupadas; qué va acá y qué a la vista lo decide la pantalla. Para el teclado (21 · R2.8, R2.9), el botón
// es el que abre Alt + . (`data-dots`) y el menú es una capa con letras propias.
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Icon } from '../icon/Icon.tsx';
import { Popover } from '../popover/Popover.tsx';
import { MenuSheet } from '../sheet/MenuSheet.tsx';
import type { NamedAction, NamedActionGroup } from './action.ts';
import { MenuItems } from './MenuItems.tsx';

export type DotsMenuProps = {
  // El nombre del botón y el título del menú («Más de esta pantalla», «Más de la ficha»).
  label: string;
  groups: readonly NamedActionGroup[];
  // El de una ficha, arriba a la derecha.
  corner?: boolean;
};

// En el celular, los grupos separados por una raya.
const phoneItems = (groups: readonly NamedActionGroup[]) =>
  groups.flatMap((group, index) => [...(index > 0 ? (['sep'] as const) : []), ...group.actions]);

export function DotsMenu({ label, groups, corner }: DotsMenuProps) {
  // vista: el botón, mientras el menú está abierto al lado
  const [anchor, setAnchor] = useState<HTMLElement>();
  const phone = useNarrow();
  const close = () => setAnchor(undefined);
  const chosen = (action: NamedAction) => {
    close();
    action.run();
  };
  return (
    <>
      <button
        type="button"
        class={
          corner ? 'btn btn-plain btn-icon sm dots dots-corner' : 'btn btn-plain btn-icon dots'
        }
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={anchor !== undefined}
        data-dots={corner ? 'card' : 'screen'}
        onClick={(event) => setAnchor(anchor ? undefined : event.currentTarget)}
      >
        <Icon name="ellipsis" />
      </button>
      {anchor && phone && <MenuSheet title={label} items={phoneItems(groups)} onClose={close} />}
      {anchor && !phone && (
        <Popover anchor={anchor} label={label} onClose={close} alignRight width={280} letters>
          <div class="menu-list dots-menu">
            <div class="t-label" style={{ padding: '4px 12px 6px' }}>
              {label}
            </div>
            <MenuItems groups={groups} onChosen={chosen} />
          </div>
        </Popover>
      )}
    </>
  );
}
