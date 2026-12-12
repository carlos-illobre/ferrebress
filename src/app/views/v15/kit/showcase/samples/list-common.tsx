// Lo que comparten las muestras de cómo se arma una lista (C8): las letras de la página, que se suman a las
// de las otras muestras, la nota chica y la «?».
import { shortcutHints } from '../../../../../platform/view/shortcut-hints.ts';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { ok } from '../../sample.ts';

const screen = 'showcase';
const hints = shortcutHints.get();
shortcutHints.set({
  ...hints,
  [screen]: { ...hints[screen], find: 'B', scan: 'E', groups: 'G', off: 'D' },
});
export const key = (command: string) => ({ screen, command });

export const note = (text: string) => <p class="t-detail">{text}</p>;
export const help = (label: string, body: string) => <HelpQ label={label} body={body} ok={ok} />;
