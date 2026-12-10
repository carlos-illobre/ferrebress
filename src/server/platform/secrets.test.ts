import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createSecrets, last4 } from './secrets.ts';

const key = () => randomBytes(32).toString('base64');
const where = { module: 'ai', name: 'api-key' };

describe('las claves derivadas de SECRETS_KEY', () => {
  const secrets = createSecrets({ SECRETS_KEY: key() });

  it('dan 32 bytes, siempre los mismos para el mismo uso y las mismas partes', () => {
    const one = secrets.derive('tickets.pending:v1', 'u1');
    expect(one).toHaveLength(32);
    expect(secrets.derive('tickets.pending:v1', 'u1').equals(one)).toBe(true);
    expect(secrets.derive('tickets.pending:v2', 'u1').equals(one)).toBe(false);
    expect(secrets.derive('tickets.pending:v1', 'u2').equals(one)).toBe(false);
  });

  it('dan claves distintas para partes que concatenadas son iguales', () => {
    const pairs = [
      [
        ['ab', 'c'],
        ['a', 'bc'],
      ],
      [['abc'], ['ab', 'c']],
      [['', 'abc'], ['abc']],
    ];
    for (const [left, right] of pairs) {
      const a = secrets.derive('offline.computer:v1', ...(left as string[]));
      const b = secrets.derive('offline.computer:v1', ...(right as string[]));
      expect(a.equals(b), `${left} / ${right}`).toBe(false);
    }
  });

  it('cambian con otra SECRETS_KEY', () => {
    const other = createSecrets({ SECRETS_KEY: key() });
    expect(
      other.derive('tickets.pending:v1', 'u1').equals(secrets.derive('tickets.pending:v1', 'u1')),
    ).toBe(false);
  });

  it('el uso lleva su versión', () => {
    expect(() => secrets.derive('tickets.pending', 'u1')).toThrow(/versión/);
    expect(() => secrets.derive('Tickets:v1')).toThrow(/versión/);
  });
});

describe('guardar un secreto cifrado y abrirlo', () => {
  const secrets = createSecrets({ SECRETS_KEY: key() });

  it('open de seal devuelve el texto, y cada sellado es distinto', () => {
    const one = secrets.seal('sk-ant-123456', where);
    expect(secrets.open(one, where)).toBe('sk-ant-123456');
    expect(secrets.seal('sk-ant-123456', where)).not.toBe(one);
    expect(one).not.toContain('sk-ant');
  });

  it('un sellado tocado no abre', () => {
    const sealed = Buffer.from(secrets.seal('sk-ant-123456', where), 'base64');
    for (let i = 0; i < sealed.length; i += 1) {
      const touched = Buffer.from(sealed);
      touched[i] = (touched[i] as number) ^ 1;
      expect(() => secrets.open(touched.toString('base64'), where)).toThrow();
    }
    expect(() => secrets.open(sealed.subarray(0, 20).toString('base64'), where)).toThrow();
  });

  it('copiado a otro módulo o a otro secreto no abre', () => {
    const sealed = secrets.seal('sk-ant-123456', where);
    expect(() => secrets.open(sealed, { module: 'ai', name: 'other' })).toThrow();
    expect(() => secrets.open(sealed, { module: 'sales', name: 'api-key' })).toThrow();
    // Las partes van con su largo: correr la separación tampoco abre.
    expect(() => secrets.open(sealed, { module: 'aia', name: 'pi-key' })).toThrow();
  });

  it('con otra llave no abre', () => {
    const sealed = secrets.seal('sk-ant-123456', where);
    expect(() => createSecrets({ SECRETS_KEY: key() }).open(sealed, where)).toThrow();
  });
});

describe('cambiar SECRETS_KEY con SECRETS_KEY_OLD', () => {
  it('lo sellado con la vieja se abre y se vuelve a sellar con la nueva', () => {
    const old = key();
    const before = createSecrets({ SECRETS_KEY: old }).seal('certificado', where);
    const after = createSecrets({ SECRETS_KEY: key(), SECRETS_KEY_OLD: old });
    expect(after.open(before, where)).toBe('certificado');
    const resealed = after.reseal(before, where);
    expect(resealed).not.toBeNull();
    expect(after.reseal(resealed as string, where)).toBeNull();
    expect(createSecrets({ SECRETS_KEY: key(), SECRETS_KEY_OLD: old }).open(before, where)).toBe(
      'certificado',
    );
    expect(() => createSecrets({ SECRETS_KEY: old }).open(resealed as string, where)).toThrow();
  });

  it('las claves derivadas son siempre de la nueva', () => {
    const current = key();
    const rotated = createSecrets({ SECRETS_KEY: current, SECRETS_KEY_OLD: key() });
    expect(
      rotated
        .derive('x.y:v1', 'a')
        .equals(createSecrets({ SECRETS_KEY: current }).derive('x.y:v1', 'a')),
    ).toBe(true);
  });
});

describe('los últimos cuatro', () => {
  it('no devuelve más que los últimos cuatro caracteres', () => {
    expect(last4('sk-ant-api03-abcdefWXYZ')).toBe('WXYZ');
    expect(last4('abcdefghWXYZ')).toBe('WXYZ');
  });

  it('de un secreto corto no muestra nada: cuatro serían todo o buena parte', () => {
    expect(last4('abcdefgWXYZ')).toBe('');
    expect(last4('abcdWXYZ')).toBe('');
    expect(last4('abc')).toBe('');
    expect(last4('')).toBe('');
  });
});
