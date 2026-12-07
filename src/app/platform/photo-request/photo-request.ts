// El pedido de foto de Ferrebress (03 · R10; diseño de 07b2b, § 4): el de la plataforma (create.ts)
// con lo de esta aplicación: el lado, el otro dispositivo y cómo mandarle archivos los da el vínculo
// (`peerFiles`, `otherDevice`): pide la computadora del vínculo y saca la foto su celular, diga lo que
// diga el navegador; y el celular achica la foto con el navegador. Arranca una sola vez, con la
// aplicación, con quién la usa.
import { shrinkInBrowser } from '../images/canvas.ts';
import { peerFiles } from '../peer/files.ts';
import { otherDevice } from '../peer/other.ts';
import { route } from '../router.ts';
import { createStore, type Store } from '../store.ts';
import { createPhotoRequest } from './create.ts';

export type { PhotoRequest } from './create.ts';

export const photoRequest = createPhotoRequest({
  phone: () => peerFiles.get()?.side === 'phone',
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
