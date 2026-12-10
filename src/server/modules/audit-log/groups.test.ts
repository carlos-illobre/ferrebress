import { catalog, type Entry, groups } from '@ferrebress/shared/audit-log/index';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';

// Un tipo como lo declarará el módulo que lo anota, con su grupo.
const declared = (group: Entry['group'], icon: string): Entry => ({
  group,
  tone: 'plain',
  icon,
  name: 'Prueba',
  shows: [],
  says: () => [{ text: 'Prueba' }],
});
// Los tipos de módulos que todavía no están en el servidor: la unión de productos (catálogo, etapa
// c), la venta cobrada (Vender) y un conteo (Conteos).
const notYetRegistered = {
  'products.merged': declared('catalog', 'probe-merged'),
  'sale.charged': declared('sales', 'probe-charged'),
  'stock-counts.closed': declared('stock', 'probe-count'),
};

describe('Quién hizo qué: cada acción en su grupo al filtrar por tipo', () => {
  let kit: RolesKit;
  const at = new Date('2026-10-30T15:00:00Z');

  beforeAll(async () => {
    kit = await createRolesKit();
    Object.assign(catalog, notYetRegistered);
    const actor = { kind: 'person', userId: kit.adminId, name: 'Admin' } as const;
    for (const type of Object.keys(notYetRegistered))
      kit.server.platform.audit.record({ type, at, actor });
  });
  afterAll(() => {
    for (const type of Object.keys(notYetRegistered)) delete catalog[type];
    return kit.server.close();
  });

  const typesIn = async (group: string, query = '') =>
    (await kit.admin.request(`/api/audit-log?group=${group}${query}`)).body.events.map(
      (one: { type: string }) => one.type,
    );
  const onThe30th = '&from=2026-10-30&until=2026-10-30';

  it('audit-log-E61: dos productos unidos y una venta cobrada: la unión en «Catálogo» y la venta en «Vender»', async () => {
    expect([groups.catalog, groups.sales]).toEqual(['Catálogo', 'Vender']);
    expect(await typesIn('catalog', onThe30th)).toEqual(['products.merged']);
    expect(await typesIn('sales', onThe30th)).toEqual(['sale.charged']);
  });

  it('Zócalo audit-log-E61: una persona dada de alta y un rol cambiado: el alta en «Usuarios» y el cambio en «Roles»', async () => {
    const id = await kit.role('Temporal', ['users.view']);
    await kit.admin.request(`/api/roles/${id}`, { version: 1, description: 'Por un rato' });
    await kit.person([id]);
    expect([groups.users, groups.roles]).toEqual(['Usuarios', 'Roles']);
    expect(await typesIn('users')).toContain('user.authorized');
    expect(await typesIn('users')).not.toContain('role.changed');
    expect(await typesIn('roles')).toContain('role.changed');
    expect(await typesIn('roles')).not.toContain('user.authorized');
  });

  it('Zócalo audit-log-E65: lo anotado por un módulo que no se registró sigue con su grupo', async () => {
    expect(groups.stock).toBe('Depósito');
    expect(await typesIn('stock', onThe30th)).toEqual(['stock-counts.closed']);
  });
});
