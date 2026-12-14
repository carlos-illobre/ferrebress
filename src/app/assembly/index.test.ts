import { afterEach, describe, expect, it, vi } from 'vitest';
import { type MenuPart, registeredMenu } from '../modules/frame/registry/registry.ts';
import { forgetSlots, registerSlot } from '../modules/frame/slots/registry.ts';
import { checkOfferedSlots } from '../views/v15/slots/names.ts';
import { assemble, assembleApp } from './index.ts';
import { parts } from './menu.ts';
import { more } from './more.ts';

// Si se bajó la pantalla de Quién hizo qué: el factory corre recién cuando alguien la importa.
const loaded = vi.hoisted(() => vi.fn());
vi.mock('../views/v15/audit-log/AuditLog.tsx', () => {
  loaded();
  return { AuditLog: () => null };
});

// La de Administración, igual.
const adminLoaded = vi.hoisted(() => vi.fn());
vi.mock('../views/v15/administration/Administration.tsx', () => {
  adminLoaded();
  return { Administration: () => null };
});

// La de Roles, igual (users.md § 22).
const rolesLoaded = vi.hoisted(() => vi.fn());
vi.mock('../views/v15/users/roles/Roles.tsx', () => {
  rolesLoaded();
  return { Roles: () => null };
});

// La de Usuarios, igual (users.md § 25.7).
const peopleLoaded = vi.hoisted(() => vi.fn());
vi.mock('../views/v15/users/people/People.tsx', () => {
  peopleLoaded();
  return { People: () => null };
});

const card = () => null;

describe('el armado de la aplicación (assembly.md § 3.3 y § 4)', () => {
  afterEach(() => forgetSlots());

  it('le da al marco las seis partes de la ferretería y Más en el orden de 00 · R1.2', () => {
    assembleApp();
    const menu = registeredMenu();
    expect(menu.parts.map((one) => one.id)).toEqual([
      'sell',
      'cashRegister',
      'catalog',
      'warehouse',
      'business',
    ]);
    expect(menu.parts.find((one) => one.id === 'cashRegister')?.pinnedBeside).toBe('sell');
    expect(menu.more.map((one) => one.id)).toEqual([
      'processes',
      'tickets',
      'users',
      'deviceSettings',
      'administration',
      'manual',
    ]);
  });

  it('corre checkMenu con el catálogo de permisos: un permiso que no existe hace fallar el arranque', () => {
    const [first, ...rest] = parts as [MenuPart, ...MenuPart[]];
    const unknown = { ...first, tabs: first.tabs.map((one) => ({ ...one, need: 'sales.fly' })) };
    expect(() => assemble({ parts: [unknown, ...rest], more })).toThrow(
      /«sell» pide «sales\.fly», que no está en el catálogo/,
    );
  });

  it('frame.md § 7.12: corre checkOfferedSlots después de que cada módulo registró lo suyo; un lugar que nadie ofrece hace fallar el arranque', () => {
    registerSlot({ slot: 'catalog.product-sheet', need: 'session', card });
    expect(() => assembleApp({ checkSlots: checkOfferedSlots })).not.toThrow();
    registerSlot({ slot: 'catalog.nowhere', need: 'session', card });
    expect(() => assembleApp({ checkSlots: checkOfferedSlots })).toThrow(
      /Nadie ofrece los lugares «catalog\.nowhere»/,
    );
  });

  it('en producción no controla nada: ya lo controló esta prueba', () => {
    registerSlot({ slot: 'catalog.nowhere', need: 'session', card });
    expect(() =>
      assemble({ parts, more, checkSlots: checkOfferedSlots, check: false }),
    ).not.toThrow();
  });

  it('assembly.md § 7: assembleApp() no baja ninguna pantalla, solo guarda sus import()', async () => {
    assembleApp();
    expect(loaded).not.toHaveBeenCalled();
    const auditLog = registeredMenu()
      .more.flatMap((one) => one.tabs)
      .find((one) => one.id === 'auditLog');
    await auditLog?.lazy();
    expect(loaded).toHaveBeenCalledOnce();
  });

  it('E1a.32: Administración de la 1.5 se abre desde Más, en /administration, y se baja recién al abrirla', async () => {
    assembleApp();
    const tab = registeredMenu()
      .more.flatMap((one) => one.tabs)
      .find((one) => one.id === 'administration');
    expect(tab?.path).toBe('/administration');
    expect(adminLoaded).not.toHaveBeenCalled();
    expect(typeof (await tab?.lazy())).toBe('function');
    expect(adminLoaded).toHaveBeenCalledOnce();
  });

  it('E1a.39: Roles de la 1.5 se abre desde Más → Usuarios, en /users/roles, y se baja recién al abrirla', async () => {
    assembleApp();
    const tab = registeredMenu()
      .more.flatMap((one) => one.tabs)
      .find((one) => one.id === 'roles');
    expect(tab?.path).toBe('/users/roles');
    expect(rolesLoaded).not.toHaveBeenCalled();
    expect(typeof (await tab?.lazy())).toBe('function');
    expect(rolesLoaded).toHaveBeenCalledOnce();
  });

  it('E1a.47: Usuarios de la 1.5 se abre desde Más → Usuarios, en /users, y se baja recién al abrirla', async () => {
    assembleApp();
    const tab = registeredMenu()
      .more.flatMap((one) => one.tabs)
      .find((one) => one.id === 'users');
    expect(tab?.path).toBe('/users');
    expect(peopleLoaded).not.toHaveBeenCalled();
    expect(typeof (await tab?.lazy())).toBe('function');
    expect(peopleLoaded).toHaveBeenCalledOnce();
  });
});
