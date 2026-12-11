// Los atajos de arranque de Administración y de la confirmación del redondeo (Zócalo 13 · R3, R4.1):
// «<pantalla>.<comando>» y su tecla, como la deja normalizeCombo. «Reintentar» comparte la R con el
// redondeo porque nunca se usan a la vez: se prueba primero el que está antes en su archivo.
export const keys: Record<string, string> = {
  'administration.retry': 'Alt+R',
  'administration.roundingStep': 'Alt+R',
  'administration.quickMargins': 'Alt+M',
  'administration.lists': 'Alt+L',
  'administration.zone': 'Alt+Z',
  'administration.sessionIdle': 'Alt+S',
  'administration.sessionMax': 'Alt+T',
  'administration.pairingDays': 'Alt+V',
  'administration.photos': 'Alt+F',
  'administration-groups.retry': 'Alt+R',
  'administration-groups.groups': 'Alt+G',
  'administration-confirm.confirm': 'Alt+P',
  'administration-confirm.cancel': 'Alt+C',
  'administration-confirm.retry': 'Alt+R',
  'administration-confirm.later': 'Alt+A',
};
