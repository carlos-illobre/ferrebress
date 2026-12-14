import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { fireEvent, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { option, part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { frameKit as kit, openFrame } from './kit.tsx';

const admin: Person = {
  userId: '0190a000-0000-7000-8000-000000000201',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};

describe('el marco de la 1.5: «Próximamente» (00 · R1.3)', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('«Próximamente»: lo que no está todavía, y sin nada para abrir', () => {
    const soonOnly = [part('soon', 'Lo que viene', [tab('later', 'Después', { path: null })])];
    const { unmount } = openFrame({
      who: admin,
      parts: soonOnly,
      more: [
        option('deviceSettings', 'Configuración', [
          tab('deviceSettings', 'Configuración', { path: null }),
        ]),
      ],
    });
    expect(screen.getByRole('heading', { name: 'Próximamente' })).toBeTruthy();
    unmount();
    openFrame({ who: admin, parts: [], more: [] });
    expect(screen.getByRole('heading', { name: 'Próximamente' })).toBeTruthy();
  });

  it('una pantalla que no se puede bajar sin red dice «Próximamente», con dos partes adonde ir', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    openFrame({
      who: admin,
      parts: [
        part('sell', 'Vender', [
          { ...tab('sell', 'Vender'), lazy: () => Promise.reject(new Error('sin red')) },
          tab('later', 'Después', { path: null }),
        ]),
        part('catalog', 'Catálogo', [tab('products', 'Productos')]),
      ],
    });
    await kit.settle();
    expect(screen.getByRole('heading', { name: 'Próximamente' })).toBeTruthy();
    expect(kit.tabs()).toEqual(['Vender', 'Después · Pronto']);
    fireEvent.click(within(kit.workArea()).getByRole('button', { name: 'Catálogo' }));
    expect(kit.title()).toBe('Productos');
  });

  it('«Próximamente», en el celular: la tarjeta con dos partes adonde ir', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    openFrame({
      who: admin,
      phone: true,
      parts: [
        part('sell', 'Vender', [
          { ...tab('sell', 'Vender'), lazy: () => Promise.reject(new Error('sin red')) },
        ]),
        part('catalog', 'Catálogo', [tab('products', 'Productos')]),
      ],
    });
    await kit.settle();
    expect(within(kit.workArea()).getByRole('heading', { name: 'Próximamente' })).toBeTruthy();
    fireEvent.click(within(kit.workArea()).getByRole('button', { name: 'Catálogo' }));
    expect(kit.title()).toBe('Productos');
  });
});
