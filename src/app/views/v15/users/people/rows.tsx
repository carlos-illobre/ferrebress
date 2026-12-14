// El renglón de una persona en la lista de la 1.5 (02 · R3.1, R3.2, R5.1; maqueta desktop/users `p-row` y
// phone/users `item p-row`): su círculo, su nombre con «Vos», su correo (o que no tiene nombre), sus roles,
// cuándo entró y cuántas sesiones y celulares tiene, si tiene. Una dada de baja se ve tachada y gris.
// Tocarlo abre su tarjeta.
import { type PersonRowView, peopleTexts as t } from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { classes } from '../../ui/classes.ts';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Pill } from '../../ui/pill/Pill.tsx';

type Row = { row: PersonRowView; open: () => void };

const look = (row: PersonRowView, phone?: boolean) =>
  classes(phone && 'item', 'p-row', row.off && 'is-off', !phone && row.open && 'is-open');

function Face({ row }: { row: PersonRowView }) {
  return <Avatar initials={row.initials} tone={row.off ? 'off' : 'pine'} name={row.name} />;
}

// En la computadora, «De baja» va al lado del nombre; en el celular, con los roles.
function Name({ row, off }: { row: PersonRowView; off?: boolean }) {
  return (
    <div class="p-name">
      <span class="tx">{row.name}</span>
      {row.self && (
        <Pill tone="outline" size="sm">
          {t.you}
        </Pill>
      )}
      {off && row.off && (
        <Pill size="sm" icon="user-x">
          {t.off}
        </Pill>
      )}
    </div>
  );
}

// Cuántas sesiones abiertas y cuántos celulares con huella (R5.1): sin ninguna, nada.
function Counts({ row, phone }: { row: PersonRowView; phone?: boolean }) {
  const one = (icon: 'monitor' | 'fingerprint', n: number | undefined, title: string) =>
    n !== undefined && (
      <span title={title} class={phone ? 'ic' : undefined}>
        <Icon name={icon} size="s" />
        {phone ? n : ` ${n}`}
      </span>
    );
  return (
    <>
      {one('monitor', row.sessions, t.sessions)}
      {one('fingerprint', row.phones, t.phones)}
    </>
  );
}

const roles = (row: PersonRowView) =>
  row.roles.map((role) => (
    <Pill key={role.id} tone="pine" size="sm">
      {role.name}
    </Pill>
  ));

export function DeskRow({ row, open }: Row) {
  return (
    <button
      type="button"
      class={look(row)}
      data-mark=""
      aria-current={row.open ? 'true' : undefined}
      onClick={open}
    >
      <Face row={row} />
      <div style="min-width:0" {...privateProps()}>
        <Name row={row} off />
        <div class="p-mail">{row.email ?? row.noName}</div>
        <div class="p-roles">{roles(row)}</div>
      </div>
      <div class="p-side">
        {row.last.never ? <span class="never">{row.last.text}</span> : row.last.text}
        <div class="p-counts">
          <Counts row={row} />
        </div>
      </div>
    </button>
  );
}

export function PhoneRow({ row, open }: Row) {
  return (
    <button type="button" class={look(row, true)} data-mark="" onClick={open}>
      <Face row={row} />
      <div class="main" {...privateProps()}>
        <Name row={row} />
        <div class="p-mail">{row.email ?? row.noName}</div>
        <div class="p-meta">
          {row.off ? (
            <span>{row.offSince}</span>
          ) : (
            <span class={row.last.never ? 'never' : undefined}>{row.last.text}</span>
          )}
          <Counts row={row} phone />
        </div>
        <div class="pills">
          {roles(row)}
          {row.off && (
            <Pill size="sm" icon="user-x" className="off">
              {t.off}
            </Pill>
          )}
        </div>
      </div>
      <Icon name="chevron-right" className="chev" />
    </button>
  );
}
