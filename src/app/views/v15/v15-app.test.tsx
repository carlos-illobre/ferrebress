import { cleanup, render, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assembleApp } from '../../assembly/index.ts';
import { person } from '../../modules/sign-in/session.ts';
import { ana, startReply } from '../../modules/sign-in/sign-in-test-kit.ts';
import { navigate } from '../../platform/router.ts';
import { fakeServer } from '../../testing/fake-server.ts';
import { stubMedia } from '../../testing/media.ts';
import { frameKit } from './frame/kit.tsx';
import { V15App } from './index.tsx';

// El nombre de la parte, con su marca antes o después («Pronto»).
const named = (name: string) => new RegExp(`(^|\\s)${name}(\\s|$)`);

// La pestaña que abre primero es Quién hizo qué: acá importa el marco, no lo que ella pide.
vi.mock('./audit-log/AuditLog.tsx', () => ({ AuditLog: () => null }));

async function open({ phone = false, environment = 'testing' } = {}) {
  stubMedia((query) => query.includes('max-width') && phone);
  fakeServer({ '/api/start': startReply({ person: ana, environment }) });
  render(<V15App />);
  return screen.findByRole('navigation', { name: 'Menú' });
}

const shownParts = (menu: HTMLElement) =>
  ['Vender', 'Caja', 'Catálogo', 'Depósito', 'Negocio', 'Más'].filter(
    (name) => within(menu).queryByRole('button', { name: named(name) }) !== null,
  );

describe('la 1.5 con ?view=v15 (ADR-026; 00 · R1.1)', () => {
  beforeEach(() => {
    localStorage.clear();
    navigate('/', { replace: true });
    person.set(ana);
    assembleApp();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    person.set(undefined);
  });

  it('00 · E01: en la computadora, el marco con Vender · Caja · Catálogo · Depósito · Negocio · Más, y abre la primera opción que existe', async () => {
    const menu = await open();
    expect(shownParts(menu)).toEqual(['Vender', 'Caja', 'Catálogo', 'Depósito', 'Negocio', 'Más']);
    expect(frameKit.title()).toBe('Quién hizo qué');
  });

  it('00 · E01: en el celular, las cinco partes de abajo, con Caja como pestaña de Vender', async () => {
    const menu = await open({ phone: true });
    expect(shownParts(menu)).toEqual(['Vender', 'Catálogo', 'Depósito', 'Negocio', 'Más']);
  });

  it('en el ambiente de pruebas, con su cinta de obra; en producción, sin ella (Zócalo 00 · R10.1)', async () => {
    await open();
    expect(frameKit.testTape()).toBe(true);
    cleanup();
    await open({ environment: 'production' });
    expect(frameKit.testTape()).toBe(false);
  });

  it('sin sesión no dibuja nada: la entrada es de la vista de hoy hasta E1b', () => {
    person.set(undefined);
    fakeServer({ '/api/start': startReply() });
    render(<V15App />);
    expect(screen.queryByRole('navigation', { name: 'Menú' })).toBeNull();
  });
});
