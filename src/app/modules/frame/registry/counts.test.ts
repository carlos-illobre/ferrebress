import { act, renderHook } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetFields, readFields } from '../../../platform/server/fields.ts';
import { option, part, tab, withPermissions } from '../../../testing/menu-registry/menus.ts';
import { countsFor, forgetCounts, useMenuCounts } from './counts.ts';
import { provideMenu, registeredMenu } from './registry.ts';
import type { Menu } from './types.ts';
import { menuFor } from './visible.ts';

// Una parte de la ferretería con sus números (00 · R1.9): las sugerencias de duplicados piden
// «catalog.merge»; el stock bajo, la sesión.
const parts = [
  part('catalog', 'Catálogo', [
    tab('products', 'Productos'),
    tab('duplicates', 'Duplicados', { need: 'catalog.merge', count: { field: 'd' } }),
  ]),
  part('warehouse', 'Depósito', [
    tab('stock', 'Stock', { count: { field: 's' } }),
    tab('toBuy', 'Para comprar'),
  ]),
];

// Más con las anomalías (suman a Más) y lo nuevo de Mejoras y errores (no suma: Zócalo 00 · R1.9).
const more = [
  option('administration', 'Administración', [
    tab('administration', 'Administración', {
      need: 'anomalies.review',
      count: { field: 'a' },
    }),
  ]),
  option('tickets', 'Mejoras y errores', [
    tab('tickets', 'Mejoras y errores', {
      need: 'tickets.handle',
      count: { field: 'n', toPart: false },
    }),
  ]),
];

const everything = withPermissions('catalog.merge', 'anomalies.review', 'tickets.handle');

const countsOf = (person: { permissions: readonly string[] }) => {
  const { result } = renderHook(() => useMenuCounts(menuFor(registeredMenu(), person)));
  return result;
};

describe('los números del menú, desde el registro (frame.md § 7.3)', () => {
  afterEach(() => {
    forgetFields();
    forgetCounts();
  });

  it('00 · E01c: tres sugerencias y nada de stock bajo; Duplicados lleva un 3 y Depósito ninguno; sin el permiso, ni la opción ni el número', async () => {
    provideMenu(parts, more);
    const counts = countsOf(everything);
    await act(() => readFields({ d: '3' }));
    expect(counts.current.tabs.duplicates).toBe(3);
    expect(counts.current.groups.catalog).toBe(3);
    expect(counts.current.groups.warehouse).toBeUndefined();
    expect(counts.current.tabs.stock).toBeUndefined();

    const menu = menuFor(registeredMenu(), withPermissions());
    expect(menu.parts[0]?.tabs.map((one) => one.id)).toEqual(['products']);
    const hidden = countsOf(withPermissions());
    expect(hidden.current.tabs.duplicates).toBeUndefined();
    expect(hidden.current.groups.catalog).toBeUndefined();
  });

  it('Zócalo 00 · E01c: una opción con tres cosas para mirar lleva un 3 y la otra no lleva número; quien no puede abrirla no ve el número', () => {
    const menu: Menu = {
      parts: [
        part('front', 'Atender', [
          tab('queue', 'La fila', { need: 'queue.view', count: { field: 'q' } }),
          tab('done', 'Atendidos', { count: { field: 'z' } }),
        ]),
      ],
      more: [],
    };
    const shown = countsFor(menuFor(menu, withPermissions('queue.view')), { q: 3 });
    expect(shown.tabs).toEqual({ queue: 3 });
    expect(shown.groups).toEqual({ front: 3 });
    const without = countsFor(menuFor(menu, withPermissions()), { q: 3 });
    expect(without.tabs).toEqual({});
    expect(without.groups).toEqual({});
  });

  it('00 · E59 y Zócalo 00 · E59: con 2 anomalías y 3 avisos nuevos, Más lleva un 2; Administración, un 2, y Mejoras y errores, un 3', async () => {
    provideMenu(parts, more);
    const counts = countsOf(everything);
    await act(() => readFields({ a: '2', n: '3' }));
    expect(counts.current.more).toBe(2);
    expect(counts.current.groups.administration).toBe(2);
    expect(counts.current.groups.tickets).toBe(3);
    expect(counts.current.tabs.tickets).toBe(3);
  });

  it('una pestaña que la persona no ve no suma aunque el campo llegue', async () => {
    provideMenu(parts, more);
    const counts = countsOf(withPermissions('tickets.handle'));
    await act(() => readFields({ a: '2', d: '4', n: '1', s: '5' }));
    expect(counts.current.more).toBe(0);
    expect(counts.current.groups.administration).toBeUndefined();
    expect(counts.current.groups.catalog).toBeUndefined();
    expect(counts.current.groups.warehouse).toBe(5);
    expect(counts.current.groups.tickets).toBe(1);
  });

  it('la parte suma los de todas sus pestañas visibles con número', () => {
    const menu: Menu = {
      parts: [
        part('business', 'Negocio', [
          tab('suppliers', 'Proveedores', { count: { field: 'o' } }),
          tab('customers', 'Clientes', { count: { field: 'c' } }),
          tab('notes', 'Notas', { count: { field: 'x', toPart: false } }),
        ]),
      ],
      more: [],
    };
    const counts = countsFor(menu, { o: 2, c: 3, x: 7 });
    expect(counts.tabs).toEqual({ suppliers: 2, customers: 3, notes: 7 });
    expect(counts.groups.business).toBe(5);
  });

  it('un campo vacío, en 0 o sin forma de número lo saca; sin el campo en la cabecera, el servidor no tiene nada que contar', async () => {
    provideMenu(parts, more);
    const counts = countsOf(everything);
    await act(() => readFields({ d: '3', s: '2' }));
    await act(() => readFields({ d: '', s: '2' }));
    expect(counts.current.tabs.duplicates).toBeUndefined();
    await act(() => readFields({ d: '0', s: '2' }));
    expect(counts.current.tabs.duplicates).toBeUndefined();
    await act(() => readFields({ d: 'x', s: '2' }));
    expect(counts.current.tabs.duplicates).toBeUndefined();
    expect(counts.current.tabs.stock).toBe(2);
    await act(() => readFields({}));
    expect(counts.current.tabs.stock).toBeUndefined();
  });

  it('al registrar otro menú, deja de escuchar los campos del anterior', async () => {
    provideMenu(parts, more);
    provideMenu([part('other', 'Otra', [tab('other', 'Otra')])], []);
    provideMenu(parts, more);
    const counts = countsOf(everything);
    await act(() => readFields({ s: '1' }));
    expect(counts.current.groups.warehouse).toBe(1);
  });

  it('frame.md § 9: cero pedidos propios; los números llegan con las respuestas de siempre', async () => {
    const fetching = vi.spyOn(globalThis, 'fetch');
    provideMenu(parts, more);
    const counts = countsOf(everything);
    await act(() => readFields({ s: '4' }));
    expect(counts.current.groups.warehouse).toBe(4);
    expect(fetching).not.toHaveBeenCalled();
    fetching.mockRestore();
  });

  it('frame.md § 9: contar 60 pestañas lleva menos de 1 ms', () => {
    const tabs = Array.from({ length: 60 }, (_, index) =>
      tab(`tab${index}`, `Pestaña ${index}`, { count: { field: 'q' } }),
    );
    const menu: Menu = { parts: [part('big', 'Grande', tabs)], more: [] };
    countsFor(menu, { q: 1 });
    const start = performance.now();
    for (let round = 0; round < 100; round += 1) countsFor(menu, { q: 1 });
    expect((performance.now() - start) / 100).toBeLessThan(1);
  });
});
