import { catalog } from '@ferrebress/shared/assembly/permissions';
import { fixedRoles } from '@ferrebress/shared/assembly/roles';
import { can } from '@ferrebress/shared/contracts/can';
import { sql } from 'kysely';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRolesKit, type RolesKit } from '../../../testing/users/roles-kit.ts';
import { bootRoles } from './boot.ts';

const registries = { catalog, fixedRoles };
const superadminOnly = catalog.permissions.filter((one) => one.superadmin).map((one) => one.id);

describe('el arranque de los roles fijos en una instalación nueva (users.md § 25.3)', () => {
  let kit: RolesKit;
  let roles: { id: string; name: string; system: boolean; permissions: string[] }[];
  const roleId = (name: string) => roles.find((one) => one.name === name)?.id as string;
  const permissionsOf = async (device: RolesKit['admin']) =>
    (await device.request('/api/start')).body.person.permissions as string[];
  beforeAll(async () => {
    kit = await createRolesKit();
    roles = (await kit.admin.request('/api/roles')).body.roles;
  });
  afterAll(() => kit.server.close());

  it('02 · E82: un Superadministrador que autoriza a alguien elige entre Superadministrador, Administrador y Vendedor, uno o más', async () => {
    expect(roles.map((one) => [one.name, one.system])).toEqual([
      ['Superadministrador', true],
      ['Administrador', true],
      ['Vendedor', true],
    ]);
    expect((await kit.row(kit.adminId)).roleIds.sort()).toEqual(
      [roleId('Superadministrador'), roleId('Administrador')].sort(),
    );
    const both = [roleId('Administrador'), roleId('Vendedor')].sort();
    const someone = await kit.person(both);
    expect((await kit.row(someone.id)).roleIds.sort()).toEqual(both);
  });

  it('el Superadministrador tiene todo; el Administrador, todo salvo lo del Superadministrador', () => {
    const all = catalog.permissions.map((one) => one.id).sort();
    expect(roles[0]?.permissions).toEqual(all);
    expect(roles[1]?.permissions).toEqual(all.filter((id) => !superadminOnly.includes(id)));
  });

  it('02 · E84: con solo Vendedor vende, también en cuenta corriente, ve las ventas del día, devuelve, cobra cuentas, anota retiros, gastos e ingresos y cierra la caja; no ve costos ni la ganancia y no cambia ajustes', async () => {
    const seller = await kit.person([roleId('Vendedor')]);
    const person = { permissions: await permissionsOf(seller.device) };
    for (const id of [
      'sales.sell',
      'sales.on-account',
      'sales.today',
      'sales.returns',
      'customers.collect',
      'business-overview.cash-move',
      'business-overview.close-register',
    ] as const)
      expect(can(person, id)).toBe(true);
    for (const id of ['price-lists.costs', 'business-overview.profit', 'settings.change'] as const)
      expect(can(person, id)).toBe(false);
    expect(person.permissions).toHaveLength(7);
  });

  it('02 · E101: con solo Vendedor no se anula una venta del día', async () => {
    const seller = await kit.person([roleId('Vendedor')]);
    expect(can({ permissions: await permissionsOf(seller.device) }, 'sales.void-today')).toBe(
      false,
    );
  });

  it('02 · E88: «Contar stock» y «Conteos» los tienen Administrador y Superadministrador, y Vendedor no', () => {
    const counting = ['stock-counts.count', 'stock-counts.use'];
    const has = (name: string) =>
      counting.every((id) => roles.find((one) => one.name === name)?.permissions.includes(id));
    expect([has('Superadministrador'), has('Administrador'), has('Vendedor')]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('correr el arranque dos veces no cambia nada', async () => {
    const lines = kit.server.platform.audit.read(2026).length;
    await bootRoles(kit.server.platform, registries);
    await bootRoles(kit.server.platform, registries);
    expect((await kit.admin.request('/api/roles')).body.roles).toEqual(roles);
    expect(kit.server.platform.audit.read(2026)).toHaveLength(lines);
  });

  it('un permiso nuevo va al Superadministrador y al Administrador, no a Vendedor, y queda anotado por el sistema', async () => {
    const { db } = kit.server.platform;
    await sql`delete from users.known_permissions where permission in ('stock.adjust', 'ai.key')`.execute(
      db,
    );
    await sql`delete from users.role_permissions where permission in ('stock.adjust', 'ai.key')`.execute(
      db,
    );
    const before = kit.audited('role.permissions-added').length;
    await bootRoles(kit.server.platform, registries);
    const now = await rolePermissions(kit);
    expect(['Superadministrador', 'Administrador', 'Vendedor'].map((name) => now(name))).toEqual([
      expect.arrayContaining(['ai.key', 'stock.adjust']),
      expect.not.arrayContaining(['ai.key']),
      expect.not.arrayContaining(['stock.adjust']),
    ]);
    expect(now('Administrador')).toContain('stock.adjust');
    expect(
      kit
        .audited('role.permissions-added')
        .slice(before)
        .map((one) => ({ actor: one.actor, data: one.data })),
    ).toEqual([{ actor: { kind: 'system' }, data: { permissions: ['ai.key', 'stock.adjust'] } }]);
  });

  it('lo incluido se suma y lo del Superadministrador se saca de otro rol, con su línea por el sistema', async () => {
    const { db } = kit.server.platform;
    const seller = roleId('Vendedor');
    const superadmin = roleId('Superadministrador');
    await sql`insert into users.role_permissions (role_id, permission)
      values (${seller}, 'ai.key'), (${seller}, 'business-overview.profit')`.execute(db);
    await sql`delete from users.role_permissions
      where role_id = ${superadmin} and permission = 'sales.arca-certificate'`.execute(db);
    // Un rol del negocio que solo tenía uno del Superadministrador queda sin permisos.
    const onlyKey = await kit.role('Solo la clave', ['users.view']);
    await sql`update users.role_permissions set permission = 'ai.key'
      where role_id = ${onlyKey}`.execute(db);
    const before = kit.audited('role.changed').length;
    await bootRoles(kit.server.platform, registries);
    const now = await rolePermissions(kit);
    expect(now('Vendedor')).not.toContain('ai.key');
    expect(now('Vendedor')).toEqual(
      expect.arrayContaining(['business-overview.view', 'price-lists.costs', 'purchases.debt']),
    );
    expect(now('Superadministrador')).toContain('sales.arca-certificate');
    expect(now('Solo la clave')).toEqual([]);
    expect(
      kit
        .audited('role.changed')
        .slice(before)
        .map((one) => [one.actor, one.targets?.[0]?.name]),
    ).toEqual([
      [{ kind: 'system' }, 'Superadministrador'],
      [{ kind: 'system' }, 'Vendedor'],
      [{ kind: 'system' }, 'Solo la clave'],
    ]);
  });

  it('un rol fijo que falta se vuelve a crear; uno del negocio con su nombre queda como «(anterior)»', async () => {
    const { db } = kit.server.platform;
    await sql`delete from users.user_roles where role_id = ${roleId('Vendedor')}`.execute(db);
    await sql`delete from users.roles where key = 'seller'`.execute(db);
    const theirs = await kit.role('Vendedor', ['users.view']);
    await bootRoles(kit.server.platform, registries);
    const now = (await kit.admin.request('/api/roles')).body.roles as typeof roles;
    expect(now.map((one) => [one.name, one.system])).toEqual([
      ['Superadministrador', true],
      ['Administrador', true],
      ['Vendedor', true],
      ['Solo la clave', false],
      ['Vendedor (anterior)', false],
    ]);
    expect(now.find((one) => one.id === theirs)?.permissions).toEqual(['users.view']);
    expect(kit.audited('role.created').at(-1)).toMatchObject({
      actor: { kind: 'system' },
      targets: [{ kind: 'role', name: 'Vendedor' }],
    });
  });
});

const rolePermissions = async (kit: RolesKit) => {
  const now = (await kit.admin.request('/api/roles')).body.roles as {
    name: string;
    permissions: string[];
  }[];
  return (name: string) => now.find((one) => one.name === name)?.permissions ?? [];
};
