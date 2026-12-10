// Un ajuste con `reauth` (06 · R1.4; diseño de 06, § 13.3): cambiarlo pide, además de su permiso,
// haberse identificado hace poco. Ningún ajuste de hoy lo pide: la prueba arma uno con el paso que usa
// la ruta de los ajustes.
import { settingList } from '@ferrebress/shared/contracts/administration';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createGuards } from '../../platform/guards.ts';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';
import { administrationSettings } from './settings.ts';
import { changeStep } from './steps.ts';

describe('un ajuste que pide volver a identificarse', () => {
  let kit: RolesKit;

  beforeAll(async () => {
    kit = await createRolesKit({
      testRoutes: (platform) => {
        const guards = createGuards(platform, {
          topic: 'administration',
          window: administrationSettings.throttledAudit,
        });
        const def = { ...settingList.business, reauth: true as const };
        platform.http.post(
          '/api/test/reauth-setting',
          platform.sessions.require,
          changeStep(platform.permissions.require, guards.reauth, def),
          (c) => c.json({ changed: true }),
        );
      },
    });
  });
  afterAll(() => kit.server.close());

  const change = () => kit.admin.request('/api/test/reauth-setting', {});

  it('sin la confirmación reciente: `403 confirm-first`, anotado como un rechazo de Administración', async () => {
    kit.later();
    expect(await change()).toMatchObject({ status: 403, body: { error: 'confirm-first' } });
    expect(kit.audited('administration.rejected').at(-1)).toMatchObject({
      actor: { userId: kit.adminId },
      data: { reason: 'confirm-first' },
    });
  });

  it('después de confirmar con Google, pasa', async () => {
    await kit.reconfirm();
    expect(await change()).toMatchObject({ status: 200, body: { changed: true } });
  });

  it('sin su permiso, no llega a pedir la confirmación', async () => {
    const { device } = await kit.person([await kit.role('Mira', ['users.view'])]);
    expect(await device.request('/api/test/reauth-setting', {})).toMatchObject({
      status: 403,
      body: { error: 'forbidden', permission: 'settings.change' },
    });
  });
});
