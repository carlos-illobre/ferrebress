// Qué vista monta `main.ts` (ADR-026): la de hoy, salvo que el dispositivo haya elegido la 1.5 abriendo
// con `?view=v15`. La elección se guarda en el dispositivo y `?view=basic` la borra; se lee solo fuera de
// producción, con el ambiente que guardó el último arranque (sin saberlo, como en producción). Sin sesión
// va la de hoy: la entrada de la 1.5 llega con E1b, y `main.ts` recarga al entrar o al salir.
import { forget, readStored, store } from '../platform/device/storage.ts';
import { environmentKey } from '../shell/app.ts';

export type ViewName = 'basic' | 'v15';

const choiceKey = 'view';

export function chooseView(search: string): void {
  const asked = new URLSearchParams(search).get('view');
  if (asked === 'v15') store(choiceKey, asked);
  if (asked === 'basic') forget(choiceKey);
}

const testing = () => (readStored<string>(environmentKey) ?? 'production') !== 'production';

export const viewFor = (signedIn: boolean): ViewName =>
  signedIn && testing() && readStored<ViewName>(choiceKey) === 'v15' ? 'v15' : 'basic';
