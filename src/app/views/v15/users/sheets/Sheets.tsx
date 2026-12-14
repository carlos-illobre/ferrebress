// Lo que se abre encima de Usuarios en la 1.5 (02 · R3 a R5, R7.5; maqueta desktop/users y phone/users):
// lo que diga el modelo (`overlay`), y más arriba todavía «Confirmá que sos vos» (R3.8), así lo de abajo
// sigue abierto. Lo monta la pantalla de Usuarios dentro de su `UsersContext`; cambiar el nombre en la
// computadora no se abre encima: la tarjeta pone `NameEdit` en su cabecera.
import { type Users, useUsersContext } from '../../../../modules/users/model.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Authorize } from './Authorize.tsx';
import { ChangeEmail, Rename } from './Change.tsx';
import { CloseAll, Deactivate } from './Confirms.tsx';
import { ConfirmYou } from './ConfirmYou.tsx';
import { LostPhone } from './Lost.tsx';
import { PersonRoles } from './PersonRoles.tsx';
import './sheets.css';
import { auditLogShapes } from '../../ui/icon/audit-log-shapes.tsx';
import { addShapes } from '../../ui/icon/Icon.tsx';
import { linkShapes } from '../../ui/icon/link-shapes.tsx';
import { peopleShapes } from '../../ui/icon/people-shapes.tsx';
import { permissionShapes } from '../../ui/icon/permission-shapes.tsx';
import { phoneShapes } from '../../ui/icon/phone-shapes.tsx';
import { rolesShapes } from '../../ui/icon/roles-shapes.tsx';

export { NameEdit } from './Change.tsx';

// Los íconos que dibujan, fuera de los de siempre: los de las personas y los roles, y los de cada parte
// de la aplicación en «Lo que puede».
addShapes({
  ...peopleShapes,
  ...rolesShapes,
  'user-round': auditLogShapes['user-round'],
  'circle-check': phoneShapes['circle-check'],
  'plug-zap': linkShapes['plug-zap'],
  truck: permissionShapes.truck,
});

type Overlay = NonNullable<Users['overlay']>;

function Open({ overlay, phone }: { overlay: Overlay; phone: boolean }) {
  if (overlay.kind === 'authorize') return <Authorize />;
  if (overlay.kind === 'lost') return <LostPhone />;
  // Buscar es de la lista (E1a.47).
  if (overlay.kind === 'search') return null;
  const { person } = overlay;
  if (overlay.kind === 'roles') return <PersonRoles person={person} />;
  if (overlay.kind === 'email') return <ChangeEmail person={person} />;
  if (overlay.kind === 'rename') return phone ? <Rename person={person} /> : null;
  if (overlay.kind === 'deactivate') return <Deactivate person={person} />;
  return <CloseAll person={person} />;
}

export function UsersSheets() {
  const users = useUsersContext();
  const phone = useNarrow();
  return (
    <>
      {users.overlay && <Open overlay={users.overlay} phone={phone} />}
      {users.retry && (
        <ConfirmYou
          onConfirmed={users.retry.again}
          onClose={users.endConfirm}
          what={users.retry.what}
        />
      )}
    </>
  );
}
