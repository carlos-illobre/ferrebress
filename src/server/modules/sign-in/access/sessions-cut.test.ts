import { sql } from 'kysely';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { ServerEvents } from '../../../platform/events.ts';
import { createOfflineKit } from '../../../testing/sign-in/offline-kit.ts';
import { createDevice } from '../../../testing/sign-in/sign-in-server.ts';

type Kit = Awaited<ReturnType<typeof createOfflineKit>>;
type Cut = ServerEvents['user.sessions-cut'];

describe('02 · R5.4: «Cerrar todas» y «Se perdió un celular» avisan que se cortaron las sesiones, desde Usuarios y desde Configuración', () => {
  let kit: Kit;
  let admin: ReturnType<typeof createDevice>;
  // Lo que vio quien escucha: dentro de la transacción y, aparte, después de confirmarla.
  const heard: Cut[] = [];
  const confirmed: { cut: Cut; openAfter: number }[] = [];

  const openSessions = async (userId: string) =>
    Number(
      (
        await sql<{ n: string }>`select count(*) as n from sign_in.sessions
          where user_id = ${userId} and closed_at is null`.execute(kit.server.platform.db)
      ).rows[0]?.n,
    );

  beforeAll(async () => {
    kit = await createOfflineKit();
    admin = createDevice(kit.server);
    await admin.signInWithGoogle({ sub: 'sub-admin', email: 'admin@example.com' });
    kit.server.platform.events.on('user.sessions-cut', async (cut) => {
      heard.push(cut);
      return async () => {
        confirmed.push({ cut, openAfter: await openSessions(cut.userId) });
      };
    });
  });
  beforeEach(() => {
    heard.length = 0;
    confirmed.length = 0;
  });

  const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

  it('«Cerrar todas» desde Usuarios: sale una vez y, al confirmarse, ya no queda ninguna abierta', async () => {
    const linked = await kit.linkedPhone();
    await createDevice(kit.server, { ip: '181.7.7.1' }).signInWithGoogle(linked.claims);
    const all = await admin.request(`/api/users/${linked.userId}/sessions/close`, {});
    expect(all.body).toEqual({ closed: 2 });
    await settle();
    expect(heard).toEqual([{ userId: linked.userId, how: 'all-sessions' }]);
    expect(confirmed).toEqual([
      { cut: { userId: linked.userId, how: 'all-sessions' }, openAfter: 0 },
    ]);
  });

  it('«Cerrar todas» sin ninguna abierta sale igual: corta las IA conectadas aunque no haya sesiones', async () => {
    const linked = await kit.linkedPhone();
    await admin.request(`/api/users/${linked.userId}/sessions/close`, {});
    heard.length = 0;
    expect((await admin.request(`/api/users/${linked.userId}/sessions/close`, {})).body).toEqual({
      closed: 0,
    });
    expect(heard).toEqual([{ userId: linked.userId, how: 'all-sessions' }]);
  });

  it('«Se perdió un celular»: sale una vez, después de confirmar', async () => {
    const linked = await kit.linkedPhone();
    const [phone] = (await admin.request(`/api/users/${linked.userId}/access`)).body.phones;
    const cut = await admin.request(`/api/users/${linked.userId}/phones/${phone.id}/cut`, {
      from: 'lost',
    });
    expect(cut.body).toEqual({ sessions: 1, passkey: true });
    await settle();
    expect(heard).toEqual([{ userId: linked.userId, how: 'lost-phone' }]);
    expect(confirmed).toEqual([
      { cut: { userId: linked.userId, how: 'lost-phone' }, openAfter: 0 },
    ]);
  });

  it('«Cerrar» una sola sesión y «Quitar» desde la tarjeta no lo publican', async () => {
    const linked = await kit.linkedPhone();
    await createDevice(kit.server, { ip: '181.7.7.2' }).signInWithGoogle(linked.claims);
    const [first] = (await admin.request(`/api/users/${linked.userId}/access`)).body.sessions;
    await admin.request(`/api/users/${linked.userId}/sessions/${first.id}/close`, {});
    const [phone] = (await admin.request(`/api/users/${linked.userId}/access`)).body.phones;
    await admin.request(`/api/users/${linked.userId}/phones/${phone.id}/cut`, { from: 'card' });
    expect(heard).toEqual([]);
  });

  it('users-E103: «Cerrar todas» desde la propia Configuración también lo publica', async () => {
    const linked = await kit.linkedPhone();
    const computer = createDevice(kit.server, { ip: '181.7.7.3' });
    await computer.signInWithGoogle(linked.claims);
    expect((await computer.request('/api/me/sessions/close', {})).body).toEqual({ closed: 1 });
    await settle();
    expect(heard).toEqual([{ userId: linked.userId, how: 'all-sessions' }]);
    expect(confirmed).toEqual([
      { cut: { userId: linked.userId, how: 'all-sessions' }, openAfter: 1 },
    ]);
  });

  it('users-E103: «Se me perdió» desde la propia Configuración también lo publica; «Quitar», no', async () => {
    const linked = await kit.linkedPhone();
    const computer = createDevice(kit.server, { ip: '181.7.7.4' });
    await computer.signInWithGoogle(linked.claims);
    const [phone] = (await computer.request('/api/me/devices')).body.others;
    const cut = await computer.request(`/api/me/devices/${phone.key}/cut`, { how: 'lost' });
    expect(cut.body).toEqual({ sessions: 1, passkey: true });
    await settle();
    expect(heard).toEqual([{ userId: linked.userId, how: 'lost-phone' }]);
    heard.length = 0;
    const again = await kit.linkedPhone();
    const office = createDevice(kit.server, { ip: '181.7.7.5' });
    await office.signInWithGoogle(again.claims);
    const [other] = (await office.request('/api/me/devices')).body.others;
    await office.request(`/api/me/devices/${other.key}/cut`, { how: 'remove' });
    expect(heard).toEqual([]);
  });

  it('un pedido rechazado no lo publica', async () => {
    const linked = await kit.linkedPhone();
    const [phone] = (await admin.request(`/api/users/${linked.userId}/access`)).body.phones;
    // Desde el mismo celular, como perdido: se rechaza (`self`).
    expect(
      (
        await linked.phone.request(`/api/users/${linked.userId}/phones/${phone.id}/cut`, {
          from: 'lost',
        })
      ).status,
    ).not.toBe(200);
    expect(heard).toEqual([]);
  });
});
