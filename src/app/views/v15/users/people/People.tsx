// La pestaña Usuarios de la 1.5 (02 · R3 a R5; maqueta desktop/users y phone/users), que el marco baja al
// abrirla: trae las personas con el modelo de Usuarios y muestra, en la computadora, la lista con la
// tarjeta al costado y, en el celular, la lista con la tarjeta en su página. Si no llegan, lo dice y deja
// reintentar. Lo que se abre encima lo dibuja `UsersSheets` (sheets/), con lo que pide el modelo.
import {
  texts,
  UsersContext,
  usePeople,
  useUsers,
  useUsersContext,
} from '../../../../modules/users/model.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Button } from '../../ui/button/Button.tsx';
import { auditLogShapes } from '../../ui/icon/audit-log-shapes.tsx';
import { addShapes } from '../../ui/icon/Icon.tsx';
import { menuShapes } from '../../ui/icon/menu-shapes.tsx';
import { peopleShapes } from '../../ui/icon/people-shapes.tsx';
import { Notice } from '../../ui/notice/Notice.tsx';
import { UsersSheets } from '../sheets/Sheets.tsx';
import { Desk } from './Desk.tsx';
import { Phone } from './Phone.tsx';
import './people.css';

addShapes({
  ...peopleShapes,
  'user-round': auditLogShapes['user-round'],
  'log-in': auditLogShapes['log-in'],
  ellipsis: menuShapes.ellipsis,
  settings: menuShapes.settings,
});

function Waiting() {
  const users = useUsersContext();
  if (!users.failed) return <p class="t-detail">{texts.loading}</p>;
  return (
    <Notice
      tone="error"
      icon="circle-alert"
      role="alert"
      end={
        <Button icon="refresh-cw" size="sm" doing={texts.retry} onPress={users.load}>
          {texts.retry}
        </Button>
      }
    >
      {texts.loadFailed}
    </Notice>
  );
}

function Tab() {
  const users = useUsersContext();
  const people = usePeople();
  const narrow = useNarrow();
  if (!users.people) return <Waiting />;
  return (
    <>
      {narrow ? <Phone people={people} /> : <Desk people={people} />}
      <UsersSheets />
    </>
  );
}

export function People() {
  return (
    <UsersContext.Provider value={useUsers()}>
      <Tab />
    </UsersContext.Provider>
  );
}
