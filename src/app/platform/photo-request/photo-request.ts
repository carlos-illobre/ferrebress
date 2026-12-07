// El pedido de foto de Ferrebress (03 · R10; diseño de 07b2b, § 4): el de la plataforma (create.ts)
// con lo de esta aplicación: el celular se reconoce por el navegador, el otro dispositivo y cómo
// mandarle archivos los llena el vínculo (`otherDevice`, `peerFiles`), y el celular achica la foto con
// el navegador. Arranca una sola vez, con la aplicación, con quién la usa.
import { isPhone } from '../device/device.ts';
import { shrinkInBrowser } from '../images/canvas.ts';
import { peerFiles } from '../peer/files.ts';
import { otherDevice } from '../peer/other.ts';
import { route } from '../router.ts';
import { createStore, type Store } from '../store.ts';
import { createPhotoRequest } from './create.ts';

export type { PhotoRequest } from './create.ts';

export const photoRequest = createPhotoRequest({
  phone: isPhone,
  other: otherDevice,
  files: peerFiles,
  path: route,
  shrink: shrinkInBrowser,
  now: Date.now,
});

// Con quién usa la aplicación: `idOf` dice quién es, así otro aviso de la misma persona no cierra nada.
export function watchPhotoRequest<T>(people: Store<T>, idOf: (value: T) => unknown): () => void {
  const who = createStore(idOf(people.get()));
  const stopWho = people.subscribe((value) => who.set(idOf(value)));
  const stop = photoRequest.start(who);
  return () => {
    stopWho();
    stop();
  };
}
