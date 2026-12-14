import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { layer, openSheets, people } from '../../views/v15/users/sheets-kit.tsx';
import { person as me } from '../sign-in/index.ts';

const button = (name: RegExp) => layer().getByRole('button', { name }) as HTMLButtonElement;
const lost = (phones: object[]) => ({
  body: { people: [{ userId: 'marcos', displayName: 'Marcos Paz', self: false, phones }] },
});
const android = {
  id: 'f1',
  deviceLabel: 'Chrome en Android',
  sessions: 1,
  passkey: true,
  lastUsedAt: 1,
};
const iphone = {
  id: 'f2',
  deviceLabel: 'Safari en iPhone',
  sessions: 0,
  passkey: true,
  lastUsedAt: null,
};

describe('lo que se abre encima de Usuarios en la 1.5: cortar, dar de baja y cambiar el nombre o el correo', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    me.set(undefined);
  });

  it('02 · R5.7: de quién es, cuál (si tiene uno solo, ya elegido), lo que se corta y «Cortar» sin confirmación', async () => {
    const sheets = openSheets({
      routes: {
        '/api/lost-phones': lost([android]),
        '/api/users/marcos/phones/f1/cut': { body: { sessions: 1, passkey: true } },
      },
    });
    await sheets.open('lost');
    expect(button(/Cortar/).disabled).toBe(true);
    fireEvent.click(await layer().findByRole('button', { name: /Marcos Paz/ }));
    expect(layer().getByText('Se corta, sin confirmación')).toBeTruthy();
    expect(
      layer().getByText('La sesión abierta en Chrome en Android: vuelve a la entrada.'),
    ).toBeTruthy();
    fireEvent.click(button(/Cortar/));
    await waitFor(() =>
      expect(sheets.server.bodies('/api/users/marcos/phones/f1/cut')).toEqual([{ from: 'lost' }]),
    );
  });

  it('02 · R5.7, R6: después de cortar, dice qué cortó y que queda en Quién hizo qué; «Listo» lo cierra', async () => {
    const sheets = openSheets({
      phone: true,
      routes: {
        '/api/lost-phones': lost([android, iphone]),
        '/api/users/marcos/phones/f2/cut': { body: { sessions: 0, passkey: true } },
      },
    });
    await sheets.open('lost');
    fireEvent.click(await layer().findByRole('button', { name: /Marcos Paz/ }));
    expect(button(/Cortar/).disabled).toBe(true);
    fireEvent.click(button(/Safari en iPhone/));
    fireEvent.click(button(/Cortar/));
    expect(await layer().findByText('Cortaste Safari en iPhone')).toBeTruthy();
    expect(layer().getByText('Se le quitó la huella y «Trabajar sin conexión».')).toBeTruthy();
    expect(layer().getByText(/Queda en Quién hizo qué/)).toBeTruthy();
    fireEvent.click(button(/Listo/));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('02 · R5.7: arranca en la persona de la tarjeta abierta', async () => {
    const sheets = openSheets({ routes: { '/api/lost-phones': lost([android]) } });
    await waitFor(() => expect(sheets.users().people).toBeTruthy());
    act(() => sheets.users().select('marcos'));
    await sheets.open('lost');
    expect(await layer().findByText(/La sesión abierta en Chrome en Android/)).toBeTruthy();
  });

  it('02 · R5.4: «Cerrar todas» pregunta antes, cuántas cierra, y las cierra', async () => {
    const sheets = openSheets({
      routes: { '/api/users/marcos/sessions/close': { body: { closed: 2 } } },
    });
    await waitFor(() => expect(sheets.users().people).toBeTruthy());
    act(() => sheets.users().select('marcos'));
    await sheets.open('close-all');
    expect(layer().getByText('¿Cerrar las 2 sesiones?')).toBeTruthy();
    expect(layer().getByText(/Sirve para un celular robado/)).toBeTruthy();
    fireEvent.click(button(/^Cerrar las 2/));
    await waitFor(() =>
      expect(sheets.server.bodies('/api/users/marcos/sessions/close')).toEqual([{}]),
    );
  });

  it('02 · R5.4: en el celular, antes de traer sus sesiones, cuenta las de la lista', async () => {
    const sheets = openSheets({ phone: true });
    await sheets.open('close-all');
    expect(layer().getByText('¿Cerrar las 2 sesiones?')).toBeTruthy();
    expect(layer().getByText(/Sirve si no sabés cuál es la del celular robado/)).toBeTruthy();
  });

  it('02 · R4.1: dar de baja pregunta antes y dice lo que le pasa', async () => {
    const sheets = openSheets({
      routes: { '/api/users/marcos/deactivate': { status: 409, body: { error: 'changed' } } },
    });
    await sheets.open('deactivate');
    expect(layer().getByText('¿Dar de baja a Marcos Paz?')).toBeTruthy();
    expect(layer().getByText(/Se cierran sus 2 sesiones/)).toBeTruthy();
    expect(layer().getByText(/Se le quita la huella de 1 celular/)).toBeTruthy();
    fireEvent.click(button(/^Dar de baja/));
    await waitFor(() =>
      expect(sheets.server.bodies('/api/users/marcos/deactivate')).toEqual([{ version: 1 }]),
    );
  });

  it('02 · R3.5: cambiar el nombre en la tarjeta, con «Guardar» y «Cancelar»', async () => {
    const marcos = people.find((one) => one.id === 'marcos');
    const renamed = { ...marcos, name: null, displayName: 'marcos@example.com', version: 2 };
    const sheets = openSheets({ routes: { '/api/users/marcos': { body: { person: renamed } } } });
    await sheets.open('rename');
    const box = screen.getByRole('textbox', { name: 'Nombre' }) as HTMLInputElement;
    expect(box.value).toBe('Marcos Paz');
    fireEvent.click(screen.getByRole('button', { name: /Cancelar/ }));
    expect(screen.queryByRole('textbox', { name: 'Nombre' })).toBeNull();
    await sheets.open('rename');
    fireEvent.input(screen.getByRole('textbox', { name: 'Nombre' }), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar/ }));
    await waitFor(() =>
      expect(sheets.server.bodies('/api/users/marcos')).toEqual([{ version: 1, name: null }]),
    );
  });

  it('02 · R3.5: en el celular, cambiar el nombre es una hoja con «Guardar» y «Cancelar»', async () => {
    const sheets = openSheets({ phone: true });
    await sheets.open('rename');
    expect(layer().getByText('Cambiar el nombre')).toBeTruthy();
    expect(button(/Guardar/)).toBeTruthy();
    fireEvent.click(button(/Cancelar/));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('02 · R3.6: cambiar el correo de quien nunca entró (también con Enter); uno ya cargado se dice junto al campo', async () => {
    const sheets = openSheets({
      routes: { '/api/users/pedro': { status: 409, body: { error: 'email-taken' } } },
    });
    await sheets.open('email', 'pedro');
    fireEvent.click(button(/Guardar el correo/));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await sheets.open('email', 'pedro');
    const email = layer().getByLabelText(/Correo de Google/);
    fireEvent.input(email, { target: { value: 'lucia@example.com' } });
    // Enter en la caja manda el formulario, como el botón.
    fireEvent.submit(email);
    expect(
      await layer().findByText('Ese correo ya está cargado: es de Lucía Ferreyra.'),
    ).toBeTruthy();
    expect(sheets.server.bodies('/api/users/pedro')).toEqual([
      { version: 1, email: 'lucia@example.com' },
    ]);
  });
});
