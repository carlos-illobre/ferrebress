// Las dos confirmaciones de la tarjeta (02 · R4.1, R5.4; maqueta desktop/users y phone/users): dar de
// baja, con todo lo que le pasa, y «Cerrar todas», que corta también sus IA conectadas. En la
// computadora, la acción va roja llena; en el celular, roja.
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import type { ComponentChildren } from 'preact';
import {
  closeAll,
  deactivate,
  offLines,
  sheetTexts as t,
  useUsersContext,
} from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { CutList } from './CutList.tsx';
import { useSay } from './say.ts';

type AskProps = {
  icon: 'user-x' | 'log-out';
  tone: 'error' | 'urgent';
  title: string;
  subtitle: string;
  size?: 'sm';
  no: string;
  yes: string;
  act: () => unknown;
  children: ComponentChildren;
};

function Ask(props: AskProps) {
  const users = useUsersContext();
  const { phone } = useSay();
  return (
    <Dialog
      size={props.size}
      icon={props.icon}
      tone={props.tone}
      title={props.title}
      subtitle={props.subtitle}
      onClose={users.close}
      foot={
        <>
          {!phone && <span class="spacer" />}
          <Button look="plain" doing={props.no} onPress={users.close} closes>
            {props.no}
          </Button>
          <Button
            look={phone ? 'danger' : 'danger-strong'}
            {...(props.icon === 'user-x' && { icon: 'user-x' as const })}
            doing={props.yes}
            onPress={props.act}
            disabled={!users.online}
          >
            {props.yes}
          </Button>
        </>
      }
    >
      {props.children}
    </Dialog>
  );
}

export function Deactivate({ person }: { person: PersonRow }) {
  const users = useUsersContext();
  const { say } = useSay();
  return (
    <Ask
      icon="user-x"
      tone="error"
      title={t.deactivate(person.displayName)}
      subtitle={say(t.deactivateLead)}
      no={t.keep}
      yes={t.deactivateYes}
      act={() => deactivate(users, person)}
    >
      <CutList
        lines={offLines(person).map((line) => ({ icon: line.icon, text: say(line.words) }))}
      />
    </Ask>
  );
}

export function CloseAll({ person }: { person: PersonRow }) {
  const users = useUsersContext();
  const { say } = useSay();
  // Se abre desde la tarjeta, que lo ofrece solo si se ven sus sesiones: las que trajo y, si todavía
  // no llegaron, las que cuenta la lista.
  const n = users.access?.sessions.length ?? (person.sessions as number);
  return (
    <Ask
      icon="log-out"
      tone="urgent"
      size="sm"
      title={t.closeAll(n)}
      subtitle={person.displayName}
      no={t.cancel}
      yes={t.closeAllYes(n)}
      act={() => closeAll(users, person)}
    >
      <p class="t-body" style="margin:0" {...privateProps()}>
        {say(t.closeAllLead(person.self))}
      </p>
    </Ask>
  );
}
