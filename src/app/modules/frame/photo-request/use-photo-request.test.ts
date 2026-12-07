// Lo que dice la hoja del pedido de foto en cada estado (pantallas de 03, § 3; R10.3 a R10.6): largo
// en la computadora, corto en el celular.
import { expect, it } from 'vitest';
import { photoRequestSays } from './use-photo-request.ts';

it('03 · E60, E62, E63: el avance, por qué no sirve y que no llegó', () => {
  expect(photoRequestSays({ state: 'sending', percent: 40 }, true)).toBe('Mandando la foto… 40 %');
  expect(photoRequestSays({ state: 'sending' }, false)).toBe('Mandando la foto… 0 %');
  expect(photoRequestSays({ state: 'refused', refused: 'heic' }, true)).toBe(
    'Ese formato no se puede usar: sacala con la cámara',
  );
  expect(photoRequestSays({ state: 'refused' }, true)).toBe(undefined);
  expect(photoRequestSays({ state: 'failed' }, true)).toBe('No llegó la foto. Probá de nuevo.');
  expect(photoRequestSays({ state: 'shrinking' }, true)).toBe('Preparando la foto…');
  expect(photoRequestSays({ state: 'connecting' }, true)).toBe('Conectando con la computadora…');
  expect(photoRequestSays({ state: 'asked' }, true)).toBe(undefined);
  expect(photoRequestSays({ state: 'waiting' }, true)).toBe('Abrí Ferrebress en el celular');
});
