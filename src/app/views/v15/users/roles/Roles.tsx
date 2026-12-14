// La pestaña Roles de la 1.5 (02 · R7.12, R7.13; maqueta desktop/roles y phone/roles), que el marco baja
// al abrirla: trae las personas y los roles con el modelo de Usuarios y muestra la lista. La pantalla de
// un rol (/users/roles/<id> y /users/roles/new) llega con E1a.49: hasta entonces dice «Próximamente» y
// deja volver a la lista. Si no llegan los roles, lo dice y deja reintentar.
import { layoutTexts } from '../../../../modules/frame/model.ts';
import {
  rolesTexts as t,
  UsersContext,
  useRolesTab,
  useUsers,
} from '../../../../modules/users/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Empty } from '../../ui/empty/Empty.tsx';
import { auditLogShapes } from '../../ui/icon/audit-log-shapes.tsx';
import { addShapes } from '../../ui/icon/Icon.tsx';
import { peopleShapes } from '../../ui/icon/people-shapes.tsx';
import { rolesShapes } from '../../ui/icon/roles-shapes.tsx';
import { Notice } from '../../ui/notice/Notice.tsx';
import { RoleList } from './RoleList.tsx';
import './roles.css';

addShapes({ ...peopleShapes, ...rolesShapes, 'user-round': auditLogShapes['user-round'] });

function Waiting({ failed, retry }: { failed: boolean; retry: () => unknown }) {
  if (!failed) return <p class="t-detail">{t.loading}</p>;
  return (
    <Notice
      tone="error"
      icon="circle-alert"
      role="alert"
      end={
        <Button icon="refresh-cw" size="sm" doing={t.retry} onPress={retry}>
          {t.retry}
        </Button>
      }
    >
      {t.loadFailed}
    </Notice>
  );
}

function Tab() {
  const { loaded, failed, retry, opened, back } = useRolesTab();
  if (!loaded) return <Waiting failed={failed} retry={retry} />;
  if (!opened) return <RoleList />;
  return (
    <Empty
      icon="hourglass"
      title={layoutTexts.soonTitle}
      line={layoutTexts.soonLine}
      action={
        <Button look="soft" icon="chevron-left" iconSize="s" doing={t.backLabel} onPress={back}>
          {t.backLabel}
        </Button>
      }
    />
  );
}

export function Roles() {
  return (
    <UsersContext.Provider value={useUsers()}>
      <Tab />
    </UsersContext.Provider>
  );
}
