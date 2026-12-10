import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { setMode } from '../../../platform/appearance/theme.ts';
import { online } from '../../../platform/server/api.ts';
import { tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { frameKit as kit, openFrame } from '../../../views/v15/frame/kit.tsx';
import { provideReport } from './report.ts';

const admin: Person = {
  userId: '0190a000-0000-7000-8000-000000000101',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};
// Sin ningún permiso: solo lo que pide la sesión.
const nobody: Person = {
  ...admin,
  userId: '0190a000-0000-7000-8000-000000000102',
  name: 'Vera Paz',
  roles: [{ id: '0190a000-0000-7000-8000-00000000a003', name: 'Vendedor' }],
  permissions: [],
};

// Una pestaña con su pantalla, que dice algo para ver si se sigue leyendo.
const withScreen = (id: string, name: string, offline: 'works' | 'needs-internet') => ({
  ...tab(id, name),
  offline,
  lazy: async () => () => <p>Lo de {name}</p>,
});
const counterParts = [
  {
    id: 'sell',
    name: { short: 'Vender', long: 'Vender' },
    icon: 'shopping-cart' as const,
    tabs: [
      withScreen('sell', 'Vender', 'works'),
      withScreen('salesToday', 'Ventas del día', 'works'),
    ],
  },
  {
    id: 'catalog',
    name: { short: 'Catálogo', long: 'Catálogo' },
    icon: 'tags' as const,
    tabs: [withScreen('products', 'Productos', 'needs-internet')],
  },
];

const cut = () => act(() => online.set(false));
const back = () => act(() => online.set(true));

describe('el marco de la 1.5: el menú, la cabecera y Más', () => {
  afterEach(() => {
    online.set(true);
    localStorage.clear();
    setMode('light');
    provideReport();
  });

  it('Zócalo 00 · E01d: sin ningún permiso, el menú de la persona tiene «Avisar» y «Salir»', async () => {
    const { onSignOut } = openFrame({ who: nobody });
    expect(kit.toast()).toBe('');
    kit.openPerson('Vera Paz');
    fireEvent.click(kit.workArea());
    expect(screen.queryByRole('menu', { name: 'Tu sesión' })).toBeNull();
    kit.openPerson('Vera Paz');
    expect(kit.personOptions()).toEqual(['AvisarUn error o una mejora', 'Salir']);
    fireEvent.click(kit.personOption('Avisar'));
    expect(kit.toast()).toBe('Avisar · pronto.');
    kit.openPerson('Vera Paz');
    fireEvent.click(kit.personOption('Salir'));
    expect(onSignOut).toHaveBeenCalledOnce();
  });

  it('Zócalo 00 · E01d: en el celular, «Avisar» y «Salir» están en Más, y Avisar hace lo que pone Mejoras y errores', () => {
    let reported = 0;
    provideReport(() => {
      reported += 1;
    });
    openFrame({ who: nobody, phone: true });
    kit.openMore();
    expect(kit.personOptions()).toEqual(['AvisarUn error o una mejora', 'Salir']);
    fireEvent.click(kit.personOption('Avisar'));
    expect(reported).toBe(1);
  });

  it('Zócalo 00 · E03b: minimizado queda con los íconos, cada uno con su nombre; vuelve a agrandarse y arranca agrandado', () => {
    const { unmount } = openFrame({ who: admin });
    expect(kit.isMinimized()).toBe(false);
    kit.toggleMinimized();
    expect(kit.isMinimized()).toBe(true);
    expect(kit.minimizeButton().getAttribute('aria-label')).toBe('Agrandar el menú');
    // El nombre sigue siendo el del botón: es el que dice al pasar el mouse o con Tab.
    expect(kit.part('Catálogo')).toBeTruthy();
    kit.toggleMinimized();
    expect(kit.isMinimized()).toBe(false);
    kit.toggleMinimized();
    unmount();
    openFrame({ who: admin });
    expect(kit.isMinimized()).toBe(false);
  });

  it('Zócalo 00 · E24, E67: sin trabajo sin conexión, se corta la red: todo gris con «Sin conexión», se sigue leyendo y deja salir y avisar', async () => {
    const { onSignOut } = openFrame({ who: admin, parts: counterParts });
    await kit.settle();
    cut();
    expect(kit.offlineNotice()).toBe('Sin conexión');
    expect(kit.workIsGrey()).toBe(true);
    expect(screen.getByText('Lo de Vender')).toBeTruthy();
    expect(kit.isGrey('Vender')).toBe(true);
    expect(kit.isGrey('Catálogo')).toBe(true);
    kit.tapPart('Catálogo');
    expect(kit.title()).toBe('Vender');
    kit.openPerson('Lucía Ferreyra');
    fireEvent.click(kit.personOption('Avisar'));
    expect(kit.toast()).toBe('Avisar · pronto.');
    kit.openPerson('Lucía Ferreyra');
    fireEvent.click(kit.personOption('Salir'));
    expect(onSignOut).toHaveBeenCalledOnce();
  });

  it('Zócalo 00 · E25: con trabajo sin conexión, lo que anda sin conexión sigue y lo demás se pone gris', async () => {
    openFrame({ who: admin, parts: counterParts, worksOffline: true });
    await kit.settle();
    cut();
    expect(kit.offlineNotice()).toBe('');
    expect(kit.workIsGrey()).toBe(false);
    expect(kit.isGrey('Vender')).toBe(false);
    expect(kit.isGrey('Catálogo')).toBe(true);
    kit.tapTab('Ventas del día');
    await kit.settle();
    expect(kit.title()).toBe('Ventas del día');
  });

  it('Zócalo 00 · E26: con la conexión de vuelta anda sola, sin recargar y sin perder lo que había', async () => {
    openFrame({ who: admin, parts: counterParts });
    await kit.settle();
    const shown = screen.getByText('Lo de Vender');
    cut();
    back();
    expect(kit.offlineNotice()).toBe('');
    expect(kit.workIsGrey()).toBe(false);
    expect(kit.isGrey('Catálogo')).toBe(false);
    expect(screen.getByText('Lo de Vender')).toBe(shown);
  });

  it('Zócalo 00 · E71: el sol y la luna en el menú, también minimizado, y en la cabecera del celular; su nombre dice a qué modo lleva', () => {
    const { unmount } = openFrame({ who: admin });
    expect(kit.themeButton().getAttribute('aria-label')).toBe('Modo oscuro');
    kit.toggleMinimized();
    fireEvent.click(kit.themeButton());
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(kit.themeButton().getAttribute('aria-label')).toBe('Modo claro');
    unmount();
    openFrame({ who: admin, phone: true });
    fireEvent.click(kit.themeButton());
    expect(kit.themeButton().getAttribute('aria-label')).toBe('Modo oscuro');
  });

  it('el ojo, arriba en la computadora y en el celular, dice qué hace', () => {
    const { unmount } = openFrame({ who: nobody });
    expect(kit.eyeButton().getAttribute('aria-label')).toBe('Ocultar los importes');
    fireEvent.click(kit.eyeButton());
    expect(kit.eyeButton().getAttribute('aria-label')).toBe('Mostrar los importes');
    unmount();
    openFrame({ who: nobody, phone: true });
    expect(kit.eyeButton().getAttribute('aria-label')).toBe('Mostrar los importes');
  });
});
