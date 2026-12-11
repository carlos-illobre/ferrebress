// Cuántas consultas a la base hace cada ruta de Usuarios (diseño de 02, § 4), con la sesión del
// pedido ya en memoria: que no aparezca una de más, ni una dentro de un bucle por persona.
import { sql } from 'kysely';
import { beforeAll, describe, expect, it } from 'vitest';
import { createOfflineKit } from '../../testing/sign-in/offline-kit.ts';
import { createDevice } from '../../testing/sign-in/sign-in-server.ts';

type Kit = Awaited<ReturnType<typeof createOfflineKit>>;

describe('las consultas de cada ruta de Usuarios', () => {
  let kit: Kit;
  let admin: ReturnType<typeof createDevice>;
  const count = (path: string, body?: unknown) =>
    kit.server.countQueries(async () => {
      const reply = await admin.request(path, body);
      expect(reply.status).toBe(200);
    });

  beforeAll(async () => {
    kit = await createOfflineKit();
    admin = createDevice(kit.server);
    await admin.signInWithGoogle({ sub: 'sub-admin', email: 'admin@example.com' });
    await admin.request('/api/start');
    // Sus permisos, ya en memoria (diseño de 02, § 17).
    await admin.request('/api/users');
  });

  it('el paso de permisos: cero consultas con la persona en memoria; una, roles y permisos juntos, si no (§ 22)', async () => {
    const { permissions } = kit.server.platform;
    const { userId } = (await admin.request('/api/start')).body.person;
    expect(await kit.server.countQueries(() => permissions.of(userId))).toBe(0);
    const roles = [(await admin.request('/api/users')).body.roles[0].id];
    const { person } = (await admin.request('/api/users', { email: 'paso@example.com', roles }))
      .body;
    expect(await kit.server.countQueries(() => permissions.of(person.id))).toBe(1);
    expect(await kit.server.countQueries(() => permissions.of(person.id))).toBe(0);
  });

  it('las de las personas', async () => {
    for (let i = 0; i < 3; i++) await kit.linkedPhone();
    const counts: Record<string, number> = {};
    counts.list = await count('/api/users');
    const roles = [(await admin.request('/api/users')).body.roles[0].id];
    const person = (await admin.request('/api/users', { email: 'nueva@example.com', roles })).body
      .person;
    counts.authorize = await count('/api/users', { email: 'otra@example.com', roles });
    counts.rename = await count(`/api/users/${person.id}`, { version: 1, name: 'Nueva' });
    counts.email = await count(`/api/users/${person.id}`, { version: 2, email: 'n@example.com' });
    counts.deactivate = await count(`/api/users/${person.id}/deactivate`, { version: 3 });
    counts.activate = await count(`/api/users/${person.id}/activate`, { version: 4 });
    counts.remove = await count(`/api/users/${person.id}/delete`, { version: 5 });
    // Las escrituras con aviso abren una transacción: el comienzo y la confirmación cuentan.
    // La lista, el correo, la baja, el alta y borrar suman la de R7.11: los permisos de las personas.
    // El alta avisa que cambiaron sus permisos, en una transacción (comienzo y confirmación). La baja
    // busca además los vínculos de la persona para terminarlos (03 · R2.3). Autorizar corre bajo el
    // bloqueo de § 19 (comienzo, bloqueo y conteo, conteo y confirmación) y mira lo cerrado (users.md
    // § 25.5): los permisos de los roles y, como da el Superadministrador, los de quien lo pide.
    expect(counts).toEqual({
      list: 5,
      authorize: 7,
      rename: 3,
      email: 2,
      deactivate: 9,
      activate: 4,
      remove: 2,
    });
  });

  it('las de las sesiones y los celulares', async () => {
    const linked = await kit.linkedPhone();
    const counts: Record<string, number> = {};
    counts.access = await count(`/api/users/${linked.userId}/access`);
    counts.lost = await count('/api/lost-phones');
    // Los nombres ya están en memoria.
    counts.lostAgain = await count('/api/lost-phones');
    const { sessions, phones } = (await admin.request(`/api/users/${linked.userId}/access`)).body;
    counts.cut = await count(`/api/users/${linked.userId}/phones/${phones[0].id}/cut`, {
      from: 'card',
    });
    counts.close = await count(`/api/users/${linked.userId}/sessions/${sessions[0].id}/close`, {});
    counts.closeAll = await count(`/api/users/${linked.userId}/sessions/close`, {});
    // Cortar y «Se perdió un celular» suman la de R7.11: los permisos de esas personas. Cerrar y
    // cortar van en una transacción con su aviso (diseño de 03, § 11.1): suman su comienzo y su fin; y
    // cortar, la búsqueda de los vínculos de ese celular (03 · R2.3).
    expect(counts).toEqual({ access: 2, lost: 4, lostAgain: 3, cut: 7, close: 5, closeAll: 4 });
  });

  it('las de los roles', async () => {
    const counts: Record<string, number> = {};
    counts.list = await count('/api/roles');
    const body = { name: 'Medido', permissions: ['users.view'] };
    let created = '';
    counts.create = await kit.server.countQueries(async () => {
      created = (await admin.request('/api/roles', body)).body.role.id;
    });
    counts.change = await count(`/api/roles/${created}`, {
      version: 1,
      permissions: ['users.cut'],
    });
    const { userId } = await kit.linkedPhone();
    const roles = [created];
    counts.setRoles = await count(`/api/users/${userId}/roles`, { version: 1, roles });
    const system = (await admin.request('/api/users')).body.roles[0].id;
    await admin.request(`/api/users/${userId}/roles`, { version: 2, roles: [system] });
    counts.remove = await count(`/api/roles/${created}/delete`, { version: 2 });
    counts.holders = await count('/api/permissions/roles.manage/holders');
    // Bajo el bloqueo de § 19: el comienzo, el bloqueo con el primer conteo, el segundo conteo y la
    // confirmación, más lo propio de cada cambio. Dar roles a una persona lee además sus permisos, por
    // lo cerrado (users.md § 25.5).
    expect(counts).toEqual({
      list: 2,
      create: 8,
      change: 11,
      setRoles: 13,
      remove: 7,
      holders: 4,
    });
  });

  it('las de guardar un rol con sus personas: cuatro más, sean una o cincuenta (diseño de 02, § 18)', async () => {
    // Cargadas directo en la base: por la API, cincuenta pasarían el límite de cambios por minuto.
    const system = (await admin.request('/api/users')).body.roles[0].id;
    const people = async (n: number) => {
      const ids = Array.from({ length: n }, () => crypto.randomUUID());
      await sql`insert into users.users (id, email)
        select id, id || '@example.com' from unnest(${ids}::uuid[]) as id`.execute(
        kit.server.platform.db,
      );
      await sql`insert into users.user_roles (user_id, role_id)
        select id, ${system}::uuid from unnest(${ids}::uuid[]) as id`.execute(
        kit.server.platform.db,
      );
      return ids;
    };
    const counts: Record<string, number> = {};
    for (const n of [1, 50]) {
      const give = await people(n);
      // El cambio anterior borró los permisos en memoria: se vuelven a leer antes de contar.
      await admin.request('/api/roles');
      let created = '';
      counts[`create${n}`] = await kit.server.countQueries(async () => {
        const reply = await admin.request('/api/roles', {
          name: `Con ${n}`,
          permissions: ['users.view'],
          give,
        });
        created = reply.body.role.id;
      });
      counts[`change${n}`] = await count(`/api/roles/${created}`, {
        version: 1,
        name: `Con ${n}, cambiado`,
        permissions: ['users.cut'],
        take: give,
      });
    }
    expect(counts).toEqual({ create1: 12, change1: 15, create50: 12, change50: 15 });
  });
});
