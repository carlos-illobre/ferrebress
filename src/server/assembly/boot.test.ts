import { sql } from 'kysely';
import { describe, expect, it } from 'vitest';
import { testConfig } from '../testing/config.ts';
import { boot } from './boot.ts';
import { createModules } from './modules.ts';

// Una base a la que no se puede llegar: si el control no frenara antes, el error sería otro.
const unreachable = { ...testConfig, DATABASE_URL: 'postgres://nadie@127.0.0.1:1/ninguna' };

describe('el arranque del servidor (assembly.md § 3.2)', () => {
  it('un fallo del control detiene el arranque antes de tocar la base, y dice el registro y el módulo', async () => {
    const assembled = createModules({ checkImages: false });
    const seller = { key: 'seller', name: 'Vendedor', description: '', permissions: ['sales.fly'] };
    const registries = { ...assembled.registries, fixedRoles: [seller] } as never;
    await expect(boot(unreachable, { ...assembled, registries })).rejects.toThrow(
      'El armado no cierra: los roles fijos de «seller»: «sales.fly» no es un permiso',
    );
  });

  it('un puerto sin llenar también detiene el arranque, con el módulo que lo pide', async () => {
    const assembled = createModules({ checkImages: false });
    assembled.ports.port({ name: 'stockReader', asks: 'catalog', fills: 'stock' });
    await expect(boot(unreachable, assembled)).rejects.toThrow(
      'los puertos de «catalog»: «stockReader» no está lleno (lo llena «stock»)',
    );
  });

  it('migra, registra cada módulo y arma los roles fijos con el catálogo y los de la ferretería', async () => {
    const server = await boot(testConfig, createModules({ checkImages: false }));
    const roles = await sql<{ key: string }>`select key from users.roles order by key`.execute(
      server.platform.db,
    );
    expect(roles.rows.map((one) => one.key)).toEqual(['admin', 'seller', 'superadmin']);
    await server.close();
  });

  it('con E2E_FIRST_ADMIN_EMAIL, carga a la persona de las pruebas de punta a punta después de los roles', async () => {
    const config = { ...testConfig, E2E_FIRST_ADMIN_EMAIL: 'e2e@example.com' };
    const server = await boot(config, createModules({ checkImages: false }));
    const rows = await sql<{ email: string; key: string }>`select u.email, r.key
      from users.users u join users.user_roles ur on ur.user_id = u.id
      join users.roles r on r.id = ur.role_id order by r.key`.execute(server.platform.db);
    expect(rows.rows).toEqual([
      { email: 'e2e@example.com', key: 'admin' },
      { email: 'e2e@example.com', key: 'superadmin' },
    ]);
    await server.close();
  });
});
