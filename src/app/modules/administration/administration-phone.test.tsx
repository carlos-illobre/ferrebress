// Administración de la 1.5 en el celular, como la maqueta (phone/administration): las horas sin conexión
// se eligen de una lista desplegable, con su unidad (06 · R11.1).
import { fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { forgetSamples, openAdministration } from '../../views/v15/administration/kit.tsx';

const saveOf = (key: string) => `/api/administration/settings/${key}`;

describe('Administración de la 1.5 en el celular', () => {
  afterEach(forgetSamples);

  it('06 · R11.1: las horas sin conexión, de una lista desplegable con «24 horas»; se guardan al elegirlas', async () => {
    const server = openAdministration({
      phone: true,
      routes: { [saveOf('offlineHours')]: { body: { value: 8, version: 1 } } },
    });
    fireEvent.click(await screen.findByRole('button', { name: /^Acceso/ }));
    const hours = (await screen.findByRole('combobox', {
      name: 'Horas para entrar y trabajar sin conexión',
    })) as HTMLSelectElement;
    expect((screen.getByRole('option', { name: '24 horas' }) as HTMLOptionElement).selected).toBe(
      true,
    );
    fireEvent.change(hours, { target: { value: '8' } });
    await waitFor(() =>
      expect(server.bodies(saveOf('offlineHours'))).toEqual([{ value: 8, version: 0 }]),
    );
  });
});
