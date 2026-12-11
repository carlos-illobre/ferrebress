// «Sin permiso» y «Ya no tenés permiso» de la 1.5, sobre el registro (02 · R7.7 y R7.8; frame.md
// § 7.7), sin HTML. Si la dirección es de una pestaña que la persona no ve, va «Sin permiso»: nombra el
// primero de `all` que falta o, si están todos, el primero de `any`; a la vista, qué falta, «Ir a» la
// primera opción y «Copiar el pedido». Quién lo tiene y quién lo da, en el desplegable, solo para quien
// tiene «Ver las personas» (02 · R9.2): sin él no se pide, porque la ruta lo niega. Si se lo sacan con
// la pantalla abierta, «Ya no tenés permiso» cuenta 5 segundos, que se detienen con el mouse o el dedo
// encima, y lleva a la primera opción.
import {
  catalog,
  type PermissionId,
} from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { HoldersResponse } from '@ferrebress/shared/contracts/roles';
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { useEffect, useRef, useState } from 'preact/hooks';
import { navigate, route } from '../../../platform/router.ts';
import { api, online } from '../../../platform/server/api.ts';
import { useStore } from '../../../platform/store.ts';
import { notify } from '../../../platform/view/notify.ts';
import { words } from '../no-permission-texts.ts';
import { registeredMenu } from '../registry/registry.ts';
import type { MenuTab, TabNeed } from '../registry/types.ts';
import { firstTab, meets, menuFor, tabAt } from '../registry/visible.ts';
import { frameSettings } from '../settings.ts';
import { layoutTexts } from './texts.ts';

// El permiso que falta, de una pestaña que la persona no ve.
// Sin pestaña vista, o falta uno de `all` o no está ninguno de `any`, que entonces existe.
const missingOf = (person: Person, need: Exclude<TabNeed, 'session'>): string =>
  typeof need === 'string'
    ? need
    : (need.all?.find((id) => !meets(person, id)) ?? (need.any as readonly [string])[0]);

// Adónde lleva la salida: la primera opción que se puede abrir.
function useFirst(person: Person) {
  const first = firstTab(menuFor(registeredMenu(), person));
  const path = first?.path;
  return path
    ? { name: (first as MenuTab).name.short, go: () => navigate(path) }
    : { name: '', go: () => {} };
}

const openTab = (path: string) => tabAt(registeredMenu(), path);

// Quiénes tienen el permiso y quiénes lo dan, si la persona puede verlo (02 · R9.2); lo de otro
// permiso no se muestra mientras llega el nuevo.
function useHolders(permission: PermissionId | undefined, seesPeople: boolean) {
  // local: lo que trajo el servidor para este dispositivo, con el permiso que pidió.
  const [got, setGot] = useState<{ permission: PermissionId; holders: HoldersResponse }>();
  useEffect(() => {
    if (!permission || !seesPeople) return;
    void api<HoldersResponse>(`/api/permissions/${permission}/holders`).then(
      (reply) => reply.ok && setGot({ permission, holders: reply.data }),
    );
  }, [permission, seesPeople]);
  return seesPeople && got?.permission === permission ? got?.holders : undefined;
}

const anyOf = new Intl.ListFormat('es', { type: 'disjunction' });

// El desplegable: quién lo da en el resumen; adentro, los roles que lo tienen con sus personas, quién
// lo puede dar y los roles propios (maqueta, common/frame.js, «Sin permiso»). Solo nombres. Lo da quien
// tiene «Administrar roles»; uno del Superadministrador, solo quien lo tiene (02 · R7.14).
function whoLines(holders: HoldersResponse, person: Person, missing: PermissionId) {
  const closed = catalog.permissionOf(missing).superadmin;
  const granter = catalog.permissionOf(closed ? missing : 'roles.manage').name;
  const givers = holders.grantedBy.length > 0 ? anyOf.format(holders.grantedBy) : undefined;
  return {
    summary: givers ? words.givenBy(givers) : words.givenByAnyone(granter),
    rows: [
      {
        label: words.holders,
        value:
          holders.roles.map((role) => words.role(role.name, role.people)).join(' · ') ||
          words.nobody,
      },
      { label: words.canGive, value: words.whoGives(granter, givers) },
      { label: words.yourRoles, value: person.roles.map((role) => role.name).join(', ') },
    ],
  };
}

export function useNoPermission(person: Person) {
  const tab = openTab(useStore(route).path);
  const first = useFirst(person);
  const blocked = tab && !meets(person, tab.need) ? tab : undefined;
  const missing =
    blocked && (missingOf(person, blocked.need as Exclude<TabNeed, 'session'>) as PermissionId);
  const holders = useHolders(missing, meets(person, 'users.view'));
  if (!blocked) return undefined;
  const permission = catalog.permissionOf(missing as PermissionId);
  const screen = blocked.name.short;
  return {
    screen,
    title: words.title(screen),
    missing: layoutTexts.missing(permission.name),
    why: permission.explanation,
    goTo: first.name && { label: words.goTo(first.name), go: first.go },
    who: holders && whoLines(holders, person, missing as PermissionId),
    async copy() {
      await navigator.clipboard.writeText(words.request(person.name, permission.name, screen));
      notify(words.copied, 'copy');
    },
  };
}

export type NoPermission = NonNullable<ReturnType<typeof useNoPermission>>;

type Lost = { screen: string; before: Person; after: Person };

const rolesSaid = ({ before, after }: Lost) => {
  const kept = new Set(after.roles.map((role) => role.id));
  const removed = before.roles.filter((role) => !kept.has(role.id)).map((role) => role.name);
  return {
    said:
      removed.length > 0
        ? `${after.rolesChangedBy ?? words.someone}${words.tookAway(removed)}`
        : words.roleChanged,
    had: before.roles.map((role) => ({ ...role, gone: !kept.has(role.id) })),
    have: after.roles,
  };
};

// La cuenta: baja de a un segundo mientras nadie la retiene, y al llegar a 0 sigue sola.
function useCountdown(running: boolean, onEnd: () => void) {
  // local: los segundos que faltan, que cuenta cada dispositivo.
  const [left, setLeft] = useState(frameSettings.permissionLostSeconds);
  const [held, setHeld] = useState(false); // local: el mouse o el dedo están en este dispositivo
  useEffect(() => setLeft(frameSettings.permissionLostSeconds), [running]);
  useEffect(() => {
    if (!running || held) return undefined;
    const timer = setInterval(() => setLeft((seconds) => seconds - 1), 1000);
    return () => clearInterval(timer);
  }, [running, held]);
  useEffect(() => {
    if (running && left <= 0) onEnd();
  }, [left]);
  return { left: Math.max(left, 0), hold: setHeld };
}

export function useNoLongerAllowed(person: Person) {
  const tab = openTab(useStore(route).path);
  const first = useFirst(person);
  const before = useRef(person); // local: la persona de antes, para saber qué perdió
  const [lost, setLost] = useState<Lost>(); // local: lo que se le sacó con la pantalla abierta
  useEffect(() => {
    const was = before.current;
    before.current = person;
    if (tab && meets(was, tab.need) && !meets(person, tab.need))
      setLost({ screen: tab.name.short, before: was, after: person });
  }, [person]);
  const go = () => {
    setLost(undefined);
    first.go();
  };
  const count = useCountdown(!!lost, go);
  if (!lost) return undefined;
  return {
    title: words.lostTitle(lost.screen),
    ...rolesSaid(lost),
    leaving: layoutTexts.leavingIn(count.left, first.name),
    goLabel: words.leaving(first.name),
    go,
    hold: count.hold,
  };
}

export type NoLongerAllowed = NonNullable<ReturnType<typeof useNoLongerAllowed>>;

// Sin conexión, el aviso que va en cada paso de lo que se abre encima (00 · R3.5; 14 · E148).
export const useOffline = () => !useStore(online);
