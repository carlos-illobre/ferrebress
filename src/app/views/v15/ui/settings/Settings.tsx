// Los ajustes de la 1.5 en la computadora (maqueta, block.css «.settings»; desktop/administration;
// v15-components.md § 4.10): `div.settings` con la lista de los grupos a la izquierda (`nav.group-nav`) y
// sus ajustes al lado (`div.settings-body`). Arriba de la lista, «Grupos» (`button.group-head`) con su letra
// con Alt, que lleva la marca a la lista; cada grupo con su ícono, su letra sola (la lista es una región
// con letras propias, `data-letters`, como el menú: 21 · R2.7) y el elegido con `is-current`. Cada grupo de
// ajustes es una `SettingsGroup`. Avisa qué grupo se eligió; ir hasta él lo decide el modelo. En el celular
// los grupos son una lista y cada uno, una página: lo arma la pantalla.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';
import { Key } from '../key/Key.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';

export type SettingsLink = {
  id: string;
  name: string;
  icon: IconName;
  letter?: string | undefined;
  current?: boolean;
};

export type SettingsProps = {
  // El nombre de la lista de los grupos («Temas»).
  label: string;
  head?: { label: string; icon: IconName; shortcut?: Shortcut | undefined; onPress: () => void };
  groups: readonly SettingsLink[];
  onChoose: (id: string) => void;
  children: ComponentChildren;
};

export function Settings({ label, head, groups, onChoose, children }: SettingsProps) {
  return (
    <div class="settings">
      <nav class="group-nav" aria-label={label} data-letters="">
        {head && (
          <button type="button" class="group-head" onClick={head.onPress}>
            <Icon name={head.icon} size="s" />
            <span class="grow">{head.label}</span>
            {head.shortcut && <ShortcutKey {...head.shortcut} />}
          </button>
        )}
        {groups.map((group) => (
          <button
            type="button"
            key={group.id}
            class={group.current ? 'is-current' : undefined}
            aria-current={group.current ? 'true' : undefined}
            data-key={group.letter?.toLowerCase()}
            onClick={() => onChoose(group.id)}
          >
            <Icon name={group.icon} size="s" />
            <span class="grow">{group.name}</span>
            <Key letter={group.letter} scope="groups" />
          </button>
        ))}
      </nav>
      <div class="settings-body">{children}</div>
    </div>
  );
}

// Un grupo de ajustes: su título con el ícono y sus paneles (`div.panel`, que da la pantalla).
export function SettingsGroup({
  name,
  icon,
  children,
}: {
  name: string;
  icon: IconName;
  children: ComponentChildren;
}) {
  return (
    <section class="settings-group" aria-label={name}>
      <h2 class="t-section">
        <Icon name={icon} />
        {name}
      </h2>
      {children}
    </section>
  );
}
