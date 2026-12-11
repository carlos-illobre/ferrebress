// La fachada de las personas (diseños de 01, § 2, y de 02, § 3): lo único que los otros módulos
// usan de users. Publica `user.deactivated` y `user.renamed`, así sign-in cierra las sesiones y
// olvida lo que recordaba sin que users lo conozca; y declara `user.sessions-cut`, que publica
// sign-in desde las rutas de Usuarios. El arranque de los roles fijos y la primera persona de las pruebas
// de punta a punta los corre el armado (server/assembly/boot.ts), después de registrar todos los módulos.
import {
  catalog,
  type PermissionId,
} from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { Kysely } from 'kysely';
import type { Platform, ServerModule } from '../../platform/modules.ts';
import { createActive } from './active.ts';
import { peopleNow } from './audit.ts';
import { type UsersTables, usersData } from './data.ts';
import { createUsers } from './migrations/001-users.ts';
import { addPeople } from './migrations/002-people.ts';
import { addRoles } from './migrations/003-roles.ts';
import { addRoleKeys } from './migrations/004-role-keys.ts';
import { createPeople, type People } from './people.ts';
import { type Access, createAccess } from './roles/access.ts';
import { createRoleChanges } from './roles/changes.ts';
import { type RolesTables, rolesData } from './roles/data.ts';
import { registerRoleRoutes } from './roles/routes.ts';
import { type AccessCounts, registerPeopleRoutes } from './routes.ts';
import {
  cleanName,
  displayName,
  type GoogleMatch,
  matchGoogleAccount,
  normalizeEmail,
  type User,
} from './rules.ts';

declare module '../../platform/events.ts' {
  interface ServerEvents {
    'user.deactivated': { userId: string };
    'user.renamed': { userId: string };
    // Cambiaron los permisos de esas personas (o de todas, al cambiar un rol): se olvidan los que
    // estaban en memoria (diseño de 02, § 17).
    'users.permissions-changed': { userIds: string[] | 'all' };
    // «Cerrar todas» o «Se perdió un celular» desde Usuarios: se cortan también las IA conectadas
    // de esa persona (02 · R5.4); lo escucha mcp. «Cerrar» una sola y «Quitar» no lo publican.
    'user.sessions-cut': { userId: string; how: 'all-sessions' | 'lost-phone' };
  }
}

// Lo que corre el armado al arrancar (server/assembly/boot.ts): los roles fijos y la primera persona.
export { addFirstAdministrator } from './first.ts';
export { bootRoles } from './roles/boot.ts';
export type { AccessCounts, GoogleMatch, User };
export { displayName };

// `accessCounts`: cuántas sesiones y celulares tiene cada persona, que da sign-in (02, § 3).
export function create({ accessCounts }: { accessCounts: AccessCounts }) {
  let platform: Platform;
  let people: People;
  let access: Access;
  let isActive: (userId: string) => Promise<boolean>;
  const data = () => usersData(platform.db as Kysely<UsersTables>);

  const module: ServerModule = {
    name: 'users',
    schema: {
      schema: 'users',
      migrations: {
        '001-users': createUsers,
        '002-people': addPeople,
        '003-roles': addRoles,
        '004-role-keys': addRoleKeys,
      },
    },
    async register(given) {
      platform = given;
      people = createPeople(given);
      access = createAccess(given);
      isActive = createActive(given);
      given.permissions.provide(access.permissionsOf);
      registerPeopleRoutes(given, people, () => data().findAll(), accessCounts, access);
      // Las personas que ya estaban, para «(hoy: …)» y los filtros de Quién hizo qué (05, § 3).
      given.audit.knowPeople(peopleNow(await data().findAll()));
      registerRoleRoutes(given, createRoleChanges(given), access);
    },
  };

  const users = facade(
    () => platform,
    data,
    () => access,
    (userId) => isActive(userId),
  );

  // Lo que se hace desde Usuarios; existe después de registrar el módulo.
  return { module, users, people: () => people };
}

// Los roles de una persona como los muestra la aplicación (diseño de 02, § 20).
export type Profile = {
  roles: { id: string; name: string }[];
  permissions: PermissionId[];
  rolesChangedBy: string | null;
  rolesChangedAt: number | null;
};

// El nombre que se ve de una persona (Administración: «Lo cambió <persona> recién»).
async function nameOf(data: ReturnType<typeof usersData>, id: string): Promise<string | null> {
  const user = await data.findById(id);
  return user ? displayName(user) : null;
}

async function signedIn(data: ReturnType<typeof usersData>, id: string, at: Date) {
  const user = await data.recordSignIn(id, at);
  return user && { name: displayName(user), email: user.email };
}

// Sus roles con nombre, sus permisos y quién le cambió los roles por última vez y cuándo (R7.8).
async function profileOf(platform: Platform, user: User): Promise<Profile> {
  const { roles, permissions, changer } = await rolesData(
    platform.db as Kysely<RolesTables>,
  ).profileOf(user.id, user.rolesChangedBy);
  return {
    roles,
    permissions: permissions.filter(catalog.isPermission),
    rolesChangedBy: changer && displayName(changer),
    rolesChangedAt: user.rolesChangedAt?.getTime() ?? null,
  };
}

// Lo que usan los otros módulos.
function facade(
  platform: () => Platform,
  data: () => ReturnType<typeof usersData>,
  access: () => Access,
  isActive: (userId: string) => Promise<boolean>,
) {
  return {
    findById: (id: string) => data().findById(id),
    // Si sigue activa, sin consultar la base para alguien ya preguntado (§ 25.9): así no se abren
    // los enlaces de una persona dada de baja (ADR-029).
    isActive,
    findByIds: (ids: string[]) => data().findByIds(ids),
    nameOf: (id: string) => nameOf(data(), id),

    // La cuenta que corresponde a un pase de Google. La primera vez la ata, solo si sigue siendo
    // esa persona con ese correo (02, § 5): si no, no está autorizada.
    async matchGoogle(subject: string, email: string, name: string): Promise<GoogleMatch> {
      const match = matchGoogleAccount(
        await data().findGoogleCandidates(subject, normalizeEmail(email)),
        subject,
        email,
      );
      if (match.kind !== 'found' || !match.link) return match;
      const googleName = cleanName(name);
      const linked = await data().linkGoogle(match.user.id, match.user.email, subject, googleName);
      if (!linked) return { kind: 'not-authorized', reason: 'unknown' };
      return { ...match, user: { ...match.user, googleSubject: subject, googleName } };
    },

    // R3.2: cuándo entró por última vez, con la hora del servidor. Solo si sigue activa (02, § 5):
    // devuelve el nombre que se ve y el correo, para anotar la entrada (05 · R2.3), o nada.
    recordSignIn: (id: string, at: Date) => signedIn(data(), id, at),

    // Los permisos de una persona activa (la unión de sus roles; R7.1), y si `target` tiene alguno
    // que `asking` no tiene (R7.11).
    permissionsOf: (id: string) => access().permissionsOf(id),
    outranks: (asking: string, target: string) => access().outranks(asking, target),
    outranking: (asking: string, userIds: readonly string[]) =>
      access().outranking(asking, userIds),
    // Si es el único Superadministrador activo (R7.11, R7.15).
    soleSuperadmin: (id: string) => data().isSoleSuperadmin(id),

    profileOf: (user: User) => profileOf(platform(), user),
  };
}

export type Users = ReturnType<typeof facade>;
