// Lo que dibuja la tarjeta de una persona en la 1.5 (02 · R3 a R5, R7.11, R8.4; maqueta v15 desktop/users
// y phone/users), resuelto para la vista: quién es, qué se le puede hacer, los avisos de una línea con su
// porqué en «?», sus roles y, según quién mira, lo suyo: la propia lleva a Configuración (R5.1); con
// «Cortar sesiones y huellas», sus sesiones y celulares; sin él, nada de eso (R8.4, E85). Sin pantallas.
import type { RoleRow, RoleSummary } from '@ferrebress/shared/contracts/roles';
import type { AccessResponse, PersonRow } from '@ferrebress/shared/contracts/users';
import { dateOf } from '../../../platform/time.ts';
import type { IconName } from '../../../platform/view/icon-name.ts';
import { deviceOf, initialsOf, sinceOf } from '../logic.ts';
import { texts } from '../texts.ts';
import { rolesOf } from './list.ts';
import { peopleTexts, personTexts as t } from './texts.ts';

export type CardMay = {
  manage: boolean;
  roles: boolean;
  cut: boolean;
  manageOver: (person: PersonRow) => boolean;
  cutOver: (person: PersonRow) => boolean;
};

export type CardSeen = {
  person: PersonRow;
  roles: RoleSummary[];
  roleRows: RoleRow[] | undefined;
  access: AccessResponse | undefined;
  may: CardMay;
  narrow: boolean;
  now: number;
};

export type Act = 'rename' | 'email' | 'roles' | 'delete' | 'deactivate' | 'activate';

const bottomActs: Act[] = ['deactivate', 'activate', 'delete'];

// Lo que se le puede hacer (R3.5 a R3.7, R4, R7.11): nada sobre quien tiene más permisos; el correo y
// borrar, solo si nunca entró; a la propia y al único Superadministrador no se los da de baja. Borrar y
// dar de baja no van juntos: comparten la tecla (shortcuts/keys.ts).
export function actsOf({ person, may }: Pick<CardSeen, 'person' | 'may'>): Act[] {
  const over = may.manageOver(person);
  const never = person.neverSignedIn;
  const leaves = over && person.active && !person.self && !person.soleSuperadmin && !never;
  const checks: [Act, boolean][] = [
    ['rename', may.manage && !person.outranks],
    ['email', over && never],
    ['delete', over && never],
    ['deactivate', leaves],
    ['activate', over && !person.active],
  ];
  return checks.filter(([, on]) => on).map(([act]) => act);
}

type Note = {
  id: string;
  tone?: 'info' | 'urgent';
  icon: IconName;
  line: string;
  title: string;
  why: string;
};

function notesOf({ person, narrow, now }: CardSeen): Note[] {
  const notes = t.notes;
  const off = person.deactivatedAt;
  return [
    person.outranks && { id: 'outranks', tone: 'info', icon: 'shield-check', ...notes.outranks },
    person.soleSuperadmin &&
      !person.outranks && { id: 'sole', tone: 'info', icon: 'shield-check', ...notes.sole },
    off !== null && {
      id: 'off',
      icon: 'user-x',
      line: peopleTexts.offSince(dateOf(off, now)),
      ...notes.off,
    },
    person.active &&
      person.neverSignedIn && {
        id: 'never',
        tone: 'urgent',
        icon: 'clock',
        title: notes.never.title,
        why: notes.never.why,
        line: narrow ? notes.never.lineNarrow : notes.never.line,
      },
  ].filter((note): note is Note => !!note);
}

// El ícono de cada rol no está en el modelo (T195): el escudo es del Superadministrador.
const iconOf = (role: RoleSummary, rows: RoleRow[] | undefined): IconName =>
  rows?.find((row) => row.id === role.id)?.superadmin ? 'shield-check' : 'user-round';

const sessionIcons = {
  google: 'log-in',
  passkey: 'fingerprint',
  qr: 'qr-code',
  offline: 'wifi-off',
} as const;

// Sus sesiones y celulares (R5.2, R5.5), con «Cerrar», «Quitar» y «Cerrar todas» si se le pueden cortar
// (R7.11). Mientras no llegan, `loading`.
function accessOf({ person, access, may, narrow, now }: CardSeen) {
  const cut = may.cutOver(person);
  const since = (at: number) => sinceOf(at, now);
  const off = !person.active;
  return {
    kind: 'cut' as const,
    loading: !access,
    cut,
    closeAll: cut && (access?.sessions.length ?? 0) > 1,
    sessions: (access?.sessions ?? []).map((session) => ({
      session,
      device: deviceOf(session),
      icon: (session.isPhone ? 'smartphone' : 'monitor') as IconName,
      howIcon: sessionIcons[session.way] as IconName,
      how: (narrow ? t.howNarrow : t.how)[session.way],
      when: ` · ${since(session.createdAt)} · ${(narrow ? t.usedSession : t.used)(since(session.lastUsedAt))}`,
    })),
    phones: (access?.phones ?? []).map((phone) => ({
      phone,
      device: deviceOf(phone),
      when: `${t.linked(dateOf(phone.createdAt, now))} · ${
        phone.lastUsedAt === null
          ? t.neverUsed
          : (narrow ? t.usedPhone : t.used)(since(phone.lastUsedAt))
      }`,
    })),
    noSessions: t.noSessions(off),
    noPhones: t.noPhones(off, person.neverSignedIn),
    removeHelp: cut && (access?.phones.length ?? 0) > 0,
  };
}

export type CutView = ReturnType<typeof accessOf>;

// La propia lleva a Configuración (R5.1); sin «Cortar sesiones y huellas», nada (R8.4, E85).
function ownOrCut(seen: CardSeen) {
  if (seen.person.self) return { kind: 'own' as const, note: seen.may.manage };
  return seen.may.cut ? accessOf(seen) : undefined;
}

export function cardOf(seen: CardSeen) {
  const { person, narrow } = seen;
  const roles = rolesOf(person, seen.roles);
  const acts = actsOf(seen);
  return {
    id: person.id,
    initials: initialsOf(person),
    off: !person.active,
    name: person.displayName,
    self: person.self,
    email: person.email,
    last:
      person.lastSignInAt === null
        ? t.never
        : texts.signedIn(sinceOf(person.lastSignInAt, seen.now)),
    status: person.active ? t.active : narrow ? t.offNarrow : t.off,
    acts,
    // Abajo, en el celular: dar de baja o de alta, y borrar.
    bottom: bottomActs.filter((act) => acts.includes(act)),
    notes: notesOf(seen),
    roles: {
      count: roles.length,
      change: seen.may.roles && !person.outranks && (person.active || !narrow),
      list: roles.map((role) => ({ ...role, icon: iconOf(role, seen.roleRows) })),
    },
    access: ownOrCut(seen),
  };
}

export type CardView = ReturnType<typeof cardOf>;

export type MenuEntry = { act: Act; why?: string; small?: string; danger?: boolean } | 'sep';

// Dar de baja o de alta en el «…»: a la propia y al único Superadministrador, apagado con su porqué.
function leaveOf(person: PersonRow): MenuEntry {
  if (!person.active) return { act: 'activate' };
  if (person.self) return { act: 'deactivate', why: t.disabled.self };
  if (person.soleSuperadmin) return { act: 'deactivate', why: t.disabled.sole };
  return { act: 'deactivate', danger: true };
}

// El «…» de la tarjeta en el celular, con «Administrar personas» y sobre quien no tiene más: lo que no se
// puede, apagado y con su porqué; borrar, con lo que pasa.
export function menuOf({ person, may }: Pick<CardSeen, 'person' | 'may'>): MenuEntry[] | undefined {
  if (!may.manage || person.outranks) return undefined;
  const never = person.neverSignedIn;
  return [
    { act: 'rename' },
    never ? { act: 'email' } : { act: 'email', why: t.disabled.email },
    ...(may.roles && person.active ? [{ act: 'roles' as const }] : []),
    'sep',
    ...(never ? [{ act: 'delete' as const, small: t.deleteSmall }] : []),
    ...(never && person.active ? [] : [leaveOf(person)]),
  ];
}
