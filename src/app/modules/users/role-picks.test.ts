// Elegir roles (02 · R7.5; Zócalo 02 · R7.14): lo que va a poder mientras los roles todavía no
// llegaron, y que un rol cerrado no se tilda ni se destilda.
import { describe, expect, it } from 'vitest';
import { abilitiesOf, closedRoles, toggled } from './role-picks.ts';

describe('elegir roles', () => {
  it('mientras no llegaron los roles, no va a poder nada', () => {
    expect(abilitiesOf(undefined, ['r1']).every((one) => !one.on && one.from === '')).toBe(true);
  });

  it('Zócalo 02 · R7.14: mientras no llegaron los roles, ninguno está cerrado (el servidor igual lo rechaza)', () => {
    expect(closedRoles(undefined, () => false).size).toBe(0);
  });

  it('Zócalo 02 · R7.14: un rol cerrado queda como está, tildado o no', () => {
    const locked = new Set(['r-super']);
    expect(toggled(['r-admin'], 'r-super', locked)).toEqual(['r-admin']);
    expect(toggled(['r-super'], 'r-super', locked)).toEqual(['r-super']);
    expect(toggled(['r-admin'], 'r-seller', locked)).toEqual(['r-admin', 'r-seller']);
  });
});
