// Los ajustes de las fotos de los productos en Administración (06 · R12): el grupo Catálogo, el panel
// con los tres números y su valor de arranque, guardar lo escrito, lo que no vale y su tecla.
import { fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startKeyboard } from '../../testing/keyboard.ts';
import { openAdministration, saveOf, seller, tab } from '../../views/basic/administration/kit.tsx';

const field = (name: string) => screen.getByLabelText(name) as HTMLInputElement;
const type = (name: string, value: string) => {
  const input = field(name);
  input.value = value;
  fireEvent.focusOut(input);
};

describe('Administración, las fotos de los productos', () => {
  let stop: () => void;
  beforeEach(() => {
    stop = startKeyboard();
  });
  afterEach(() => stop());

  it('administration-R12: el grupo dice el tamaño de una foto, y el panel los tres con su arranque', async () => {
    openAdministration();
    fireEvent.click(await screen.findByRole('tab', { name: /Tamaño de una foto.*20 MB/ }));
    expect(screen.getByRole('heading', { name: /Fotos de los productos/ })).toBeTruthy();
    expect(field('Tamaño de una foto').value).toBe('20');
    expect(field('Foto grande').value).toBe('1.280');
    expect(field('Miniatura').value).toBe('192');
    expect(screen.getByText('De arranque, 1.280 px')).toBeTruthy();
    expect(screen.getByText('De arranque, 192 px')).toBeTruthy();
  });

  it('administration-E60, R12.1: lo escrito se guarda al salir; fuera del rango dice entre cuánto va', async () => {
    const server = openAdministration({
      [saveOf('photoMaxMb')]: { body: { value: 10, version: 1 } },
    });
    fireEvent.click(await screen.findByRole('tab', { name: /Tamaño de una foto/ }));
    type('Tamaño de una foto', '10');
    await waitFor(() =>
      expect(server.bodies(saveOf('photoMaxMb'))).toEqual([{ value: 10, version: 0 }]),
    );
  });

  it('administration-E61: fuera de los rangos no guarda y dice entre cuánto va', async () => {
    const server = openAdministration();
    fireEvent.click(await screen.findByRole('tab', { name: /Tamaño de una foto/ }));
    type('Tamaño de una foto', '31');
    expect(await screen.findByText('Va un entero entre 1 y 30.')).toBeTruthy();
    type('Foto grande', '4000');
    expect(await screen.findByText('Va un entero entre 640 y 2.048.')).toBeTruthy();
    type('Miniatura', '50');
    expect(await screen.findByText('Va un entero entre 96 y 384.')).toBeTruthy();
    expect(server.sent.filter((s) => s.path.startsWith(saveOf('')))).toEqual([]);
  });

  it('sin el permiso, se ven y no se escriben', async () => {
    openAdministration({}, seller);
    fireEvent.click(await screen.findByRole('tab', { name: /Tamaño de una foto/ }));
    expect(field('Miniatura').readOnly).toBe(true);
  });

  it('app-E12: Alt F abre el panel de las fotos', async () => {
    openAdministration();
    await screen.findByRole('tab', { name: /Tamaño de una foto/ });
    fireEvent.keyDown(window, { key: 'F', code: 'KeyF', altKey: true });
    await waitFor(() =>
      expect(tab(/Tamaño de una foto/).getAttribute('aria-selected')).toBe('true'),
    );
  });
});
