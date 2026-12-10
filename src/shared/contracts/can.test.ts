import { describe, expect, it } from 'vitest';
import { can, missingPermission, permissionsHash } from './can.ts';

const person = (...permissions: string[]) => ({ permissions });

describe('si la persona puede, con un permiso o una condición (`Need`, ADR-027)', () => {
  it('un permiso solo: lo tiene o no; sin persona, nunca', () => {
    expect(can(person('users.view'), 'users.view')).toBe(true);
    expect(can(person('users.view'), 'users.manage')).toBe(false);
    expect(can(undefined, 'users.view')).toBe(false);
  });

  it('`all`: tiene que tener todos', () => {
    const need = { all: ['users.view', 'roles.manage'] } as const;
    expect(can(person('users.view', 'roles.manage'), need)).toBe(true);
    expect(can(person('users.view'), need)).toBe(false);
  });

  it('`any`: alcanza con uno', () => {
    const need = { any: ['users.manage', 'roles.manage'] } as const;
    expect(can(person('roles.manage'), need)).toBe(true);
    expect(can(person('users.view'), need)).toBe(false);
  });

  it('`all` y `any` juntos: todos los de `all` y, además, alguno de `any` (16 · R1.3)', () => {
    const need = { all: ['users.view'], any: ['users.manage', 'roles.manage'] } as const;
    expect(can(person('users.view', 'roles.manage'), need)).toBe(true);
    expect(can(person('users.view'), need)).toBe(false);
    expect(can(person('roles.manage'), need)).toBe(false);
  });

  it('una lista vacía no pide nada: `{}` alcanza con la sesión, nunca sin persona', () => {
    expect(can(person(), {})).toBe(true);
    expect(can(person(), { all: [], any: [] })).toBe(true);
    expect(can(undefined, {})).toBe(false);
  });
});

describe('qué falta, para «Sin permiso»', () => {
  it('nada, si puede', () => {
    expect(missingPermission(person('users.view'), 'users.view')).toBeUndefined();
    expect(
      missingPermission(person('users.view', 'roles.manage'), {
        all: ['users.view'],
        any: ['users.manage', 'roles.manage'],
      }),
    ).toBeUndefined();
  });

  it('el permiso solo, si no lo tiene', () => {
    expect(missingPermission(person(), 'users.view')).toBe('users.view');
  });

  it('el primero de `all` que falta, aunque también falte `any`', () => {
    const need = { all: ['users.view', 'users.cut'], any: ['roles.manage'] } as const;
    expect(missingPermission(person('users.view'), need)).toBe('users.cut');
    expect(missingPermission(person(), need)).toBe('users.view');
  });

  it('si están todos los de `all`, el primero de `any`', () => {
    const need = { all: ['users.view'], any: ['users.manage', 'roles.manage'] } as const;
    expect(missingPermission(person('users.view'), need)).toBe('users.manage');
    expect(missingPermission(undefined, { any: ['roles.manage'] })).toBe('roles.manage');
  });
});

describe('la huella de los permisos (02 · R7.8)', () => {
  it('no depende del orden y cambia con lo que cambia', () => {
    const one = permissionsHash(['users.view', 'roles.manage']);
    expect(one).toMatch(/^[0-9a-f]{8}$/);
    expect(permissionsHash(['roles.manage', 'users.view'])).toBe(one);
    expect(permissionsHash(['users.view'])).not.toBe(one);
    expect(permissionsHash([])).toMatch(/^[0-9a-f]{8}$/);
  });
});
