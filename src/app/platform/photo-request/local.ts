// Lo que muestra el pedido de foto en este dispositivo (diseño de 07b2b, § 4): el propio, en la
// computadora, y el de la computadora, en el celular. Lo que no se muestra (las partes, los
// temporizadores, quién recibe la foto) vive en cada lado.
import type { Refusal, Shrunk } from '../images/shrink.ts';
import type { Mirror } from '../mirror/registry.ts';
import type { PeerFiles } from '../peer/files.ts';
import type { OtherDevice } from '../peer/other.ts';
import type { Store } from '../store.ts';
import type { Shared } from './shape.ts';

export type Progress = { parts: number; of: number };

export type Stage = 'asked' | 'shrinking' | 'connecting' | 'sending' | 'failed' | 'refused';

export type PhotoRequestLocal = {
  own: { what: string; travel: Progress | undefined; failed: boolean; camera: boolean } | undefined;
  theirs:
    | { what: string; stage: Stage; refused: Refusal | undefined; progress: Progress | undefined }
    | undefined;
};

export const idle: PhotoRequestLocal = { own: undefined, theirs: undefined };

// Lo que tienen los dos lados: lo que se muestra y lo que se espeja.
export type Common = { state: Store<PhotoRequestLocal>; shared: Store<Shared> };

export const share = (ctx: Common, patch: Partial<Shared>) =>
  ctx.shared.set({ ...ctx.shared.get(), ...patch });

export type PhotoRequestDeps = {
  // El espejo con el otro dispositivo (si no, el de la aplicación).
  mirror?: Mirror;
  // Si este es el celular: el que saca la foto.
  phone: () => boolean;
  // Cómo está el otro: una parte cuenta, y una foto sale, solo con el otro conectado.
  other: Store<OtherDevice>;
  // Cómo mandar y recibir archivos con el otro, mientras hay un vínculo.
  files: Store<PeerFiles | undefined>;
  // La dirección de la pantalla: cambiarla cierra el pedido que espera (R10.7).
  path: Store<{ path: string }>;
  // Achicar la foto elegida en el celular.
  shrink: (file: File, maxSide: number) => Promise<Shrunk>;
  now: () => number;
};
