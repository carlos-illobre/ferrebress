import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDevice } from '../../../testing/sign-in/sign-in-server.ts';
import { createRolesKit, type RolesKit } from '../../../testing/users/roles-kit.ts';

describe('la ruta que pide solo la sesión (Zócalo 02 · R7.8)', () => {
  let kit: RolesKit;
  beforeAll(async () => {
    kit = await createRolesKit();
  });
  afterAll(() => kit.server.close());

  it('con sesión contesta sin pedir ningún permiso, y la cabecera trae la huella de los permisos de ahora', async () => {
    const none = await kit.person([await kit.role('Solo sin conexión', ['offline.work'])]);
    const reply = await none.device.request('/api/session');
    expect(reply.status).toBe(200);
    expect(reply.header).toMatch(/; p=[0-9a-z]+/);
  });

  it('sin sesión, 401', async () => {
    expect((await createDevice(kit.server).request('/api/session')).status).toBe(401);
  });
});
