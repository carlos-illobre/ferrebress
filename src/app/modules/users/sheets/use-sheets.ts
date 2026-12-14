// Los modelos de lo que se abre encima de Usuarios en la 1.5 (02 · R3.3 a R3.6, R7.5, R7.14; maqueta
// desktop/users y phone/users), sobre los de la vista de hoy: autorizar, los roles de una persona y
// cambiarle el nombre o el correo. Suman lo que la maqueta dibuja (el ícono y los permisos de cada rol,
// lo que suma y pierde, «Igual que alguien») y lo que dice antes de mandar.
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { useState } from 'preact/hooks';
import { notify } from '../../../platform/view/notify.ts';
import { change } from '../actions.ts';
import { initialsOf } from '../logic.ts';
import { useAuthorize, usePersonRoles } from '../person-roles-model.ts';
import { closedRoles, firstName } from '../role-picks.ts';
import { type Users, useUsersContext } from '../state.ts';
import { changeOf, emailProblem, groupsOf, locksOf, othersOf, roleOptions } from './options.ts';
import { sheetTexts as t } from './texts.ts';

// Cuántos permisos se nombran de lo que suma o pierde: en la computadora, ocho; en el celular, seis.
const shownGain = { wide: 8, narrow: 6 };

// «Igual que alguien»: las otras activas que ya entraron. Sus roles, sin los que no se tocan; si tenía
// alguno, lo dice.
function likeOf(users: Users, except: string | null, locks: ReadonlyMap<string, string>) {
  const others = othersOf(users.people, except);
  return {
    others: others.map((one) => ({
      id: one.id,
      name: firstName(one.displayName),
      initials: initialsOf(one),
    })),
    copy(id: string, keep: readonly string[], set: (ids: string[]) => void) {
      const found = others.find((one) => one.id === id) as PersonRow;
      set([
        ...found.roleIds.filter((role) => !locks.has(role)),
        ...keep.filter((role) => locks.has(role)),
      ]);
      const kept = users.roles.find(
        (role) => found.roleIds.includes(role.id) && locks.has(role.id),
      );
      if (kept) notify(t.noCopy(kept.name), 'lock');
    },
  };
}

// Lo que comparten autorizar y los roles de una persona: cada rol, lo que puede y lo que cambia.
function choiceOf(
  users: Users,
  had: readonly string[],
  chosen: readonly string[],
  locks: Map<string, string>,
) {
  return {
    options: roleOptions(users.roles, users.roleRows, chosen, locks),
    chosenCount: t.chosen(chosen.length),
    total: t.permissions(changeOf(users.roleRows, had, chosen, 0).total),
    groups: groupsOf(users.roleRows, chosen),
    change: (narrow: boolean) =>
      changeOf(users.roleRows, had, chosen, narrow ? shownGain.narrow : shownGain.wide),
  };
}

export function useAuthorizeSheet() {
  const users = useUsersContext();
  const form = useAuthorize();
  const locks = locksOf(closedRoles(users.roleRows, users.may.has), users.roleRows);
  const like = likeOf(users, null, locks);
  return {
    ...form,
    ...choiceOf(users, [], form.roles, locks),
    online: users.online,
    emailError: emailProblem(form.problem, form.email, users.people),
    others: like.others,
    like: (id: string) => like.copy(id, [], form.pickRoles),
  };
}

export function useRolesSheet(person: PersonRow) {
  const users = useUsersContext();
  const roles = usePersonRoles(person);
  const locks = locksOf(closedRoles(users.roleRows, users.may.has), users.roleRows, person);
  const like = likeOf(users, person.id, locks);
  // local: lo que no se puede guardar se dice en este dispositivo.
  const [problem, setProblem] = useState<keyof typeof problems>();
  const lost = changeOf(users.roleRows, person.roleIds, roles.chosen, 0).ownLoss;
  const problems = { none: t.keepOne, own: t.ownLoss(lost ?? '') };
  const choose = (ids: string[]) => {
    setProblem(undefined);
    roles.choose(ids);
  };
  return {
    ...choiceOf(users, person.roleIds, roles.chosen, locks),
    changed: roles.changed,
    online: users.online,
    title: t.rolesOf(person.displayName),
    question: t.canDo(firstName(person.displayName)),
    error: problem && problems[problem],
    others: like.others,
    like: (id: string) => like.copy(id, person.roleIds, choose),
    // Lo que no se toca está apagado en la vista: no llega acá.
    toggle: (id: string) => {
      setProblem(undefined);
      roles.toggle(id);
    },
    close: users.close,
    // Sin ningún rol o sacándose lo que la deja administrar, no se manda (R7.5).
    async save() {
      if (roles.chosen.length === 0) return setProblem('none');
      if (person.self && lost) return setProblem('own');
      users.close();
      return roles.save();
    },
  };
}

// Cambiar el nombre (R3.5) o el correo (R3.6): lo escrito, el correo que no se puede usar y guardar.
export function useChangeSheet(person: PersonRow, field: 'name' | 'email') {
  const users = useUsersContext();
  // local: lo que se escribe es de quien lo cambia, en su dispositivo.
  const [value, setValue] = useState(field === 'name' ? (person.name ?? '') : person.email);
  // local: lo que contestó el servidor a este dispositivo.
  const [problem, setProblem] = useState<string>();
  return {
    value,
    online: users.online,
    error: emailProblem(problem, value, users.people, person.id),
    type(text: string) {
      setValue(text);
      setProblem(undefined);
    },
    close: users.close,
    async save() {
      if (field === 'email' && value.trim() === person.email) return users.close();
      const refused = await change(users, person, field, value);
      if (refused) return setProblem(refused);
      return users.close();
    },
  };
}
