// El único Superadministrador activo y sus propias sesiones y huellas desde Usuarios (02 · R7.11,
// R5.7): desde su tarjeta nadie se las corta, tampoco él mismo; un celular robado sí se corta con
// «Se perdió un celular».
import { refusals } from '@ferrebress/shared/audit-log/users';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { testConfig } from '../../../testing/config.ts';
import { createAuthenticator } from '../../../testing/sign-in/authenticator.ts';
import { androidPhone } from '../../../testing/sign-in/offline-kit.ts';
import { createDevice } from '../../../testing/sign-in/sign-in-server.ts';
import { createRolesKit, type RolesKit } from '../../../testing/users/roles-kit.ts';

const admin = { sub: 'sub-admin', email: 'admin@example.com' };

describe('el único Superadministrador activo, desde Usuarios', () => {
  let kit: RolesKit;
  beforeAll(async () => {
    kit = await createRolesKit();
  });
  afterAll(() => kit.server.close());

  // Su celular con huella y otra computadora, los dos con la sesión abierta.
  async function hisDevices() {
    const phone = createDevice(kit.server, { userAgent: androidPhone, ip: '181.3.0.1' });
    await phone.signInWithGoogle(admin);
    const authenticator = createAuthenticator(testConfig.PUBLIC_ORIGIN);
    const options = await phone.request('/api/passkeys/options', {});
    await phone.request('/api/passkeys', { response: authenticator.create(options.body) });
    const computer = createDevice(kit.server, { ip: '181.3.0.2' });
    await computer.signInWithGoogle(admin);
    return { phone, computer };
  }
  const card = async () => (await kit.admin.request(`/api/users/${kit.adminId}/access`)).body;

  it('users-E105: desde su tarjeta no se cierra sus sesiones ni se quita la huella; con «Se perdió un celular» corta su celular', async () => {
    const { phone, computer } = await hisDevices();
    const before = await card();
    expect(before.sessions).toHaveLength(2);
    expect(before.phones).toHaveLength(1);
    const [session] = before.sessions;
    const [mine] = before.phones;
    for (const [path, body] of [
      [`/api/users/${kit.adminId}/sessions/close`, {}],
      [`/api/users/${kit.adminId}/sessions/${session.id}/close`, {}],
      [`/api/users/${kit.adminId}/phones/${mine.id}/cut`, { from: 'card' }],
    ] as const)
      expect(await kit.admin.request(path, body)).toMatchObject({
        status: 409,
        body: { error: 'sole-superadmin' },
      });
    expect(await card()).toEqual(before);
    expect(kit.audited('users.rejected').at(-1)).toMatchObject({
      targets: [{ kind: 'person', id: kit.adminId }],
      data: { reason: 'sole-superadmin' },
    });
    expect(refusals['sole-superadmin']).toBe('es el único Superadministrador activo');
    // Un celular robado siempre se corta, aunque no haya otro Superadministrador (R5.7).
    const lost = (await kit.admin.request('/api/lost-phones')).body.people;
    const his = lost.find((one: { userId: string }) => one.userId === kit.adminId);
    const robbed = his.phones.find((one: { passkey: boolean }) => one.passkey);
    const cut = await kit.admin.request(`/api/users/${kit.adminId}/phones/${robbed.id}/cut`, {
      from: 'lost',
    });
    expect(cut.body).toEqual({ sessions: 1, passkey: true });
    expect((await phone.request('/api/start')).body.person).toBeUndefined();
    expect((await computer.request('/api/start')).body.person).toBeDefined();
  });

  it('users-E105: con otro Superadministrador que ya entró, ya no es el único y se cierra sus sesiones', async () => {
    const roles: { id: string; name: string }[] = (await kit.admin.request('/api/roles')).body
      .roles;
    const superadmin = roles.find((one) => one.name === 'Superadministrador') as { id: string };
    await kit.person([superadmin.id]);
    const { computer } = await hisDevices();
    const closed = await kit.admin.request(`/api/users/${kit.adminId}/sessions/close`, {});
    expect(closed.body.closed).toBeGreaterThanOrEqual(2);
    expect((await computer.request('/api/start')).body.person).toBeUndefined();
  });
});
