// Los atajos de la lista de personas (02 · R2; 21 · R3.1): autorizar a alguien, «Se perdió un
// celular» y, en la tarjeta de la persona elegida, darla de alta, borrar el alta o darla de baja, y
// cerrar todas sus sesiones. Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { activate, remove } from '../actions.ts';
import { type Foot, footOf } from '../logic.ts';
import type { Users } from '../state.ts';
import { cardTexts, texts } from '../texts.ts';

// La persona elegida, si su tarjeta ofrece eso.
const chosenFor = (users: Users, foot: Foot): PersonRow | false =>
  !!users.person && footOf(users.person, users.may) === foot && users.person;

export const shortcuts = defineShortcuts<Users>('users', {
  authorize: {
    run: (users) => users.may.authorize && users.online && users.open({ kind: 'authorize' }),
    name: texts.authorize,
  },
  lost: {
    run: (users) => users.may.cut && users.online && users.open({ kind: 'lost' }),
    name: texts.lost,
  },
  activate: {
    run: (users) => {
      const person = chosenFor(users, 'activate');
      return !!person && users.online && activate(users, person);
    },
    name: cardTexts.activate,
  },
  remove: {
    run: (users) => {
      const person = chosenFor(users, 'delete');
      return !!person && remove(users, person);
    },
    name: cardTexts.remove,
  },
  deactivate: {
    run: (users) => {
      const person = chosenFor(users, 'deactivate');
      return !!person && users.open({ kind: 'deactivate', person });
    },
    name: cardTexts.deactivate,
  },
  closeAll: {
    run: (users) =>
      !!users.person &&
      !!users.access?.sessions.length &&
      users.may.cutOver(users.person) &&
      users.open({ kind: 'close-all', person: users.person }),
    name: cardTexts.closeAll,
  },
});
