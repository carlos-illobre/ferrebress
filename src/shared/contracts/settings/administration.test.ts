import { describe, expect, it } from 'vitest';
import { settings } from '../../assembly/settings.ts';
import { businessNameMax, businessTextMax, vatConditions } from './administration.ts';

const valid = {
  legalName: 'Ferretería Del Barrio SRL',
  address: 'Av. Siempreviva 1234, Lanús',
  vatCondition: 'registered',
  pointOfSale: 3,
  phone: '11 5555-0100',
  logo: 'a'.repeat(64),
};
const accepts = (value: unknown) => settings.valueOf('business', value) !== undefined;

describe('los datos del negocio (06 · R16.2)', () => {
  it('06 · E67: no tienen valor de arranque; van en «El negocio», en la versión simplificada, con «Cambiar los ajustes»', () => {
    const business = settings.settingOf('business');
    expect(settings.initialOf('business')).toBeUndefined();
    expect(business).toMatchObject({
      group: 'business',
      edition: 'simple',
      change: 'settings.change',
    });
  });

  it('06 · R16.2: razón social y domicilio de hasta 120 letras, teléfono de hasta 30, y ninguno vacío', () => {
    expect(businessTextMax).toEqual({ legalName: 120, address: 120, phone: 30 });
    expect(accepts(valid)).toBe(true);
    for (const [field, max] of Object.entries(businessTextMax)) {
      expect(accepts({ ...valid, [field]: 'a'.repeat(max) })).toBe(true);
      expect(accepts({ ...valid, [field]: 'a'.repeat(max + 1) })).toBe(false);
      expect(accepts({ ...valid, [field]: '  ' })).toBe(false);
    }
  });

  it('06 · R16.2: el nombre de fantasía es opcional, de hasta 120 letras, y puede quedar vacío', () => {
    expect(businessNameMax).toBe(120);
    for (const name of ['Ferretería El Tornillo', '', '  ', 'a'.repeat(120)])
      expect(accepts({ ...valid, name })).toBe(true);
    expect(accepts({ ...valid, name: 'a'.repeat(121) })).toBe(false);
  });

  it('06 · R16.2: los textos, también el nombre de fantasía, se guardan sin los espacios de los costados', () => {
    const saved = (field: string, raw: string) => {
      const parsed = settings.valueOf('business', { ...valid, [field]: raw });
      return (parsed as { value: Record<string, string> }).value[field];
    };
    expect(saved('name', '  Ferretería El Tornillo ')).toBe('Ferretería El Tornillo');
    expect(saved('name', '   ')).toBe('');
    expect(saved('name', ` ${'a'.repeat(120)} `)).toBe('a'.repeat(120));
    for (const [field, max] of Object.entries(businessTextMax))
      expect(saved(field, ` ${'a'.repeat(max)} `)).toBe('a'.repeat(max));
  });

  it('06 · R16.2: el país no es un dato que se carga', () => {
    expect(accepts({ ...valid, countryCode: 'AR' })).toBe(false);
  });

  it('06 · R16.2: la condición frente al IVA es Responsable inscripto, Monotributista o Exento', () => {
    expect(Object.values(vatConditions)).toEqual([
      'Responsable inscripto',
      'Monotributista',
      'Exento',
    ]);
    for (const vatCondition of Object.keys(vatConditions))
      expect(accepts({ ...valid, vatCondition })).toBe(true);
    expect(accepts({ ...valid, vatCondition: 'finalConsumer' })).toBe(false);
  });

  it('06 · R16.2: el punto de venta es un entero de 1 a 99.999, y el logo, la imagen guardada', () => {
    for (const pointOfSale of [1, 99_999]) expect(accepts({ ...valid, pointOfSale })).toBe(true);
    for (const pointOfSale of [0, 100_000, 2.5])
      expect(accepts({ ...valid, pointOfSale })).toBe(false);
    expect(accepts({ ...valid, logo: 'logo.png' })).toBe(false);
    expect(accepts({ ...valid, logo: 'A'.repeat(64) })).toBe(false);
  });

  it('no acepta un dato de más ni uno que falta', () => {
    expect(accepts({ ...valid, email: 'a@b.com' })).toBe(false);
    const { phone: _, ...withoutPhone } = valid;
    expect(accepts(withoutPhone)).toBe(false);
  });
});
