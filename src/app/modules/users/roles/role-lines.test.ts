import { catalog, type PermissionId } from '@ferrebress/shared/assembly/permissions';
import type { RoleRow } from '@ferrebress/shared/contracts/roles';
import { describe, expect, it } from 'vitest';
import { emptyDraft, fromRole, toggle } from './draft.ts';
import { permissionLines } from './role-lines.ts';
import { rolesTexts } from './texts.ts';

const all = catalog.permissions.map((one) => one.id);
const own = catalog.permissions.filter((one) => one.superadmin).map((one) => one.id);
const everything = () => true;
const superadmin: RoleRow = {
  id: 'r-super',
  name: 'Superadministrador',
  description: null,
  system: true,
  superadmin: true,
  version: 1,
  permissions: all,
};
const items = (lines: ReturnType<typeof permissionLines>) =>
  lines.groups.flatMap((group) => group.items);

describe('los permisos en la pantalla de un rol (02 · R7.1, R7.14 a R7.16)', () => {
  it('02 · R7.1, R7.15: el Superadministrador muestra el catálogo entero, también los permisos de las partes que todavía no existen', () => {
    const shown = items(permissionLines(fromRole(superadmin, []), undefined, everything)).map(
      (one) => one.id,
    );
    expect([...shown].sort()).toEqual([...all].sort());
    expect(shown).toEqual(
      expect.arrayContaining(['sales.sell', 'business-overview.close-register']),
    );
  });

  it('02 · R7.16 (T187): otro rol no ofrece los permisos propios del Superadministrador, ni se le pueden tildar', () => {
    const draft = emptyDraft();
    const shown = items(permissionLines(draft, undefined, everything)).map((one) => one.id);
    expect([...shown].sort()).toEqual(all.filter((id) => !own.includes(id)).sort());
    expect(toggle(draft, own[0] as PermissionId).permissions).toEqual([]);
  });

  it('02 · E96 (T187): en el Superadministrador, sus permisos propios están tildados y no se destildan, con el porqué', () => {
    const draft = fromRole(superadmin, []);
    const mine = items(permissionLines(draft, undefined, everything)).filter((one) =>
      own.includes(one.id),
    );
    expect(mine.map((one) => [one.on, one.locked])).toEqual(
      own.map(() => [true, rolesTexts.keptWhy]),
    );
    expect(toggle(draft, 'sales.arca-certificate').permissions).toContain('sales.arca-certificate');
    expect(
      items(permissionLines(draft, undefined, everything)).find((one) => one.id === 'sales.sell')
        ?.locked,
    ).toBeUndefined();
  });

  it('02 · R7.14 (T187): para quien no los tiene, el porqué dice que los da solo quien los tiene', () => {
    const lacking = (id: PermissionId) => !own.includes(id);
    const mine = items(permissionLines(fromRole(superadmin, []), undefined, lacking)).filter(
      (one) => own.includes(one.id),
    );
    expect(mine.map((one) => one.locked)).toEqual(own.map(() => rolesTexts.closedWhy));
  });
});
