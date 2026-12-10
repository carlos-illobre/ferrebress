import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createSignInServer, type SignInServer } from '../../testing/sign-in/sign-in-server.ts';

describe('isActive: si una persona sigue activa (para no abrir los enlaces de una dada de baja)', () => {
  let server: SignInServer;
  let juan: string;
  let adminId: string;

  beforeAll(async () => {
    server = await createSignInServer();
    const admin = await server.users.matchGoogle('sub-admin', 'admin@example.com', 'Ana');
    if (admin.kind !== 'found') throw new Error('sin primer Administrador');
    adminId = admin.user.id;
    const added = (await server.people.authorize(admin.user.id, 'juan@example.com', null, [])) as {
      user: { id: string };
    };
    juan = added.user.id;
  });
  afterAll(() => server.close());

  it('activa, sí; con la persona en memoria, sin consultas', async () => {
    expect(await server.users.isActive(juan)).toBe(true);
    expect(await server.countQueries(() => server.users.isActive(juan))).toBe(0);
  });

  it('dada de baja, no; dada de alta otra vez, sí (lo recordado se olvida al confirmar)', async () => {
    await server.deactivate(juan);
    expect(await server.users.isActive(juan)).toBe(false);
    expect(await server.countQueries(() => server.users.isActive(juan))).toBe(0);
    const { version } = (await server.users.findById(juan)) as { version: number };
    await server.people.activate(adminId, juan, version);
    expect(await server.users.isActive(juan)).toBe(true);
  });

  it('alguien que no existe no está activo', async () => {
    expect(await server.users.isActive('00000000-0000-7000-8000-0000000000ff')).toBe(false);
  });
});
