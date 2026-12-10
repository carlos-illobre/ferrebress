import { describe, expect, it } from 'vitest';
import * as z from 'zod/mini';
import { createSettingRegistry, type SettingDef } from './create-setting-registry.ts';

const groups = [
  { id: 'a', name: 'Grupo A', letter: 'A' },
  { id: 'b', name: 'Grupo B', letter: 'B' },
  { id: 'hidden', name: 'Oculto', letter: 'O', listed: false },
] as const;

const base = {
  name: 'Uno',
  help: 'Para qué',
  edition: 'simple',
  see: {},
  change: 'x.change',
} as const;
const days = { ...base, id: 'days', group: 'b', initial: 30, schema: z.int() } as const;
const label = { ...base, id: 'label', group: 'a', schema: z.string() } as const;
const card = {
  ...base,
  id: 'card',
  group: 'a',
  schema: z.strictObject({ name: z.string() }),
} as const satisfies SettingDef;

describe('el registro de los ajustes (diseño de 06, § 13.2)', () => {
  it('ordena los ajustes por grupo, en el orden de los grupos, y no lista los que no se listan', () => {
    const registry = createSettingRegistry([days, label, card], groups);
    expect(registry.settings.map((one) => one.id)).toEqual(['label', 'card', 'days']);
    expect(registry.listedGroups.map((one) => one.id)).toEqual(['a', 'b']);
    expect(registry.settingOf('days').group).toBe('b');
  });

  it('una clave repetida no deja arrancar', () => {
    expect(() => createSettingRegistry([days, { ...label, id: 'days' }], groups)).toThrow(
      'Los ajustes no cierran: «days» está repetido',
    );
  });

  it('un grupo que no existe, o uno repetido, no deja arrancar', () => {
    expect(() => createSettingRegistry([{ ...days, group: 'z' }], groups)).toThrow(
      'Los ajustes no cierran: «days» es del grupo «z», que no está',
    );
    expect(() => createSettingRegistry([days], [...groups, groups[0]])).toThrow(
      'Los ajustes no cierran: el grupo «a» está repetido',
    );
  });

  it('un valor de arranque que no cumple su forma, o un objeto que acepta claves de más, no deja arrancar', () => {
    expect(() => createSettingRegistry([{ ...days, initial: 'treinta' }], groups)).toThrow(
      'Los ajustes no cierran: el valor de arranque de «days» no vale',
    );
    const loose = { ...card, schema: z.object({ name: z.string() }) };
    expect(() => createSettingRegistry([loose], groups)).toThrow(
      'Los ajustes no cierran: la forma de «card» acepta claves de más',
    );
  });

  it('un objeto que acepta claves de más tampoco deja arrancar dentro de una lista o de otro objeto (las cuotas de Crédito) ni como opción de una unión', () => {
    const loose = z.object({ count: z.int() });
    const inList = { ...card, schema: z.array(loose) };
    const inObject = { ...card, schema: z.strictObject({ plan: z.optional(loose) }) };
    const inUnion = { ...card, schema: z.union([z.int(), loose]) };
    for (const one of [inList, inObject, inUnion])
      expect(() => createSettingRegistry([one], groups)).toThrow(
        'Los ajustes no cierran: la forma de «card» acepta claves de más',
      );
    const strict = {
      ...card,
      schema: z.array(z.strictObject({ count: z.int(), surcharge: z.int() })),
    };
    expect(() => createSettingRegistry([strict], groups)).not.toThrow();
  });

  it('un ajuste sin valor de arranque lee `undefined` (lo que pide 06 · E67); los demás, el suyo', () => {
    const registry = createSettingRegistry([days, label], groups);
    expect(registry.initialOf('label')).toBeUndefined();
    expect(registry.initialOf('days')).toBe(30);
  });

  it('reconoce solo sus claves, también frente a las de Object', () => {
    const registry = createSettingRegistry([days], groups);
    expect(registry.keyOf('days')).toBe('days');
    expect(registry.keyOf('constructor')).toBeUndefined();
    expect(registry.keyOf('__proto__')).toBeUndefined();
  });

  it('dice si un valor cumple la forma de su ajuste', () => {
    const registry = createSettingRegistry([days, card], groups);
    expect(registry.valueOf('days', 7)).toEqual({ value: 7 });
    expect(registry.valueOf('days', 7.5)).toBeUndefined();
    expect(registry.valueOf('card', { name: 'x', extra: 1 })).toBeUndefined();
  });
});
