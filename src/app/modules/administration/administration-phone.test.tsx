// Administración de la 1.5 en el celular, como la maqueta (phone/administration): las horas sin conexión
// y el redondeo se eligen con «elegí», que abre la lista con su unidad y la de ahora marcada (06 · R11.1);
// el redondeo, además, se confirma (06 · E18).
import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { forgetSamples, openAdministration } from '../../views/v15/administration/kit.tsx';

const saveOf = (key: string) => `/api/administration/settings/${key}`;

describe('Administración de la 1.5 en el celular', () => {
  afterEach(forgetSamples);

  it('06 · R11.1: las horas sin conexión, de la lista de «elegí» con «24 horas» marcada; se guardan al elegirlas', async () => {
    const server = openAdministration({
      phone: true,
      routes: { [saveOf('offlineHours')]: { body: { value: 8, version: 1 } } },
    });
    fireEvent.click(await screen.findByRole('button', { name: /^Acceso/ }));
    fireEvent.click(await screen.findByRole('button', { name: '24 horas' }));
    const hours = within(
      screen.getByRole('dialog', { name: 'Horas para entrar y trabajar sin conexión' }),
    );
    expect(hours.getByRole('menuitem', { name: /^24 horas/ }).textContent).toBe('24 horasAhora');
    fireEvent.click(hours.getByRole('menuitem', { name: '8 horas' }));
    await waitFor(() =>
      expect(server.bodies(saveOf('offlineHours'))).toEqual([{ value: 8, version: 0 }]),
    );
  });

  it('06 · R11.1, E18: el redondeo, de la lista de «elegí»; al elegirlo pide confirmar los precios que cambian', async () => {
    const server = openAdministration({
      phone: true,
      routes: {
        [saveOf('roundingStep')]: { status: 409, body: { error: 'confirm-prices', prices: 12 } },
      },
    });
    fireEvent.click(await screen.findByRole('button', { name: /^Precios/ }));
    fireEvent.click(await screen.findByRole('button', { name: '$ 1.000' }));
    const steps = within(screen.getByRole('dialog', { name: 'Redondeo' }));
    expect(steps.getByRole('menuitem', { name: /^\$ 1\.000/ }).textContent).toBe('$ 1.000Ahora');
    fireEvent.click(steps.getByRole('menuitem', { name: '$ 500' }));
    await waitFor(() =>
      expect(server.bodies(saveOf('roundingStep'))[0]).toMatchObject({ value: 50_000 }),
    );
  });
});
