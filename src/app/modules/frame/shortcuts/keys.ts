// Los atajos de arranque de los avisos del marco y de «Sin permiso» (Zócalo 13 · R3, R4.1), como los
// deja normalizeCombo. Los que valen en toda la aplicación están en keyboard-shortcuts/app-keys.ts.
export const keys: Record<string, string> = {
  'crash.goOn': 'Alt+S',
  'crash.report': 'Alt+V',
  'version-notice.later': 'Alt+N',
  'version-notice.update': 'Alt+A',
  'update-required.update': 'Alt+A',
  'no-permission.copy': 'Alt+C',
};
