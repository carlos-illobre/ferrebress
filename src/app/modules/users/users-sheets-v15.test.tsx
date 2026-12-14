import { catalog } from '@ferrebress/shared/assembly/permissions';
import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { online } from '../../platform/server/api.ts';
import { layer, notOwn, openSheets } from '../../views/v15/users/sheets-kit.tsx';
import { person as me } from '../sign-in/index.ts';
import { passkeyLinked } from '../sign-in/session.ts';
import { googleFrame, phone, startReply } from '../sign-in/sign-in-test-kit.ts';

const everything = catalog.permissions.map((one) => one.id);
const box = (name: string) =>
  layer().getByRole('checkbox', { name: new RegExp(`^${name}`) }) as HTMLInputElement;
const switchOf = (name: string) => layer().getByRole('switch', { name }) as HTMLButtonElement;
const button = (name: RegExp) => layer().getByRole('button', { name }) as HTMLButtonElement;
// El botón de Google pide un nonce nuevo apenas se abre «Confirmá que sos vos».
const askedNonce = (sheets: ReturnType<typeof openSheets>) =>
  waitFor(() => expect(sheets.server.sent.map((one) => one.path)).toContain('/api/start'));
const typeIn = (label: RegExp, value: string) =>
  fireEvent.input(layer().getByLabelText(label), { target: { value } });

describe('lo que se abre encima de Usuarios en la 1.5: autorizar y los roles de una persona', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    me.set(undefined);
  });

  it('02 · E82: un Superadministrador autoriza eligiendo entre Superadministrador, Administrador y Vendedor, uno o más', async () => {
    const sheets = openSheets({ permissions: everything });
    await sheets.open('authorize');
    for (const name of ['Superadministrador', 'Administrador', 'Vendedor']) {
      expect(box(name).checked).toBe(false);
      fireEvent.click(box(name));
      expect(box(name).checked).toBe(true);
    }
  });

  it('02 · E83 (T187): un Administrador sin lo del Superadministrador elige entre Administrador y Vendedor; el otro, apagado con el porqué', async () => {
    const sheets = openSheets({ permissions: notOwn });
    await sheets.open('authorize');
    expect(box('Superadministrador').disabled).toBe(true);
    expect(layer().getByText('Lo da solo quien lo tiene')).toBeTruthy();
    fireEvent.click(box('Superadministrador'));
    expect(box('Superadministrador').checked).toBe(false);
    for (const name of ['Administrador', 'Vendedor']) {
      fireEvent.click(box(name));
      expect(box(name).checked).toBe(true);
    }
  });

  it('02 · E83: en el celular, el interruptor del Superadministrador está apagado y los otros dos se prenden', async () => {
    const sheets = openSheets({ phone: true });
    await sheets.open('authorize');
    expect(switchOf('Superadministrador').disabled).toBe(true);
    fireEvent.click(switchOf('Vendedor'));
    expect(switchOf('Vendedor').getAttribute('aria-checked')).toBe('true');
  });

  it('02 · R3.3: autoriza con el correo, el nombre y los roles (también con Enter); un correo ya cargado se dice junto al campo con de quién es', async () => {
    const sheets = openSheets({ authorized: [{ status: 409, body: { error: 'email-taken' } }] });
    await sheets.open('authorize');
    typeIn(/Correo de Google/, 'MARCOS@example.com');
    typeIn(/^Nombre/, 'Marcos');
    fireEvent.click(box('Vendedor'));
    fireEvent.submit(layer().getByLabelText(/^Nombre/));
    expect(await layer().findByText('Ese correo ya está cargado: es de Marcos Paz.')).toBeTruthy();
    expect(sheets.server.bodies('/api/users').at(-1)).toEqual({
      email: 'MARCOS@example.com',
      name: 'Marcos',
      roles: ['seller'],
    });
    expect((layer().getByLabelText(/Correo de Google/) as HTMLInputElement).value).toBe(
      'MARCOS@example.com',
    );
  });

  it('02 · R3.3: sin ningún rol no se manda, y lo dice junto a los roles', async () => {
    const sheets = openSheets();
    await sheets.open('authorize');
    typeIn(/Correo de Google/, 'nueva@example.com');
    fireEvent.click(button(/^Autorizar/));
    expect(await layer().findByText(/Elegí al menos un rol/)).toBeTruthy();
    expect(sheets.server.bodies('/api/users').filter(Boolean)).toEqual([]);
  });

  it('02 · R2.2: sin conexión, autorizar espera la conexión', async () => {
    const sheets = openSheets();
    await sheets.open('authorize');
    online.set(false);
    await waitFor(() => expect(button(/^Autorizar/).disabled).toBe(true));
  });

  it('02 · R7.5: «Guardar los roles» se enciende con el primer cambio, «Con este cambio» dice lo que suma y lo que pierde, y guarda', async () => {
    const sheets = openSheets({
      routes: { '/api/users/marcos/roles': { body: { roles: ['admin'] } } },
    });
    await sheets.open('roles');
    expect(layer().getByText('Los roles de Marcos Paz')).toBeTruthy();
    expect(button(/Guardar los roles/).disabled).toBe(true);
    expect(layer().getByText('Todavía no cambiaste nada.')).toBeTruthy();
    fireEvent.click(box('Administrador'));
    fireEvent.click(box('Vendedor'));
    expect(layer().getByText(`Suma ${notOwn.length - 1}`)).toBeTruthy();
    expect(layer().getByText('Pierde 0')).toBeTruthy();
    expect(layer().getByText(`Queda con ${notOwn.length} permisos.`)).toBeTruthy();
    fireEvent.click(button(/Guardar los roles/));
    await waitFor(() =>
      expect(sheets.server.bodies('/api/users/marcos/roles')).toEqual([
        { version: 1, roles: ['admin'] },
      ]),
    );
  });

  it('02 · R7.5: sin ningún rol no se guarda, y dice que para que no pueda nada se la da de baja', async () => {
    const sheets = openSheets();
    await sheets.open('roles');
    fireEvent.click(box('Vendedor'));
    fireEvent.click(button(/Guardar los roles/));
    expect(await layer().findByText(/Tiene que quedar con al menos un rol/)).toBeTruthy();
    expect(sheets.server.bodies('/api/users/marcos/roles')).toEqual([]);
  });

  it('02 · R7.5: no se saca a sí misma «Administrar roles»: lo dice sin mandar nada', async () => {
    const sheets = openSheets();
    await sheets.open('roles', 'lucia');
    fireEvent.click(box('Vendedor'));
    fireEvent.click(box('Administrador'));
    fireEvent.click(button(/Guardar los roles/));
    expect(await layer().findByText(/No te podés sacar «/)).toBeTruthy();
    expect(sheets.server.bodies('/api/users/lucia/roles')).toEqual([]);
  });

  it('02 · R7.5: en el celular, «Igual que alguien» copia los roles de otra persona y dice lo que suma', async () => {
    const sheets = openSheets({ phone: true });
    await sheets.open('roles');
    expect(layer().getByText('¿Qué puede hacer Marcos?')).toBeTruthy();
    fireEvent.click(layer().getByRole('button', { name: /Lucía/ }));
    expect(switchOf('Administrador').getAttribute('aria-checked')).toBe('true');
    expect(switchOf('Vendedor').getAttribute('aria-checked')).toBe('false');
    expect(layer().getByText(`Suma ${notOwn.length - 1}`)).toBeTruthy();
    expect(button(/Guardar los roles/).disabled).toBe(false);
  });

  it('02 · R3.8: lo que da acceso pide confirmar que sos vos, encima de lo que estaba', async () => {
    const sheets = openSheets({
      routes: {
        '/api/users/marcos/roles': { status: 403, body: { error: 'confirm-first' } },
        '/api/start': startReply(),
      },
    });
    await sheets.open('roles');
    fireEvent.click(box('Administrador'));
    fireEvent.click(button(/Guardar los roles/));
    expect(await screen.findByRole('dialog', { name: 'Confirmá que sos vos' })).toBeTruthy();
    await askedNonce(sheets);
  });

  it('02 · R3.3: en el celular, sin ningún rol tampoco se manda', async () => {
    const sheets = openSheets({ phone: true });
    await sheets.open('authorize');
    typeIn(/Correo de Google/, 'nueva@example.com');
    fireEvent.click(button(/^Autorizar/));
    expect((await layer().findByRole('alert')).textContent).toContain('Elegí al menos un rol');
  });

  it('02 · R3.3: en el celular, «Igual que alguien» le da los roles de otra persona', async () => {
    const sheets = openSheets({ phone: true });
    await sheets.open('authorize');
    fireEvent.click(layer().getByRole('button', { name: /Marcos/ }));
    expect(switchOf('Vendedor').getAttribute('aria-checked')).toBe('true');
  });

  it('02 · R7.5, R7.14: en el celular, lo que pierde; copiar a quien tiene un rol cerrado no lo copia, y sin roles no se guarda', async () => {
    const sheets = openSheets({ phone: true });
    await sheets.open('roles');
    fireEvent.click(switchOf('Vendedor'));
    expect(layer().getByText('Pierde 1')).toBeTruthy();
    fireEvent.click(button(/Guardar los roles/));
    expect(await layer().findByText(/Tiene que quedar con al menos un rol/)).toBeTruthy();
    fireEvent.click(layer().getByRole('button', { name: /Héctor/ }));
    expect(switchOf('Superadministrador').getAttribute('aria-checked')).toBe('false');
    expect(layer().queryByText(/Tiene que quedar/)).toBeNull();
  });

  it('buscar es de la lista: no abre nada encima', async () => {
    const sheets = openSheets();
    await sheets.open('authorize');
    act(() => sheets.users().open({ kind: 'search' }));
    expect(screen.queryAllByRole('dialog')).toEqual([]);
  });

  it('02 · R3.8: dice qué da lo que se guarda; un pase de otra cuenta no confirma y lo dice', async () => {
    const frame = googleFrame();
    const sheets = openSheets({
      routes: {
        '/api/start': startReply(),
        '/api/session/confirm/google': { status: 403, body: { error: 'not-authorized' } },
      },
    });
    await sheets.open('authorize');
    act(() => sheets.users().askToConfirm(() => undefined, ['Puede vender']));
    expect(layer().getByText('Puede vender')).toBeTruthy();
    expect(layer().queryByRole('button', { name: /Con mi huella/ })).toBeNull();
    frame.ready();
    frame.credential('otra');
    expect((await layer().findByRole('alert')).textContent).toContain('No se pudo confirmar');
    await askedNonce(sheets);
  });

  it('02 · R3.8: en un celular con huella, también se confirma con la huella', async () => {
    phone();
    passkeyLinked();
    const sheets = openSheets({ phone: true, routes: { '/api/start': startReply() } });
    await sheets.open('authorize');
    act(() => sheets.users().askToConfirm(() => undefined));
    expect(layer().getByRole('button', { name: /Con mi huella/ })).toBeTruthy();
    await askedNonce(sheets);
  });
});
