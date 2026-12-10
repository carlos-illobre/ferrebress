import { describe, expect, it, vi } from 'vitest';
import { type BusinessDay, onBusinessDay } from './clock.ts';
import { platformSettings } from './settings.ts';

// Un reloj de mentira que las pruebas mueven, y un `every` que corre cuando ellas quieren.
function setup(start: string) {
  let now = new Date(start);
  const jobs: { ms: number; job: () => Promise<void> }[] = [];
  const seen: BusinessDay[] = [];
  const deps = {
    clock: { now: () => now },
    every: (ms: number, job: () => Promise<void>) => void jobs.push({ ms, job }),
  };
  const fn = async (day: BusinessDay) => void seen.push(day);
  const tick = async (at: string) => {
    now = new Date(at);
    for (const { job } of jobs) await job();
  };
  return { deps, fn, seen, jobs, tick };
}

describe('el aviso al empezar cada día del negocio', () => {
  it('se apoya en every, sin un temporizador propio', async () => {
    const { deps, fn, jobs } = setup('2026-03-30T15:00:00Z');
    await onBusinessDay(deps, fn);
    expect(jobs.map(({ ms }) => ms)).toEqual([platformSettings.businessDayCheckMs]);
  });

  it('avisa a la medianoche de la zona del negocio, no a la de Greenwich', async () => {
    // 23:30 del 30 de marzo en Buenos Aires, que ya es 31 en Greenwich.
    const { deps, fn, seen, tick } = setup('2026-03-31T02:30:00Z');
    await onBusinessDay(deps, fn);
    await tick('2026-03-31T02:59:59Z');
    expect(seen).toEqual([]);
    await tick('2026-03-31T03:00:00Z');
    await tick('2026-03-31T03:01:00Z');
    expect(seen).toEqual([{ day: '2026-03-31', month: '2026-03', monthChanged: false }]);
  });

  it('dice cuándo cambió el mes', async () => {
    const { deps, fn, seen, tick } = setup('2026-03-31T20:00:00Z');
    await onBusinessDay(deps, fn);
    await tick('2026-04-01T02:59:00Z');
    await tick('2026-04-01T03:00:00Z');
    await tick('2026-04-02T03:00:00Z');
    expect(seen).toEqual([
      { day: '2026-04-01', month: '2026-04', monthChanged: true },
      { day: '2026-04-02', month: '2026-04', monthChanged: false },
    ]);
  });

  it('al arrancar después de un día apagado, avisa una vez antes de seguir', async () => {
    const { deps, fn, seen, tick } = setup('2026-05-04T13:00:00Z');
    await onBusinessDay(deps, fn, { lastDay: async () => '2026-04-30' });
    expect(seen).toEqual([{ day: '2026-05-04', month: '2026-05', monthChanged: true }]);
    await tick('2026-05-04T14:00:00Z');
    expect(seen).toHaveLength(1);
  });

  it('al arrancar el mismo día no avisa; sin día anterior, avisa como un mes nuevo', async () => {
    const same = setup('2026-05-04T13:00:00Z');
    await onBusinessDay(same.deps, same.fn, { lastDay: async () => '2026-05-04' });
    expect(same.seen).toEqual([]);
    const first = setup('2026-05-04T13:00:00Z');
    await onBusinessDay(first.deps, first.fn, { lastDay: async () => undefined });
    expect(first.seen).toEqual([{ day: '2026-05-04', month: '2026-05', monthChanged: true }]);
  });

  it('si lo que corre falla, vuelve a probar en la vuelta siguiente', async () => {
    const { deps, seen, tick } = setup('2026-03-30T15:00:00Z');
    let fail = true;
    await onBusinessDay(deps, async (day) => {
      if (fail) throw new Error('la base no contesta');
      seen.push(day);
    });
    await expect(tick('2026-03-31T03:00:00Z')).rejects.toThrow('la base no contesta');
    fail = false;
    await tick('2026-03-31T03:01:00Z');
    expect(seen).toEqual([{ day: '2026-03-31', month: '2026-03', monthChanged: false }]);
  });

  it('si falla al arrancar, el servidor arranca igual y vuelve a probar en la vuelta siguiente', async () => {
    const { deps, seen, tick } = setup('2026-05-04T13:00:00Z');
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    let fail = true;
    const started = onBusinessDay(
      deps,
      async (day) => {
        if (fail) throw new Error('la base no contesta');
        seen.push(day);
      },
      { lastDay: async () => '2026-04-30' },
    );
    await expect(started).resolves.toBeUndefined();
    expect(logged).toHaveBeenCalledOnce();
    fail = false;
    await tick('2026-05-04T13:01:00Z');
    await tick('2026-05-04T13:02:00Z');
    expect(seen).toEqual([{ day: '2026-05-04', month: '2026-05', monthChanged: true }]);
    logged.mockRestore();
  });
});
