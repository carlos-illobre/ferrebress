import { describe, expect, it } from 'vitest';
import { createModules } from './modules.ts';

describe('el armado de los módulos del servidor (assembly.md § 3.2)', () => {
  it('cada puerto registrado está lleno', () => {
    expect(createModules().ports.unfilled()).toEqual([]);
  });

  it('crea los módulos en el orden de la arquitectura: cada uno después de los que usa', () => {
    expect(createModules().modules.map((one) => one.name)).toEqual([
      'users',
      'administration',
      'sign-in',
      'device-link',
      'audit-log',
      'anomalies',
      'keyboard-shortcuts',
      'catalog',
      'price-lists',
    ]);
  });
});
