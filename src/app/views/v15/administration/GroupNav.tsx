// La lista de los grupos de Administración en la computadora (maqueta desktop/administration,
// `nav.group-nav`; 06 · R1.8): arriba, «Grupos» con su letra con Alt, que lleva el cursor al elegido; cada
// grupo con su ícono y su letra sola. Es la `Settings` de la biblioteca salvo una cosa: cada grupo es una
// casilla de una sola elección (`label > input[type=radio]`) y no un botón, porque la navegación del
// teclado toca la letra sola de una región con letras propias (`data-letters`) solo con la marca adentro o
// con el cursor en una casilla, y Alt + G lleva el cursor (administration.md § 13.5). Se ve como los
// botones de la maqueta: lo da administration.css con las medidas de block.css.
import { useEffect, useRef } from 'preact/hooks';
import type { AdministrationGroups, SettingGroup } from '../../../modules/administration/model.ts';
import { groupTexts } from '../../../modules/administration/model.ts';
import { Icon } from '../ui/icon/Icon.tsx';
import { Key } from '../ui/key/Key.tsx';
import { ShortcutKey } from '../ui/key/ShortcutKey.tsx';
import { groupIcon } from './shapes.tsx';

type Props = { model: AdministrationGroups; shown: SettingGroup | undefined };

export function GroupNav({ model, shown }: Props) {
  const current = useRef<HTMLInputElement>(null); // vista: la casilla elegida, para llevarle el cursor
  useEffect(() => {
    if (model.toGroups > 0) current.current?.focus();
  }, [model.toGroups]);
  return (
    <nav class="group-nav" aria-label={groupTexts.topics} data-letters="">
      <button type="button" class="group-head" onClick={model.markGroups}>
        <Icon name="list" size="s" />
        <span class="grow">{groupTexts.groups}</span>
        <ShortcutKey screen="administration-groups" command="groups" />
      </button>
      {model.groups.map((group) => {
        const chosen = group.id === shown?.id;
        return (
          <label key={group.id} class={chosen ? 'is-current' : undefined}>
            <input
              type="radio"
              name="admin-group"
              {...(chosen && { ref: current })}
              data-key={group.letter.toLowerCase()}
              checked={chosen}
              onClick={() => model.choose(group.id)}
            />
            <Icon name={groupIcon(group.id)} size="s" />
            <span class="grow">{group.name}</span>
            <Key letter={group.letter} scope="groups" />
          </label>
        );
      })}
    </nav>
  );
}
