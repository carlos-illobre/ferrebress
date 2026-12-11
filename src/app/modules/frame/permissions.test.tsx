// Lo que el marco hace con los permisos (00 · R1.4, R1.8; 02 · R7.7, R7.8): lo que no se puede usar no
// aparece; abierto por la dirección, «Sin permiso»; perdido mientras se usa, «Ya no tenés permiso» y
// a los 5 segundos a la primera opción.
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigate, route } from '../../platform/router.ts';
import { fakeServer } from '../../testing/fake-server.ts';
import { withoutCatalog } from '../../testing/menu.ts';
import { goneRoles, media, open, person } from '../../views/basic/frame/frame-test-kit.tsx';
import { Frame } from '../../views/basic/frame/index.ts';
import { Toasts } from '../../views/basic/ui/toast/Toast.tsx';

const seller: Person = {
  ...person,
  roles: [{ id: 'r2', name: 'Vendedor' }],
  permissions: ['offline.work'],
  rolesChangedBy: 'Graciela Benítez',
  rolesChangedAt: 1,
};
const holders = {
  roles: [{ id: 'r1', name: 'Administrador', people: ['Rubén Paredes', 'Graciela Benítez'] }],
  grantedBy: ['Rubén Paredes', 'Graciela Benítez'],
};
const users = () => <p>La pantalla de Usuarios</p>;

withoutCatalog();

describe('el marco con permisos', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    navigate('/', { replace: true });
  });

  it('users-E45: sin «Ver las personas», Usuarios no está en Más ni abre al entrar', () => {
    media();
    const { side } = open({ who: seller, screens: { users } });
    fireEvent.click(within(side).getByRole('button', { name: /Más/ }));
    expect(screen.queryByRole('button', { name: /Usuarios/ })).toBeNull();
    expect(screen.getByRole('main').textContent).not.toContain('La pantalla de Usuarios');
  });

  it('users-E45 y 02 · E86: por la dirección, dice qué falta y copia el pedido; sin «Ver las personas», ni quién lo tiene ni el pedido al servidor', async () => {
    media();
    const server = fakeServer({ '/api/permissions/users.view/holders': { body: holders } });
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    navigate('/users');
    open({ who: seller, screens: { users } });
    const main = screen.getByRole('main');
    expect((await within(main).findByRole('heading')).textContent).toBe(
      'No tenés permiso para Usuarios',
    );
    expect(main.textContent).toContain('«Ver las personas»');
    expect(main.textContent).not.toContain('Administrador');
    expect(server.sent).toEqual([]);
    await act(async () => {
      fireEvent.click(within(main).getByRole('button', { name: /Copiar el pedido/ }));
    });
    expect(writeText).toHaveBeenCalledWith(
      'Hola, soy Rubén Paredes. ¿Me podés dar el permiso «Ver las personas» en Ferrebress? Lo necesito para usar Usuarios.',
    );
    await act(async () => {
      fireEvent.click(within(main).getByRole('button', { name: /Ir a Configuración/ }));
    });
    expect(route.get().path).toBe('/device-settings');
  });

  it('users-E48: le sacan el permiso con Usuarios abierto: lo dice y a los 5 segundos va a la primera opción', async () => {
    media();
    vi.useFakeTimers();
    fakeServer({ '/api/permissions/users.view/holders': { body: holders } });
    navigate('/users');
    const frame = (who: Person) => (
      <div id="app">
        <Frame person={who} testing={false} onSignOut={() => {}} screens={{ users }} />
        <Toasts />
      </div>
    );
    const { rerender } = render(frame(person));
    expect(screen.getByRole('main').textContent).toBe('La pantalla de Usuarios');
    rerender(frame(seller));
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    const dialog = screen.getByRole('alertdialog', { name: 'Ya no tenés permiso para Usuarios' });
    expect(dialog.textContent).toContain('Graciela Benítez te sacó «Administrador» recién.');
    expect(dialog.textContent).toContain('Te llevo a Configuración');
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(route.get().path).toBe('/device-settings');
  });

  it('R7.7: con «Ver las personas», dice quién lo tiene y quién lo da, solo con nombres', async () => {
    media();
    const viewer: Person = { ...seller, permissions: ['users.view'] };
    fakeServer({ '/api/permissions/audit-log.view/holders': { body: holders } });
    navigate('/users/audit-log');
    open({ who: viewer, screens: { users } });
    const main = screen.getByRole('main');
    expect(await within(main).findByText('Administrador')).toBeTruthy();
    expect(main.textContent).toContain('1 rol · 2 personas');
    expect(main.textContent).toContain('Graciela Benítez');
    expect(main.textContent).toContain('Vendedor');
    expect(main.textContent).not.toContain('@');
  });

  it('audit-log-E13: Quién hizo qué por la dirección sin su permiso: «Sin permiso», sin pedirle nada', async () => {
    media();
    const viewer: Person = { ...seller, permissions: ['users.view'] };
    const server = fakeServer({ '/api/permissions/audit-log.view/holders': { body: holders } });
    navigate('/users/audit-log');
    open({ who: viewer, screens: { users } });
    const main = screen.getByRole('main');
    expect((await within(main).findByRole('heading')).textContent).toBe(
      'No tenés permiso para Quién hizo qué',
    );
    expect(main.textContent).toContain('«Ver quién hizo qué»');
    expect(main.textContent).not.toContain('La pantalla de Usuarios');
    expect(server.sent.map((sent) => sent.path)).toEqual([
      '/api/permissions/audit-log.view/holders',
    ]);
    // Con el permiso, la pantalla de Usuarios, que abre la pestaña; en otra dirección, también.
    act(() => navigate('/users'));
    expect(main.textContent).toContain('La pantalla de Usuarios');
  });

  it('audit-log-E13: si se lo sacan con la pestaña abierta, no: la cierra Usuarios (02 · R7.8)', () => {
    media();
    const viewer: Person = { ...seller, permissions: ['users.view', 'audit-log.view'] };
    fakeServer({});
    navigate('/users/audit-log');
    const frame = (who: Person) => (
      <Frame person={who} testing={false} onSignOut={() => {}} screens={{ users }} />
    );
    const { rerender } = render(frame(viewer));
    expect(screen.getByRole('main').textContent).toBe('La pantalla de Usuarios');
    rerender(frame({ ...viewer, permissions: ['users.view'] }));
    expect(screen.getByRole('main').textContent).toBe('La pantalla de Usuarios');
  });

  it('R7.7: sin ningún rol que lo tenga lo dice; con tres que lo dan, los separa con comas', async () => {
    media();
    fakeServer({
      '/api/permissions/audit-log.view/holders': {
        body: { roles: [], grantedBy: ['Ana', 'Beto', 'Ceci'] },
      },
    });
    navigate('/users/audit-log');
    open({ who: { ...seller, permissions: ['users.view'] }, screens: { users } });
    const main = screen.getByRole('main');
    expect(await within(main).findByText('Ningún rol lo tiene todavía.')).toBeTruthy();
    expect(main.textContent).toContain('0 roles · 0 personas');
    expect(main.textContent).toContain('Ana, Beto o Ceci.');
  });

  it('R7.8: si cambiaron los permisos de un rol que tiene, lo dice sin nombrar quién ni qué rol', async () => {
    media();
    fakeServer({ '/api/permissions/users.view/holders': { body: holders } });
    navigate('/users');
    const frame = (who: Person) => (
      <div id="app">
        <Frame person={who} testing={false} onSignOut={() => {}} screens={{ users }} />
      </div>
    );
    const { rerender } = render(frame(person));
    // Sigue con los mismos roles: cambiaron los permisos de uno. Quien le cambió los roles alguna vez
    // no tiene nada que ver: no se lo nombra.
    rerender(frame({ ...person, permissions: ['offline.work'], rolesChangedBy: 'Graciela' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog.textContent).toContain('Cambiaron los permisos de un rol que tenés.');
    expect(dialog.textContent).not.toContain('Graciela');
    expect(goneRoles(dialog)).toEqual([]);
    fireEvent.click(within(dialog).getByRole('button', { name: /Ir a Configuración ahora/ }));
  });

  it('R7.7: con un rol y una persona, en singular', async () => {
    media();
    fakeServer({
      '/api/permissions/audit-log.view/holders': {
        body: { roles: [{ id: 'r1', name: 'Administrador', people: ['Ana'] }], grantedBy: ['Ana'] },
      },
    });
    navigate('/users/audit-log');
    open({ who: { ...seller, permissions: ['users.view'] }, screens: { users } });
    const main = screen.getByRole('main');
    expect(await within(main).findByText('1 persona')).toBeTruthy();
    expect(main.textContent).toContain('1 rol · 1 persona');
  });

  it('R7.8: también si la abrió por ser la primera, sin la dirección', async () => {
    media();
    fakeServer({ '/api/permissions/users.view/holders': { body: holders } });
    navigate('/', { replace: true });
    const frame = (who: Person) => (
      <div id="app">
        <Frame person={who} testing={false} onSignOut={() => {}} screens={{ users }} />
      </div>
    );
    const { rerender } = render(frame(person));
    expect(screen.getByRole('main').textContent).toBe('La pantalla de Usuarios');
    rerender(frame({ ...seller, rolesChangedBy: null }));
    expect(
      await screen.findByRole('alertdialog', { name: 'Ya no tenés permiso para Usuarios' }),
    ).toBeTruthy();
    expect(screen.getByRole('alertdialog').textContent).toContain(
      'Alguien te sacó «Administrador»',
    );
    expect(screen.getByRole('main').textContent).not.toContain('La pantalla de Usuarios');
  });
});
