import { describe, expect, it } from 'vitest';
import {
  genericMore,
  hardwareStoreParts,
  withEverything,
  withPermissions,
} from '../../../testing/menu-registry/menus.ts';
import { fitTabs } from './fit-tabs.ts';
import { phoneParts } from './phone.ts';
import { provideMenu, registeredMenu } from './registry.ts';
import { firstTab, isSoon, menuFor } from './visible.ts';

const menuOf = (person: { permissions: readonly string[] }) => {
  provideMenu(hardwareStoreParts, genericMore);
  return menuFor(registeredMenu(), person);
};

const names = (list: readonly { name: { short: string } }[]) => list.map((one) => one.name.short);
const tabsOf = (menu: ReturnType<typeof menuOf>, id: string) =>
  menu.parts.find((one) => one.id === id)?.tabs ?? [];

// Lo que mide la vista: un ancho por letra y el relleno de la pastilla, y «Más» al final.
const measure = (tabs: readonly { name: { short: string } }[], room: number) => ({
  widths: [...tabs.map((one) => one.name.short.length * 7 + 20), 64],
  room,
});

describe('el menú de la ferretería (00 · R1 y R12)', () => {
  it('00 · E01: Vender · Caja · Catálogo · Depósito · Negocio en la computadora; en el celular, Caja como pestaña de Vender; abre la primera opción', () => {
    const menu = menuOf(withEverything);
    expect(names(menu.parts)).toEqual(['Vender', 'Caja', 'Catálogo', 'Depósito', 'Negocio']);
    const phone = phoneParts(menu.parts);
    expect(names(phone)).toEqual(['Vender', 'Catálogo', 'Depósito', 'Negocio']);
    expect(names(phone[0]?.tabs ?? [])).toEqual([
      'Vender',
      'Caja',
      'Ventas del día',
      'Presupuestos',
      'Pedidos de clientes',
    ]);
    expect(firstTab(menu)?.id).toBe('sell');
  });

  it('00 · E01b: con todo, las pestañas de Vender y de Depósito en el orden de R1.2', () => {
    const menu = menuOf(withEverything);
    expect(names(tabsOf(menu, 'sell'))).toEqual([
      'Vender',
      'Ventas del día',
      'Presupuestos',
      'Pedidos de clientes',
    ]);
    expect(names(tabsOf(menu, 'warehouse'))).toEqual([
      'Stock',
      'Fallados',
      'Para comprar',
      'Pedidos a proveedores',
      'Recibir',
      'Conteos',
    ]);
  });

  it('00 · E57: Negocio en 390 px: las primeras que entran y «Más» con las que faltan, en el orden de R1.2; la elegida marca «Más»', () => {
    const business = tabsOf(menuOf(withEverything), 'business');
    const { shown, more, openInMore } = fitTabs(business, measure(business, 390), 'unsold');
    expect(names(shown)).toEqual(['Resumen', 'Ventas', 'Compras', 'Inventario']);
    expect(names(more)).toEqual([
      'Gastos',
      'Para el contador',
      'Clientes',
      'Proveedores',
      'Lo que no se vendió',
    ]);
    expect(openInMore?.name.short).toBe('Lo que no se vendió');
  });

  it('00 · E61: Vender en 390 px: Vender y Caja juntas, y lo que no entra va a «Más»; Caja nunca', () => {
    const sell = phoneParts(menuOf(withEverything).parts)[0]?.tabs ?? [];
    const { shown, more } = fitTabs(sell, measure(sell, 390));
    expect(names(shown).slice(0, 2)).toEqual(['Vender', 'Caja']);
    expect(names(more)).toContain('Pedidos de clientes');
    for (const room of [0, 100, 200, 390]) {
      expect(names(fitTabs(sell, measure(sell, room)).more)).not.toContain('Caja');
    }
  });

  it('00 · E133: quien puede abrir Caja y no Vender ve en el celular Caja en el lugar de Vender', () => {
    const sellNeedsPermission = hardwareStoreParts.map((part) =>
      part.id === 'sell'
        ? { ...part, tabs: part.tabs.map((one) => ({ ...one, need: 'sales.sell' })) }
        : part,
    );
    provideMenu(sellNeedsPermission, genericMore);
    const phone = phoneParts(menuFor(registeredMenu(), withPermissions()).parts);
    expect(names(phone)).toEqual(['Caja', 'Catálogo', 'Depósito', 'Negocio']);
    expect(names(phone[0]?.tabs ?? [])).toEqual(['Caja', 'Cierres']);
  });

  it('00 · E63: Negocio en cajones: cada uno con su nombre y su número, en el orden de R1.2', () => {
    const business = tabsOf(menuOf(withEverything), 'business');
    expect(business.map((one) => [one.name.short, one.count?.field ?? null])).toEqual([
      ['Resumen', null],
      ['Ventas', null],
      ['Compras', null],
      ['Inventario', null],
      ['Gastos', null],
      ['Para el contador', null],
      ['Clientes', null],
      ['Proveedores', 'o'],
      ['Lo que no se vendió', null],
    ]);
  });

  it('00 · E91: sin «Conteos», Depósito sin Conteos y sin «Pronto»', () => {
    const warehouse = tabsOf(menuOf(withPermissions()), 'warehouse');
    expect(names(warehouse)).toEqual([
      'Stock',
      'Fallados',
      'Para comprar',
      'Pedidos a proveedores',
      'Recibir',
    ]);
    expect(warehouse.some(isSoon)).toBe(false);
  });

  it('00 · E92: con «Ver la ganancia» y sin «Cómo va el negocio completo», Resumen · Gastos · Clientes · Proveedores', () => {
    const business = tabsOf(menuOf(withPermissions('business-overview.profit')), 'business');
    expect(names(business)).toEqual(['Resumen', 'Gastos', 'Clientes', 'Proveedores']);
  });
});
