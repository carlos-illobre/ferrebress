import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetCounts, watchCounts } from '../../../modules/frame/registry/counts.ts';
import { registeredMenu } from '../../../modules/frame/registry/registry.ts';
import { forgetFields, readFields } from '../../../platform/server/fields.ts';
import { part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { ScreenActions, ScreenBar } from './Header/ScreenActions.tsx';
import { frameKit as kit, openFrame } from './kit.tsx';

const admin: Person = {
  userId: '0190a000-0000-7000-8000-000000000201',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};

describe('el marco de la 1.5: los botones de la pantalla en la cabecera y los números de la pestaña', () => {
  afterEach(() => {
    forgetFields();
    forgetCounts();
    localStorage.clear();
    vi.restoreAllMocks();
  });
  it('T184: la pantalla abierta pone sus botones en la cabecera, después del ojo, y se van con ella', async () => {
    function Selling() {
      return (
        <ScreenActions>
          <button type="button">Cobrar</button>
        </ScreenActions>
      );
    }
    openFrame({
      who: admin,
      path: '/sell',
      parts: [
        part('sell', 'Vender', [{ ...tab('sell', 'Vender'), lazy: async () => Selling }]),
        part('catalog', 'Catálogo', [tab('products', 'Productos')]),
      ],
    });
    await kit.settle();
    const header = screen.getByRole('banner');
    const buttons = within(header)
      .getAllByRole('button')
      .map((one) => one.getAttribute('aria-label') ?? one.textContent);
    expect(buttons.slice(-2)).toEqual([expect.stringMatching(/los importes$/), 'Cobrar']);
    expect(within(kit.workArea()).queryByRole('button', { name: 'Cobrar' })).toBeNull();
    kit.tapPart('Catálogo');
    await kit.settle();
    expect(screen.queryByRole('button', { name: 'Cobrar' })).toBeNull();
  });

  it('T184: sin el marco, los botones de la pantalla quedan donde la pantalla los pone', () => {
    render(
      <ScreenActions>
        <button type="button">Cobrar</button>
      </ScreenActions>,
    );
    expect(screen.getByRole('button', { name: 'Cobrar' })).toBeTruthy();
  });

  it('E1a.47: en el celular, la pantalla abierta pone su acción principal en la barra de abajo, y se va con ella', async () => {
    function Users() {
      return (
        <ScreenBar>
          <button type="button">Autorizar a alguien</button>
        </ScreenBar>
      );
    }
    openFrame({
      who: admin,
      phone: true,
      path: '/sell',
      parts: [
        part('sell', 'Vender', [{ ...tab('sell', 'Vender'), lazy: async () => Users }]),
        part('catalog', 'Catálogo', [tab('products', 'Productos')]),
      ],
    });
    await kit.settle();
    expect(
      within(kit.workArea()).queryByRole('button', { name: 'Autorizar a alguien' }),
    ).toBeNull();
    expect(
      within(kit.actionBar()).getByRole('button', { name: 'Autorizar a alguien' }),
    ).toBeTruthy();
    kit.tapPart('Catálogo');
    await kit.settle();
    expect(screen.queryByRole('button', { name: 'Autorizar a alguien' })).toBeNull();
  });

  it('E1a.47: sin el marco, la acción principal queda donde la pantalla la pone', () => {
    render(
      <ScreenBar>
        <button type="button">Autorizar a alguien</button>
      </ScreenBar>,
    );
    expect(screen.getByRole('button', { name: 'Autorizar a alguien' })).toBeTruthy();
  });

  it('en el celular, la pestaña también lleva su número', async () => {
    openFrame({
      who: admin,
      phone: true,
      parts: [
        part('catalog', 'Catálogo', [
          tab('products', 'Productos'),
          tab('duplicates', 'Duplicados', { count: { field: 'd' } }),
        ]),
      ],
    });
    const stop = watchCounts(registeredMenu());
    await act(() => readFields({ d: '3' }));
    expect(kit.tabs()).toContain('Duplicados3');
    stop();
  });
});
