import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AuditEvent } from './event.ts';
import { createQuery, type Query } from './query.ts';
import { yearFileName } from './schema.ts';
import { memorySource } from './source.ts';
import { where } from './where.ts';
import { type AuditLog, inMemoryAudit, openAuditLog } from './write.ts';

const ana = { kind: 'person' as const, userId: 'u-ana', name: 'Ana' };
const claude = { kind: 'ai' as const, name: 'Claude', connectionId: 'c1' };
const start = Date.parse('2026-11-04T13:00:00Z');
const event = (i: number, via = false): AuditEvent => ({
  type: i % 2 ? 'sales.week-queried' : 'quotes.created',
  at: new Date(start + i * 60_000),
  actor: ana,
  ...(via && { via: claude }),
});

describe('«vía IA» en lo guardado (diseño de 05, § 14.2)', () => {
  let audit: AuditLog;
  let query: Query;
  beforeAll(() => {
    audit = openAuditLog(inMemoryAudit);
    for (let i = 0; i < 40; i++) audit.record(event(i, i === 7 || i === 30));
    audit.flush();
    query = createQuery(memorySource(audit), () => 2026);
  });
  afterAll(() => audit.close());

  it('se guarda con la acción y vuelve igual; lo que no la trae, sin nada', () => {
    const read = audit.read(2026);
    expect(read[7]?.via).toEqual(claude);
    expect(read[8]).not.toHaveProperty('via');
  });

  it('el filtro «vía IA» trae solo lo que pidió una IA, y se combina con los demás', () => {
    const rows = query({ op: 'rows', filter: { via: 'ai' }, offset: 0, limit: 20 });
    expect((rows as AuditEvent[]).map((one) => one.at.getTime())).toEqual([
      start + 30 * 60_000,
      start + 7 * 60_000,
    ]);
    expect(query({ op: 'count', filter: { via: 'ai', types: ['sales.week-queried'] } })).toBe(1);
  });

  it('el filtro usa el índice parcial de lo hecho vía IA (se mira el plan)', () => {
    const file = audit.openFiles().years.get(2026) as DatabaseSync;
    const { sql, params } = where({ via: 'ai' }, 2026);
    const plan = (statement: string) =>
      (file.prepare(`explain query plan ${statement}`).all(...params) as { detail: string }[])
        .map((row) => row.detail)
        .join(' | ');
    const page = `select * from events where ${sql} order by at desc, id desc limit 20`;
    expect(plan(page)).toContain('events_via');
    expect(plan(`select count(*) from events where ${sql}`)).toContain('events_via');
  });
});

describe('un archivo de un año guardado antes de «vía IA»', () => {
  it('al abrir la auditoría suma la columna, sin perder lo que tenía, y se puede filtrar', () => {
    const path = mkdtempSync(join(tmpdir(), 'audit-via-'));
    const old = new DatabaseSync(yearFileName(path, 2025));
    old.exec(`create table events (id integer primary key, at integer not null, type text not null,
      tone integer not null, actor_kind integer not null, user_id text, payload blob not null);
      create table targets (event_id integer not null, kind text not null, target_id text not null);`);
    old.close();
    const audit = openAuditLog(path);
    audit.record({ ...event(1), at: new Date('2025-06-01T12:00:00Z'), via: claude });
    audit.flush();
    const query = createQuery(memorySource(audit), () => 2026);
    expect(query({ op: 'count', filter: { via: 'ai' } })).toBe(1);
    expect(audit.read(2025)[0]?.via).toEqual(claude);
    audit.close();
  });
});
