// El «…» de la tarjeta en el celular (maqueta phone/users `cardMenu`): una hoja con lo que se le puede hacer
// a la persona; lo que no se puede, apagado y con su porqué. Elegir una opción cierra la hoja y hace lo
// mismo que su botón.
import { useState } from 'preact/hooks';
import {
  type CardView,
  type MenuEntry,
  type PeopleModel,
  personTexts as t,
} from '../../../../modules/users/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { MenuSheet } from '../../ui/sheet/MenuSheet.tsx';
import { acts } from './parts.tsx';

type Props = { people: PeopleModel; card: CardView; entries: MenuEntry[] };

export function CardMenu({ people, card, entries }: Props) {
  const [open, setOpen] = useState(false); // vista: la hoja del «…», abierta
  const items = entries.map((entry) =>
    entry === 'sep'
      ? entry
      : {
          label: t.acts[entry.act],
          icon: acts[entry.act].icon,
          small: entry.why ?? entry.small,
          disabled: entry.why !== undefined,
          danger: entry.danger,
          run: () => people.run(entry.act),
        },
  );
  return (
    <>
      <Button
        look="soft"
        size="sm"
        icon="ellipsis"
        label={t.more}
        doing={t.more}
        onPress={() => setOpen(true)}
      />
      {open && (
        <MenuSheet
          title={card.name}
          subtitle={card.email}
          items={items}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
