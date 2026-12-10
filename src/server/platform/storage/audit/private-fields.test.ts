import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decode, type EventRow } from './codec.ts';
import type { AuditEvent } from './event.ts';
import { inMemoryAudit, openAuditLog } from './write.ts';

const at = new Date('2026-11-04T13:00:00Z');
const marcos = { kind: 'person' as const, userId: 'u-marcos', name: 'Marcos' };
const tempDir = () => join(mkdtempSync(join(tmpdir(), 'ferrebress-audit-')), 'audit');

// Los tipos de prueba y sus datos personales, como se los da `audit-log` al arrancar.
const privateOf = (type: string): readonly string[] =>
  ({
    'test.customer-changed': ['phone', 'address', 'email'],
    'test.supplier-changed': ['taxId', 'businessName', 'sellerPhone'],
  })[type] ?? [];

// Lo que quedó en el archivo del año, leído con SQLite y no con la auditoría: el texto de cada
// fila, con su `payload` descomprimido, y cada acción como se lee.
function saved(dir: string) {
  const file = new DatabaseSync(join(dir, '2026.v1.sqlite'), { readOnly: true });
  const rows = file.prepare('select * from events').all() as EventRow[];
  file.close();
  const text = JSON.stringify(
    rows.map(({ payload, ...row }) => ({ ...row, payload: inflateRawSync(payload).toString() })),
  );
  return { text, events: rows.map((row) => decode(row, 2026)) };
}

function recordIn(dir: string, event: AuditEvent) {
  const audit = openAuditLog(dir);
  audit.providePrivateFields(privateOf);
  audit.record(event);
  audit.close();
}

describe('quién hizo qué: lo personal de alguien de afuera se saca al anotar', () => {
  it('05 · E60 y Zócalo 05 · E60: del teléfono y el domicilio de un cliente queda que cambiaron, sin el antes ni el después', () => {
    const dir = tempDir();
    recordIn(dir, {
      type: 'test.customer-changed',
      at,
      actor: marcos,
      targets: [{ kind: 'customer', id: 'c-1' }],
      changes: {
        phone: { before: '11 4444-5555', after: '11 6666-7777' },
        address: { before: 'Av. Mitre 1234', after: 'Belgrano 987' },
        limit: { before: 100, after: 200 },
      },
    });
    const { text, events } = saved(dir);
    for (const value of ['4444-5555', '6666-7777', 'Mitre 1234', 'Belgrano 987'])
      expect(text).not.toContain(value);
    expect(events[0]?.changes).toEqual({
      phone: { changed: true },
      address: { changed: true },
      limit: { before: 100, after: 200 },
    });
  });

  it('05 · E68: del CUIT, la razón social y el teléfono del vendedor de un proveedor queda qué cambió, quién y cuándo, sin los valores', () => {
    const dir = tempDir();
    recordIn(dir, {
      type: 'test.supplier-changed',
      at,
      actor: marcos,
      targets: [{ kind: 'supplier', id: 's-1' }],
      changes: {
        taxId: { before: '30-71234567-8', after: '30-79999999-1' },
        businessName: { before: 'Bulonera Sur SRL', after: 'Bulonera del Sur SA' },
        sellerPhone: { before: '11 2222-3333', after: '11 8888-9999' },
      },
    });
    const { text, events } = saved(dir);
    for (const value of ['71234567', '79999999', 'Bulonera', '2222-3333', '8888-9999'])
      expect(text).not.toContain(value);
    expect(events[0]).toMatchObject({ at, actor: { kind: 'person', userId: 'u-marcos' } });
    expect(events[0]?.changes).toEqual({
      taxId: { changed: true },
      businessName: { changed: true },
      sellerPhone: { changed: true },
    });
  });

  it('un tipo sin datos personales, o sin cambiarlos, queda como vino', () => {
    const audit = openAuditLog(inMemoryAudit);
    audit.providePrivateFields(privateOf);
    const renamed: AuditEvent = {
      type: 'user.renamed',
      at,
      actor: marcos,
      changes: { name: { before: 'Lucía', after: 'Lucía Fernández' } },
    };
    audit.record(renamed);
    audit.record({ type: 'test.customer-changed', at, actor: marcos, data: { count: 2 } });
    expect(audit.read(2026).map(({ changes, data }) => ({ changes, data }))).toEqual([
      { changes: renamed.changes, data: undefined },
      { changes: undefined, data: { count: 2 } },
    ]);
    audit.close();
  });
});
