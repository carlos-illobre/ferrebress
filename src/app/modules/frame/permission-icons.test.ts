import { catalog } from '@ferrebress/shared/assembly/permissions';
import { describe, expect, it } from 'vitest';
import { groupIcon, permissionIcons } from './permission-icons.ts';

describe('el ícono de cada permiso y de cada grupo del catálogo (02 · R7.1)', () => {
  it('cada permiso y cada grupo tiene el suyo, y no sobra ninguno', () => {
    expect(Object.keys(permissionIcons).sort()).toEqual(
      catalog.permissions.map((one) => one.id).sort(),
    );
    for (const group of catalog.groups)
      expect([group.id, groupIcon(group.id)]).toEqual([group.id, expect.any(String)]);
  });
});
