// El pedido de foto de Ferrebress arranca con quien usa la aplicación y se apaga (diseño de 07b2b, § 4).
import { expect, it, vi } from 'vitest';
import { createStore } from '../store.ts';
import { photoRequest, watchPhotoRequest } from './photo-request.ts';

it('otra persona cierra el pedido; otro aviso de la misma, no', () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (X11; Linux x86_64)');
  const people = createStore({ userId: 'ana', name: 'Ana' });
  const stop = watchPhotoRequest(people, (person) => person.userId);
  expect(photoRequest.open({ what: 'de Martillo', maxSide: 1200 }, () => undefined)).toBe(true);
  people.set({ userId: 'ana', name: 'Ana María' });
  expect(photoRequest.busy()).toBe(true);
  people.set({ userId: 'beto', name: 'Beto' });
  expect(photoRequest.busy()).toBe(false);
  stop();
  vi.restoreAllMocks();
});
