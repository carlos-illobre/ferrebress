import { readFileSync } from 'node:fs';
import { catalog } from '@ferrebress/shared/assembly/permissions';
import { describe, expect, it } from 'vitest';
import { groupIcon, permissionIcons } from './permission-icons.ts';

// Los íconos de la maqueta elegida, por el nombre del permiso o del grupo (la maqueta usa otros
// identificadores). Solo su lista de permisos: los roles de muestra tienen otros íconos.
const mockup =
  (
    readFileSync('docs/design/mockups/v15/desktop/users/people.js', 'utf8').split(
      'var GROUPS',
    )[1] ?? ''
  ).split('var PERMS')[0] ?? '';
const mockupIcons = new Map(
  [...mockup.matchAll(/name: "([^"]+)", icon: "([^"]+)"/g)].map(([, name, icon]) => [name, icon]),
);

describe('el ícono de cada permiso y de cada grupo del catálogo (02 · R7.1)', () => {
  it('cada permiso y cada grupo tiene el suyo, y no sobra ninguno', () => {
    expect(Object.keys(permissionIcons).sort()).toEqual(
      catalog.permissions.map((one) => one.id).sort(),
    );
    for (const group of catalog.groups)
      expect([group.id, groupIcon(group.id)]).toEqual([group.id, expect.any(String)]);
  });

  it('los permisos y los grupos que están en la maqueta 1.5 llevan su ícono (people.js)', () => {
    const differs = (name: string, icon: string) =>
      mockupIcons.has(name) && mockupIcons.get(name) !== icon;
    expect(
      catalog.permissions
        .filter((one) => differs(String(one.name), permissionIcons[one.id]))
        .map((one) => one.id),
    ).toEqual([]);
    expect(
      catalog.groups
        .filter((group) => differs(String(group.name), groupIcon(group.id)))
        .map((group) => group.id),
    ).toEqual([]);
  });
});
