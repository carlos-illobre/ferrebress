import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFrame } from '../../../modules/frame/model.ts';
import { forgetCounts, watchCounts } from '../../../modules/frame/registry/counts.ts';
import { registeredMenu } from '../../../modules/frame/registry/registry.ts';
import { navigate } from '../../../platform/router.ts';
import { forgetFields, readFields } from '../../../platform/server/fields.ts';
import { notify } from '../../../platform/view/notify.ts';
import { option, part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { Header } from './Header/Header.tsx';
import { frameKit as kit, openFrame } from './kit.tsx';

const admin: Person = {
  userId: '0190a000-0000-7000-8000-000000000201',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};

const widths = { room: 0, each: 0 };
const sized = (name: 'clientWidth' | 'offsetWidth', value: () => number) =>
  Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get: value });

// happy-dom no mide: cada pestaña mide 100 y la fila, lo que diga la prueba.
function narrowStrip(room: number) {
  widths.room = room;
  widths.each = 100;
  sized('clientWidth', () => widths.room);
  sized('offsetWidth', () => widths.each);
}

describe('el marco de la 1.5: Más, la barra de abajo, la tira y «Próximamente»', () => {
  afterEach(() => {
    widths.room = 0;
    widths.each = 0;
    forgetFields();
    forgetCounts();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('Más, en la computadora: lo que está pronto no abre, una opción abre su pantalla y tocar afuera lo cierra', () => {
    openFrame({ who: admin });
    kit.openMore();
    expect(kit.moreOptions()).toContain('ProcesosPronto');
    kit.chooseInMore('Procesos');
    expect(kit.moreOptions()).toContain('ProcesosPronto');
    kit.chooseInMore('Usuarios');
    expect(kit.title()).toBe('Usuarios');
    expect(screen.queryByRole('menu', { name: 'Más' })).toBeNull();
    kit.openMore();
    fireEvent.click(kit.workArea());
    expect(screen.queryByRole('menu', { name: 'Más' })).toBeNull();
  });

  it('los números llegan a la pestaña, a su parte, a la opción de Más y a Más', async () => {
    const counted = { field: 'd' };
    openFrame({
      who: admin,
      parts: [
        part('catalog', 'Catálogo', [
          tab('products', 'Productos'),
          tab('duplicates', 'Duplicados', { count: counted }),
        ]),
      ],
      more: [option('users', 'Usuarios', [tab('users', 'Usuarios', { count: { field: 'u' } })])],
    });
    const stop = watchCounts(registeredMenu());
    await act(() => readFields({ d: '3', u: '2' }));
    expect(kit.partNames()).toContain('Catálogo3');
    expect(kit.partNames()).toContain('Más2');
    expect(kit.tabs()).toContain('Duplicados3');
    kit.openMore();
    expect(kit.moreOptions()).toEqual(['Usuarios2']);
    stop();
  });

  it('en el celular: la barra de abajo abre su parte, y Más es una hoja con la persona y las opciones', () => {
    openFrame({ who: admin, phone: true });
    kit.tapPart('Catálogo');
    expect(kit.title()).toBe('Productos');
    kit.openMore();
    expect(kit.moreOptions()).toContain('Usuarios');
    kit.chooseInMore('Usuarios');
    expect(kit.title()).toBe('Usuarios');
  });

  it('la tira, en la computadora: lo que no entra va a «Más», que dice cuál está abierta', () => {
    narrowStrip(250);
    openFrame({ who: admin, path: '/customerOrders' });
    expect(kit.selectedTab()).toBe('Más · Pedidos de clientes');
    kit.tapTab(/^Más · /);
    expect(kit.tabsInMore()).toEqual([
      'Ventas del día',
      'Presupuestos',
      'Pedidos de clientesAbierta',
    ]);
    kit.tapTab(/^Más · /);
    expect(screen.queryByRole('menu', { name: 'Más' })).toBeNull();
    kit.tapTab(/^Más · /);
    fireEvent.click(kit.workArea());
    expect(screen.queryByRole('menu', { name: 'Más' })).toBeNull();
    kit.tapTab(/^Más · /);
    fireEvent.click(
      within(screen.getByRole('menu', { name: 'Más' })).getByRole('menuitem', {
        name: 'Presupuestos',
      }),
    );
    expect(kit.title()).toBe('Presupuestos');
    kit.tapTab('Vender');
    expect(kit.title()).toBe('Vender');
  });

  it('la tira, en el celular: lo que no entra va a una hoja que dice de qué parte es', () => {
    narrowStrip(250);
    openFrame({ who: admin, phone: true });
    kit.tapTab(/^Más/);
    expect(screen.getByText('Las pestañas de Vender que no entran')).toBeTruthy();
    expect(kit.tabsInMore()).toContain('Presupuestos');
    const head = within(screen.getByRole('dialog', { name: 'Más' })).getByRole('heading', {
      name: 'Más',
    });
    fireEvent.pointerDown(head, { clientY: 0 });
    fireEvent.pointerUp(head, { clientY: 400 });
    expect(screen.queryByRole('menu', { name: 'Más' })).toBeNull();
    kit.tapTab(/^Más/);
    fireEvent.click(
      within(screen.getByRole('menu', { name: 'Más' })).getByRole('menuitem', {
        name: 'Presupuestos',
      }),
    );
    expect(kit.title()).toBe('Presupuestos');
    kit.tapTab(/^Más/);
    const sheet = within(screen.getByRole('menu', { name: 'Más' }));
    expect(kit.tabsInMore()).toContain('PresupuestosAbierta');
    fireEvent.click(sheet.getByRole('menuitem', { name: /^Presupuestos/ }));
    expect(kit.title()).toBe('Presupuestos');
    kit.tapTab('Caja');
    expect(kit.title()).toBe('Caja');
  });

  it('la tira, en el celular: el número de la pestaña que no entra llega a la hoja', async () => {
    narrowStrip(150);
    openFrame({
      who: admin,
      phone: true,
      path: '/products',
      parts: [
        part('catalog', 'Catálogo', [
          tab('products', 'Productos'),
          tab('duplicates', 'Duplicados', { count: { field: 'd' } }),
        ]),
      ],
    });
    const stop = watchCounts(registeredMenu());
    await act(() => readFields({ d: '3' }));
    kit.tapTab(/^Más/);
    expect(kit.tabsInMore()).toEqual(['ProductosAbierta', 'Duplicados3']);
    stop();
  });

  it('la tira, en el celular: una parte con una sola pestaña no la muestra', () => {
    openFrame({
      who: admin,
      phone: true,
      parts: [part('catalog', 'Catálogo', [tab('products', 'Productos')])],
    });
    expect(screen.queryByRole('tablist')).toBeNull();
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

  it('la cabecera pone los botones de la pantalla, su «…» y, en el celular, lo de abajo del título', () => {
    navigate('/', { replace: true });
    const dots = [{ title: '', actions: [{ id: 'print', label: 'Imprimir', run: () => {} }] }];
    function Shown({ phone }: { phone: boolean }) {
      const frame = useFrame({ person: admin, onSignOut: () => {} });
      return (
        <Header
          frame={frame}
          phone={phone}
          title="Vender"
          actions={<button type="button">Cobrar</button>}
          dots={dots}
          status={<span>Vínculo</span>}
        />
      );
    }
    const { rerender } = render(<Shown phone={false} />);
    expect(screen.getByRole('button', { name: 'Cobrar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Otras cosas' })).toBeTruthy();
    expect(screen.queryByText('Vínculo')).toBeNull();
    rerender(<Shown phone />);
    expect(screen.getByText('Vínculo')).toBeTruthy();
  });

  it('el aviso al pie va en las tostadas del marco, con su botón si trae uno', () => {
    openFrame({ who: admin });
    act(() => notify('Aviso guardado', 'check'));
    expect(screen.getByRole('status').textContent).toBe('Aviso guardado');
    const unlink = vi.fn();
    act(() => notify('Vinculado', 'link', { label: 'Desvincular', run: unlink }));
    fireEvent.click(screen.getByRole('button', { name: 'Desvincular' }));
    expect(unlink).toHaveBeenCalledOnce();
    expect(screen.queryByText('Vinculado')).toBeNull();
  });
});
