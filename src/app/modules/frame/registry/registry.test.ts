import { describe, expect, it } from 'vitest';
import {
  genericMore,
  part,
  tab,
  withEverything,
  withPermissions,
} from '../../../testing/menu-registry/menus.ts';
import { fitTabs } from './fit-tabs.ts';
import { phoneParts } from './phone.ts';
import { type Menu, provideMenu, registeredMenu } from './registry.ts';
import { firstTab, isSoon, menuFor, tabAt } from './visible.ts';

// Una aplicación de ejemplo con cuatro partes: la primera pestaña de la primera todavía no existe.
const parts = [
  part('front', 'Atender', [
    tab('front', 'Atender', { path: null }),
    tab('queue', 'La fila', { count: { field: 'q' } }),
  ]),
  part('stockroom', 'Depósito', [
    tab('shelves', 'Estantes'),
    tab('extras', 'Lo que suma una extensión', { need: 'extension.extras' }),
    tab('moves', 'Movimientos'),
  ]),
  part('money', 'Plata', [tab('till', 'Caja'), tab('closings', 'Cierres')], 'front'),
  part('reports', 'Números', [tab('reports', 'Números', { need: 'reports.view' })]),
];

// Con todo: el catálogo de prueba y los permisos propios de la aplicación de ejemplo.
const everything = withPermissions(
  ...withEverything.permissions,
  'extension.extras',
  'reports.view',
);

const app = (): Menu => {
  provideMenu(parts, genericMore);
  return registeredMenu();
};

const ids = (list: readonly { id: string }[]) => list.map((one) => one.id);
const names = (list: readonly { name: { short: string } }[]) => list.map((one) => one.name.short);

// Nueve pestañas de 80 px y «Más» de 60 px: lo que mide la vista con useFit.
const nine = Array.from({ length: 9 }, (_, index) => tab(`t${index}`, `Pestaña ${index}`));
const measured = (count: number, room: number, each = 80) => ({
  widths: [...Array.from({ length: count }, () => each), 60],
  room,
});

describe('el registro del menú y qué ve cada persona (00 · R1)', () => {
  it('00 · E01: las cuatro partes en el orden que fijó la aplicación, y abre la primera opción que existe', () => {
    const menu = menuFor(app(), everything);
    expect(ids(menu.parts)).toEqual(['front', 'stockroom', 'money', 'reports']);
    expect(firstTab(menu)?.id).toBe('queue');
  });

  it('00 · E01b: con todo, las pestañas en el orden de la aplicación, y Más en el orden de los genéricos', () => {
    const menu = menuFor(
      app(),
      withPermissions(
        'extension.extras',
        'reports.view',
        'users.view',
        'roles.view',
        'audit-log.view',
        'settings.view',
      ),
    );
    expect(ids(menu.parts[1]?.tabs ?? [])).toEqual(['shelves', 'extras', 'moves']);
    expect(names(menu.more)).toEqual([
      'Procesos',
      'Mejoras y errores',
      'Usuarios',
      'Configuración',
      'Administración',
      'Manual',
    ]);
    expect(names(menu.more[2]?.tabs ?? [])).toEqual(['Usuarios', 'Roles', 'Quién hizo qué']);
  });

  it('00 · E02: lo que todavía no existe dice «Pronto» y no se abre', () => {
    const menu = menuFor(app(), everything);
    const soon = menu.parts[0]?.tabs[0];
    expect(soon && isSoon(soon)).toBe(true);
    expect(soon?.path).toBeUndefined();
    expect(firstTab(menu)?.id).not.toBe('front');
  });

  it('00 · E02b: el menú no depende del ambiente: lo que falta está con «Pronto» también en producción', () => {
    expect(menuFor.length).toBe(2);
    const menu = menuFor(app(), withPermissions());
    expect(menu.more.filter((one) => one.tabs.every(isSoon)).map((one) => one.id)).toEqual([
      'processes',
      'tickets',
    ]);
  });

  it('00 · E03: abre la primera opción, no la última usada', () => {
    const menu = menuFor(app(), everything);
    expect(tabAt(menu, '/closings')?.id).toBe('closings');
    expect(firstTab(menu)?.id).toBe('queue');
  });

  it('00 · R1.4: sin ninguna opción que pueda abrir, Configuración, que no pide permiso', () => {
    provideMenu([part('front', 'Atender', [tab('front', 'Atender', { path: null })])], genericMore);
    const menu = menuFor(registeredMenu(), withPermissions());
    expect(firstTab(menu)?.id).toBe('deviceSettings');
    expect(firstTab({ parts: [], more: [] })).toBeUndefined();
  });

  it('00 · R1.4: el manual, que se abre encima, no es la primera opción', () => {
    const onlyManual = { parts: [], more: genericMore.filter((one) => one.id === 'manual') };
    expect(firstTab(onlyManual)).toBeUndefined();
  });

  it('00 · E04: en 1366, 1920, 390 y 768 px la tira entra entera, sin desplazarse hacia el costado', () => {
    for (const room of [1366, 1920, 390, 768]) {
      const { shown, more } = fitTabs(nine, measured(9, room, 150));
      const used = shown.length * 150 + (more.length > 0 ? 60 : 0);
      expect(used).toBeLessThanOrEqual(room);
      expect(shown.length + more.length).toBe(9);
    }
  });

  it('00 · E57: nueve pestañas en 390 px: las primeras que entran enteras y «Más» con las que faltan, en su orden; la elegida marca «Más»', () => {
    const { shown, more, openInMore } = fitTabs(nine, measured(9, 390), 't6');
    expect(ids(shown)).toEqual(['t0', 't1', 't2', 't3']);
    expect(ids(more)).toEqual(['t4', 't5', 't6', 't7', 't8']);
    expect(openInMore?.id).toBe('t6');
    expect(fitTabs(nine, measured(9, 390), 't1').openInMore).toBeUndefined();
  });

  it('00 · E58: si entran todas, no hay «Más»', () => {
    const { shown, more } = fitTabs(nine.slice(0, 4), measured(4, 390));
    expect(ids(shown)).toEqual(['t0', 't1', 't2', 't3']);
    expect(more).toEqual([]);
    expect(fitTabs(nine, { widths: [], room: 0 }).more).toEqual([]);
  });

  it('00 · E61: en el celular, la fija va al lado de la primera y nunca a «Más», aunque no entren las demás', () => {
    const phone = phoneParts(menuFor(app(), everything).parts);
    expect(ids(phone)).toEqual(['front', 'stockroom', 'reports']);
    const front = phone[0]?.tabs ?? [];
    expect(ids(front)).toEqual(['front', 'till', 'queue']);
    const tight = fitTabs(front, { widths: [120, 200, 120, 60], room: 300 });
    expect(ids(tight.shown)).toEqual(['till']);
    expect(ids(tight.more)).toEqual(['front', 'queue']);
    const roomy = fitTabs(front, { widths: [120, 120, 120, 60], room: 320 });
    expect(ids(roomy.shown)).toEqual(['front', 'till']);
    expect(ids(roomy.more)).toEqual(['queue']);
  });

  // Lo que pasa en la ferretería lo dice 00 · E133 (hardware-store.test.ts).
  it('si la parte de al lado no se ve, la fijada sigue siendo una parte en el celular', () => {
    const lonely = [
      part('front', 'Atender', [tab('front', 'Atender', { need: 'front.use' })]),
      parts[2] as (typeof parts)[number],
    ];
    provideMenu(lonely, []);
    expect(ids(phoneParts(menuFor(registeredMenu(), withPermissions()).parts))).toEqual(['money']);
  });

  it('00 · E63: sea tira o cajones, cada vista trae su nombre y su número, en su orden', () => {
    const front = menuFor(app(), everything).parts[0];
    expect(front?.tabs.map((one) => [one.name.short, one.count?.field])).toEqual([
      ['Atender', undefined],
      ['La fila', 'q'],
    ]);
  });

  it('00 · E91: sin la extensión, están las demás pestañas en su orden, sin esa y sin «Pronto»', () => {
    const menu = menuFor(app(), withPermissions('reports.view'));
    const stockroom = menu.parts[1]?.tabs ?? [];
    expect(ids(stockroom)).toEqual(['shelves', 'moves']);
    expect(stockroom.some(isSoon)).toBe(false);
  });

  it('00 · R1.8: lo que no puede usar no aparece: ni la pestaña, ni la parte, ni la opción de Más sin pestañas', () => {
    const menu = menuFor(app(), withPermissions());
    expect(ids(menu.parts)).toEqual(['front', 'stockroom', 'money']);
    expect(ids(menu.more)).not.toContain('users');
    expect(ids(menu.more)).not.toContain('administration');
    const roles = menuFor(app(), withPermissions('roles.view'));
    expect(ids(roles.more.find((one) => one.id === 'users')?.tabs ?? [])).toEqual(['roles']);
  });

  it('una dirección que no está en el registro no es de ninguna pestaña: se abre la primera, nunca algo armado con ella', () => {
    const menu = app();
    expect(tabAt(menu, '/nowhere')).toBeUndefined();
    expect(tabAt(menu, '/shelvesx')).toBeUndefined();
    expect(tabAt(menu, '/shelves/3')?.id).toBe('shelves');
    expect(tabAt(menu, '/manual')).toBeUndefined();
  });

  it('una dirección que está dentro de dos pestañas es de la más larga: /users/roles es de Roles', () => {
    for (const tabs of [
      [
        tab('users', 'Usuarios', { path: '/users' }),
        tab('roles', 'Roles', { path: '/users/roles' }),
      ],
      [
        tab('roles', 'Roles', { path: '/users/roles' }),
        tab('users', 'Usuarios', { path: '/users' }),
      ],
    ]) {
      const menu: Menu = { parts: [part('people', 'Personas', tabs)], more: [] };
      expect(tabAt(menu, '/users/roles/new')?.id).toBe('roles');
      expect(tabAt(menu, '/users/roles')?.id).toBe('roles');
      expect(tabAt(menu, '/users')?.id).toBe('users');
    }
  });

  it('Más ordena las opciones de los genéricos aunque se registren en otro orden', () => {
    provideMenu([], [...genericMore].reverse());
    expect(ids(registeredMenu().more)).toEqual([
      'processes',
      'tickets',
      'users',
      'deviceSettings',
      'administration',
      'manual',
    ]);
  });
});
