import { catalog } from '@ferrebress/shared/assembly/permissions';
import { describe, expect, it } from 'vitest';
import { emptyDraft } from './draft.ts';
import { permissionLines } from './role-lines.ts';

describe('los permisos en la pantalla de un rol (02 · R7.1)', () => {
  it('02 · R7.1: muestra el catálogo entero, también los permisos de las partes que todavía no existen', () => {
    const shown = permissionLines(emptyDraft(), undefined).groups.flatMap(({ items }) =>
      items.map((one) => one.id),
    );
    expect([...shown].sort()).toEqual(catalog.permissions.map((one) => one.id).sort());
    expect(shown).toEqual(
      expect.arrayContaining(['sales.sell', 'business-overview.close-register']),
    );
  });
});
