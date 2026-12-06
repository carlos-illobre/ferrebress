// Las imágenes en memoria: se piden con las cabeceras de la aplicación, una vez aunque las miren varios;
// al pasar el tope se suelta la más vieja; una que falló se vuelve a pedir al dibujar de nuevo y al
// volver la conexión.
import { act, renderHook, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeServer } from '../../testing/fake-server.ts';
import { online } from '../server/api.ts';
import { createImageCache, urlOf, useImage } from './images.ts';

const image = { stream: 'webp', headers: { 'Content-Disposition': 'inline' } };

describe('las imágenes en memoria', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('se pide una vez aunque la miren dos, y queda guardada', async () => {
    const server = fakeServer({ '/a': image });
    const cache = createImageCache(5);
    const [one, two] = await Promise.all([cache.load('/a'), cache.load('/a')]);
    expect(one).toEqual(two);
    expect(one).toMatchObject({ url: expect.stringMatching(/^blob:/) });
    expect(await cache.load('/a')).toEqual(one);
    expect(server.sent.filter((sent) => sent.path === '/a')).toHaveLength(1);
  });

  it('pasado el tope, suelta la que se usó hace más tiempo y la revoca', async () => {
    fakeServer({ '/a': image, '/b': image, '/c': image });
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const cache = createImageCache(2);
    const a = await cache.load('/a');
    await cache.load('/b');
    cache.peek('/a');
    await cache.load('/c');
    expect(cache.peek('/b')).toBeUndefined();
    expect(cache.peek('/a')).toEqual(a);
    expect(revoke).toHaveBeenCalledTimes(1);
  });

  it('la vista: cargando, la imagen; sin imagen, nada', async () => {
    fakeServer({ '/a': image });
    const cache = createImageCache(2);
    const { result, rerender } = renderHook(({ path }) => useImage(cache, path), {
      initialProps: { path: '/a' as string | null },
    });
    expect(result.current).toBe('loading');
    await waitFor(() => expect(result.current).toMatchObject({ url: expect.any(String) }));
    rerender({ path: null });
    expect(result.current).toBeNull();
    const again = renderHook(() => useImage(cache, '/a'));
    expect(again.result.current).toMatchObject({ url: expect.any(String) });
    expect(renderHook(() => useImage(cache, null)).result.current).toBeNull();
  });

  it('una que falló dice que falló, no se guarda y se vuelve a pedir al dibujar de nuevo', async () => {
    const server = fakeServer({ '/a': ['offline', image] });
    const cache = createImageCache(2);
    const first = renderHook(() => useImage(cache, '/a'));
    await waitFor(() => expect(first.result.current).toBe('failed'));
    first.unmount();
    const second = renderHook(() => useImage(cache, '/a'));
    await waitFor(() => expect(second.result.current).toMatchObject({ url: expect.any(String) }));
    expect(server.sent.filter((sent) => sent.path === '/a')).toHaveLength(2);
  });

  it('una que falló se vuelve a pedir al volver la conexión, sin dibujarla de nuevo', async () => {
    const server = fakeServer({ '/a': ['offline', image] });
    const cache = createImageCache(2);
    const { result } = renderHook(() => useImage(cache, '/a'));
    await waitFor(() => expect(result.current).toBe('failed'));
    expect(urlOf(result.current)).toBeUndefined();
    act(() => online.set(false));
    act(() => online.set(true));
    await waitFor(() => expect(urlOf(result.current)).toMatch(/^blob:/));
    expect(server.sent.filter((sent) => sent.path === '/a').length).toBeGreaterThanOrEqual(2);
  });

  it('una que llega después de cambiar de imagen no pisa la nueva', async () => {
    fakeServer({ '/a': 'waiting', '/b': image });
    const cache = createImageCache(2);
    const { result, rerender } = renderHook(({ path }) => useImage(cache, path), {
      initialProps: { path: '/a' },
    });
    rerender({ path: '/b' });
    await waitFor(() => expect(result.current).toMatchObject({ url: expect.any(String) }));
  });
});
