// Lo que la lista mira en cada momento: las teclas de arranque que dejó la capa, lo elegido por quien
// está adentro y las teclas resueltas (Zócalo 13 · R5.9), y si se puede cambiar algo ahora (con
// conexión, R5.8; con la capa prendida y alguien adentro).
import { resolveKeymap } from '@ferrebress/keyboard';
import { online } from '../../../platform/server/api.ts';
import { person } from '../../sign-in/index.ts';
import { shortcutCatalog } from '../catalog.ts';
import { myChoices } from '../choices/mine.ts';

export const choicesNow = () => myChoices.get()?.choices ?? [];
export const defaultsNow = () => shortcutCatalog.get()?.defaults ?? {};
export const keymapNow = () => resolveKeymap(defaultsNow(), choicesNow());
export const canChange = () => online.get() && !!shortcutCatalog.get() && !!person.get();
