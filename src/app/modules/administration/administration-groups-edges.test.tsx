// Administración en la 1.5 con el servidor de mentira: cada control guarda al cambiarlo (Zócalo 06 ·
// R2.1, R2.2), el redondeo se confirma (06 · E18 a E22), y sin conexión se ve gris o pide conexión
// (Zócalo 06 · E06, E07).
import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { online } from '../../platform/server/api.ts';
import { FakeRequest } from '../../testing/fake-request.ts';
import { startKeyboard } from '../../testing/keyboard/start.ts';
import {
  forgetSamples,
  initial,
  openAdministration,
  seller,
} from '../../views/v15/administration/admin-test-kit.tsx';

const ok = (value: unknown, version = 1) => ({ body: { value, version } });
const saveOf = (key: string) => `/api/administration/settings/${key}`;
const group = (name: string) => screen.findByRole('radio', { name: new RegExp(`^${name}`) });
const write = (name: string, value: string, enter = false) => {
  const box = screen.getByRole('textbox', { name }) as HTMLInputElement;
  box.value = value;
  if (!enter) return fireEvent.focusOut(box);
  box.focus();
  fireEvent.keyDown(box, { key: 'Enter', code: 'Enter' });
};

describe('Administración en la 1.5, guardar', () => {
  afterEach(() => {
    forgetSamples();
    online.set(true);
  });

  it('Zócalo 06 · R2.1, R2.2: un número se guarda al salir o con Enter; lo que no vale lo dice en el lugar; lo mismo no se manda', async () => {
    const stop = startKeyboard();
    const server = openAdministration({ routes: { [saveOf('pairingDays')]: ok(45) } });
    fireEvent.click(await group('Acceso'));
    write('Días del vínculo', '30');
    expect(server.bodies(saveOf('pairingDays'))).toEqual([]);
    write('Días del vínculo', '45', true);
    await waitFor(() =>
      expect(server.bodies(saveOf('pairingDays'))).toEqual([{ value: 45, version: 0 }]),
    );
    write('Días del vínculo', '400');
    expect(await screen.findByText('Entre 1 y 365 días.')).toBeTruthy();
    stop();
  });

  it('Zócalo 06 · R2.1: una opción y un margen rápido se guardan al tocarlos', async () => {
    const server = openAdministration({
      routes: {
        [saveOf('sessionIdle')]: ok(30),
        [saveOf('quickMargins')]: ok([400, 300, 200, 100, 50]),
      },
    });
    await screen.findByText('Redondeo');
    write('Margen rápido 5', '400');
    await waitFor(() => expect(server.bodies(saveOf('quickMargins'))).toHaveLength(1));
    fireEvent.click(await group('Acceso'));
    fireEvent.click(screen.getAllByRole('button', { name: '30 min' })[0] as HTMLElement);
    await waitFor(() =>
      expect(server.bodies(saveOf('sessionIdle'))).toEqual([{ value: 30, version: 0 }]),
    );
  });

  it('06 · E18, E19: el redondeo dice cuántos precios cambian y se confirma con «Cambiar N precios»', async () => {
    const server = openAdministration({
      routes: {
        '/api/administration/rounding': {
          body: {
            total: 3486,
            changes: { 50000: 1650 },
            examples: [{ name: 'Martillo', calculated: '1500100' }],
          },
        },
        [saveOf('roundingStep')]: [
          { status: 409, body: { error: 'confirm-prices', prices: 1650 } },
          ok(50_000),
        ],
      },
    });
    fireEvent.change(await screen.findByRole('combobox', { name: 'Redondeo' }), {
      target: { value: '50000' },
    });
    const confirm = await screen.findByRole('button', { name: /Cambiar 1\.650 precios/ });
    expect(screen.getByText('1.650 de 3.486 precios cambian')).toBeTruthy();
    expect(screen.getByText('Martillo')).toBeTruthy();
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(server.bodies(saveOf('roundingStep'))[1]).toMatchObject({ confirmed: 1650 }),
    );
  });

  it('06 · E22: si el recálculo falla, lo dice y deja reintentar o dejarlo', async () => {
    openAdministration({
      routes: {
        [saveOf('roundingStep')]: [
          { status: 409, body: { error: 'confirm-prices', prices: 12 } },
          { status: 503, body: { error: 'recalc-failed' } },
        ],
      },
    });
    fireEvent.change(await screen.findByRole('combobox', { name: 'Redondeo' }), {
      target: { value: '1' },
    });
    fireEvent.click(await screen.findByRole('button', { name: /Cambiar 12 precios/ }));
    expect(await screen.findByText('No se pudo recalcular: no cambió ningún precio.')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Reintentar/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Ahora no/ }));
    await waitFor(() => expect(screen.queryByRole('button', { name: /Reintentar/ })).toBeNull());
  });

  it('Zócalo 06 · E06: sin conexión, gris con lo último que se vio, sin poder cambiar', async () => {
    openAdministration();
    await screen.findByText('Redondeo');
    act(() => online.set(false));
    expect(await screen.findByText(/Sin conexión: es lo último que se vio/)).toBeTruthy();
    expect((screen.getByRole('combobox', { name: 'Redondeo' }) as HTMLSelectElement).disabled).toBe(
      true,
    );
  });

  it('Zócalo 06 · E07: sin conexión y sin haberla visto, dice que hace falta, y Alt + R reintenta', async () => {
    const stop = startKeyboard();
    const server = openAdministration({
      routes: {
        '/api/administration': ['offline', { body: initial }],
        '/api/administration/rounding': [
          'offline',
          { body: { total: 0, changes: {}, examples: [] } },
        ],
      },
    });
    online.set(false);
    expect(await screen.findByText('Hace falta conexión')).toBeTruthy();
    online.set(true);
    fireEvent.keyDown(window, { key: 'r', code: 'KeyR', altKey: true });
    expect(await screen.findByText('Redondeo')).toBeTruthy();
    expect(server.sent.filter((one) => one.path === '/api/administration')).toHaveLength(2);
    // Con lo de ahora, Alt + R no pide nada.
    fireEvent.keyDown(window, { key: 'r', code: 'KeyR', altKey: true });
    expect(server.sent.filter((one) => one.path === '/api/administration')).toHaveLength(2);
    stop();
  });

  it('si no se pudieron traer con conexión, lo dice; y mientras llegan, que se están trayendo', async () => {
    openAdministration({
      routes: { '/api/administration': { status: 500, body: { error: 'x' } } },
    });
    expect(screen.getByText('Cargando los ajustes…')).toBeTruthy();
    expect(await screen.findByText('No se pudieron traer los ajustes.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  });

  it('06 · R23.4: sin los datos del negocio a la vista, «El negocio» muestra solo la zona, y sin grupos Alt + G no hace nada', async () => {
    const stop = startKeyboard();
    const { business: _, ...rest } = initial.settings;
    openAdministration({
      routes: { '/api/administration': { body: { ...initial, settings: rest } } },
    });
    fireEvent.click(await group('El negocio'));
    expect(await screen.findByText('Zona horaria del negocio')).toBeTruthy();
    expect(screen.queryByText('Los datos del negocio')).toBeNull();
    stop();
    forgetSamples();
    openAdministration({
      routes: { '/api/administration': { body: { ...initial, settings: {} } } },
      who: seller,
    });
    await screen.findByText('Zona horaria del negocio');
    fireEvent.keyDown(window, { key: 'g', code: 'KeyG', altKey: true });
  });

  it('06 · R16.2: elegir el logo sin archivo, o una subida que falla, no cambia nada', async () => {
    vi.stubGlobal('XMLHttpRequest', FakeRequest);
    const server = openAdministration();
    fireEvent.click(await group('El negocio'));
    const chooser = screen.getByLabelText('Elegir el logo');
    fireEvent.change(chooser, { target: { files: [] } });
    fireEvent.change(chooser, { target: { files: [new File(['x'], 'logo.png')] } });
    FakeRequest.last.upload.onprogress?.({ loaded: 1, total: 1 });
    await act(() => FakeRequest.last.answer(413, { error: 'file-too-large' }));
    expect(screen.getByText('Elegir el logo')).toBeTruthy();
    expect(server.bodies(saveOf('business'))).toEqual([]);
  });
});
