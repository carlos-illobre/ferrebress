import { describe, expect, it } from 'vitest';
import { isUuidV7, newId } from './ids.ts';

describe('los identificadores', () => {
  it('son UUID v7 con la hora adelante, así se ordenan por tiempo', () => {
    const first = newId({ now: () => new Date('2026-10-27T12:00:00Z') });
    const later = newId({ now: () => new Date('2026-10-27T12:00:01Z') });
    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(first.slice(0, 13)).toBe('01a17d3b-4a00'); // 1.793.102.400.000 ms
    expect(first < later).toBe(true);
  });
});

describe('reconocer un UUID v7 que manda el dispositivo', () => {
  it('vale uno armado acá, sea cual sea su hora', () => {
    expect(isUuidV7(newId({ now: () => new Date() }))).toBe(true);
    expect(isUuidV7(newId({ now: () => new Date('1970-01-01T00:00:00Z') }))).toBe(true);
    expect(isUuidV7('ffffffff-ffff-7fff-bfff-ffffffffffff')).toBe(true);
  });

  it('rechaza uno de otra versión, otra variante, otra forma o en mayúsculas', () => {
    for (const id of [
      '0192d3a4-1b2c-4d3e-8f40-123456789abc', // v4
      '0192d3a4-1b2c-7d3e-cf40-123456789abc', // otra variante que la de RFC 9562
      '0192d3a41b2c7d3e8f40123456789abc',
      '0192D3A4-1B2C-7D3E-8F40-123456789ABC',
      ' 0192d3a4-1b2c-7d3e-8f40-123456789abc',
      '0192d3a4-1b2c-7d3e-8f40-123456789abc\n',
      '',
    ])
      expect(isUuidV7(id), id).toBe(false);
  });
});
