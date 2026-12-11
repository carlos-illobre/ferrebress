// La meta del armado del servidor (assembly.md § 7), aparte de las unitarias porque mide tiempos de la
// máquina: crear los módulos de hoy, un catálogo de 300 permisos en 30 grupos y un puerto por grupo, y
// correr el control, en menos de 50 ms. Los 30 módulos no existen todavía: los simulan sus grupos de
// permisos y sus puertos.
import { createPermissionCatalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/create-permission-catalog';
import { describe, expect, it } from 'vitest';
import { checkRegistries } from './check.ts';
import { createModules } from './modules.ts';
import { createPorts } from './ports.ts';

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

describe('la meta del armado del servidor (assembly.md § 7)', () => {
  it('los módulos de hoy, 300 permisos en 30 grupos y 30 puertos, armados y controlados en menos de 50 ms', () => {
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
