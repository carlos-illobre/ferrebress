import { hidden } from '@ferrebress/shared/visibility/hide';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';

type Viewer = Awaited<ReturnType<RolesKit['person']>>;
type Listed = { type: string; data: Record<string, unknown>; changes: Record<string, unknown> };

// Los números que no tienen que viajar sin «Ver costos».
const [costBefore, costAfter] = ['8123456', '9234567'];
const price = { before: '1500000', after: '1550000' };

describe('Quién hizo qué: los costos y los márgenes, solo con «Ver costos» (05 · R3.1)', () => {
  let kit: RolesKit;
  let auditor: Viewer;
  let withCosts: Viewer;

  beforeAll(async () => {
    kit = await createRolesKit();
    auditor = await kit.person([await kit.role('Mira el registro', ['audit-log.view'])]);
    withCosts = await kit.person([
      await kit.role('Mira con costos', ['audit-log.view', 'price-lists.costs']),
    ]);
    const at = new Date('2026-10-30T15:00:00Z');
    const actor = { kind: 'person', userId: kit.adminId, name: 'Admin' } as const;
    const product = { kind: 'product', id: 'p-1', name: 'Tornillo' };
    kit.server.platform.audit.record({
      ...{ type: 'lists.costs', at, actor, targets: [product] },
      data: { listId: 'l-1', costs: [[costBefore, costAfter]] },
    });
    kit.server.platform.audit.record({
      ...{ type: 'products.margin-changed', at, actor, targets: [product] },
      changes: { margin: { before: 37, after: 41 }, price },
    });
  });
  afterAll(() => kit.server.close());

  const byType = (events: Listed[]) => Object.fromEntries(events.map((one) => [one.type, one]));
  const list = async (who: Viewer) =>
    (await who.device.request('/api/audit-log?from=2026-10-30&until=2026-10-30')).body;
  const day = async (who: Viewer) =>
    (await who.device.request('/api/audit-log/day?date=2026-10-30')).body;

  const expectHidden = (body: { events: Listed[] }) => {
    const events = byType(body.events);
    expect(events['lists.costs']?.data).toEqual({ costs: hidden });
    expect(events['products.margin-changed']?.changes).toEqual({
      margin: { before: hidden, after: hidden },
      price,
    });
    const sent = JSON.stringify(body);
    expect(sent).not.toContain(costBefore);
    expect(sent).not.toContain(costAfter);
  };

  it('audit-log-R3.1: sin «Ver costos», la lista trae las dos acciones con el costo y el margen tapados, y el número no viaja', async () => {
    expectHidden(await list(auditor));
  });

  it('audit-log-R3.1: en el día de la cinta, lo mismo', async () => {
    expectHidden(await day(auditor));
  });

  it('audit-log-R3.1: con «Ver costos», el costo y el margen, con sus números', async () => {
    for (const body of [await list(withCosts), await day(withCosts)]) {
      const events = byType(body.events);
      expect(events['lists.costs']?.data).toEqual({ costs: [[costBefore, costAfter]] });
      expect(events['products.margin-changed']?.changes).toEqual({
        margin: { before: 37, after: 41 },
        price,
      });
    }
  });
});
