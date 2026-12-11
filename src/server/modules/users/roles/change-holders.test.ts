// Quién puede cambiar los ajustes, para la línea de arriba de Administración (06 · R1.2): los nombres de
// los roles los ve cualquiera con sesión, la excepción a 02 · R9.2; los de las personas y quién lo da
// siguen pidiendo «Ver las personas» (`holders`).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDevice } from '../../../testing/sign-in/sign-in-server.ts';
import { createRolesKit, type RolesKit } from '../../../testing/users/roles-kit.ts';

describe('los roles que cambian los ajustes (06 · R1.2; 02 · R9.2)', () => {
  let kit: RolesKit;
  beforeAll(async () => {
    kit = await createRolesKit();
  });
  afterAll(() => kit.server.close());

  const rejections = () =>
    kit.server.platform.audit.read(2026).filter((event) => event.type.endsWith('.rejected')).length;

  it('06 · E113: sin «Cambiar los ajustes» ni «Ver las personas», los nombres de los roles, sin personas y sin rechazo anotado', async () => {
    const seller = await kit.person([await kit.role('Atiende', ['offline.work'])]);
    const before = rejections();
    const reply = await seller.device.request('/api/permissions/settings.change/roles');
    expect(reply.status).toBe(200);
    // Solo los nombres de los roles: ni personas, ni correos, ni quién lo da.
    expect(reply.body).toEqual({ roles: ['Superadministrador', 'Administrador'] });
    expect(rejections()).toBe(before);
  });

  it('los nombres de las personas siguen pidiendo «Ver las personas»', async () => {
    const seller = await kit.person([await kit.role('Solo atiende', ['offline.work'])]);
    expect((await seller.device.request('/api/permissions/settings.change/holders')).body).toEqual({
      error: 'forbidden',
      permission: 'users.view',
    });
  });

  it('sin sesión, 401', async () => {
    expect(
      (await createDevice(kit.server).request('/api/permissions/settings.change/roles')).status,
    ).toBe(401);
  });
});
