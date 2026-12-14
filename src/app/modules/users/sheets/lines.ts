// Los renglones de las confirmaciones y de «Se perdió un celular» en la 1.5 (02 · R4.1, R5.7; maqueta
// desktop/users y phone/users), resueltos para cualquier vista: qué le pasa a quien se da de baja, qué
// se sabe de cada celular, qué se va a cortar y qué se cortó.
import type { LostPhone, PersonRow } from '@ferrebress/shared/contracts/users';
import type { IconName } from '../../../platform/view/icon-name.ts';
import type { Words } from '../../../platform/view/words.ts';
import type { Receipt } from '../lost.ts';
import { sheetTexts as t } from './texts.ts';

type Line = { icon: IconName; words: Words };

// Dar de baja (R4.1): sus sesiones y sus celulares, si se ven (con «Cortar sesiones y huellas») y tiene.
export const offLines = (person: PersonRow): Line[] => [
  ...(person.sessions ? [{ icon: 'log-out' as const, words: t.offSessions(person.sessions) }] : []),
  ...(person.phones ? [{ icon: 'fingerprint' as const, words: t.offPhones(person.phones) }] : []),
  { icon: 'ban', words: t.offEntry },
  { icon: 'users', words: t.offKeeps },
];

// Lo que se sabe de un celular, en una línea: «sesión abierta · con huella».
export const phoneBits = (phone: LostPhone) =>
  [phone.sessions > 0 && t.openSession(phone.sessions), phone.passkey && t.withPrint]
    .filter(Boolean)
    .join(' · ');

// Lo que se va a cortar de ese celular.
export const cutLines = (device: string, phone: LostPhone): Line[] => [
  ...(phone.sessions > 0
    ? [{ icon: 'log-out' as const, words: t.cutSession(device, phone.sessions) }]
    : []),
  ...(phone.passkey ? [{ icon: 'fingerprint' as const, words: t.cutPrint }] : []),
];

// Lo que se cortó (R5.7: «Muestra qué cortó»).
export const receiptLines = (done: Receipt) => [
  ...(done.sessions > 0 ? [t.closedSessions(done.device, done.sessions)] : []),
  ...(done.passkey ? [t.removedPrint] : []),
];
