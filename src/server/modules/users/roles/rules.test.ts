import { describe, expect, it } from 'vitest';
import {
  administrationProblem,
  cleanRoleText,
  closedMissing,
  gives,
  losesOwn,
  outranks,
  superadminPermissions,
} from './rules.ts';

describe('las reglas de los roles (02 · R7, R1.3)', () => {
  it('un nombre de rol: NFC, sin caracteres de control, sin espacios de más, con tope', () => {
    expect(cleanRoleText('  Encargado‎ de   turno ', 40)).toBe('Encargado de turno');
    expect(cleanRoleText('Café', 40)).toBe('Café');
    expect(cleanRoleText('x'.repeat(50), 40)).toHaveLength(40);
    expect(cleanRoleText('   ', 40)).toBeNull();
    expect(cleanRoleText(null, 200)).toBeNull();
  });

  it('R7.11: alguien tiene más si tiene algún permiso que el otro no tiene', () => {
    expect(outranks(['users.view', 'roles.manage'], ['users.view'])).toBe(true);
    expect(outranks(['users.view'], ['users.view', 'users.cut'])).toBe(false);
    expect(outranks([], ['users.view'])).toBe(false);
  });

  it('dar algo: lo de después tiene un permiso que lo de antes no tenía (R3.8)', () => {
    expect(gives(['users.view'], ['users.view', 'users.cut'])).toBe(true);
    expect(gives(['users.view', 'users.cut'], ['users.cut'])).toBe(false);
    expect(gives(['users.cut'], ['users.manage'])).toBe(true);
  });

  it('R1.3: quitarse a sí mismo es «self»; dejar sin nadie es «last-administrator»', () => {
    const fine = {
      managers: 1,
      roleManagers: 1,
      superadmins: 1,
      askingManages: true,
      askingManagesRoles: true,
      askingSuperadmin: false,
    };
    expect(administrationProblem(fine, fine)).toBeUndefined();
    expect(administrationProblem(fine, { ...fine, askingManagesRoles: false })).toBe('self');
    expect(administrationProblem(fine, { ...fine, roleManagers: 0 })).toBe('last-administrator');
    expect(administrationProblem(fine, { ...fine, managers: 0 })).toBe('last-administrator');
    // Quien ya no administraba no se «quita» nada.
    const outsider = { ...fine, askingManages: false, askingManagesRoles: false };
    expect(administrationProblem(outsider, outsider)).toBeUndefined();
  });

  it('Zócalo 02 · R7.15: sacarse el rol es «self»; dejar sin nadie con él, «last-superadmin», salvo si ya no había', () => {
    const one = {
      managers: 2,
      roleManagers: 2,
      superadmins: 1,
      askingManages: true,
      askingManagesRoles: true,
      askingSuperadmin: true,
    };
    expect(administrationProblem(one, { ...one, askingSuperadmin: false })).toBe('self');
    const other = { ...one, askingSuperadmin: false };
    expect(administrationProblem(other, { ...other, superadmins: 0 })).toBe('last-superadmin');
    const none = { ...other, superadmins: 0 };
    expect(administrationProblem(none, none)).toBeUndefined();
  });

  it('Zócalo 02 · R7.14, R7.15: lo cerrado que se da sin tenerlo, y lo que perdería el Superadministrador', () => {
    const [first] = superadminPermissions as [string];
    // La clave de la IA (Zócalo 02 · R7.4) y el certificado de ARCA (02 · R7.4).
    expect([...superadminPermissions].sort()).toEqual(['ai.key', 'sales.arca-certificate']);
    expect(closedMissing(['users.view', first], ['users.view'])).toBe(first);
    expect(closedMissing(['users.view', first], [first])).toBeUndefined();
    expect(closedMissing(['users.view'], [])).toBeUndefined();
    expect(losesOwn(superadminPermissions)).toBe(false);
    expect(losesOwn(superadminPermissions.slice(1))).toBe(true);
  });
});
