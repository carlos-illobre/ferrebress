import { describe, expect, it } from 'vitest';
import {
  formatServerHeader,
  formatServerTime,
  parseServerHeader,
  parseServerTime,
} from './server-header.ts';

describe('la cabecera X-Ferrebress', () => {
  it('se lee como se escribe, sin la hora', () => {
    const header = { version: 'abc123', environment: 'testing' as const };
    expect(formatServerHeader(header)).toBe('v=abc123; e=testing');
    expect(parseServerHeader(formatServerHeader(header))).toEqual(header);
  });

  it('con sesión lleva la huella de los permisos (02 · R7.8), que se lee igual', () => {
    const header = { version: 'abc123', environment: 'testing' as const, permissions: '0a1b2c3d' };
    expect(formatServerHeader(header)).toContain('; p=0a1b2c3d');
    expect(parseServerHeader(formatServerHeader(header))).toEqual(header);
    expect(parseServerHeader('v=a; e=testing; p=raro')).toEqual({
      version: 'a',
      environment: 'testing',
    });
  });

  it('lleva los campos que suma cada módulo; los mal formados o con letras de la cabecera no', () => {
    const header = { version: 'a', environment: 'testing' as const, fields: { l: '0a1b2c3d' } };
    expect(formatServerHeader(header)).toBe('v=a; e=testing; l=0a1b2c3d');
    expect(parseServerHeader(formatServerHeader(header))).toEqual(header);
    expect(parseServerHeader('v=a; t=1; e=testing; l=con espacio; xx=1; m=ok')?.fields).toEqual({
      m: 'ok',
    });
  });

  it('los campos van siempre en el mismo orden, sumen los módulos en el orden que sea (M1)', () => {
    const one = { version: 'a', environment: 'testing' as const, fields: { w: '1', a: '2' } };
    const other = { ...one, fields: { a: '2', w: '1' } };
    expect(formatServerHeader(one)).toBe('v=a; e=testing; a=2; w=1');
    expect(formatServerHeader(other)).toBe(formatServerHeader(one));
  });

  it.each([null, '', 'v=; e=testing', 'v=a; e=otro', 'v=a'])(
    'no se acepta mal formada: %s',
    (value) => expect(parseServerHeader(value)).toBeUndefined(),
  );
});

describe('la hora del servidor, aparte en X-Ferrebress-Time (ADR-033)', () => {
  it('se lee como se escribe', () => {
    expect(parseServerTime(formatServerTime(1_700_000_000_000))).toBe(1_700_000_000_000);
  });

  it.each([null, '', 'x', '1.5', '-1'])('no se acepta mal formada: %s', (value) =>
    expect(parseServerTime(value)).toBeUndefined(),
  );
});
