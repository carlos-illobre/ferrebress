import { describe, expect, it } from 'vitest';
import { checkRegistries } from './check.ts';
import { headerFields } from './header-fields.ts';
import { catalog } from './permissions.ts';
import { fixedRoles } from './roles.ts';

const real = { catalog, fixedRoles, headerFields };
const seller = fixedRoles[0] as (typeof fixedRoles)[number];

describe('el control de lo que junta el armado compartido (assembly.md § 4)', () => {
  it('lo que junta hoy la ferretería pasa', () => {
    expect(() => checkRegistries(real)).not.toThrow();
  });

  it('falla con un permiso que no existe en un rol fijo, y dice el rol', () => {
    const broken = [{ ...seller, permissions: [...seller.permissions, 'sales.fly'] }];
    expect(() => checkRegistries({ ...real, fixedRoles: broken })).toThrow(
      'los roles fijos de «seller»: «sales.fly» no es un permiso',
    );
  });

  it('falla con un permiso del Superadministrador en un rol fijo de la ferretería', () => {
    const broken = [{ ...seller, permissions: ['sales.arca-certificate'] }];
    expect(() => checkRegistries({ ...real, fixedRoles: broken })).toThrow(
      '«sales.arca-certificate» es solo del Superadministrador',
    );
  });

  it('falla con la clave de un rol fijo repetida, también con las de users', () => {
    expect(() => checkRegistries({ ...real, fixedRoles: [seller, seller] })).toThrow(
      'la clave está dos veces',
    );
    expect(() => checkRegistries({ ...real, fixedRoles: [{ ...seller, key: 'admin' }] })).toThrow(
      'la clave está dos veces',
    );
  });

  it('frame.md, tarea 13: falla con una letra de la cabecera repetida, y dice el módulo', () => {
    const twice = [...headerFields, { letter: 'd', owner: 'sales', need: 'sales.today' }] as const;
    expect(() => checkRegistries({ ...real, headerFields: twice })).toThrow(
      'la cabecera de «sales»: La letra «d» está dos veces',
    );
    const generic = [{ letter: 'a', owner: 'sales', need: 'sales.today' }] as const;
    expect(() => checkRegistries({ ...real, headerFields: generic })).toThrow('«a» está dos veces');
  });

  it('falla con una letra reservada de la cabecera (v, t, e, p) usada por un módulo', () => {
    for (const letter of ['v', 't', 'e', 'p']) {
      const reserved = [{ letter, owner: 'stock', need: 'session' }] as const;
      expect(() => checkRegistries({ ...real, headerFields: reserved })).toThrow(
        `la cabecera de «stock»: «${letter}» es de la cabecera misma`,
      );
    }
  });

  it('falla con un campo de la cabecera que pide un permiso que no existe', () => {
    const unknown = [
      { letter: 'o', owner: 'purchases', need: { any: ['purchases.nope'] } },
    ] as const;
    expect(() => checkRegistries({ ...real, headerFields: unknown })).toThrow(
      'la cabecera de «purchases»: «purchases.nope» no es un permiso',
    );
    const all = [{ letter: 'o', owner: 'purchases', need: { all: ['purchases.no'] } }] as const;
    expect(() => checkRegistries({ ...real, headerFields: all })).toThrow('«purchases.no» no es');
  });
});
