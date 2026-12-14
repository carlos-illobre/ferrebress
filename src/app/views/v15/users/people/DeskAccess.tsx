// Las sesiones abiertas y los celulares con huella de una persona en su tarjeta de la computadora (02 · R5.2
// a R5.6, R5.8; maqueta desktop/users `dev-list`): cada uno con su dispositivo, cómo y cuándo entró o se
// vinculó y su último uso; «Cerrar» y «Quitar», sin confirmación, y «Cerrar todas», que la pide, solo si se
// le pueden cortar (R7.11). «Cerrar» y «Quitar» no llevan tecla: se recorren con las flechas (R5.8).
import type { ComponentChildren } from 'preact';
import { personTexts as t } from '../../../../modules/users/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { SectionHead } from '../../ui/section-head/SectionHead.tsx';
import { cutButton, type DevProps, type AccessProps as Props, Why } from './parts.tsx';

function DevRow({ icon, name, children, action }: DevProps) {
  return (
    <div class="dev-row" data-mark="">
      <Tile icon={icon} iconSize="s" size="sm" tone="muted" />
      <div style="min-width:0">
        <div class="nm">{name}</div>
        <div class="dt">{children}</div>
      </div>
      {action || <span />}
    </div>
  );
}

function Sessions({ access, people }: Props) {
  if (access.sessions.length === 0) return <div class="dev-empty">{access.noSessions}</div>;
  return (
    <>
      {access.sessions.map((one) => (
        <DevRow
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
        </DevRow>
      ))}
    </>
  );
}

function Phones({ access, people }: Props) {
  if (access.phones.length === 0) return <div class="dev-empty">{access.noPhones}</div>;
  return (
    <>
      {access.phones.map((one) => (
        <DevRow
          key={one.phone.id}
          icon="fingerprint"
          name={one.device}
          action={cutButton(t.remove, access.cut, () => people.removePhone(one.phone))}
        >
          {one.when}
        </DevRow>
      ))}
    </>
  );
}

export function DeskAccess({ access, people }: Props) {
  if (access.loading) return <p class="t-detail">{t.loading}</p>;
  return (
    <>
      <div style="display:grid;gap:8px">
        <SectionHead
          look="sec"
          end={
            access.closeAll && (
              <Button
                look="plain"
                size="sm"
                icon="log-out"
                doing={t.closeAll}
                shortcut={{ screen: 'users', command: 'closeAll' }}
                onPress={people.closeAll}
              >
                {t.closeAll}
              </Button>
            )
          }
        >
          {`${t.sessions} · ${access.sessions.length}`}
        </SectionHead>
        <div class="dev-list">
          <Sessions access={access} people={people} />
        </div>
      </div>
      <div style="display:grid;gap:8px">
        <SectionHead
          look="sec"
          help={access.removeHelp && <Why title={t.removeTitle} why={t.removeWhy} />}
        >
          {`${t.phones} · ${access.phones.length}`}
        </SectionHead>
        <div class="dev-list">
          <Phones access={access} people={people} />
        </div>
      </div>
    </>
  );
}
