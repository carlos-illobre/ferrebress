import { readFileSync } from 'node:fs';
import { settings } from '@ferrebress/shared/assembly/settings';
import { describe, expect, it } from 'vitest';

// La maqueta final de Administración: cada ajuste se declara como N("id", "nombre", "ayuda", …),
// C("id", "nombre", "ayuda", …) o { kind, id: "id", name: "nombre", what: "ayuda" }.
const mockup = readFileSync(
  'docs/design/mockups/v15/desktop/administration/administration.js',
  'utf8',
);
const declared = new Map(
  [
    ...mockup.matchAll(/[NC]\("([\w-]+)", "([^"]*)", "([^"]*)"/g),
    ...mockup.matchAll(/id: "([\w-]+)", name: "([^"]*)", what: "([^"]*)"/g),
  ].map(([, id, name, help]) => [id, { name, help }]),
);

// La clave de cada ajuste del registro y su identificador en la maqueta. Los datos del negocio son un
// panel en la maqueta, sin nombre ni ayuda propios.
const inMockup: Record<string, string> = {
  roundingStep: 'rounding',
  quickMargins: 'margins',
  photoMaxMb: 'photo-mb',
  reviewPercent: 'review-pct',
  goneWarnPercent: 'drop-pct',
  maxFileMb: 'list-mb',
  confirmRows: 'rows-warn',
  filesMb: 'files-mb',
  unappliedFileDays: 'unapplied-days',
  sessionIdle: 'idle',
  sessionMax: 'cap',
  pairingDays: 'link-days',
  offlineHours: 'offline-hours',
  googleAttempts: 'google-min',
  passkeyAttempts: 'fp-min',
  failedAttempts: 'failed-hour',
};

describe('el nombre y la ayuda de cada ajuste (administration.md § 13.2)', () => {
  it('son los de la maqueta final', () => {
    const shown = settings.settings
      .filter((one) => one.id in inMockup)
      .map((one) => [one.id, { name: one.name, help: one.help }]);
    const expected = shown.map(([id]) => [id, declared.get(inMockup[id as string] as string)]);
    expect(shown).toEqual(expected);
  });

  it('cada ajuste de la pantalla está en la maqueta, salvo los datos del negocio', () => {
    const groups = settings.listedGroups.map((group) => group.id);
    const listed = settings.settings
      .filter((one) => groups.includes(one.group))
      .map((one) => one.id);
    expect(listed.filter((id) => !(id in inMockup))).toEqual(['business']);
  });
});
