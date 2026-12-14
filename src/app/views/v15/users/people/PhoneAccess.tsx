// Las sesiones abiertas y los celulares con huella de una persona en su tarjeta del celular (02 · R5.2 a
// R5.6; maqueta phone/users `pc-sec`): cada uno con su dispositivo, cómo y cuándo entró o se vinculó y su
// último uso; «Cerrar» y «Quitar», sin confirmación, y «Cerrar todas», que la pide, solo si se le pueden
// cortar (R7.11).
import type { ComponentChildren } from 'preact';
import { personTexts as t } from '../../../../modules/users/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { cutButton, type DevProps, type AccessProps as Props, Why } from './parts.tsx';

function Item({ icon, name, children, action }: DevProps) {
  return (
    <div class="item dev-row">
      <Tile icon={icon} iconSize="s" size="sm" tone="muted" />
      <div class="main">
        <div class="t-row">{name}</div>
        <div class="t-detail">{children}</div>
      </div>
      {action}
    </div>
  );
}

function Section(props: {
  title: string;
  n: number;
  end?: ComponentChildren;
  children: ComponentChildren;
}) {
  return (
    <div class="pc-sec">
      <div class="section-title">
        {props.title} <span class="n">{props.n}</span>
        {props.end}
      </div>
      <div class="list">{props.children}</div>
    </div>
  );
}

function CloseAll({ access, people }: Props) {
  if (!access.closeAll) return null;
  return (
    <Button
      look="soft"
      size="sm"
      icon="log-out"
      iconSize="s"
      doing={t.closeAll}
      onPress={people.closeAll}
    >
      {t.closeAll}
    </Button>
  );
}

export function PhoneAccess({ access, people }: Props) {
  if (access.loading) return <p class="t-detail">{t.loading}</p>;
  return (
    <>
      <Section
        title={t.sessions}
        n={access.sessions.length}
        end={<CloseAll access={access} people={people} />}
      >
        {access.sessions.length === 0 && <div class="dev-empty">{access.noSessions}</div>}
        {access.sessions.map((one) => (
          <Item
            key={one.session.id}
            icon={one.icon}
            name={one.device}
            action={cutButton(t.close, access.cut, () => people.closeSession(one.session))}
          >
            <span class="how">
              <Icon name={one.howIcon} size="s" />
              {one.how}
            </span>
            {one.when}
          </Item>
        ))}
      </Section>
      <Section
        title={t.phones}
        n={access.phones.length}
        end={access.removeHelp && <Why title={t.removeTitle} why={t.removeWhy} />}
      >
        {access.phones.length === 0 && <div class="dev-empty">{access.noPhones}</div>}
        {access.phones.map((one) => (
          <Item
            key={one.phone.id}
            icon="fingerprint"
            name={one.device}
            action={cutButton(t.remove, access.cut, () => people.removePhone(one.phone))}
          >
            {one.when}
          </Item>
        ))}
      </Section>
    </>
  );
}
