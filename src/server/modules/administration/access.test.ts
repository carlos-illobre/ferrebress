// Quién ve y quién cambia cada ajuste (Zócalo 06 · R23; 06 · R23; diseño de 06, § 13.3 y § 13.6): el
// servidor no manda lo que la persona no ve, un ajuste que no ve no existe para ella, y lo que no se ve
// vale igual.
import { gzipSync } from 'node:zlib';
import { settingKeys, settingList } from '@ferrebress/shared/contracts/administration';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRolesKit, minutes, type RolesKit } from '../../testing/users/roles-kit.ts';
import { shownTo } from './rules.ts';

const simpleKeys = settingKeys.filter((key) => settingList[key].edition === 'simple');

describe('lo que ve cada uno en Administración', () => {
  let kit: RolesKit;
  // Un Administrador sin «Administración completa»: cambia los ajustes de la versión simplificada.
  let manager: string;
  let full: string;

  beforeAll(async () => {
    kit = await createRolesKit();
    manager = await kit.role('Encargado', ['settings.change', 'anomalies.review']);
    full = await kit.role('Completa', ['administration.full']);
  });
  afterAll(() => kit.server.close());

  const settingsOf = async (device: { request: RolesKit['admin']['request'] }) =>
    (await device.request('/api/administration')).body.settings;
  const save = (key: string, body: object, device = kit.admin) =>
    device.request(`/api/administration/settings/${key}`, body);

  it('Zócalo 06 · E100 y 06 · E100: sin «Administración completa» ve solo la versión simplificada', async () => {
    const { device } = await kit.person([manager]);
    const response = (await device.request('/api/administration')).body;
    expect(Object.keys(response.settings).sort()).toEqual([...simpleKeys].sort());
    expect(simpleKeys).toEqual(
      expect.arrayContaining(['roundingStep', 'quickMargins', 'business']),
    );
    expect(response.businessTimeZone).toBe('America/Argentina/Buenos_Aires');
    // Con el permiso, todos.
    expect(Object.keys(await settingsOf(kit.admin)).sort()).toEqual([...settingKeys].sort());
  });

  it('sin «Administración completa», un ajuste de la completa no existe: `404`, como una clave inventada', async () => {
    const { id, device } = await kit.person([manager, full]);
    await kit.setRoles(id, [manager]);
    expect(await save('pairingDays', { value: 15, version: 0 }, device)).toMatchObject({
      status: 404,
    });
    expect(kit.server.administration.settings().pairingDays).toBe(30);
  });

  it('06 · E114: pedir cambiar un ajuste que no ve da `404`, como una clave inventada, y queda anotado como rechazado', async () => {
    const { id, device } = await kit.person([manager]);
    const before = kit.audited('administration.rejected').length;
    expect(await save('pairingDays', { value: 15, version: 0 }, device)).toMatchObject({
      status: 404,
      body: { error: 'not-found' },
    });
    expect(kit.audited('administration.rejected').at(-1)).toMatchObject({
      actor: { userId: id },
      data: { reason: 'not-visible' },
    });
    // Insistir no llena Quién hizo qué: una vez por ventana.
    await save('pairingDays', { value: 16, version: 0 }, device);
    expect(kit.audited('administration.rejected')).toHaveLength(before + 1);
    // Una clave que no existe no es un intento sobre un ajuste: no se anota.
    expect((await save('inventada', { value: 1, version: 0 }, device)).status).toBe(404);
    expect(kit.audited('administration.rejected')).toHaveLength(before + 1);
    expect(kit.server.administration.settings().pairingDays).toBe(30);
  });

  it('06 · R23.4: quien ve un ajuste de la completa pero no tiene «Cambiar los ajustes» recibe `403` anotado', async () => {
    // Ve los ajustes (los de la completa piden `administration.full`) pero no los cambia: sin
    // «Cambiar los ajustes», el permiso que falta es ese.
    const { id, device } = await kit.person([full]);
    expect(await save('pairingDays', { value: 15, version: 0 }, device)).toMatchObject({
      status: 403,
      body: { error: 'forbidden', permission: 'settings.change' },
    });
    expect(kit.audited('permission.denied').at(-1)).toMatchObject({
      actor: { userId: id },
      data: { permission: 'settings.change' },
    });
  });

  it('un ajuste de la versión simplificada se cambia sin «Administración completa»', async () => {
    const { device } = await kit.person([manager]);
    expect(
      (await save('quickMargins', { value: [300, 200, 150, 50, 25], version: 0 }, device)).status,
    ).toBe(200);
  });

  it('Zócalo 06 · E101 y 06 · E101: lo que no se ve vale con su valor de arranque', async () => {
    const { device } = await kit.person([manager]);
    expect(await settingsOf(device)).not.toHaveProperty('sessionIdle');
    expect(kit.server.administration.settings().sessionIdle).toBe(60);
    kit.later(minutes(70));
    expect((await device.request('/api/administration')).status).toBe(401);
    await kit.reconfirm();
  });

  it('Zócalo 06 · E107 y 06 · E107: lo cambiado vale sin verse y se vuelve a ver con el permiso', async () => {
    expect((await save('sessionIdle', { value: 30, version: 0 })).status).toBe(200);
    const { id, device } = await kit.person([manager]);
    expect(await settingsOf(device)).not.toHaveProperty('sessionIdle');
    expect(kit.server.administration.settings().sessionIdle).toBe(30);
    kit.later(minutes(40));
    expect((await device.request('/api/administration')).status).toBe(401);
    await kit.reconfirm();
    await kit.setRoles(id, [manager, full]);
    const again = await kit.person([manager, full]);
    expect((await settingsOf(again.device)).sessionIdle).toEqual({ value: 30, version: 1 });
  });

  it('diseño de 06, § 13.7: ver los ajustes no consulta la base', async () => {
    const { device } = await kit.person([manager]);
    // El primer pedido de la sesión trae sus permisos; desde ahí, ninguna consulta.
    await device.request('/api/administration');
    expect(await kit.server.countQueries(() => device.request('/api/administration'))).toBe(0);
  });
});

describe('diseño de 06, § 13.7: con unos 60 ajustes', () => {
  // Como los de verdad: números, listas y algún objeto, con claves del largo de las de hoy.
  const states = Object.fromEntries(
    Array.from({ length: 60 }, (_, at) => [
      `someSettingKey${at}`,
      {
        value:
          at % 10 === 0 ? [300, 200, 100, 50, 25] : at === 7 ? { legalName: 'x'.repeat(40) } : at,
        version: at,
      },
    ]),
  );

  it('se arman en menos de 5 ms y pesan unos 3 KB comprimidos', () => {
    const started = performance.now();
    const shown = shownTo(states, () => true);
    const body = JSON.stringify({
      settings: shown,
      businessTimeZone: 'America/Argentina/Buenos_Aires',
    });
    expect(performance.now() - started).toBeLessThan(5);
    expect(Object.keys(shown)).toHaveLength(60);
    expect(gzipSync(body).byteLength).toBeLessThan(3 * 1024);
  });

  it('lo que no se ve no sale', () => {
    expect(Object.keys(shownTo(states, (key) => key.endsWith('1')))).toHaveLength(6);
  });
});
