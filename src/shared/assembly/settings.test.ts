import { describe, expect, it } from 'vitest';
import { settings } from './settings.ts';

describe('los ajustes para todos de la ferretería (06 · R1.3; diseño de 06, § 13.2)', () => {
  it('las claves de hoy no cambian de nombre, así lo guardado sigue valiendo', () => {
    expect(settings.settings.map((one) => one.id).sort()).toEqual(
      [
        'roundingStep',
        'quickMargins',
        'sessionIdle',
        'sessionMax',
        'pairingDays',
        'offlineHours',
        'googleAttempts',
        'passkeyAttempts',
        'failedAttempts',
        'reviewPercent',
        'goneWarnPercent',
        'maxFileMb',
        'confirmRows',
        'filesMb',
        'unappliedFileDays',
        'photoMaxMb',
        'business',
      ].sort(),
    );
  });

  it('06 · R1.3: los ocho grupos de la ferretería van antes que los cuatro de Zócalo; el de la IA no se lista', () => {
    expect(settings.listedGroups.map((one) => one.name)).toEqual([
      'Precios',
      'Listas de precios',
      'Vender',
      'La factura',
      'Depósito',
      'Compras',
      'Clientes',
      'Caja y negocio',
      'El negocio',
      'Acceso',
      'Sin conexión',
      'Mejoras y procesos',
    ]);
    expect(settings.groups.map((one) => one.id)).toContain('ai');
    const letters = settings.groups.map((one) => one.letter);
    expect(new Set(letters).size).toBe(letters.length);
  });

  it('06 · R2.1: el redondeo pide confirmación; la foto y las listas son de «Administración completa» (R23.4)', () => {
    expect(settings.settingOf('roundingStep').confirm).toBe(true);
    expect(settings.settingOf('photoMaxMb').edition).toBe('full');
    expect(settings.settingOf('reviewPercent').edition).toBe('full');
    expect(settings.settingOf('quickMargins').edition).toBe('simple');
  });
});
