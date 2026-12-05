// Los textos del lector de códigos (03 · R9; pantallas de 03, § 2): largos en la computadora, que
// explican; cortos en el celular (00 · R3). Los dos dicen lo mismo.
import type { Words } from '../../../platform/view/words.ts';

const words = (long: string, short: string): Words => ({ long, short });

export const scannerTexts = {
  title: 'Escanear',
  close: 'Cerrar',
  tip: 'Apuntá al código de barras del artículo',
  typing: {
    label: 'O escribí el código',
    send: 'Usar el código',
    invalid: 'Un código de hasta 64 letras, números o signos',
  },
  asked: {
    title: 'La computadora quiere escanear',
    open: 'Abrir la cámara',
    cancel: 'Cancelar',
  },
  // Lo que dice cada estado sin la cámara (R9.5, R9.6).
  says: {
    remote: words('Leyendo con el celular…', 'Leyendo con el celular…'),
    watching: words('Leyendo con el celular…', 'Leyendo con el celular…'),
    waiting: words(
      'Abrí Ferrebress en el celular: el pedido lo espera hasta 10 minutos. Mientras tanto, podés escribir el código.',
      'Abrí Ferrebress en el celular',
    ),
    paused: words(
      'El espejo está en pausa: reanudalo para leer con el celular, o escribí el código.',
      'El espejo está en pausa',
    ),
    unlinked: words(
      'El lector es la cámara del celular. Vinculalo para leer con él; mientras tanto, escribí el código.',
      'El lector es la cámara del celular',
    ),
    typing: words('Escribí el código del artículo.', 'Escribí el código'),
    blocked: words('No se puede usar la cámara', 'No se puede usar la cámara'),
  },
  resume: 'Reanudar',
  link: 'Vincular el celular',
};
