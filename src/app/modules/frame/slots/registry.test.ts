import { afterEach, describe, expect, it } from 'vitest';
import {
  type AdministrationScreen,
  type CardEntry,
  checkSlots,
  forgetSlots,
  registerSlot,
  type SettingsSection,
  slotEntries,
} from './registry.ts';

const card = () => null;
const screen = () => null;
const person = (...permissions: string[]) => ({ permissions });

describe('el registro de los lugares con nombre (frame.md § 7.12)', () => {
  afterEach(forgetSlots);

  it('el orden: da las tarjetas de un lugar en el orden en que se registraron', () => {
    registerSlot({ slot: 'sheet', need: 'session', card, id: 'stock' });
    registerSlot({ slot: 'other', need: 'session', card, id: 'elsewhere' });
    registerSlot({ slot: 'sheet', need: 'session', card, id: 'purchases' });
    registerSlot({ slot: 'sheet', need: 'session', card, id: 'counts' });
    const ids = slotEntries<CardEntry & { id: string }>('sheet', person()).map((one) => one.id);
    expect(ids).toEqual(['stock', 'purchases', 'counts']);
  });

  it('el need: solo da lo que la persona puede ver; sin sesión, nada', () => {
    registerSlot({ slot: 'sheet', need: 'stock.view', card, id: 'stock' });
    registerSlot({ slot: 'sheet', need: { any: ['a.one', 'a.two'] }, card, id: 'either' });
    registerSlot({ slot: 'sheet', need: 'session', card, id: 'everyone' });
    const ids = (who?: { permissions: readonly string[] }) =>
      slotEntries<CardEntry & { id: string }>('sheet', who).map((one) => one.id);
    expect(ids(person('stock.view', 'a.two'))).toEqual(['stock', 'either', 'everyone']);
    expect(ids(person())).toEqual(['everyone']);
    expect(ids(undefined)).toEqual([]);
  });

  it('un lugar sin nada registrado no tiene tarjetas', () => {
    expect(slotEntries('nobody', person())).toEqual([]);
  });

  it('el arranque falla con un lugar que nadie ofrece, y nombra cada uno', () => {
    registerSlot({ slot: 'catalog.product-sheet', need: 'session', card });
    expect(() => checkSlots(['catalog.product-sheet'], new Set())).not.toThrow();
    registerSlot({ slot: 'catalog.product-shet', need: 'session', card });
    registerSlot({ slot: 'nowhere', need: 'session', card });
    expect(() => checkSlots(['catalog.product-sheet'], new Set())).toThrow(
      'Nadie ofrece los lugares «catalog.product-shet», «nowhere»',
    );
  });

  it('assembly.md § 4: el arranque falla con un `need` que nombra un permiso que no está en el catálogo, y dice el lugar', () => {
    const offered = ['administration.screens', 'administration.panels'];
    const catalog = new Set(['anomalies.review', 'users.view']);
    registerSlot({ slot: 'administration.screens', need: 'anomalies.review', card });
    registerSlot({ slot: 'administration.panels', need: { any: ['users.view'] }, card });
    expect(() => checkSlots(offered, catalog)).not.toThrow();
    registerSlot({
      slot: 'administration.panels',
      need: { all: ['users.view', 'users.fly'] },
      card,
    });
    expect(() => checkSlots(offered, catalog)).toThrow(
      'Permisos que no están en el catálogo: «administration.panels» pide «users.fly»',
    );
  });

  it('las pantallas de Administración y las secciones de Configuración son un lugar más, con su forma', () => {
    const anomalies: AdministrationScreen = {
      slot: 'administration.screens',
      id: 'anomalies',
      need: 'anomalies.review',
      title: { short: 'Anomalías', long: 'Anomalías' },
      screen,
      jump: true,
      count: { field: 'a' },
    };
    const offline: SettingsSection = {
      slot: 'device-settings.sections',
      id: 'offline',
      need: 'offline.work',
      title: { short: 'Sin conexión', long: 'Trabajar sin conexión' },
      section: screen,
      group: 'mine',
      offline: 'works',
    };
    registerSlot(anomalies);
    registerSlot(offline);
    expect(slotEntries<AdministrationScreen>('administration.screens', person())).toEqual([]);
    expect(
      slotEntries<AdministrationScreen>('administration.screens', person('anomalies.review')),
    ).toEqual([anomalies]);
    expect(
      slotEntries<SettingsSection>('device-settings.sections', person('offline.work')),
    ).toEqual([offline]);
  });
});
