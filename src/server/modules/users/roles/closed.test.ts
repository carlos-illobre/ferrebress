import { catalog } from '@ferrebress/shared/assembly/permissions';
import { refusals } from '@ferrebress/shared/audit-log/users';
import { sql } from 'kysely';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRolesKit, type RolesKit } from '../../../testing/users/roles-kit.ts';

const all = catalog.permissions.map((one) => one.id);
const superadminOnly = catalog.permissions.filter((one) => one.superadmin).map((one) => one.id);
const forbidden = { error: 'forbidden', permission: superadminOnly[0] };

type Row = { id: string; name: string; version: number; permissions: string[] };

// Los roles fijos por su nombre de arranque y una persona con todos los permisos sin el rol
// Superadministrador. Por la API no se puede armar (02 · R7.16): se escribe en la base, como quedaría
// una instalación de antes hasta el arranque siguiente, para probar los controles que no dependen de eso.
async function setUp(kit: RolesKit) {
  const rows: Row[] = (await kit.admin.request('/api/roles')).body.roles;
  const fixed = (name: string) => rows.find((one) => one.name === name) as Row;
  const open = all.filter((id) => !superadminOnly.includes(id));
  const everything = await kit.role('Todo', open);
  for (const permission of superadminOnly)
    await sql`insert into users.role_permissions (role_id, permission) values (${everything}, ${permission})`.execute(
      kit.server.platform.db,
    );
  return {
    superadmin: fixed('Superadministrador'),
    admin: fixed('Administrador'),
    seller: fixed('Vendedor'),
    everything,
    // Quien tiene todo, salvo el rol: no la frena «Nadie actúa sobre quien tiene más».
    full: await kit.person([everything]),
  };
}

describe('lo cerrado y el Superadministrador (users.md § 25.5)', () => {
  let kit: RolesKit;
  let fixed: Awaited<ReturnType<typeof setUp>>;
  const roleOf = async (id: string) =>
    ((await kit.admin.request('/api/roles')).body.roles as Row[]).find(
      (one) => one.id === id,
    ) as Row;
  beforeAll(async () => {
    kit = await createRolesKit();
    fixed = await setUp(kit);
  });
  afterAll(() => kit.server.close());

  it('02 · E83 y Zócalo 02 · E83: un Administrador sin los permisos del Superadministrador autoriza eligiendo entre Administrador y Vendedor; el Superadministrador, no', async () => {
    const boss = await kit.person([fixed.admin.id]);
    const authorize = (email: string, roles: string[]) =>
      boss.device.request('/api/users', { email, roles });
    expect((await authorize('uno@example.com', [fixed.superadmin.id])).body).toEqual(forbidden);
    expect(
      (await authorize('dos@example.com', [fixed.admin.id, fixed.superadmin.id])).body,
    ).toEqual(forbidden);
    // Nada se guardó.
    const emails = (await kit.admin.request('/api/users')).body.people.map(
      (one: { email: string }) => one.email,
    );
    expect(emails).not.toContain('uno@example.com');
    const allowed = await authorize('tres@example.com', [fixed.admin.id, fixed.seller.id]);
    expect(allowed.status).toBe(200);
    // Quien tiene los permisos del Superadministrador sí lo da al autorizar (02 · E82).
    const given = await kit.admin.request('/api/users', {
      email: 'cuatro@example.com',
      roles: [fixed.superadmin.id],
    });
    expect(given.status).toBe(200);
  });

  it('Zócalo 02 · R7.14, E68: sin los permisos del Superadministrador no se suman a un rol, no se crea ni se duplica uno con ellos, ni se da un rol que los tiene', async () => {
    const roles = await kit.person([await kit.role('Arma roles', ['roles.manage', 'users.view'])]);
    const ask = (path: string, body: object) => roles.device.request(path, body);
    const plain = await kit.role('Sin lo cerrado', ['users.view']);
    const { version } = await roleOf(plain);
    const tries = [
      ['/api/roles', { name: 'Con la clave', permissions: [superadminOnly[0]] }],
      ['/api/roles', { name: 'Copia', permissions: fixed.superadmin.permissions }],
      [`/api/roles/${plain}`, { version, permissions: ['users.view', superadminOnly[0]] }],
      [`/api/roles/${fixed.superadmin.id}`, { version: 1, give: [roles.id] }],
      [
        `/api/users/${roles.id}/roles`,
        { version: (await kit.row(roles.id)).version, roles: [fixed.superadmin.id] },
      ],
    ] as const;
    for (const [path, body] of tries) expect((await ask(path, body)).body).toEqual(forbidden);
    expect((await roleOf(plain)).permissions).toEqual(['users.view']);
    expect((await kit.row(roles.id)).roleIds).not.toContain(fixed.superadmin.id);
  });

  it('02 · R7.16, E104: quien los tiene tampoco suma los permisos del Superadministrador a otro rol', async () => {
    const plain = await kit.role('Sin lo cerrado tampoco', ['users.view']);
    const { version } = await roleOf(plain);
    const only = { error: 'superadmin-only' };
    const tries = [
      ['/api/roles', { name: 'Con la clave', permissions: [superadminOnly[0]] }],
      ['/api/roles', { name: 'Copia', permissions: fixed.superadmin.permissions }],
      [`/api/roles/${plain}`, { version, permissions: ['users.view', superadminOnly[0]] }],
    ] as const;
    for (const [path, body] of tries) {
      const reply = await kit.admin.request(path, body);
      expect([reply.status, reply.body]).toEqual([409, only]);
    }
    expect((await roleOf(plain)).permissions).toEqual(['users.view']);
    expect(kit.audited('users.rejected').at(-1)?.data).toMatchObject({ reason: 'superadmin-only' });
  });

  it('Zócalo 02 · R7.15, E72; 02 · E96: el rol Superadministrador no se borra ni pierde lo suyo; se renombra', async () => {
    const { version, permissions } = await roleOf(fixed.superadmin.id);
    const path = `/api/roles/${fixed.superadmin.id}`;
    expect((await kit.admin.request(`${path}/delete`, { version })).body).toEqual({
      error: 'system-role',
    });
    for (const lost of superadminOnly) {
      const without = permissions.filter((id) => id !== lost);
      expect((await kit.admin.request(path, { version, permissions: without })).body).toEqual({
        error: 'superadmin-permissions',
      });
    }
    expect((await roleOf(fixed.superadmin.id)).permissions).toEqual(permissions);
    const renamed = await kit.admin.request(path, { version, name: 'Dueño' });
    expect(renamed.body.role).toMatchObject({ name: 'Dueño', permissions });
    const back = await kit.admin.request(path, {
      version: version + 1,
      name: 'Superadministrador',
    });
    expect(back.status).toBe(200);
  });

  it('Zócalo 02 · R7.14: un permiso del Superadministrador lo da solo quien lo tiene, no cualquiera con «Administrar roles»', async () => {
    const boss = await kit.person([fixed.admin.id], { name: 'Benito' });
    const path = (permission: string) => `/api/permissions/${permission}/holders`;
    const closedOne = (await boss.device.request(path(superadminOnly[0] as string))).body;
    expect(closedOne.grantedBy).not.toContain('Benito');
    expect(closedOne.grantedBy.length).toBeGreaterThan(0);
    expect((await boss.device.request(path('users.view'))).body.grantedBy).toContain('Benito');
  });

  it('los errores nuevos tienen su texto en Quién hizo qué', () => {
    expect(refusals['last-superadmin']).toBe('es la última persona con el rol Superadministrador');
    expect(refusals['superadmin-permissions']).toBe(
      'el Superadministrador conserva siempre sus permisos propios',
    );
    expect(refusals['system-role']).toBe('un rol fijo no se borra');
    expect(refusals['superadmin-only']).toBe(
      'los permisos propios del Superadministrador son solo de su rol',
    );
  });
});

describe('siempre hay un Superadministrador activo que ya entró (Zócalo 02 · R7.15)', () => {
  it('Zócalo 02 · E73: al único no se lo da de baja ni se le saca el rol, tampoco desde el rol', async () => {
    const kit = await createRolesKit();
    const { superadmin, full } = await setUp(kit);
    const lastOne = { error: 'last-superadmin' };
    const { version } = await kit.row(kit.adminId);
    const down = await full.device.request(`/api/users/${kit.adminId}/deactivate`, { version });
    expect(down.body).toEqual(lastOne);
    const others = (await kit.row(kit.adminId)).roleIds.filter((id) => id !== superadmin.id);
    expect((await kit.setRoles(kit.adminId, others, full.device)).body).toEqual(lastOne);
    const taking = { version: superadmin.version, take: [kit.adminId] };
    expect((await full.device.request(`/api/roles/${superadmin.id}`, taking)).body).toEqual(
      lastOne,
    );
    expect(await kit.row(kit.adminId)).toMatchObject({ active: true, version });
    expect(kit.audited('users.rejected').at(-1)?.data).toMatchObject({ reason: 'last-superadmin' });
    await kit.server.close();
  });

  it('Zócalo 02 · E74: con dos que ya entraron, nadie se lo saca a sí mismo; se lo saca la otra', async () => {
    const kit = await createRolesKit();
    const { superadmin, admin } = await setUp(kit);
    const other = await kit.person([superadmin.id, admin.id]);
    expect((await kit.setRoles(kit.adminId, [admin.id])).body).toEqual({
      error: 'self',
      permission: superadminOnly[0],
    });
    expect((await kit.setRoles(kit.adminId, [admin.id], other.device)).status).toBe(200);
    expect((await kit.row(kit.adminId)).roleIds).toEqual([admin.id]);
    await kit.server.close();
  });

  it('Zócalo 02 · E75: quien nunca entró no cuenta', async () => {
    const kit = await createRolesKit();
    const { superadmin, admin, full } = await setUp(kit);
    await kit.person([superadmin.id, admin.id], { signIn: false });
    const { version } = await kit.row(kit.adminId);
    const down = await full.device.request(`/api/users/${kit.adminId}/deactivate`, { version });
    expect(down.body).toEqual({ error: 'last-superadmin' });
    await kit.server.close();
  });
});

describe('el único Superadministrador activo (Zócalo 02 · R7.11)', () => {
  it('02 · E95 (la parte del servidor): la lista lo marca; nadie lo da de baja ni le corta sesiones o celulares, tampoco él mismo se da de baja', async () => {
    const kit = await createRolesKit();
    const { superadmin, admin } = await setUp(kit);
    const sole = async (device = kit.admin) =>
      Object.fromEntries(
        (await device.request('/api/users')).body.people.map(
          (one: { id: string; soleSuperadmin: boolean }) => [one.id, one.soleSuperadmin],
        ),
      );
    const boss = await kit.person([admin.id]);
    expect((await sole(boss.device))[kit.adminId]).toBe(true);
    expect((await sole())[boss.id]).toBe(false);
    const { version } = await kit.row(kit.adminId);
    const tries = [
      [`/api/users/${kit.adminId}/deactivate`, { version }],
      [`/api/users/${kit.adminId}/sessions/close`, {}],
      [`/api/users/${kit.adminId}/phones/${crypto.randomUUID()}/cut`, { from: 'card' }],
    ] as const;
    for (const [path, body] of tries)
      expect((await boss.device.request(path, body)).body).toEqual({ error: 'outranked' });
    const self = await kit.admin.request(`/api/users/${kit.adminId}/deactivate`, { version });
    expect(self.body).toEqual({ error: 'self' });
    // Con otro que ya entró, ninguno es el único; quien nunca entró no cuenta (R7.15).
    await kit.person([superadmin.id], { signIn: false });
    expect((await sole())[kit.adminId]).toBe(true);
    const other = await kit.person([superadmin.id]);
    const now = await sole();
    expect([now[kit.adminId], now[other.id]]).toEqual([false, false]);
    await kit.server.close();
  });
});
