// Mandar lo elegido (Zócalo 13 · R5.7; diseño de keyboard-shortcuts, § 7.5): vale en el momento en esta
// computadora y va al servidor como la lista entera; si no lo acepta, vuelve a como estaba y avisa (la
// forma de 06 · R2.1). Con dos cambios seguidos vale la respuesta del último; lo que contesta cuando ya
// entró otra persona no se aplica.
import type { ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { notify } from '../../../platform/view/notify.ts';
import { person } from '../../sign-in/index.ts';
import { shortcutsApi } from '../api.ts';
import { savedChoices } from '../choices/copy.ts';
import { myChoices, sending } from '../choices/mine.ts';
import { listTexts } from '../texts.ts';

let latest = 0;

export async function sendChoices(next: ShortcutChoice[]): Promise<void> {
  const userId = person.get()?.userId as string;
  const before = myChoices.get();
  const turn = ++latest;
  myChoices.set({ hash: before?.hash ?? '', choices: next });
  sending.set(sending.get() + 1);
  const reply = await shortcutsApi.replace(next);
  sending.set(sending.get() - 1);
  if (turn !== latest || person.get()?.userId !== userId) return;
  if (reply.ok) {
    savedChoices.set(userId, reply.data);
    myChoices.set(reply.data);
    return;
  }
  myChoices.set(before);
  const text = reply.error === 'forbidden' ? listTexts.lostPermission : listTexts.failed;
  notify(text, 'triangle-alert');
}
