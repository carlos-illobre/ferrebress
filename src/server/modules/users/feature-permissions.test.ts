import { fixedRoles } from '@ferrebress/shared/assembly/roles';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';

describe('los permisos que reemplazan a «Usuarios completo» (02 · R9.2; diseño de 02, § 25.4)', () => {
  let kit: RolesKit;
  beforeAll(async () => {
    kit = await createRolesKit();
  });
  afterAll(() => kit.server.close());

  it('users-E86 (la parte del servidor): sin «Ver las personas», quién tiene un permiso no viaja; con él, sí', async () => {
    const seller = await kit.person([await kit.role('Atiende', ['offline.work'])]);
    expect(
      (await seller.device.request('/api/permissions/business-overview.view/holders')).body,
    ).toEqual({ error: 'forbidden', permission: 'users.view' });
    // La sesión sigue (R7.6).
    expect((await seller.device.request('/api/start')).body.person.userId).toBe(seller.id);
    const viewer = await kit.person([await kit.role('Mira personas', ['users.view'])]);
    const holders = await viewer.device.request('/api/permissions/business-overview.view/holders');
    expect(holders.status).toBe(200);
    expect(holders.body.roles.map((role: { name: string }) => role.name)).toEqual([
      'Superadministrador',
      'Administrador',
    ]);
  });

  it('users-Zócalo-E85: sin «Cortar sesiones y huellas», ni las sesiones ni los celulares de otra persona viajan, tampoco su cuenta en la lista', async () => {
    const viewer = await kit.person([await kit.role('Solo ve', ['users.view'])]);
    expect((await viewer.device.request(`/api/users/${kit.adminId}/access`)).body).toEqual({
      error: 'forbidden',
      permission: 'users.cut',
    });
    const { people } = (await viewer.device.request('/api/users')).body;
    const admin = people.find((one: { id: string }) => one.id === kit.adminId);
    expect(admin).toMatchObject({ email: 'admin@example.com', roleIds: expect.any(Array) });
    expect(admin.lastSignInAt).not.toBeNull();
    for (const one of people) {
      expect(one).not.toHaveProperty('sessions');
      expect(one).not.toHaveProperty('phones');
    }
    const cutter = await kit.person([await kit.role('Corta', ['users.cut'])]);
    expect((await cutter.device.request(`/api/users/${kit.adminId}/access`)).status).toBe(200);
    const seen = (await cutter.device.request('/api/users')).body.people;
    expect(seen.find((one: { id: string }) => one.id === kit.adminId)).toMatchObject({
      sessions: 1,
      phones: 0,
    });
  });

  it('las consultas de la lista: sin «Cortar sesiones y huellas» no se cuentan sesiones ni celulares (§ 22)', async () => {
    const viewer = await kit.person([await kit.role('Lista', ['users.view'])]);
    const cutter = await kit.person([await kit.role('Lista y corta', ['users.cut'])]);
    const count = (device: typeof viewer.device) =>
      kit.server.countQueries(async () => {
        expect((await device.request('/api/users')).status).toBe(200);
      });
    // Sus permisos, ya en memoria.
    await Promise.all([count(viewer.device), count(cutter.device)]);
    // La lista, las personas de R7.11 y los roles; con el permiso, las sesiones y los celulares.
    expect(await count(viewer.device)).toBe(3);
    expect(await count(cutter.device)).toBe(5);
  });

  it('users-E87: con «Administrar roles», se le cambian los permisos a Vendedor', async () => {
    const roles = await kit.person([await kit.role('Arma roles', ['roles.manage'])]);
    // El rol fijo de clave `seller`, por el nombre con que lo crea el arranque.
    const name = fixedRoles.find((role) => role.key === 'seller')?.name;
    const seller = (await roles.device.request('/api/roles')).body.roles.find(
      (role: { name: string }) => role.name === name,
    );
    expect(seller).toMatchObject({ system: true });
    const changed = await roles.device.request(`/api/roles/${seller.id}`, {
      version: seller.version,
      permissions: seller.permissions.filter((id: string) => id !== 'sales.returns'),
    });
    expect(changed.status).toBe(200);
    expect(changed.body.role.permissions).not.toContain('sales.returns');
  });
});
