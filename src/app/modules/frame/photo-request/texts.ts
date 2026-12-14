// Los textos de la hoja del pedido de foto (03 · R10; pantallas de 03, § 3): largos en la computadora,
// que explican; cortos en el celular (00 · R3). Los dos dicen lo mismo.
import type { Refusal } from '../../../platform/images/shrink.ts';
import type { Words } from '../../../platform/view/words.ts';

const words = (long: string, short: string): Words => ({ long, short });

export const photoRequestTexts = {
  // La computadora; el celular, «La computadora quiere una foto» y para qué.
  title: 'Foto con el celular',
  asked: 'La computadora quiere una foto',
  camera: 'Sacar la foto',
  gallery: 'Elegir de la galería',
  cancel: 'Cancelar',
  close: 'Cerrar',
  resume: 'Reanudar',
  link: 'Vincular el celular',
  sendingNow: 'Mandando la foto…',
  sending: (percent: number) => `Mandando la foto… ${percent} %`,
  // Lo que dice cada estado (R10.3 a R10.6).
  says: {
    shrinking: words('Preparando la foto…', 'Preparando la foto…'),
    connecting: words('Conectando con la computadora…', 'Conectando con la computadora…'),
    failed: words('No llegó la foto. Probá de nuevo.', 'No llegó la foto. Probá de nuevo.'),
    remote: words('Esperando la foto del celular…', 'Esperando la foto del celular…'),
    waiting: words(
      'Abrí Ferrebress en el celular: el pedido lo espera hasta 10 minutos. Mientras tanto, podés elegir un archivo.',
      'Abrí Ferrebress en el celular',
    ),
    paused: words(
      'El espejo está en pausa: reanudalo para sacar la foto con el celular, o elegí un archivo.',
      'El espejo está en pausa',
    ),
    unlinked: words(
      'La foto se saca con la cámara del celular. Vinculalo para usarla; mientras tanto, elegí un archivo.',
      'La foto se saca con el celular',
    ),
  },
  // Por qué no sirve la foto elegida (R10.4).
  refused: {
    heic: 'Ese formato no se puede usar: sacala con la cámara',
    format: 'Una foto JPEG, PNG o WebP',
    'too-big': 'La foto es demasiado grande',
    unreadable: 'No se pudo leer la foto',
    'too-heavy': 'No se pudo achicar la foto',
  } satisfies Record<Refusal, string>,
};
