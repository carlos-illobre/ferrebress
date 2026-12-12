// Las opciones de «Otras cosas», en los grupos y el orden que da el modelo (00 · R2.14), como el «…» de la
// maqueta (frame.js `openDots`): cada grupo con su título chico (`div.dots-group`) y cada opción con su
// ícono chico y su letra sola, que se ve mientras hay una marcada (21 · R2.9). Un filtro de un toque se ve
// prendido o apagado. Elegir una avisa cuál, para cerrar y hacer lo suyo. `onClose`: lo que hace Esc, si
// quien la muestra no lo pone.
import { MenuItem } from '../popover/MenuList.tsx';
import type { NamedAction, NamedActionGroup } from './action.ts';

export function MenuItems({
  groups,
  onChosen,
  onClose,
}: {
  groups: readonly NamedActionGroup[];
  onChosen: (action: NamedAction) => void;
  onClose?: () => void;
}) {
  return (
    <>
      {onClose && <button type="button" hidden data-close="" onClick={onClose} />}
      {groups.map((group) => [
        group.title && (
          <div key={group.title} class="dots-group">
            {group.title}
          </div>
        ),
        group.actions.map((action) => (
          <MenuItem
            key={action.id}
            icon={action.icon}
            iconSize="s"
            danger={action.danger}
            disabled={action.disabled}
            on={action.on}
            letter={action.letter}
            onPick={() => onChosen(action)}
          >
            {action.label}
          </MenuItem>
        )),
      ])}
    </>
  );
}
