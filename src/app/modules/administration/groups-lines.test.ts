import { valuesOf } from '@ferrebress/shared/contracts/administration';
import { describe, expect, it } from 'vitest';
import { settingGroups } from './groups.ts';
import { initial } from './scenario-kit.ts';

const zone = 'America/Argentina/Buenos_Aires';
const linesOf = (values: Parameters<typeof settingGroups>[0]['values'], panels = []) =>
  Object.fromEntries(
    settingGroups({ values, zone, clock: '14:30', panels }).map((one) => [one.id, one.line]),
  );

describe('lo que dice cada grupo en la lista del celular (06 · R1.9)', () => {
  it('como la maqueta: el redondeo y los márgenes, revisar desde, el negocio y dónde está, y el acceso', () => {
    expect(linesOf(valuesOf(initial.settings))).toEqual({
      prices: 'Redondeo $ 1.000 · márgenes 300, 200, 100, 50, 25 %',
      lists: 'revisar desde 50 %',
      business: 'Falta cargarlo · Buenos Aires',
      access: 'Sin uso 60 min · sin conexión 24 h',
    });
  });

  it('06 · R23.4: solo con lo que llegó; un grupo que solo tiene un panel de otro no dice nada', () => {
    const panels = [{ id: 'discount', group: 'sell' }] as never;
    const business = { legalName: 'Ferretería Del Barrio SRL' } as never;
    expect(linesOf({ roundingStep: 100_000, business }, panels)).toEqual({
      prices: 'Redondeo $ 1.000',
      sell: '',
      business: 'Ferretería Del Barrio SRL · Buenos Aires',
    });
  });
});
