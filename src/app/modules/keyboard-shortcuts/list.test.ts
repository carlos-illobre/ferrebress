import { act, renderHook } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { rows, shortcutsList } from '../../testing/keyboard-shortcuts/list.ts';
import { provideMenu } from '../frame/index.ts';
import { shortcutCatalog } from './catalog.ts';
import { useKeyboardShortcuts } from './model.ts';

describe('Configuración → Atajos de teclado: la lista y el buscador', () => {
  const list = shortcutsList();

  it('R5.1, R6.1: la lista empieza por las de toda la aplicación y sigue cada «Parte · Pantalla» en el orden del menú', () => {
    const groups = list.model().screen.get().groups;
    expect(groups.map((group) => group.title)).toEqual([
      'En toda la aplicación',
      'Vender · Usuarios',
      'Más · Roles',
    ]);
    expect(groups[2]?.rows.map((one) => [one.name, one.key])).toEqual([
      ['Guardar', 'Alt + G'],
      ['Buscar', 'Alt + B'],
      ['Nota', 'Alt + N'],
      ['Duplicar', 'Alt + U'],
    ]);
  });

  it('R5.1: el buscador encuentra por el nombre de la acción, sin tildes, o por la tecla', () => {
    const model = list.model();
    model.search('GUARD');
    expect(rows(model).map((one) => one.command)).toEqual(['role.save']);
    model.search('alt + z');
    expect(rows(model).map((one) => one.command)).toEqual(['users.authorize']);
    expect(model.screen.get().empty).toBeUndefined();
    model.search('nada parecido ');
    expect(model.screen.get()).toMatchObject({
      groups: [],
      term: 'nada parecido ',
      empty: 'Ningún atajo con «nada parecido»',
    });
  });

  it('sin la lista de la capa todavía, no hay renglones', () => {
    shortcutCatalog.set(undefined);
    expect(list.model().screen.get().groups).toEqual([]);
  });

  it('una pantalla que no está en el menú va al final, en «Otras pantallas»', () => {
    provideMenu([], []);
    list.restart();
    expect(
      list
        .model()
        .screen.get()
        .groups.map((group) => group.title),
    ).toEqual(['En toda la aplicación', 'Otras pantallas']);
  });

  it('meta: buscar en una lista de 1.000 acciones tarda menos de 5 ms por tecla', () => {
    const defaults: Record<string, string> = {};
    const names: Record<string, string> = {};
    for (let i = 0; i < 1000; i++) {
      defaults[`screen-${i % 40}.action${i}`] = `Alt+${String.fromCharCode(65 + (i % 26))}`;
      names[`screen-${i % 40}.action${i}`] = `Acción número ${i}`;
    }
    shortcutCatalog.set({ defaults, names });
    const model = list.model();
    const typed = 'número 99';
    const times = Array.from({ length: 5 }, () =>
      [...typed].map((_, i) => {
        const start = performance.now();
        model.search(typed.slice(0, i + 1));
        return performance.now() - start;
      }),
    ).flat();
    const median = times.sort((a, b) => a - b)[Math.floor(times.length / 2)] as number;
    expect(median).toBeLessThan(5);
    expect(rows(model).length).toBeGreaterThan(0);
  });

  it('el gancho de la vista da lo mismo que el modelo y lo apaga al salir', () => {
    const { result, unmount } = renderHook(() => useKeyboardShortcuts());
    expect(result.current.groups[0]?.title).toBe('En toda la aplicación');
    act(() => result.current.search('guardar'));
    expect(result.current.term).toBe('guardar');
    unmount();
  });
});
