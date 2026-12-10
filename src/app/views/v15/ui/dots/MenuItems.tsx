// Las opciones de «Otras cosas», en los grupos y el orden que da el modelo (Zócalo 00 · R2.14). Un
// filtro de un toque se ve prendido o apagado. Elegir una avisa cuál, para cerrar y hacer lo suyo.
import { Icon } from '../icon/Icon.tsx';
import type { NamedAction, NamedActionGroup } from './action.ts';

export function MenuItems({
  groups,
  onChosen,
}: {
  groups: readonly NamedActionGroup[];
  onChosen: (action: NamedAction) => void;
}) {
  return (
    <>
      {groups.map((group) => (
        <fieldset key={group.title} class="dots-group" aria-label={group.title || undefined}>
          {group.title && (
            <div class="dots-group-title" aria-hidden="true">
              {group.title}
            </div>
          )}
          {group.actions.map((action) => (
            <button
              key={action.id}
              type="button"
              class={action.danger ? 'menu-item danger' : 'menu-item'}
              {...(action.on === undefined
                ? { role: 'menuitem' }
                : { role: 'menuitemcheckbox', 'aria-checked': action.on })}
              disabled={action.disabled}
              onClick={() => onChosen(action)}
            >
              {action.icon && <Icon name={action.icon} size="small" />}
              <span class="grow">{action.label}</span>
              {action.on && <Icon name="check" size="small" />}
            </button>
          ))}
        </fieldset>
      ))}
    </>
  );
}
