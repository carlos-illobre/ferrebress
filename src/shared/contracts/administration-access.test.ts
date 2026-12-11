import { describe, expect, it } from 'vitest';
import { businessOf, changeNeed, changeNeedOf, seeNeedOf } from './administration.ts';
import { can, type Need } from './can.ts';

describe('quién ve y quién cambia cada ajuste (06 · R23)', () => {
  const full = (need: Need) =>
    can({ permissions: ['settings.change', 'administration.full'] }, need);
  const simple = (need: Need) => can({ permissions: ['settings.change'] }, need);

  it('06 · R23.1: uno de la versión simplificada lo ve cualquiera y lo cambia «Cambiar los ajustes»', () => {
    expect(simple(seeNeedOf('roundingStep'))).toBe(true);
    expect(simple(changeNeedOf('roundingStep'))).toBe(true);
    expect(can({ permissions: [] }, seeNeedOf('business'))).toBe(true);
    expect(can({ permissions: [] }, changeNeedOf('business'))).toBe(false);
  });

  it('06 · R23.4: uno de la completa pide además «Administración completa», para verlo y para cambiarlo', () => {
    for (const key of ['sessionIdle', 'photoMaxMb', 'reviewPercent'] as const) {
      expect(simple(seeNeedOf(key))).toBe(false);
      expect(simple(changeNeedOf(key))).toBe(false);
      expect(full(seeNeedOf(key))).toBe(true);
      expect(full(changeNeedOf(key))).toBe(true);
    }
  });

  it('06 · R23.4: uno de la completa que pide uno de varios permisos los sigue pidiendo, con «Administración completa»', () => {
    const need = changeNeed({ change: { any: ['settings.change', 'ai.key'] }, edition: 'full' });
    expect(need).toEqual({ all: ['administration.full'], any: ['settings.change', 'ai.key'] });
    expect(simple(need)).toBe(false);
    expect(full(need)).toBe(true);
  });
});

describe('los datos del negocio como los lee quien los usa (06 · R16.2)', () => {
  const stored = {
    legalName: 'Ferretería Del Barrio SRL',
    name: '',
    address: 'Av. Siempreviva 1234, Lanús',
    vatCondition: 'registered' as const,
    pointOfSale: 3,
    phone: '11 5555-0100',
    logo: 'a'.repeat(64),
  };

  it('06 · E112: sin nombre de fantasía, el nombre es la razón social; con él, ese', () => {
    expect(businessOf(stored)?.name).toBe('Ferretería Del Barrio SRL');
    expect(businessOf({ ...stored, name: '  ' })?.name).toBe('Ferretería Del Barrio SRL');
    expect(businessOf({ ...stored, name: 'Ferretería El Tornillo' })?.name).toBe(
      'Ferretería El Tornillo',
    );
  });

  it('06 · E67: sin cargar, no hay datos', () => {
    expect(businessOf(undefined)).toBeUndefined();
  });
});
