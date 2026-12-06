// Las imágenes que muestra la aplicación, en memoria (diseño de la foto, § 5): un `<img>` no manda las
// cabeceras de la aplicación, así que cada una se pide con `fetchFile` y se muestra como una dirección
// `blob:`. Cada guardado tiene su tope: al pasarse, suelta la más vieja y la revoca. Una que falló no
// se guarda: el próximo dibujo la vuelve a pedir, sin temporizador. Sin conexión, una que ya estaba se
// sigue viendo. No sabe de qué son las imágenes.
import { useEffect, useState } from 'preact/hooks';
import { fetchFile } from '../server/download.ts';

export type ImageState = { url: string } | 'loading' | 'failed';

export function createImageCache(max: number) {
  const urls = new Map<string, string>();
  const loading = new Map<string, Promise<ImageState>>();

  // La que se usa pasa a ser la más nueva.
  const peek = (path: string): { url: string } | undefined => {
    const url = urls.get(path);
    if (url === undefined) return undefined;
    urls.delete(path);
    urls.set(path, url);
    return { url };
  };
  const keep = (path: string, blob: Blob) => {
    const url = URL.createObjectURL(blob);
    urls.set(path, url);
    for (const [oldest, gone] of urls) {
      if (urls.size <= max) break;
      urls.delete(oldest);
      URL.revokeObjectURL(gone);
    }
    return { url };
  };
  const fetched = async (path: string): Promise<ImageState> => {
    const result = await fetchFile(path, 'imagen');
    loading.delete(path);
    return result.ok ? keep(path, result.data.blob) : 'failed';
  };
  return {
    peek,
    // La pide una vez aunque la miren varios.
    load(path: string): Promise<ImageState> {
      const known = peek(path);
      if (known) return Promise.resolve(known);
      const pending = loading.get(path) ?? fetched(path);
      loading.set(path, pending);
      return pending;
    },
    // Una que ya se tiene (la que se acaba de subir): no se vuelve a bajar.
    put: (path: string, blob: Blob) => keep(path, blob),
  };
}

export type ImageCache = ReturnType<typeof createImageCache>;

// La imagen de `path`, o nada que mostrar (`null`, sin imagen).
export function useImage(cache: ImageCache, path: string | null): ImageState | null {
  const [state, setState] = useState<ImageState | null>(() =>
    path === null ? null : (cache.peek(path) ?? 'loading'),
  );
  useEffect(() => {
    if (path === null) return setState(null);
    let live = true;
    setState(cache.peek(path) ?? 'loading');
    cache.load(path).then((loaded) => live && setState(loaded));
    return () => {
      live = false;
    };
  }, [cache, path]);
  return state;
}
