import { catalog, type PermissionId } from '@ferrebress/shared/assembly/permissions';
import { beforeAll, describe, expect, it } from 'vitest';
import { fitTabs } from '../modules/frame/registry/fit-tabs.ts';
import { phoneParts } from '../modules/frame/registry/phone.ts';
import { registeredMenu } from '../modules/frame/registry/registry.ts';
import { firstTab, isSoon, menuFor } from '../modules/frame/registry/visible.ts';
import { assembleApp } from './index.ts';

// Una persona con estos permisos y lo que incluyen, como la arma el servidor (02 · R7.1).
const withPermissions = (...ids: PermissionId[]) => ({ permissions: catalog.withIncluded(ids) });
const everything = withPermissions(...catalog.permissions.map((one) => one.id));
const allBut = (...left: PermissionId[]) => ({
  permissions: everything.permissions.filter((id) => !left.includes(id)),
});

const menuOf = (person: { permissions: readonly string[] }) => menuFor(registeredMenu(), person);
const names = (list: readonly { name: { short: string } }[]) => list.map((one) => one.name.short);
const tabsOf = (menu: ReturnType<typeof menuOf>, id: string) =>
  menu.parts.find((one) => one.id === id)?.tabs ?? [];

// Lo que mide la vista: un ancho por letra y el relleno de la pastilla, y «Más» al final.
const measure = (tabs: readonly { name: { short: string } }[], room: number) => ({
  widths: [...tabs.map((one) => one.name.short.length * 7 + 20), 64],
  room,
});

describe('el menú registrado de la ferretería (00 · R1 y R12)', () => {
  beforeAll(() => assembleApp());

  it('00 · E01: Vender · Caja · Catálogo · Depósito · Negocio en la computadora; en el celular, Caja como pestaña de Vender; abre la primera opción que existe', () => {
    const menu = menuOf(everything);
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
    // Las partes de la ferretería todavía dicen «Pronto»: la primera que existe es Roles, en Usuarios.
    expect(firstTab(menu)?.id).toBe('roles');
  });

  it('00 · E01b: con todo, las pestañas de Vender y de Depósito en el orden de R1.2', () => {
    const menu = menuOf(everything);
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
    const business = tabsOf(menuOf(everything), 'business');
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
    const sell = phoneParts(menuOf(everything).parts)[0]?.tabs ?? [];
    const { shown, more } = fitTabs(sell, measure(sell, 390));
    expect(names(shown).slice(0, 2)).toEqual(['Vender', 'Caja']);
    expect(names(more)).toContain('Pedidos de clientes');
    for (const room of [0, 100, 200, 390]) {
      expect(names(fitTabs(sell, measure(sell, room)).more)).not.toContain('Caja');
    }
  });

  it('00 · E133: quien puede abrir Caja y no Vender ve en el celular Caja en el lugar de Vender', () => {
    const phone = phoneParts(menuOf(withPermissions('business-overview.closings')).parts);
    expect(names(phone)).toEqual(['Caja', 'Catálogo', 'Depósito', 'Negocio']);
    expect(names(phone[0]?.tabs ?? [])).toEqual(['Caja', 'Cierres']);
  });

  it('00 · E63: Negocio en cajones: cada uno con su nombre y su número, en el orden de R1.2', () => {
    const business = tabsOf(menuOf(everything), 'business');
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

  it('00 · E91: sin «Conteos», Depósito sin Conteos, ni su pestaña ni un «Pronto» en su lugar', () => {
    const warehouse = tabsOf(menuOf(allBut('stock-counts.use')), 'warehouse');
    expect(names(warehouse)).toEqual([
      'Stock',
      'Fallados',
      'Para comprar',
      'Pedidos a proveedores',
      'Recibir',
    ]);
  });

  it('00 · E92: con «Ver la ganancia» y sin «Cómo va el negocio completo», Resumen · Gastos · Clientes · Proveedores', () => {
    const business = tabsOf(menuOf(withPermissions('business-overview.profit')), 'business');
    expect(names(business)).toEqual(['Resumen', 'Gastos', 'Clientes', 'Proveedores']);
  });

  it('las pestañas de lo que todavía no existe en la 1.5 dicen «Pronto», cada una con su permiso', async () => {
    const shown = menuOf(everything);
    const soon = shown.parts.flatMap((one) => one.tabs).filter(isSoon);
    expect(soon.length).toBe(25);
    for (const tab of soon) expect(tab.need).toBeTruthy();
    await expect(soon[0]?.lazy()).rejects.toThrow(/todavía no tiene pantalla/);
  });

  it('02 · E81: con «Ver las personas» y sin «Administrar roles», Más → Usuarios tiene Usuarios y Quién hizo qué, sin Roles; con él, Roles', () => {
    const tabs = (person: { permissions: readonly string[] }) =>
      names(menuOf(person).more.find((one) => one.id === 'users')?.tabs ?? []);
    expect(tabs(withPermissions('users.view', 'audit-log.view'))).toEqual([
      'Usuarios',
      'Quién hizo qué',
    ]);
    expect(tabs(withPermissions('users.view'))).toEqual(['Usuarios']);
    expect(tabs(withPermissions('roles.manage'))).toEqual(['Usuarios', 'Roles']);
  });
});
