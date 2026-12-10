// El ojo y el sol y la luna, para la vista del marco de la 1.5 (frame.md § 7.4 y § 7.10): sus nombres
// dicen qué hacen (Zócalo 00 · R1.13, R11.2). El ojo sigue a quien entró: la vista le da la sesión
// (`frame` no conoce `sign-in`); sin sesión no hay ojo. El modo es de la plataforma, sin negocio.
import { useEffect } from 'preact/hooks';
import { mode, toggleMode } from '../../../platform/appearance/theme.ts';
import { type Store, useStore } from '../../../platform/store.ts';
import { eye, toggleEye, watchEye } from '../eye.ts';
import { layoutTexts } from './texts.ts';

export function useEye(signedIn: Store<{ userId: string } | undefined>) {
  useEffect(() => watchEye(signedIn), [signedIn]);
  const now = useStore(eye);
  if (!now) return undefined;
  return {
    hidden: now.hidden,
    label: now.hidden ? layoutTexts.eye.show : layoutTexts.eye.hide,
    toggle: toggleEye,
  };
}

export function useThemeToggle() {
  const dark = useStore(mode) === 'dark';
  return {
    dark,
    label: dark ? layoutTexts.theme.toLight : layoutTexts.theme.toDark,
    toggle: toggleMode,
  };
}
