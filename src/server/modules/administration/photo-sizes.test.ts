// Los tamaños de la foto los fija el sistema (06 · R12): la migración borra las filas de los dos
// ajustes que había, y el servidor arranca sin ellos aunque una quede.
import { sql } from 'kysely';
import { describe, expect, it } from 'vitest';
import { createRolesKit } from '../../testing/users/roles-kit.ts';
import { dropPhotoSizes } from './migrations/003-photo-sizes.ts';

describe('los tamaños de la foto, fuera de los ajustes', () => {
  it('administration-R12: la migración borra sus filas; las demás quedan', async () => {
    const kit = await createRolesKit();
    const db = kit.server.platform.db;
    for (const [key, value] of [
      ['photoLargePx', '1280'],
      ['photoThumbPx', '192'],
      ['photoMaxMb', '10'],
    ])
      await sql`insert into administration.settings values (${key}, ${value}, 1, ${kit.adminId})`.execute(
        db,
      );
    await dropPhotoSizes.up(db);
    const keys = await sql<{ key: string }>`select key from administration.settings`.execute(db);
    expect(keys.rows.map((row) => row.key)).toEqual(['photoMaxMb']);
    const settings = await kit.admin.request('/api/administration');
    expect(Object.keys(settings.body.settings)).not.toContain('photoLargePx');
    await kit.server.close();
  });
});
