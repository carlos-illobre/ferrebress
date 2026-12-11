// El modo claro u oscuro, para cualquier aplicación: lo que se ve lo decide el atributo `data-theme`
// de <html>, que las hojas de estilo leen (views/v15/mockup/common/theme-dark.css). De entrada manda el sistema;
// una vez que la persona elige, manda lo elegido, guardado en el dispositivo y no en el servidor ni
// en el espejo (00 · R11.3, R11.4). Cambiar es un fundido de opacidad, y en el acto si las
// animaciones están apagadas (R11.5). Sin nada del negocio: ni qué dibuja el botón ni sus textos.
import { forget, readStored, store } from '../device/storage.ts';
import { still } from '../motion.ts';
import { createStore } from '../store.ts';
import { markPage } from './page-mark.ts';

export type Mode = 'light' | 'dark';

export const themeKey = 'theme';

// El modo puesto ahora, para que el botón sepa a cuál lleva.
export const mode = createStore<Mode>('light');

const isMode = (value: unknown): value is Mode => value === 'light' || value === 'dark';

const deviceQuery = '(prefers-color-scheme: dark)';
const deviceMode = (): Mode => (matchMedia(deviceQuery).matches ? 'dark' : 'light');

// Lo elegido en esta apertura: si el navegador no deja guardar (ventana privada), vale igual mientras
// la aplicación siga abierta (E77).
let chosenNow: Mode | undefined;

// Lo que eligió la persona, si algo.
function chosen(): Mode | undefined {
  const value = chosenNow ?? readStored<unknown>(themeKey);
  return isMode(value) ? value : undefined;
}

function paint(next: Mode): void {
  markPage('theme', next);
  mode.set(next);
}

// Un fundido cortado por otro no deja un error sin atender: el primero se salta sin ruido.
function quiet(fade: { ready?: Promise<unknown>; finished?: Promise<unknown> }): void {
  fade.ready?.catch(() => {});
  fade.finished?.catch(() => {});
}

// Pone el modo con un fundido de opacidad, o en el acto si no hay que animar.
function swap(next: Mode): void {
  if (mode.get() === next) return;
  if (document.startViewTransition && !still()) {
    quiet(document.startViewTransition(() => paint(next)));
  } else {
    paint(next);
  }
}

// El guion de antes del primer dibujo: pone la marca del modo (también en la entrada, antes de saber
// quién es) y sigue al sistema mientras nadie haya elegido. Devuelve cómo dejar de seguirlo.
export function bootTheme(): () => void {
  paint(chosen() ?? deviceMode());
  const media = matchMedia(deviceQuery);
  const onSystem = () => {
    if (!chosen()) swap(deviceMode());
  };
  media.addEventListener('change', onSystem);
  return () => media.removeEventListener('change', onSystem);
}

// El modo al que lleva el botón desde el que está.
export const nextMode = (current: Mode): Mode => (current === 'dark' ? 'light' : 'dark');

export function setMode(next: Mode): void {
  chosenNow = next;
  store(themeKey, next);
  swap(next);
}

export const toggleMode = (): void => setMode(nextMode(mode.get()));

// «Volver a como viene»: se olvida lo elegido y sigue lo que diga el sistema (R11.7).
export function followDevice(): void {
  chosenNow = undefined;
  forget(themeKey);
  swap(deviceMode());
}
