// Qué cambia cada ajuste de Administración, en una línea (06 · R1.3): largo en la computadora, que
// explica, y corto en el celular. El largo es la ayuda que declara su módulo (settings/<module>.ts).
import {
  type SettingKey,
  settingKeys,
  settingList,
} from '@ferrebress/shared/contracts/administration';

type Words = { long: string; short: string };

const short: Record<SettingKey, string> = {
  roundingStep: 'Al múltiplo siguiente',
  quickMargins: 'Teclas 1 a 5',
  sessionIdle: 'Sin usarla, se cierra',
  sessionMax: 'Desde que se entró',
  pairingDays: 'Sin estar en espejo',
  offlineHours: 'Con la huella, sin internet',
  googleAttempts: 'Por minuto, por dispositivo',
  passkeyAttempts: 'Por minuto, por dispositivo',
  failedAttempts: 'Por hora, por cuenta',
  reviewPercent: 'Costo que cambia más que esto',
  goneWarnPercent: 'Bajas de más se avisan',
  maxFileMb: 'El archivo más grande',
  confirmRows: 'Más filas se preguntan',
  filesMb: 'Al pasarlo, se borran los viejos',
  unappliedFileDays: 'Se borran pasados los días',
  photoMaxMb: 'El archivo más grande',
  business: 'Van en la factura',
};

export const what: Record<SettingKey | 'zone', Words> = {
  ...(Object.fromEntries(
    settingKeys.map((key) => [key, { long: settingList[key].help, short: short[key] }]),
  ) as Record<SettingKey, Words>),
  zone: {
    long: 'Se fijó al instalar: el día de las ventas y el cierre de caja',
    short: 'Se fija al instalar',
  },
};
