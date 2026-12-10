// El evento de un ajuste cambiado (diseño de 06, § 13.4): lleva la clave, el antes y el después, y lo
// que provoca corre recién después de confirmar; si el cambio no se guarda, no sale.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';

describe('administration.setting-changed', () => {
  let kit: RolesKit;
  // Lo que vio quien escucha dentro de la transacción, y lo que corrió después de confirmarla.
  const heard: unknown[] = [];
  const committed: unknown[] = [];
  const owner = { fail: false };

  beforeAll(async () => {
    kit = await createRolesKit({
      confirmations: {
        roundingStep: {
          preview: async () => ({}),
          changesWith: async () => 0,
          apply: async () => {
            if (owner.fail) throw new Error('la base se cayó');
            return 0;
          },
        },
      },
      testRoutes: (platform) =>
        platform.events.on('administration.setting-changed', async (payload) => {
          heard.push(payload);
          return () => void committed.push(payload);
        }),
    });
  });
  afterAll(() => kit.server.close());

  const save = (key: string, body: object) =>
    kit.admin.request(`/api/administration/settings/${key}`, body);

  it('sale con la clave, el antes y el después, y lo que provoca corre después de confirmar', async () => {
    expect((await save('pairingDays', { value: 15, version: 0 })).status).toBe(200);
    expect(committed).toEqual([{ key: 'pairingDays', before: 30, after: 15 }]);
  });

  it('si el cambio no se guarda, lo que provoca no corre', async () => {
    owner.fail = true;
    expect((await save('roundingStep', { value: 50_000, version: 0 })).status).toBe(503);
    expect(committed).toHaveLength(1);
    owner.fail = false;
  });

  it('si otro lo cambió antes, no sale', async () => {
    expect((await save('pairingDays', { value: 20, version: 0 })).status).toBe(409);
    expect(heard).toHaveLength(1);
  });

  it('si quien escucha falla, el cambio no se guarda', async () => {
    kit.server.platform.events.on('administration.setting-changed', async () => {
      throw new Error('falló quien escucha');
    });
    expect((await save('sessionMax', { value: 12, version: 0 })).status).toBe(500);
    expect(kit.server.administration.settings().sessionMax).toBe(8);
    expect(committed).toHaveLength(1);
  });
});
