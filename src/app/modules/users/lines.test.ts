import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { describe, expect, it } from 'vitest';
import { deactivateLines } from './lines.ts';
import { dialogTexts as t } from './texts.ts';

const person = { sessions: 2, phones: 1 } as PersonRow;

describe('lo que dice la confirmación de dar de baja (02 · R4.1, R9.2)', () => {
  it('con «Cortar sesiones y huellas», sus sesiones y sus celulares, y que ya no entra', () => {
    expect(deactivateLines(person, true)).toEqual([
      { icon: 'log-out', text: t.deactivateSessions(2) },
      { icon: 'fingerprint', text: t.deactivatePhones(1) },
      { icon: 'ban', text: t.deactivateEntry },
    ]);
  });

  it('sin el permiso, solo que ya no entra: el mismo criterio que la tarjeta, aunque el dato llegue', () => {
    expect(deactivateLines(person, false)).toEqual([{ icon: 'ban', text: t.deactivateEntry }]);
  });
});
