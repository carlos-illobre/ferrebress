// Lo que haría cada opción en la 1.5, plegado (administration.md § 13.5; 06 · R3.7, R6, R7): la línea
// mientras se mira una opción de los tiempos de la sesión, el día en el mostrador, los días del vínculo
// con el deslizador y el calendario, y cuántos precios cambian con cada paso del redondeo.
import { fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import {
  all,
  forgetSamples,
  openAdministration,
  seller,
} from '../../views/v15/administration/kit.tsx';

const saveOf = (key: string) => `/api/administration/settings/${key}`;
const group = (name: string) => screen.findByRole('radio', { name: new RegExp(`^${name}`) });
// La primera con ese nombre: «24 h» es también de las horas sin conexión, más abajo.
const button = (name: RegExp) => screen.getAllByRole('button', { name })[0] as HTMLElement;
const prices = {
  total: 3486,
  changes: { 50000: 1650 },
  examples: [{ name: 'Martillo', calculated: '1500100' }],
};

describe('Administración en la 1.5, lo que haría cada opción', () => {
  afterEach(forgetSamples);

  it('06 · E32: mirar una opción de los tiempos dice lo que haría, sin elegirla; el día en el mostrador va plegado', async () => {
    const server = openAdministration();
    fireEvent.click(await group('Acceso'));
    expect(all('preview').every((one) => !(one as HTMLDetailsElement).open)).toBe(true);
    expect(screen.getByText('Un día en el mostrador')).toBeTruthy();
    expect(screen.getByText(/la sesión se cierra a las 13:10/)).toBeTruthy();
    expect(all('strip')).toHaveLength(1);
    fireEvent.mouseEnter(button(/^24 h$/));
    expect(
      screen.getByText('24 h · Entró a las 8:00: el tope llega a las 8:00, después de cerrar.'),
    ).toBeTruthy();
    fireEvent.mouseLeave(button(/^24 h$/));
    expect(screen.queryByText(/^24 h · /)).toBeNull();
    button(/^120 min$/).focus();
    expect(await screen.findByText(/120 min · .*volvió a las 13:30: sigue adentro/)).toBeTruthy();
    button(/^120 min$/).blur();
    // La de ahora no dice nada: es lo que ya pasa.
    fireEvent.mouseEnter(button(/^60 min$/));
    expect(screen.queryByText(/^60 min · /)).toBeNull();
    expect(server.bodies(saveOf('sessionIdle'))).toEqual([]);
  });

  it('06 · E38, E39: los días del vínculo se deslizan, con hasta cuándo dura y el calendario, y se guardan al soltar', async () => {
    const server = openAdministration({
      routes: { [saveOf('pairingDays')]: { body: { value: 45, version: 1 } } },
    });
    fireEvent.click(await group('Acceso'));
    expect(all('weeks')).toHaveLength(54);
    const slider = screen.getByRole('slider', { name: 'Días del vínculo' }) as HTMLInputElement;
    const expires = () => screen.getByText(/vence el/).textContent;
    const before = expires();
    fireEvent.input(slider, { target: { value: '45' } });
    await waitFor(() => expect(expires()).not.toBe(before));
    expect(server.bodies(saveOf('pairingDays'))).toEqual([]);
    fireEvent.pointerUp(slider);
    await waitFor(() =>
      expect(server.bodies(saveOf('pairingDays'))).toEqual([{ value: 45, version: 0 }]),
    );
    // Soltar sin cambiar no manda nada.
    fireEvent.keyUp(slider);
    expect(server.bodies(saveOf('pairingDays'))).toHaveLength(1);
  });

  it('06 · E39: en el celular, el calendario es de medio año; sin el permiso, no se desliza', async () => {
    openAdministration({ phone: true, who: seller });
    fireEvent.click(await screen.findByRole('button', { name: /^Acceso/ }));
    expect(await screen.findByText('Hasta cuándo dura')).toBeTruthy();
    expect(all('weeks')).toHaveLength(26);
    expect((screen.getByRole('slider') as HTMLInputElement).disabled).toBe(true);
  });

  it('06 · E18, R3.7: cada paso dice cuántos precios cambian, y mirarlo o tocarlo muestra cómo quedan, sin elegirlo', async () => {
    const server = openAdministration({
      routes: { '/api/administration/rounding': { body: prices } },
    });
    expect(await screen.findByText('Cuántos precios cambian')).toBeTruthy();
    expect(screen.getByText('3.486 precios')).toBeTruthy();
    expect(screen.getByText('Así quedan hoy')).toBeTruthy();
    fireEvent.mouseEnter(button(/^\$ 500(?![.,\d])/));
    expect(button(/^\$ 500(?![.,\d])/).textContent).toContain('1.650');
    expect(screen.getByText('Así quedan con $ 500')).toBeTruthy();
    fireEvent.mouseLeave(button(/^\$ 500(?![.,\d])/));
    expect(screen.getByText('Así quedan hoy')).toBeTruthy();
    fireEvent.click(button(/^\$ 10(?![.,\d])/));
    expect(screen.getByText('Así quedan con $ 10')).toBeTruthy();
    expect(server.bodies(saveOf('roundingStep'))).toEqual([]);
  });

  it('06 · E21: sin precios, el ejemplo de la regla', async () => {
    openAdministration();
    expect(await screen.findByText('Todavía no hay precios: este es un ejemplo.')).toBeTruthy();
    button(/^\$ 50(?![.,\d])/).focus();
    expect(await screen.findByText('$ 15.050')).toBeTruthy();
  });
});
