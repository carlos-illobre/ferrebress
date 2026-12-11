import { headerFields } from '@ferrebress/shared/assembly/header-fields';
import { catalog } from '@ferrebress/shared/assembly/permissions';
import { fixedRoles } from '@ferrebress/shared/assembly/roles';
import { createPermissionCatalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/create-permission-catalog';
import { describe, expect, it } from 'vitest';
import { checkRegistries } from './check.ts';
import { createModules } from './modules.ts';
import { createPorts } from './ports.ts';

const real = { catalog, fixedRoles, headerFields, ports: [] };

// Un catálogo como el de una aplicación grande: 300 permisos en 30 grupos, cada uno con inclusiones.
function bigCatalog() {
  const groups = Array.from({ length: 30 }, (_, at) => ({ id: `m${at}`, name: `Módulo ${at}` }));
  const defs = groups.flatMap(({ id }) =>
    Array.from({ length: 10 }, (_, at) => ({
      id: `${id}.p${at}`,
      group: id,
      name: `Permiso ${at}`,
      explanation: 'Deja hacer algo',
      includes: at > 0 ? [`${id}.p${at - 1}`] : [],
    })),
  );
  return { groups, defs };
}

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

  it('assembly.md § 7: el armado y el control, en menos de 50 ms con 300 permisos y 30 módulos', () => {
    const { groups, defs } = bigCatalog();
    const started = performance.now();
    const big = createPermissionCatalog(defs, { groups });
    createModules();
    const ports = createPorts();
    for (const { id } of groups)
      ports.port({ name: `${id}.reader`, asks: id, fills: 'm0' }).fill(() => undefined);
    checkRegistries({ catalog: big, fixedRoles: [], headerFields: [], ports: ports.unfilled() });
    expect(performance.now() - started).toBeLessThan(50);
  });
});
