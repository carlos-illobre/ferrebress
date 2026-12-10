import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubMedia } from '../../testing/media.ts';
import { mirror, type Patch } from '../mirror/registry.ts';
import { motionOff } from '../motion.ts';
import { bootTheme, followDevice, mode, nextMode, setMode, themeKey, toggleMode } from './theme.ts';

const marked = () => document.documentElement.dataset.theme;

// El navegador de mentira no tiene fundido: uno que corre el cambio y cuenta las veces.
function stubFade() {
  const fade = vi.fn((update: () => void) => {
    update();
    return { ready: Promise.resolve(), finished: Promise.resolve() };
  });
  Object.defineProperty(document, 'startViewTransition', { value: fade, configurable: true });
  return fade;
}

describe('el modo claro u oscuro de la aplicación', () => {
  let systemDark = false;
  let media: ReturnType<typeof stubMedia>;
  let stop: () => void = () => {};

  beforeEach(() => {
    systemDark = false;
    media = stubMedia((query) => query.includes('prefers-color-scheme') && systemDark);
    // Lo elegido en la prueba anterior también queda en memoria: se olvida.
    followDevice();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    mode.set('light');
  });
  afterEach(() => {
    stop();
    motionOff.set(false);
    Reflect.deleteProperty(document, 'startViewTransition');
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('Zócalo 00 · E69: sin elección arranca como el sistema, en la entrada o adentro', () => {
    systemDark = true;
    stop = bootTheme();
    expect(marked()).toBe('dark');
    expect(mode.get()).toBe('dark');
    stop();
    systemDark = false;
    stop = bootTheme();
    expect(marked()).toBe('light');
  });

  it('Zócalo 00 · E69: sin elección, si el sistema cambia con la aplicación abierta, cambia con él', () => {
    stop = bootTheme();
    systemDark = true;
    media.changed();
    expect(marked()).toBe('dark');
  });

  it('Zócalo 00 · E70: tocar el sol y la luna pasa a oscuro con un fundido, sin pedir nada al servidor', () => {
    const fade = stubFade();
    const request = vi.fn();
    vi.stubGlobal('fetch', request);
    stop = bootTheme();
    expect(nextMode(mode.get())).toBe('dark');
    toggleMode();
    expect(marked()).toBe('dark');
    expect(fade).toHaveBeenCalledTimes(1);
    expect(request).not.toHaveBeenCalled();
    expect(nextMode(mode.get())).toBe('light');
  });

  it('Zócalo 00 · E72: lo elegido gana al sistema, al volver a abrir y en la entrada', () => {
    systemDark = true;
    stop = bootTheme();
    setMode('light');
    stop();
    delete document.documentElement.dataset.theme;
    stop = bootTheme();
    expect(marked()).toBe('light');
    media.changed();
    expect(marked()).toBe('light');
  });

  it('Zócalo 00 · E74: con las animaciones apagadas, el modo cambia en el acto, sin fundido', () => {
    const fade = stubFade();
    stop = bootTheme();
    motionOff.set(true);
    toggleMode();
    expect(marked()).toBe('dark');
    expect(fade).not.toHaveBeenCalled();
  });

  it('Zócalo 00 · E74: si el sistema pide no animar, tampoco hay fundido', () => {
    const fade = stubFade();
    media = stubMedia((query) => query.includes('reduce'));
    stop = bootTheme();
    toggleMode();
    expect(marked()).toBe('dark');
    expect(fade).not.toHaveBeenCalled();
  });

  it('Zócalo 00 · E77: en una ventana privada cambia y vale mientras siga abierta, sin error', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('sin lugar');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('sin permiso');
    });
    stop = bootTheme();
    expect(() => toggleMode()).not.toThrow();
    expect(marked()).toBe('dark');
    expect(mode.get()).toBe('dark');
  });

  it('Zócalo 00 · E77: en una ventana privada, lo elegido gana al sistema mientras siga abierta', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('sin lugar');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('sin permiso');
    });
    systemDark = true;
    stop = bootTheme();
    toggleMode();
    expect(marked()).toBe('light');
    systemDark = false;
    media.changed();
    systemDark = true;
    media.changed();
    expect(marked()).toBe('light');
  });

  it('Zócalo 00 · E73: en espejo, pasar un dispositivo a oscuro no cambia el otro', () => {
    const sent: Patch[] = [];
    mirror.attach({ leader: true, over: 'direct', send: (patches) => sent.push(...patches) });
    try {
      stop = bootTheme();
      toggleMode();
      expect(marked()).toBe('dark');
      // Nada viaja al otro dispositivo ni queda en el espejo: el otro sigue en claro.
      expect(sent).toEqual([]);
      expect(JSON.stringify(mirror.snapshot(0, true))).not.toContain('dark');
    } finally {
      mirror.detach();
    }
  });

  it('Zócalo 00 · E82: «Volver a como viene» deja el modo siguiendo al sistema', () => {
    systemDark = true;
    stop = bootTheme();
    setMode('light');
    followDevice();
    expect(marked()).toBe('dark');
    expect(localStorage.getItem(themeKey)).toBeNull();
    systemDark = false;
    media.changed();
    expect(marked()).toBe('light');
  });

  it('lo guardado que no es un modo se ignora', () => {
    localStorage.setItem(themeKey, JSON.stringify('violeta'));
    systemDark = true;
    stop = bootTheme();
    expect(marked()).toBe('dark');
  });

  it('elegir el modo que ya está puesto no repinta ni hace un fundido', () => {
    const fade = stubFade();
    stop = bootTheme();
    setMode('light');
    expect(fade).not.toHaveBeenCalled();
  });

  it('un fundido cortado por otro no deja un error sin atender', async () => {
    const cut = Promise.reject(new Error('cortado'));
    Object.defineProperty(document, 'startViewTransition', {
      value: (update: () => void) => {
        update();
        return { ready: cut, finished: cut };
      },
      configurable: true,
    });
    stop = bootTheme();
    toggleMode();
    await Promise.resolve();
    expect(marked()).toBe('dark');
  });
});
