// La tarjeta de una persona en el celular (02 · R3 a R5, R8.4; maqueta phone/users `pc`): una página que
// entra de costado, con «‹ Usuarios» y, con «Administrar personas», el «…» de lo que se le puede hacer.
// Adentro, quién es, los avisos, sus roles con «Cambiar» y, según quién mira, lo suyo: la propia lleva a
// Configuración; con «Cortar sesiones y huellas», sus sesiones y celulares. Abajo, dar de baja, de alta o
// borrar. El atrás del celular vuelve a la lista.
import {
  type CardView,
  type PeopleModel,
  personTexts as t,
  texts,
} from '../../../../modules/users/model.ts';
import { useBackStep } from '../../../../platform/view/back-step.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Pill } from '../../ui/pill/Pill.tsx';
import { Page } from '../../ui/sheet/Page.tsx';
import { CardMenu } from './CardMenu.tsx';
import { PhoneAccess } from './PhoneAccess.tsx';
import { ActButton, MineLink, Notes } from './parts.tsx';

type Props = { card: CardView; people: PeopleModel };

function Head({ card }: { card: CardView }) {
  return (
    <div class="pc-head" {...privateProps()}>
      <Avatar initials={card.initials} tone={card.off ? 'off' : 'pine'} name={card.name} />
      <h2>{card.name}</h2>
      <div class="pills">
        {card.self && <Pill tone="outline">{texts.you}</Pill>}
        <Pill
          {...(!card.off && { tone: 'success' as const })}
          icon={card.off ? 'user-x' : 'circle-check'}
        >
          {card.status}
        </Pill>
      </div>
      <div class="meta">
        <span>
          <Icon name="mail" size="s" />
          {card.email}
        </span>
        <span>
          <Icon name="log-in" size="s" />
          {card.last}
        </span>
      </div>
    </div>
  );
}

function Roles({ card, people }: Props) {
  return (
    <div class="pc-sec">
      <div class="section-title">
        {t.roles} <span class="n">{card.roles.count}</span>
        {card.roles.change && <ActButton act="roles" people={people} look="soft" />}
      </div>
      <div class="list">
        {card.roles.list.map((role) => (
          <div key={role.id} class="item role-line">
            <Tile icon={role.icon} iconSize="s" size="sm" />
            <div class="main">
              <div class="t-row">{role.name}</div>
              {role.description && <div class="t-detail">{role.description}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Dar de baja, de alta o borrar, cada uno a todo el ancho.
function Bottom({ card, people }: Props) {
  if (card.bottom.length === 0) return null;
  return (
    <div class="stack">
      {card.bottom.map((act) => (
        <ActButton key={act} act={act} people={people} block />
      ))}
    </div>
  );
}

export function PhoneCard({ card, people }: Props) {
  useBackStep(people.back);
  const { access } = card;
  return (
    <Page
      title=""
      back={t.back}
      onBack={people.back}
      right={people.menu && <CardMenu people={people} card={card} entries={people.menu} />}
    >
      <div class="pc fade-in" key={card.id}>
        <Head card={card} />
        <Notes card={card} />
        <Roles card={card} people={people} />
        {access?.kind === 'own' && <MineLink people={people} />}
        {access?.kind === 'cut' && <PhoneAccess access={access} people={people} />}
        <Bottom card={card} people={people} />
        {access?.kind === 'own' && access.note && (
          <div class="quieter" style="text-align:center">
            {t.selfNote}
          </div>
        )}
      </div>
    </Page>
  );
}
