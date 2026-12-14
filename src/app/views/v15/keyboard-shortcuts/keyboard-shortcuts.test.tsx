import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { slotEntries } from '../../../modules/frame/index.ts';
import type { SettingsSection } from '../../../modules/frame/model.ts';
import { shortcutCatalog } from '../../../modules/keyboard-shortcuts/catalog.ts';
import { myChoices } from '../../../modules/keyboard-shortcuts/choices/mine.ts';
import { online } from '../../../platform/server/api.ts';
import { fakeServer } from '../../../testing/fake-server.ts';
import {
  alt,
  ana,
  catalog,
  path,
  saved,
  shortcutsList,
} from '../../../testing/keyboard-shortcuts/list.ts';
import './index.ts';
import { KeyboardShortcuts } from './KeyboardShortcuts.tsx';

const sections = (who: { permissions: readonly string[] }) =>
  slotEntries<SettingsSection>('device-settings.sections', who).filter(
    (one) => one.id === 'keyboard-shortcuts',
  );

const open = () => render(<KeyboardShortcuts />);
const rowOf = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });

describe('Configuración → Atajos de teclado en la 1.5', () => {
  shortcutsList();

  it('E46 (en parte): la sección está en Configuración con «Atajos de teclado», solo para la computadora', async () => {
    const [entry] = sections(ana);
    expect(entry).toMatchObject({
      need: 'keyboard-shortcuts.use',
      desktopOnly: true,
      title: { short: 'Atajos de teclado', long: 'Atajos de teclado' },
    });
    expect(sections({ permissions: [] })).toEqual([]);
    const Section = (entry as SettingsSection).section;
    render(<Section />);
    expect(await screen.findByRole('heading', { name: 'En toda la aplicación' })).toBeTruthy();
  });

  it('R5.1, R6.1: el mapa de atajos con sus grupos «Parte · Pantalla», cada acción con su tecla, y el buscador', () => {
    open();
    expect(screen.getAllByRole('heading').map((one) => one.textContent)).toEqual([
      'En toda la aplicación',
      'Vender · Usuarios',
      'Más · Roles',
    ]);
    expect(within(rowOf('Guardar')).getByText('Alt + G')).toBeTruthy();
    fireEvent.input(screen.getByRole('searchbox', { name: 'Buscá una acción o una tecla' }), {
      target: { value: 'alt + z' },
    });
    expect(screen.getAllByRole('heading').map((one) => one.textContent)).toEqual([
      'Vender · Usuarios',
    ]);
    fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'nada' } });
    expect(screen.getByText('Ningún atajo con «nada»')).toBeTruthy();
  });

  it('R6.1: el cero se dice entero y «Escanear» dice dónde vale, como en la maqueta', () => {
    shortcutCatalog.set({
      defaults: { ...catalog.defaults, 'app.menu': 'Alt+0', 'app.scan': 'Alt+E' },
      names: { ...catalog.names, 'app.menu': 'Ir al menú', 'app.scan': 'Escanear' },
    });
    open();
    expect(within(rowOf('Ir al menú')).getByText('Alt + 0 (cero)')).toBeTruthy();
    expect(within(rowOf('Escanear')).getByText('Donde la pantalla lo ofrece')).toBeTruthy();
  });

  it('R5.1: tocar una acción espera la tecla nueva, y la apretada queda sin «Guardar»', async () => {
    const server = fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Alt+Y' }]) });
    open();
    fireEvent.click(rowOf('Guardar'));
    expect(within(rowOf('Guardar')).getByText('Apretá la tecla nueva')).toBeTruthy();
    act(() => alt('Y'));
    expect(within(rowOf('Guardar')).getByText('Alt + Y')).toBeTruthy();
    await vi.waitFor(() => expect(server.bodies(path)).toHaveLength(1));
  });

  it('R5.1: con el teclado, Enter o Espacio en el renglón espera la tecla nueva, y otra tecla no', () => {
    open();
    fireEvent.keyDown(rowOf('Guardar'), { key: 'a' });
    expect(screen.queryByText('Apretá la tecla nueva')).toBeNull();
    fireEvent.keyDown(rowOf('Guardar'), { key: 'Enter' });
    expect(within(rowOf('Guardar')).getByText('Apretá la tecla nueva')).toBeTruthy();
    fireEvent.keyDown(rowOf('Buscar'), { key: ' ' });
    expect(within(rowOf('Buscar')).getByText('Apretá la tecla nueva')).toBeTruthy();
  });

  it('R5.5: tocar el aviso de por qué no se pudo elegir no vuelve a esperar la tecla', () => {
    open();
    fireEvent.click(rowOf('Guardar'));
    act(() => alt('F4'));
    fireEvent.click(screen.getByText('Esa tecla la usa el navegador; elegí otra'));
    expect(screen.queryByText('Apretá la tecla nueva')).toBeNull();
  });

  it('R5.5: una tecla que no se puede elegir dice por qué, en el renglón', () => {
    open();
    fireEvent.click(rowOf('Guardar'));
    act(() => alt('F4'));
    expect(screen.getByText('Esa tecla la usa el navegador; elegí otra')).toBeTruthy();
  });

  it('R5.4: la tecla que ya usa otra acción ofrece «Cambiarlas de lugar» o «Cancelar»', () => {
    open();
    fireEvent.click(rowOf('Guardar'));
    act(() => alt('B'));
    expect(screen.getByText('Alt + B ya es «Buscar»')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByText('Alt + B ya es «Buscar»')).toBeNull();
    fireEvent.click(rowOf('Guardar'));
    act(() => alt('B'));
    fakeServer({ [path]: saved([]) });
    fireEvent.click(screen.getByRole('button', { name: 'Cambiarlas de lugar' }));
    expect(within(rowOf('Guardar')).getByText('Alt + B')).toBeTruthy();
  });

  it('R5.6, R5.9: «Sin tecla» y «Volver a como viene» en el renglón cambiado y para todos', () => {
    myChoices.set({ hash: 'h', choices: [{ command: 'role.note', combo: null }] });
    fakeServer({ [path]: saved([]) });
    open();
    expect(within(rowOf('Nota')).getByText('Sin tecla')).toBeTruthy();
    const restores = screen.getAllByRole('button', { name: 'Volver a como viene' });
    expect(restores).toHaveLength(2);
    fireEvent.click(restores[1] as HTMLElement);
    expect(within(rowOf('Nota')).getByText('Alt + N')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Volver a como viene' })).toBeNull();
  });

  it('R5.6: «Volver a como viene» de arriba los vuelve todos', () => {
    myChoices.set({ hash: 'h', choices: [{ command: 'role.save', combo: 'Alt+Y' }] });
    fakeServer({ [path]: saved([]) });
    open();
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Volver a como viene' })[0] as HTMLElement,
    );
    expect(within(rowOf('Guardar')).getByText('Alt + G')).toBeTruthy();
  });

  it('R5.8: sin conexión dice «Sin conexión» y no se cambia nada', () => {
    act(() => online.set(false));
    open();
    expect(
      screen.getByText('Sin conexión: los atajos andan, pero se cambian con conexión'),
    ).toBeTruthy();
    fireEvent.click(rowOf('Guardar'));
    expect(screen.queryByText('Apretá la tecla nueva')).toBeNull();
  });
});
