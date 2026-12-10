// Los atajos de arranque del manual (Zócalo 13 · R3, R4.1), como los deja normalizeCombo. «Volver» va
// con R, la de salir del manual (manual.md § 5), porque Alt + O es el modo claro u oscuro en toda la
// aplicación (R3.5).
export const keys: Record<string, string> = {
  'manual.computer': 'Alt+C',
  'manual.phone': 'Alt+L',
  'manual.back': 'Alt+R',
  'manual.clip': 'Alt+V',
  'manual.allSteps': 'Alt+T',
  'manual.previous': 'Alt+A',
  'manual.next': 'Alt+S',
  ...Object.fromEntries(
    Array.from({ length: 9 }, (_, at) => [`manual.step${at + 1}`, `Alt+${at + 1}`]),
  ),
  'manual-all-steps.close': 'Alt+T',
};
