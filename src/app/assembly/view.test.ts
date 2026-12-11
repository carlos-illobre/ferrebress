import { beforeEach, describe, expect, it } from 'vitest';
import { store } from '../platform/device/storage.ts';
import { environmentKey } from '../shell/app.ts';
import { chooseView, viewFor } from './view.ts';

describe('la vista que se monta (ADR-026: ?view=v15, solo en el ambiente de pruebas)', () => {
  beforeEach(() => localStorage.clear());

  it('con ?view=v15 en el ambiente de pruebas y con sesión, la 1.5; lo recuerda en el dispositivo', () => {
    store(environmentKey, 'testing');
    chooseView('?view=v15');
    expect(viewFor(true)).toBe('v15');
    chooseView('');
    expect(viewFor(true)).toBe('v15');
  });

  it('con ?view=basic vuelve a la de hoy y lo olvida', () => {
    store(environmentKey, 'testing');
    chooseView('?view=v15');
    chooseView('?view=basic');
    expect(viewFor(true)).toBe('basic');
    chooseView('?view=otra');
    expect(viewFor(true)).toBe('basic');
  });

  it('en producción la elección no se lee: va siempre la de hoy', () => {
    store(environmentKey, 'production');
    chooseView('?view=v15');
    expect(viewFor(true)).toBe('basic');
  });

  it('sin saber todavía el ambiente (nunca habló con el servidor), la de hoy, como en producción', () => {
    chooseView('?view=v15');
    expect(viewFor(true)).toBe('basic');
  });

  it('sin sesión, la de hoy: la entrada de la 1.5 llega con E1b', () => {
    store(environmentKey, 'testing');
    chooseView('?view=v15');
    expect(viewFor(false)).toBe('basic');
  });
});
