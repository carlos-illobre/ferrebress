// La tarjeta de la 1.5 resuelta para la vista (02 · R7.11): el único Superadministrador, visto por quien
// no tiene menos permisos, lo dice en una línea y no se da de baja.
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { describe, expect, it } from 'vitest';
import { cardOf, menuOf } from './card.ts';

const sole: PersonRow = {
  id: 'hector',
  name: 'Héctor Medina',
  displayName: 'Héctor Medina',
  email: 'hector@example.com',
  active: true,
  self: false,
  authorizedAt: 0,
  authorizedBy: null,
  deactivatedAt: null,
  lastSignInAt: 0,
  neverSignedIn: false,
  version: 1,
  roleIds: [],
  outranks: false,
  soleSuperadmin: true,
};
const may = { manage: true, roles: true, cut: true, manageOver: () => true, cutOver: () => false };

describe('la tarjeta del único Superadministrador', () => {
  it('02 · R7.11: lo dice en una línea, y en el «…» «Dar de baja» está apagado con su porqué', () => {
    const seen = {
      person: sole,
      roles: [],
      roleRows: undefined,
      access: undefined,
      may,
      narrow: false,
      now: 0,
    };
    expect(cardOf(seen).notes.map((note) => note.id)).toEqual(['sole']);
    expect(cardOf(seen).acts).toEqual(['rename']);
    expect(menuOf(seen)?.at(-1)).toEqual({
      act: 'deactivate',
      why: 'Es el único Superadministrador',
    });
  });
});
