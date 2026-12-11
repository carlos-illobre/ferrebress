import { headerFields } from '@ferrebress/shared/assembly/header-fields';
import { catalog } from '@ferrebress/shared/assembly/permissions';
import { fixedRoles } from '@ferrebress/shared/assembly/roles';
import { describe, expect, it } from 'vitest';
import { checkRegistries } from './check.ts';

const real = { catalog, fixedRoles, headerFields, ports: [] };

describe('el control del armado del servidor (assembly.md § 4)', () => {
  it('lo que junta hoy la ferretería pasa', () => {
    expect(() => checkRegistries(real)).not.toThrow();
  });

  it('suma el control de lo compartido: un rol fijo con un permiso que no existe dice el rol', () => {
    const broken = [{ ...fixedRoles[0], key: 'seller', permissions: ['sales.fly'] }] as never;
    expect(() => checkRegistries({ ...real, fixedRoles: broken })).toThrow(
      'los roles fijos de «seller»: «sales.fly» no es un permiso',
    );
  });

  it('falla con un puerto sin llenar, y dice el módulo que lo pide y el que lo llena', () => {
    const ports = [{ name: 'accessCounts', asks: 'users', fills: 'sign-in' }];
    expect(() => checkRegistries({ ...real, ports })).toThrow(
      'El armado no cierra: los puertos de «users»: «accessCounts» no está lleno (lo llena «sign-in»)',
    );
  });
});
