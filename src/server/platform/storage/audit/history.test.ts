import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { historySql } from './by-target.ts';
import type { AuditEvent, StoredEvent } from './event.ts';
import { auditHistory, type ShownWithOf } from './history.ts';
import { openAuditReader } from './reader.ts';
import { yearFileName } from './schema.ts';
import { type AuditLog, inMemoryAudit, openAuditLog } from './write.ts';

const ana = { kind: 'person' as const, userId: 'u-ana', name: 'Ana' };
const start = Date.parse('2026-11-04T13:00:00Z');
const product = (id: string) => ({ kind: 'product', id });

// Una acción sobre unos productos, con el costo de antes y el de después.
const event = (i: number, type: string, ids: string[], at = start + i * 60_000): AuditEvent => ({
  type,
  at: new Date(at),
  actor: ana,
  targets: ids.map(product),
  changes: { cost: { before: i, after: i + 1 } },
});

const costs: ShownWithOf = (type) =>
  type === 'products.prices-changed' ? { 'changes.cost.after': 'price-lists.costs' } : undefined;

const opened: AuditLog[] = [];
afterEach(() => {
  for (const one of opened.splice(0)) one.close();
});

function setUp(path = inMemoryAudit) {
  const audit = openAuditLog(path);
  opened.push(audit);
  const reader = openAuditReader(path, audit);
  return { audit, reader, ...auditHistory(reader, audit, costs) };
}

const afters = (events: StoredEvent[]) =>
  events.map((one) => (one.changes?.cost as { after: unknown } | undefined)?.after);

describe('la historia de un dato (diseño de 05, § 14.8)', () => {
  it('de la más nueva a la más vieja, paginada, solo lo que nombra a esos datos de esa clase', async () => {
    const { audit, history } = setUp();
    audit.record(event(0, 'products.prices-changed', ['p1']));
    audit.record(event(1, 'products.prices-changed', ['p2']));
    audit.record({ ...event(2, 'users.renamed', []), targets: [{ kind: 'person', id: 'p1' }] });
    audit.record(event(3, 'products.margin-changed', ['p1', 'p2']));
    audit.record(event(4, 'products.prices-changed', ['p1']));
    audit.flush();
    const first = await history({ kind: 'product', ids: ['p1'] }, { limit: 2 });
    expect(afters(first)).toEqual([5, 4]);
    const second = await history(
      { kind: 'product', ids: ['p1'] },
      { limit: 2, after: first.at(-1)?.id as string },
    );
    expect(afters(second)).toEqual([1]);
    // Una acción que nombra a los dos sale una vez.
    const both = await history({ kind: 'product', ids: ['p1', 'p2'] }, { limit: 10 });
    expect(afters(both)).toEqual([5, 4, 2, 1]);
    const prices = await history(
      { kind: 'product', ids: ['p1', 'p2'] },
      { limit: 10, types: ['products.prices-changed'] },
    );
    expect(afters(prices)).toEqual([5, 2, 1]);
    expect(await history({ kind: 'product', ids: [] }, { limit: 10 })).toEqual([]);
  });

  it('cruza de un año al otro, con el más nuevo primero', async () => {
    const { audit, history } = setUp();
    audit.record(event(0, 'products.prices-changed', ['p1'], Date.parse('2025-12-31T20:00:00Z')));
    audit.record(event(1, 'products.prices-changed', ['p1'], Date.parse('2026-01-02T12:00:00Z')));
    audit.flush();
    audit.record(event(2, 'products.prices-changed', ['p1'], Date.parse('2025-12-31T21:00:00Z')));
    const all = await history({ kind: 'product', ids: ['p1'] }, { limit: 10 });
    expect(all.map((one) => one.id)).toEqual(['2026:1', '2025:2', '2025:1']);
    const rest = await history({ kind: 'product', ids: ['p1'] }, { limit: 10, after: '2026:1' });
    expect(afters(rest)).toEqual([3, 1]);
    expect(
      afters(await history({ kind: 'product', ids: ['p1'] }, { limit: 10, after: '2025:2' })),
    ).toEqual([1]);
    expect(afters(await history({ kind: 'product', ids: ['p1'] }, { limit: 1 }))).toEqual([2]);
    // Lo pendiente de un año que todavía no tiene archivo, y lo que no nombra a nadie.
    audit.record({ type: 'sign-out', at: new Date(start), actor: ana });
    audit.record(event(4, 'products.prices-changed', ['p1'], Date.parse('2027-01-01T12:00:00Z')));
    const next = await history({ kind: 'product', ids: ['p1'] }, { limit: 2 });
    expect(next.map((one) => one.id)).toEqual(['2027:1', '2026:1']);
  });

  it('trae lo de la tanda pendiente, con el número con que queda escrita', async () => {
    const { audit, history } = setUp();
    audit.record(event(0, 'products.prices-changed', ['p1']));
    audit.flush();
    audit.record(event(1, 'products.margin-changed', ['p1']));
    audit.record(event(2, 'users.renamed', ['p9']));
    audit.record(event(3, 'products.prices-changed', ['p1']));
    const before = await history({ kind: 'product', ids: ['p1'] }, { limit: 10 });
    expect(afters(before)).toEqual([4, 2, 1]);
    expect(before.map((one) => one.id)).toEqual(['2026:4', '2026:2', '2026:1']);
    // La página siguiente a una que terminó en lo pendiente sigue desde ahí.
    const next = await history({ kind: 'product', ids: ['p1'] }, { limit: 10, after: '2026:4' });
    expect(afters(next)).toEqual([2, 1]);
    audit.flush();
    expect(await history({ kind: 'product', ids: ['p1'] }, { limit: 10 })).toEqual(before);
  });

  it('la escritura sigue siendo una transacción por segundo: leer la historia no escribe la tanda', async () => {
    const path = mkdtempSync(join(tmpdir(), 'audit-history-'));
    const { audit, reader, history } = setUp(path);
    const written = vi.fn();
    audit.onWritten(written);
    audit.record(event(0, 'products.prices-changed', ['p1']));
    audit.flush();
    await Promise.resolve();
    written.mockClear();
    audit.record(event(1, 'products.prices-changed', ['p1']));
    // Por el hilo de lectura, con el archivo del disco.
    expect(afters(await history({ kind: 'product', ids: ['p1'] }, { limit: 10 }))).toEqual([2, 1]);
    await Promise.resolve();
    expect(written).not.toHaveBeenCalled();
    const file = new DatabaseSync(yearFileName(path, 2026), { readOnly: true });
    expect(file.prepare('select count(*) as n from events').get()).toEqual({ n: 1 });
    file.close();
    await reader.close();
  });

  it('con `can`, cada acción sale con lo que no puede ver tapado; sin `can`, entera', async () => {
    const { audit, history } = setUp();
    audit.record(event(0, 'products.prices-changed', ['p1']));
    audit.flush();
    audit.record(event(1, 'products.prices-changed', ['p1']));
    audit.record(event(2, 'products.margin-changed', ['p1']));
    const without = await history({ kind: 'product', ids: ['p1'] }, { limit: 10 }, () => false);
    expect(afters(without)).toEqual([3, { hidden: true }, { hidden: true }]);
    const allowed = await history({ kind: 'product', ids: ['p1'] }, { limit: 10 }, () => true);
    expect(afters(allowed)).toEqual([3, 2, 1]);
    expect(afters(await history({ kind: 'product', ids: ['p1'] }, { limit: 10 }))).toEqual([
      3, 2, 1,
    ]);
  });
});

describe('la última acción de un sujeto (ADR-092)', () => {
  it('la última de ese módulo y esa acción para ese sujeto, también si todavía no se escribió', async () => {
    const { audit, latest } = setUp();
    const corrected = (i: number, id: string) => ({
      ...event(i, 'purchases.purchase-corrected', []),
      targets: [{ kind: 'purchase', id }],
    });
    const subject = { kind: 'purchase', id: 'c1' };
    const asked = { module: 'purchases', action: 'purchase-corrected', subject };
    expect(await latest(asked)).toBeUndefined();
    audit.record(corrected(0, 'c1'));
    audit.record(corrected(1, 'c2'));
    audit.flush();
    expect(afters([(await latest(asked)) as StoredEvent])).toEqual([1]);
    audit.record(corrected(2, 'c1'));
    audit.record({ ...corrected(3, 'c1'), type: 'purchases.purchase-voided' });
    expect(afters([(await latest(asked)) as StoredEvent])).toEqual([3]);
    expect(
      await latest({ ...asked, subject: { kind: 'sale', id: 'c1' } }, () => false),
    ).toBeUndefined();
  });

  it('usa el índice por sujeto (se mira el plan)', () => {
    const audit = openAuditLog(inMemoryAudit);
    opened.push(audit);
    audit.record(event(0, 'purchases.purchase-corrected', ['c1']));
    audit.flush();
    const file = audit.openFiles().years.get(2026) as DatabaseSync;
    const { sql, params } = historySql(
      {
        things: { kind: 'purchase', ids: ['c1'] },
        types: ['purchases.purchase-corrected'],
        limit: 1,
        upTo: [[2026, 1]],
      },
      2026,
    );
    const plan = (file.prepare(`explain query plan ${sql}`).all(...params) as { detail: string }[])
      .map((row) => row.detail)
      .join(' | ');
    expect(plan).toContain('targets_target');
  });
});
