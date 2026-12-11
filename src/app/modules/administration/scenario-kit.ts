// Lo que comparten los conductores de Administración de las dos vistas: los ajustes de arranque como
// los trae el servidor, la hora del servidor y quien no tiene el permiso.
import type { AdministrationResponse } from '@ferrebress/shared/contracts/administration';

// La hora del servidor: miércoles 4 de noviembre de 2026, 14:30 en Buenos Aires.
export const now = Date.parse('2026-11-04T17:30:00Z');

export const initial: AdministrationResponse = {
  settings: {
    roundingStep: { value: 100_000, version: 0 },
    quickMargins: { value: [300, 200, 100, 50, 25], version: 0 },
    sessionIdle: { value: 60, version: 0 },
    sessionMax: { value: 8, version: 0 },
    pairingDays: { value: 30, version: 0 },
    offlineHours: { value: 24, version: 0 },
    googleAttempts: { value: 10, version: 0 },
    passkeyAttempts: { value: 20, version: 0 },
    failedAttempts: { value: 20, version: 0 },
    reviewPercent: { value: 50, version: 0 },
    goneWarnPercent: { value: 20, version: 0 },
    maxFileMb: { value: 30, version: 0 },
    confirmRows: { value: 200_000, version: 0 },
    filesMb: { value: 100, version: 0 },
    unappliedFileDays: { value: 30, version: 0 },
    photoMaxMb: { value: 20, version: 0 },
    business: { value: undefined as never, version: 0 },
  },
  businessTimeZone: 'America/Argentina/Buenos_Aires',
};

export const seller = {
  userId: 'marta',
  name: 'Marta Benítez',
  email: 'marta@example.com',
  roles: [{ id: 'v', name: 'Vendedora' }],
  permissions: ['users.view' as const],
  rolesChangedBy: null,
  rolesChangedAt: null,
};
