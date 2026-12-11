import { describe, expect, it, vi } from 'vitest';
import {
  genericMore,
  hardwareStoreParts,
  option,
  part,
  tab,
  testCatalog,
  withEverything,
} from '../../../testing/menu-registry/menus.ts';
import { checkMenu } from './check.ts';
import { fitTabs } from './fit-tabs.ts';
import { phoneParts } from './phone.ts';
import { provideMenu, registeredMenu } from './registry.ts';
import { menuFor } from './visible.ts';

const menu = (parts = hardwareStoreParts, more = genericMore) => ({ parts, more });

describe('el control del registro del menú (frame.md § 7.1)', () => {
  it('el menú de la ferretería y Más pasan el control, también contra el catálogo', () => {
    expect(() => checkMenu(menu(), testCatalog)).not.toThrow();
  });

  it('falla con un `id` repetido, también entre una parte y Más', () => {
    const twice = [part('a', 'A', [tab('x', 'X'), tab('x', 'Otra', { path: '/other' })])];
    expect(() => checkMenu(menu(twice, []))).toThrow(/x.*repetid/);
    const clash = [part('a', 'A', [tab('users', 'Usuarios', { path: '/mine' })])];
    expect(() => checkMenu(menu(clash))).toThrow(/users.*repetid/);
    const parts = [part('a', 'A', [tab('x', 'X')]), part('a', 'Otra', [tab('y', 'Y')])];
    expect(() => checkMenu(menu(parts, []))).toThrow(/parte «a» está repetida/);
  });

  it('falla con una dirección en dos pestañas', () => {
    const same = [part('a', 'A', [tab('x', 'X', { path: '/x' }), tab('y', 'Y', { path: '/x' })])];
    expect(() => checkMenu(menu(same, []))).toThrow(/\/x.*dos pestañas/);
  });

  it('falla con un `pinnedBeside` que no existe', () => {
    const pinned = [part('a', 'A', [tab('x', 'X')], 'nowhere')];
    expect(() => checkMenu(menu(pinned, []))).toThrow(/nowhere/);
  });

  it('falla con un `need` fuera del catálogo, también dentro de una condición', () => {
    const unknown = [part('a', 'A', [tab('x', 'X', { need: { any: ['users.view', 'made.up'] } })])];
    expect(() => checkMenu(menu(unknown, []), testCatalog)).toThrow(/made\.up/);
    expect(() => checkMenu(menu(unknown, []))).not.toThrow();
    const all = [part('a', 'A', [tab('x', 'X', { need: { all: ['made.up.too'] } })])];
    expect(() => checkMenu(menu(all, []), testCatalog)).toThrow(/made\.up\.too/);
  });

  it('falla con una opción de Más que no está en la lista de 00 · R1.2', () => {
    expect(() =>
      checkMenu(menu([], [option('extras', 'Extras', [tab('extras', 'Extras')])])),
    ).toThrow(/extras/);
  });

  it('el arranque no sigue con un menú roto: provideMenu falla y deja el de antes', () => {
    provideMenu(hardwareStoreParts, genericMore);
    const broken = [part('a', 'A', [tab('x', 'X')], 'nowhere')];
    expect(() => provideMenu(broken, [])).toThrow();
    expect(registeredMenu().parts).toBe(hardwareStoreParts);
  });

  it('registrar el menú no baja ninguna pantalla: la de una pestaña se baja al abrirla', async () => {
    const lazy = vi.fn(tab('x', 'X').lazy);
    provideMenu([part('a', 'A', [{ ...tab('x', 'X'), lazy }])], []);
    expect(lazy).not.toHaveBeenCalled();
    const Screen = (await registeredMenu().parts[0]?.tabs[0]?.lazy()) as () => null;
    expect(lazy).toHaveBeenCalledOnce();
    expect(Screen()).toBeNull();
  });
});

describe('la meta «El menú y `fitTabs`» (frame.md § 9)', () => {
  it('meta: armar el menú con 60 pestañas y fitTabs, en menos de 1 ms', () => {
    const parts = Array.from({ length: 6 }, (_, p) =>
      part(
        `p${p}`,
        `Parte ${p}`,
        Array.from({ length: 10 }, (_, t) =>
          tab(`p${p}t${t}`, `Pestaña ${t}`, { need: t % 2 ? 'users.view' : 'session' }),
        ),
        p === 1 ? 'p0' : undefined,
      ),
    );
    provideMenu(parts, genericMore);
    const fit = { widths: [...Array.from({ length: 11 }, () => 90), 64], room: 390 };
    const run = () => {
      const seen = menuFor(registeredMenu(), withEverything);
      for (const one of phoneParts(seen.parts)) fitTabs(one.tabs, fit, 'p0t9');
    };
    for (let warm = 0; warm < 50; warm++) run();
    const times = Array.from({ length: 21 }, () => {
      const started = performance.now();
      run();
      return performance.now() - started;
    }).sort((one, other) => one - other);
    expect(times[10]).toBeLessThan(1);
  });
});
