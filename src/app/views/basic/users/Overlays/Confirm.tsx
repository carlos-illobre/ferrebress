// Las dos confirmaciones (R4.1, R5.4): dar de baja, con todo lo que le pasa, y «Cerrar todas», con
// cada sesión que se cierra.
import type { AccessResponse, PersonRow } from '@ferrebress/shared/contracts/users';
import {
  cardTexts,
  closeAll,
  deactivate,
  deviceOf,
  nowMs,
  sinceOf,
  dialogTexts as t,
  useUsersContext,
} from '../../../../modules/users/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { Icon, type IconName } from '../../ui/icon/Icon.tsx';
import './Overlays.css';
import { privateProps } from '../../../../platform/view/private.ts';

type Line = { icon: IconName; text: string };

function Ask(props: {
  title: string;
  lead: string;
  lines: Line[];
  yes: string;
  icon: IconName;
  act: () => unknown;
}) {
  const users = useUsersContext();
  return (
    <Dialog label={props.title} className="users-dialog">
      <h2 {...privateProps()}>{props.title}</h2>
      <p class="users-lead">{props.lead}</p>
      <ul class="users-consequences" {...privateProps()}>
        {props.lines.map((line, index) => (
          <li key={index}>
            <Icon name={line.icon} />
            <span>{line.text}</span>
          </li>
        ))}
      </ul>
      <div class="users-dialog-foot">
        <Button look="plain" doing={t.cancel} onPress={users.close} closes>
          {t.cancel}
        </Button>
        <Button look="red" icon={props.icon} doing={props.yes} onPress={props.act} primary>
          {props.yes}
        </Button>
      </div>
    </Dialog>
  );
}

export function ConfirmDeactivate({ person }: { person: PersonRow }) {
  const users = useUsersContext();
  return (
    <Ask
      title={t.deactivateTitle(person.displayName)}
      lead={t.deactivateLead}
      lines={[
        // Sus sesiones y celulares, solo si vienen (con «Cortar sesiones y huellas»).
        ...(person.sessions === undefined
          ? []
          : [{ icon: 'log-out' as const, text: t.deactivateSessions(person.sessions) }]),
        ...(person.phones === undefined
          ? []
          : [{ icon: 'fingerprint' as const, text: t.deactivatePhones(person.phones) }]),
        { icon: 'ban', text: t.deactivateEntry },
      ]}
      yes={cardTexts.deactivate}
      icon="user-x"
      act={() => deactivate(users, person)}
    />
  );
}

export function ConfirmCloseAll({ person }: { person: PersonRow }) {
  const users = useUsersContext();
  // Se abre desde la tarjeta, con sus sesiones ya traídas.
  const { sessions } = users.access as AccessResponse;
  const now = nowMs();
  return (
    <Ask
      title={t.closeAllTitle(sessions.length, person.displayName)}
      lead={t.closeAllLead(person.self)}
      lines={sessions.map((session) => ({
        icon: session.isPhone ? 'smartphone' : 'monitor',
        text: `${deviceOf(session)} · ${cardTexts.usedSession(sinceOf(session.lastUsedAt, now))}`,
      }))}
      yes={cardTexts.closeAll}
      icon="log-out"
      act={() => closeAll(users, person)}
    />
  );
}
