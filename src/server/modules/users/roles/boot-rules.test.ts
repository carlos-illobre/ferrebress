import { describe, expect, it } from 'vitest';
import { fixedRoleSeeds, settledPermissions, superadminHeirs } from './boot-rules.ts';

// Un catálogo chico, ya cerrado: `b` incluye `a`; `key` es del Superadministrador e incluye `a`.
const permissions = [
  { id: 'a', includes: [] },
  { id: 'b', includes: ['a'] },
  { id: 'key', superadmin: true, includes: ['a'] },
];
const seller = { key: 'seller', name: 'Vendedor', description: 'Atiende', permissions: ['b'] };

describe('las reglas del arranque de los roles (users.md § 25.3; Zócalo 02 · R7.4, R7.15)', () => {
  it('los fijos son el Superadministrador con todo, el Administrador sin lo del Superadministrador y los de la aplicación con lo que incluyen', () => {
    expect(fixedRoleSeeds(permissions, [seller]).map((one) => [one.key, one.permissions])).toEqual([
      ['superadmin', ['a', 'b', 'key']],
      ['admin', ['a', 'b']],
      ['seller', ['a', 'b']],
    ]);
  });

  it('un permiso nuevo va al Superadministrador y, si no es suyo solo, al Administrador; a los demás, nada', () => {
    const role = (key: string | null) => ({ id: 'r', key, permissions: [] });
    const newly = ['a', 'key'];
    expect(settledPermissions(role('superadmin'), newly, permissions).withNew).toEqual([
      'a',
      'key',
    ]);
    expect(settledPermissions(role('admin'), newly, permissions).withNew).toEqual(['a']);
    expect(settledPermissions(role('seller'), newly, permissions).withNew).toEqual([]);
    expect(settledPermissions(role(null), newly, permissions).withNew).toEqual([]);
  });

  it('cada rol recibe lo que incluyen los suyos, y lo que ya no está en el catálogo se queda', () => {
    const role = { id: 'r', key: null, permissions: ['b', 'old'] };
    expect(settledPermissions(role, [], permissions)).toEqual({
      withNew: ['b', 'old'],
      settled: ['a', 'b', 'old'],
    });
  });

  it('lo del Superadministrador sale de todo otro rol, y él recibe lo suyo que le falte', () => {
    const other = { id: 'r', key: 'admin', permissions: ['b', 'key'] };
    expect(settledPermissions(other, [], permissions).settled).toEqual(['a', 'b']);
    const superadmin = { id: 's', key: 'superadmin', permissions: ['b'] };
    expect(settledPermissions(superadmin, [], permissions).settled).toEqual(['a', 'b', 'key']);
  });

  it('el Superadministrador lo tiene todo aunque ningún permiso sea nuevo, y lo suyo de antes se queda', () => {
    const empty = { id: 's', key: 'superadmin', permissions: ['old'] };
    expect(settledPermissions(empty, [], permissions).settled).toEqual(['a', 'b', 'key', 'old']);
  });

  it('02 · R7.10: el Superadministrador va a quien quedó como primer Administrador si sigue activo; si no, a los Administradores activos que ya entraron', () => {
    const person = (id: string, over: Partial<Parameters<typeof superadminHeirs>[0][number]>) => ({
      id,
      active: true,
      signedIn: true,
      admin: true,
      first: false,
      ...over,
    });
    const others = [
      person('entro', {}),
      person('nunca', { signedIn: false }),
      person('baja', { active: false }),
      person('vende', { admin: false }),
    ];
    expect(superadminHeirs([person('primero', { first: true }), ...others])).toEqual(['primero']);
    expect(superadminHeirs([person('primero', { first: true, active: false }), ...others])).toEqual(
      ['entro'],
    );
    expect(superadminHeirs(others)).toEqual(['entro']);
    expect(superadminHeirs([])).toEqual([]);
  });
});
