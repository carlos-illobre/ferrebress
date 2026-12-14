// Lo que comparten la tarjeta de la computadora y la del celular (maqueta desktop/users y phone/users): los
// avisos de una línea con su porqué en «?» (02 · R3, R4, R7.11), la ayuda «?», el botón de cada cosa que
// se le puede hacer a la persona y el que lleva a Configuración en la propia (R5.1).

import type { ComponentChildren } from 'preact';
import {
  type Act,
  type CardView,
  type CutView,
  type PeopleModel,
  personTexts as t,
} from '../../../../modules/users/model.ts';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Button, type ButtonLook } from '../../ui/button/Button.tsx';
import { HelpQ } from '../../ui/help/HelpQ.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Notice } from '../../ui/notice/Notice.tsx';

export function Why({ title, why }: { title: string; why: string }) {
  return <HelpQ label={t.whyLabel} title={title} body={why} ok={t.ok} />;
}

export function Notes({ card }: { card: CardView }) {
  return (
    <>
      {card.notes.map((note) => (
        <Notice
          key={note.id}
          {...(note.tone && { tone: note.tone })}
          icon={note.icon}
          help={<Why title={note.title} why={note.why} />}
        >
          {note.line}
        </Notice>
      ))}
    </>
  );
}

// Cada cosa que se le puede hacer: su ícono, su aspecto y su atajo, si tiene (shortcuts/users.ts).
export const acts: Record<Act, { icon: IconName; look: ButtonLook; command?: string }> = {
  rename: { icon: 'pencil', look: 'soft' },
  email: { icon: 'mail', look: 'soft' },
  roles: { icon: 'shield-check', look: 'plain' },
  delete: { icon: 'trash-2', look: 'soft', command: 'remove' },
  deactivate: { icon: 'user-x', look: 'danger', command: 'deactivate' },
  activate: { icon: 'user-check', look: 'dark', command: 'activate' },
};

type ActProps = { act: Act; people: PeopleModel; block?: boolean; look?: ButtonLook };

export function ActButton({ act, people, block, look }: ActProps) {
  const { icon, command, ...shown } = acts[act];
  // En el celular, «Borrar» va abajo sin color (maqueta phone/users).
  const shownLook = look ?? (block && act === 'delete' ? undefined : shown.look);
  return (
    <Button
      {...(shownLook && { look: shownLook })}
      {...(block ? { block } : { size: 'sm' as const })}
      icon={icon}
      iconSize="s"
      doing={t.acts[act]}
      {...(command && { shortcut: { screen: 'users', command } })}
      onPress={() => people.run(act)}
    >
      {t.acts[act]}
    </Button>
  );
}

// La propia: sus sesiones y celulares se manejan en Configuración (02 · R5.1).
export function MineLink({ people }: { people: PeopleModel }) {
  return (
    <button type="button" class="me-link" onClick={people.goToMine}>
      <Icon name="settings" />
      <span class="grow">
        <b>{t.mine}</b>
        <span class="quiet">{t.mineWhere}</span>
      </span>
      <Icon name="chevron-right" size="s" />
    </button>
  );
}

// Una sesión o un celular de la tarjeta, con su «Cerrar» o «Quitar» si se le pueden cortar (02 · R7.11).
export type AccessProps = { access: CutView; people: PeopleModel };
export type DevProps = {
  icon: IconName;
  name: string;
  children: ComponentChildren;
  action: ComponentChildren;
};

export const cutButton = (label: string, cut: boolean, press: () => unknown) =>
  cut && (
    <Button look="soft" size="sm" doing={label} onPress={press}>
      {label}
    </Button>
  );
