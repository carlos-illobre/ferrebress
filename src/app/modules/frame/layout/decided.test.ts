// Lo que decide el modelo del marco y la vista de la 1.5 solo dibuja (ADR-019): la marca de cada parte,
// pestaña y opción de Más, qué no se abre, si Más va marcado, lo que va en el área con su título y la tira
// con su «Más» (Zócalo 00 · R1.2, R1.3, R1.9, R1.11, R4.4; frame.md § 7.2).
import { describe, expect, it } from 'vitest';
import { tab } from '../../../testing/menu-registry/menus.ts';
import { texts } from '../texts.ts';
import { areaOf } from './area.ts';
import { moreActive, shownPart } from './shown.ts';
import { moreTabId, stripOf } from './strip.ts';
import { layoutTexts } from './texts.ts';

const online = { online: true, worksOffline: false };
const offline = { online: false, worksOffline: true };
const counts = (tabs: Record<string, number>, groups: Record<string, number> = {}) => ({
  tabs,
  groups,
  more: 0,
});
const part = (tabs: ReturnType<typeof tab>[]) => ({
  id: 'sell',
  name: { short: 'Vender', long: 'Vender' },
  icon: 'shopping-cart' as const,
  tabs,
});
const works = (id: string, name: string) => ({ ...tab(id, name), offline: 'works' as const });

describe('la marca de cada cosa la elige el modelo (00 · R1.3, R1.9, R4.4)', () => {
  it('«Pronto» gana a «Sin conexión», y «Sin conexión» al número', () => {
    const shown = shownPart(
      part([tab('soon', 'Cierres', { path: null }), tab('net', 'Cobros'), works('here', 'Caja')]),
      counts({ soon: 3, net: 2, here: 4 }),
      offline,
    );
    const [soon, net, here] = shown.tabs;
    expect(soon?.mark).toEqual({ kind: 'soon', text: texts.comingSoon });
    expect(soon?.label).toBe(`Cierres · ${texts.comingSoon}`);
    expect(net?.mark).toEqual({ kind: 'off', text: texts.offlineOption });
    expect(net?.label).toBe(`Cobros · ${texts.offlineOption}`);
    expect(here?.mark).toEqual({ kind: 'count', text: '4' });
    expect(here?.label).toBe('Caja');
  });

  it('sin número ni marca, no lleva marca; lo que no existe o no anda no se abre', () => {
    const shown = shownPart(
      part([tab('a', 'A'), tab('b', 'B', { path: null })]),
      counts({}),
      online,
    );
    expect(shown.tabs[0]?.mark).toBeUndefined();
    expect(shown.tabs[0]?.closed).toBe(false);
    expect(shown.tabs[1]?.closed).toBe(true);
    expect(shown.mark).toBeUndefined();
    expect(shown.closed).toBe(false);
    const gone = shownPart(part([tab('net', 'Cobros')]), counts({}, { sell: 5 }), offline);
    expect(gone.mark).toEqual({ kind: 'off', text: texts.offlineOption });
    expect(gone.closed).toBe(true);
  });
});

describe('Más va marcado (00 · R1.2, R1.10)', () => {
  const more = [{ id: 'closings' }, { id: 'suppliers' }];
  it('abierto, o con una de sus opciones abierta', () => {
    expect(moreActive(true, more, 'sell')).toBe(true);
    expect(moreActive(false, more, 'suppliers')).toBe(true);
    expect(moreActive(false, more, 'sell')).toBe(false);
    expect(moreActive(false, more, undefined)).toBe(false);
  });
});

describe('lo que va en el área y su título (00 · R1.3, R4.4; 02 · R7.7)', () => {
  const [ready, soon] = shownPart(
    part([tab('sell', 'Vender'), tab('soon', 'Cierres', { path: null })]),
    counts({}),
    online,
  ).tabs;
  const [off] = shownPart(part([tab('net', 'Cobros')]), counts({}), offline).tabs;
  const blocked = { screen: 'Proveedores' } as Parameters<typeof areaOf>[1] & object;

  it('sin permiso gana a todo, con el nombre de la pantalla pedida', () => {
    expect(areaOf(off, blocked)).toEqual({
      show: 'no-permission',
      blocked,
      title: 'Proveedores',
      off: false,
    });
  });
  it('la pantalla de la pestaña, o «Próximamente» si todavía no existe', () => {
    expect(areaOf(ready, undefined)).toEqual({
      show: 'screen',
      tab: ready,
      title: 'Vender',
      off: false,
    });
    expect(areaOf(soon, undefined)).toEqual({ show: 'soon', title: 'Cierres', off: false });
    expect(areaOf(undefined, undefined)).toEqual({ show: 'soon', title: '', off: false });
  });
  it('sin conexión, la que la necesita va gris', () => {
    expect(areaOf(off, undefined)).toMatchObject({ show: 'screen', off: true });
  });
});

describe('la tira con su «Más» (00 · R1.11)', () => {
  const tabs = shownPart(
    part([
      works('sell', 'Vender'),
      works('salesToday', 'Ventas del día'),
      works('closings', 'Cierres'),
    ]),
    counts({ salesToday: 2, closings: 3 }),
    online,
  ).tabs;
  const wide = { widths: [80, 120, 80, 60], room: 1000 };
  const narrow = { widths: [80, 120, 80, 60], room: 220 };

  it('con una sola pestaña no hay tira', () => {
    expect(stripOf(tabs.slice(0, 1), wide, 'sell')).toBeUndefined();
  });
  it('si entran todas, no hay «Más» y va marcada la abierta', () => {
    expect(stripOf(tabs, wide, 'salesToday')).toEqual({
      shown: [
        { id: 'sell', label: 'Vender' },
        { id: 'salesToday', label: 'Ventas del día', count: 2 },
        { id: 'closings', label: 'Cierres', count: 3 },
      ],
      moreTabs: [],
      selected: 'salesToday',
    });
  });
  it('lo que no entra va a «Más», con la suma de sus números y la abierta en su nombre', () => {
    const strip = stripOf(tabs, narrow, 'closings');
    expect(strip?.shown).toEqual([{ id: 'sell', label: 'Vender' }]);
    expect(strip?.more).toEqual({
      id: moreTabId,
      label: `${layoutTexts.tabsMore} · Cierres`,
      count: 5,
    });
    expect(strip?.moreTabs.map((one) => one.id)).toEqual(['salesToday', 'closings']);
    expect(strip?.openInMore).toBe('closings');
    expect(strip?.selected).toBe(moreTabId);
  });
  it('con la abierta en la tira, «Más» se llama solo «Más» y sin número si no suma', () => {
    const plain = shownPart(
      part([
        works('sell', 'Vender'),
        works('salesToday', 'Ventas del día'),
        works('closings', 'Cierres'),
      ]),
      counts({}),
      online,
    ).tabs;
    const strip = stripOf(plain, narrow, 'sell');
    expect(strip?.more).toEqual({ id: moreTabId, label: layoutTexts.tabsMore });
    expect(strip?.selected).toBe('sell');
    expect(strip?.openInMore).toBeUndefined();
  });
});
