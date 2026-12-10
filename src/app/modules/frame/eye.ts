// El ojo que tapa los importes sensibles (Zócalo 00 · R1.13 a R1.15; 00 · R1.15; frame.md § 7.4): uno
// por persona en cada dispositivo, guardado ahí y no en el servidor ni en el espejo. Lo que se ve lo
// decide el atributo `data-eye` de <html>, que lee la pieza `ui/amount/`: cambiarlo no vuelve a dibujar
// ni a pedir nada. El ojo no es un permiso: lo que el permiso no deja ver ni siquiera llega.
import * as z from 'zod/mini';
import { markPage } from '../../platform/appearance/page-mark.ts';
import { readStored, store } from '../../platform/device/storage.ts';
import type { Store } from '../../platform/store.ts';
import { createStore } from '../../platform/store.ts';
import { frameSettings } from './settings.ts';

export const eyeKey = 'eye';

// Las personas que usaron el ojo en este dispositivo, la última primero, y las que lo dejaron cerrado.
type Saved = { order: string[]; hidden: string[] };

const people = z.array(z.uuid()).check(z.maxLength(frameSettings.eyePeople));
const savedSchema = z.object({ order: people, hidden: people });

// Lo roto, o de otra forma, vale como nadie con el ojo cerrado (frame.md § 8).
function readSaved(): Saved {
  const parsed = savedSchema.safeParse(readStored<unknown>(eyeKey));
  return parsed.success ? parsed.data : { order: [], hidden: [] };
}

// El ojo de quien entró; sin sesión no hay ojo. Está para cualquiera que entre, sin mirar sus
// permisos (00 · R1.15, E131).
export const eye = createStore<{ hidden: boolean } | undefined>(undefined);

let current: string | undefined;

function paint(hidden: boolean | undefined): void {
  markPage('eye', hidden ? 'hidden' : undefined);
  eye.set(hidden === undefined ? undefined : { hidden });
}

function showEyeOf(userId: string | undefined): void {
  current = userId;
  paint(userId === undefined ? undefined : readSaved().hidden.includes(userId));
}

// Sigue a quien entró: al entrar, al salir y al cambiar de persona. Devuelve cómo dejar de seguirlo.
export function watchEye(signedIn: Store<{ userId: string } | undefined>): () => void {
  showEyeOf(signedIn.get()?.userId);
  return signedIn.subscribe((who) => showEyeOf(who?.userId));
}

// Lo da vuelta y lo guarda para esa persona en este dispositivo (R1.14, E100, E101).
export function toggleEye(): void {
  const userId = current;
  if (userId === undefined) return;
  const hidden = !eye.get()?.hidden;
  const saved = readSaved();
  const order = [userId, ...saved.order.filter((id) => id !== userId)].slice(
    0,
    frameSettings.eyePeople,
  );
  const others = saved.hidden.filter((id) => id !== userId && order.includes(id));
  store(eyeKey, { order, hidden: hidden ? [userId, ...others] : others });
  paint(hidden);
}
