// Lo que las pruebas de la foto para la computadora necesitan saber del HTML: las cajas de archivos
// escondidas detrás de «Sacar la foto» y «Elegir de la galería», en ese orden.
import { fireEvent } from '@testing-library/preact';

export const fileBoxes = (sheet: HTMLElement) => [
  ...sheet.querySelectorAll<HTMLInputElement>('input[type=file]'),
];

export const choose = (box: HTMLInputElement, files: File[]) =>
  fireEvent.change(box, { target: { files } });
