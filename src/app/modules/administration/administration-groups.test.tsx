// Administración en la 1.5, por grupos (administration.md § 13.5), con el servidor de mentira: el
// celular con una página por grupo, las letras de los grupos, los rangos cortos con su «?», los accesos
// directos a las pantallas que ponen otros módulos y los paneles que suman en sus grupos, y los datos del
// negocio. Las pantallas y los paneles de otros módulos son de muestra: llegan con su módulo.
import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { forgetCounts, watchCounts } from '../../modules/frame/registry/counts.ts';
import { forgetFields, readFields } from '../../platform/server/fields.ts';
import { startKeyboard } from '../../testing/keyboard/start.ts';
import {
  admin,
  all,
  forgetSamples,
  initial,
  one,
  openAdministration,
  samplePanel,
  sampleScreen,
  seller,
} from '../../views/v15/administration/admin-test-kit.tsx';
import type { Menu } from '../frame/index.ts';

const group = (name: string) => screen.getByRole('radio', { name: new RegExp(`^${name}`) });
const row = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });
const jump = (name: string) => screen.queryByRole('button', { name: new RegExp(`^${name}`) });
const withPermissions = (...permissions: string[]) => ({ ...admin, permissions }) as typeof admin;

describe('Administración en la 1.5', () => {
  afterEach(() => {
    forgetSamples();
    forgetCounts();
    forgetFields();
  });

  it('Zócalo 06 · E91, 06 · E91: en el celular, la lista de los grupos; «Vender» abre una página con solo sus ajustes y «‹ Atrás» vuelve', async () => {
    samplePanel({ id: 'discount', group: 'sell', need: 'session' }, 'Tope de descuento');
    sampleScreen({ id: 'list-files', need: 'session', title: 'Archivos', jump: true });
    openAdministration({ phone: true });
    expect(await screen.findByText('Los ajustes')).toBeTruthy();
    for (const name of ['Precios', 'Listas de precios', 'Vender', 'El negocio', 'Acceso'])
      expect(row(name)).toBeTruthy();
    expect(jump('Archivos')).toBeTruthy();
    expect(screen.queryByRole('radio')).toBeNull();
    fireEvent.click(row('Vender'));
    expect(await screen.findByText('Tope de descuento')).toBeTruthy();
    expect(screen.queryByText('Redondeo')).toBeNull();
    expect(screen.queryByText('Los ajustes')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Atrás/ }));
    expect(await screen.findByText('Los ajustes')).toBeTruthy();
  });

  it('Zócalo 06 · E92: Alt + G y la letra del grupo, sola, llevan a ese grupo, y ↓ recorre sus ajustes; en el celular no hay letras', async () => {
    const stop = startKeyboard();
    openAdministration();
    await screen.findByText('Redondeo');
    expect(all('letters').map((one) => one.textContent)).toEqual(['R', 'L', 'N', 'S']);
    fireEvent.keyDown(window, { key: 'g', code: 'KeyG', altKey: true });
    await waitFor(() => expect(one('focused')).toBe(group('Precios')));
    fireEvent.keyDown(one('focused') as HTMLElement, { key: 's', code: 'KeyS' });
    expect(await screen.findByText('Tiempo sin uso')).toBeTruthy();
    expect(screen.queryByText('Redondeo')).toBeNull();
    fireEvent.keyDown(one('focused') as HTMLElement, { key: 'ArrowDown', code: 'ArrowDown' });
    expect(one('marked')?.textContent).toMatch(/^Tiempo sin uso/);
    fireEvent.keyDown(window, { key: 'ArrowDown', code: 'ArrowDown' });
    expect(one('marked')?.textContent).toMatch(/^Tope desde que se entró/);
    stop();
    forgetSamples();
    openAdministration({ phone: true });
    await screen.findAllByText('Los ajustes');
    expect(all('letters')).toEqual([]);
  });

  it('Zócalo 06 · E95: los días del vínculo muestran su rango corto, «1 a 365 días», y su «?», sin la línea que explica; la ayuda dice qué cambia', async () => {
    openAdministration();
    fireEvent.click(await screen.findByRole('radio', { name: /^Acceso/ }));
    const help =
      'Cuánto dura el vínculo entre celular y computadora desde la última vez que estuvieron en espejo.';
    expect(await screen.findByText('1 a 365 días')).toBeTruthy();
    expect(screen.queryByText(help)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Días del vínculo' }));
    expect(screen.getByText(help)).toBeTruthy();
  });

  it('Zócalo 06 · E97, 06 · E97: con «Revisar las anomalías», su acceso, con su número, abre Anomalías sin pasar por Más, y desde ahí se llega a los ajustes, a IA y a Archivos de listas; sin el permiso no está', async () => {
    sampleScreen({
      id: 'anomalies',
      need: 'anomalies.review',
      title: 'Anomalías',
      jump: true,
      count: { field: 'a' },
    });
    sampleScreen({ id: 'ai', need: 'ai.use', title: 'IA', jump: true });
    sampleScreen({
      id: 'list-files',
      need: { all: ['price-lists.costs', 'administration.full'] },
      title: 'Archivos de listas',
      jump: true,
    });
    sampleScreen({ id: 'offline', need: 'session', title: 'Sin conexión' });
    const menu = {
      parts: [{ id: 'm', tabs: [{ id: 'anomalies', count: { field: 'a' } }] }],
      more: [],
    };
    const stop = watchCounts(menu as unknown as Menu);
    openAdministration();
    // El número llega con las respuestas de siempre; las de mentira no lo traen.
    await screen.findByText('Redondeo');
    await act(() => readFields({ a: '9' }));
    fireEvent.click(await screen.findByRole('button', { name: /^Anomalías\s*9$/ }));
    expect(await screen.findByText('Pantalla de Anomalías')).toBeTruthy();
    expect(jump('Anomalías')).toBeNull();
    expect(jump('IA')).toBeTruthy();
    expect(jump('Archivos de listas')).toBeTruthy();
    expect(jump('Sin conexión')).toBeNull();
    fireEvent.click(jump('Ajustes') as HTMLElement);
    expect(await screen.findByText('Redondeo')).toBeTruthy();
    stop();
    forgetSamples();
    sampleScreen({ id: 'anomalies', need: 'anomalies.review', title: 'Anomalías', jump: true });
    openAdministration({ who: seller });
    await screen.findAllByText('Redondeo');
    expect(jump('Anomalías')).toBeNull();
  });

  it('Zócalo 06 · E104, E105: el acceso a IA está con su permiso, y sin él no está', async () => {
    const ai = () => sampleScreen({ id: 'ai', need: 'ai.use', title: 'IA', jump: true });
    ai();
    openAdministration({ who: withPermissions('ai.use') });
    expect(await screen.findByRole('button', { name: /^IA/ })).toBeTruthy();
    forgetSamples();
    ai();
    openAdministration({ who: seller });
    await screen.findAllByText('Redondeo');
    expect(jump('IA')).toBeNull();
  });

  it('Zócalo 06 · E103, 06 · E103: lo que suma otro módulo va en su grupo; con «Administración completa» y «Conteos», está el depósito con los ajustes de los conteos', async () => {
    samplePanel(
      {
        id: 'counts',
        group: 'warehouse',
        need: { all: ['administration.full', 'stock-counts.use'] },
      },
      'Cada cuánto se cuenta',
    );
    openAdministration();
    fireEvent.click(await screen.findByRole('radio', { name: /^Depósito/ }));
    expect(await screen.findByText('Cada cuánto se cuenta')).toBeTruthy();
    forgetSamples();
    samplePanel(
      {
        id: 'counts',
        group: 'warehouse',
        need: { all: ['administration.full', 'stock-counts.use'] },
      },
      'Cada cuánto se cuenta',
    );
    openAdministration({ who: withPermissions('stock-counts.use') });
    await screen.findAllByText('Redondeo');
    expect(screen.queryByRole('radio', { name: /^Depósito/ })).toBeNull();
  });

  it('06 · E96: el grupo de los precios tiene el redondeo, los márgenes rápidos y el tamaño máximo de una foto (los días de un costo viejo llegan con su módulo)', async () => {
    openAdministration();
    expect(await screen.findByRole('combobox', { name: 'Redondeo' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Margen rápido 1' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Tamaño máximo de una foto' })).toBeTruthy();
    expect(screen.getByText('1 a 10.000 %')).toBeTruthy();
  });

  it('06 · E106: sin «Administración completa» no está el acceso a Archivos de listas', async () => {
    const files = { title: 'Archivos de listas', jump: true };
    sampleScreen({
      id: 'list-files',
      need: { all: ['price-lists.costs', 'administration.full'] },
      ...files,
    });
    openAdministration({ who: withPermissions('price-lists.costs') });
    await screen.findAllByText('Redondeo');
    expect(jump('Archivos de listas')).toBeNull();
  });

  it('06 · R23.4: lo que no llegó no está, y un grupo sin nada no va', async () => {
    const { roundingStep, quickMargins } = initial.settings;
    openAdministration({
      routes: {
        '/api/administration': { body: { ...initial, settings: { roundingStep, quickMargins } } },
      },
      who: seller,
    });
    expect(await screen.findByText(/Solo para ver/)).toBeTruthy();
    expect(screen.queryByRole('radio', { name: /^Acceso/ })).toBeNull();
    expect(screen.queryByText('Tamaño máximo de una foto')).toBeNull();
  });
});
