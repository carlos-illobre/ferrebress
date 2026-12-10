import { describe, expect, it } from 'vitest';
import { workPlanRoute } from './checks/work-plan/route.ts';
import { broken, healthy, project } from './work-plan-fixture.ts';

describe('workPlanRoute', () => {
  it('muestra la cadena más larga y los pasos hasta el cierre de cada entrega', () => {
    expect(workPlanRoute(project(healthy()))).toEqual([
      'Ruta crítica (11 pasos): E1a.01 → E1a.02 → E1a.03 → E2.01 → E2.02a → E2.03 → E2.04 → E9.01 → E9.02 → E10.01 → E10.02',
      '  hasta el cierre de E1a (E1a.03): 3 pasos',
      '  hasta el cierre de E2 (E2.04): 7 pasos',
      '  hasta el cierre de E3 (E3.02): 5 pasos',
      '  hasta el cierre de E9 (E9.02): 9 pasos',
      '  hasta el cierre de E10 (E10.02): 11 pasos',
    ]);
  });

  it('con ciclos, no calcula la ruta', () => {
    expect(workPlanRoute(broken('E2.02b', { deps: 'E2.01 y E2.02b.' }))).toEqual([
      'El plan tiene ciclos: pnpm plan dice cuáles.',
    ]);
  });
});
