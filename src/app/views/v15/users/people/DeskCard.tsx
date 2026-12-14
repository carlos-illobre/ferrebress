// La tarjeta de la persona elegida, al costado de la lista en la computadora (02 · R3 a R5, R8.4; maqueta
// desktop/users `person-card`): su círculo, su nombre con «Vos» y si está activa, su correo y cuándo entró,
// lo que se le puede hacer, los avisos, sus roles con «Cambiar los roles» y, abajo, lo suyo: la propia
// lleva a Configuración; con «Cortar sesiones y huellas», sus sesiones y celulares (DeskAccess.tsx).
// «Cambiar el nombre» pone la caja en lugar del nombre (sheets/Change.tsx).
import {
  type CardView,
  type PeopleModel,
  personTexts as t,
  texts,
  useUsersContext,
} from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Empty } from '../../ui/empty/Empty.tsx';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Pill } from '../../ui/pill/Pill.tsx';
import { SectionHead } from '../../ui/section-head/SectionHead.tsx';
import { NameEdit } from '../sheets/Sheets.tsx';
import { DeskAccess } from './DeskAccess.tsx';
import { ActButton, MineLink, Notes } from './parts.tsx';

type Props = { card: CardView; people: PeopleModel };

function Head({ card, people }: Props) {
  // «Cambiar el nombre», en la computadora, va en lugar del nombre (lo demás se abre encima).
  const open = useUsersContext().overlay;
  const renaming = open?.kind === 'rename' && open.person;
  return (
    <div class="pc-head">
      <Avatar
        initials={card.initials}
        size="lg"
        tone={card.off ? 'off' : 'pine'}
        name={card.name}
      />
      <div style="min-width:0" {...privateProps()}>
        {renaming ? (
          <NameEdit person={renaming} />
        ) : (
          <h2>
            <span>{card.name}</span>
            {card.self && <Pill tone="outline">{texts.you}</Pill>}
            <Pill
              {...(!card.off && { tone: 'success' as const })}
              icon={card.off ? 'user-x' : 'circle-check'}
            >
              {card.status}
            </Pill>
          </h2>
        )}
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
      <div class="acts">
        {card.acts.map((act) => (
          <ActButton key={act} act={act} people={people} />
        ))}
      </div>
    </div>
  );
}

function Roles({ card, people }: Props) {
  return (
    <div style="display:grid;gap:10px">
      <SectionHead look="sec" end={card.roles.change && <ActButton act="roles" people={people} />}>
        {`${t.roles} · ${card.roles.count}`}
      </SectionHead>
      <div class="pc-roles">
        {card.roles.list.map((role) => (
          <div key={role.id} class="role-chip">
            <Tile icon={role.icon} iconSize="s" size="sm" />
            <div style="min-width:0">
              <div class="nm">{role.name}</div>
              {role.description && <div class="ds">{role.description}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Mine({ people, note }: { people: PeopleModel; note: boolean }) {
  return (
    <>
      <MineLink people={people} />
      {note && (
        <div class="quieter">
          <Icon name="info" size="s" /> {t.selfNote}
        </div>
      )}
    </>
  );
}

export function DeskCard({ people }: { people: PeopleModel }) {
  const { card } = people;
  if (!card)
    return (
      <section class="card raised person-card" aria-live="polite">
        <Empty icon="user-round" title={t.choose} fill />
      </section>
    );
  const access = card.access;
  return (
    <section
      class="card raised person-card"
      aria-live="polite"
      aria-label={card.name}
      key={card.id}
    >
      <Head card={card} people={people} />
      <div class="pc-body">
        <Notes card={card} />
        <Roles card={card} people={people} />
        {access?.kind === 'own' && <Mine people={people} note={access.note} />}
        {access?.kind === 'cut' && <DeskAccess access={access} people={people} />}
      </div>
    </section>
  );
}
