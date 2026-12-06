// Las imágenes que muestra la aplicación, en memoria (diseño de la foto, § 5): un `<img>` no manda las
// cabeceras de la aplicación, así que cada una se pide con `fetchFile` y se muestra como una dirección
// `blob:`. Cada guardado tiene su tope: al pasarse, suelta la más vieja y la revoca. Una que falló no
// se guarda: se vuelve a pedir al volver la conexión. Sin conexión, una que ya estaba se sigue viendo.
// No sabe de qué son las imágenes.
import { useEffect, useRef, useState } from 'preact/hooks';
import { online as onlineStore } from '../server/api.ts';
import { fetchFile } from '../server/download.ts';
import { useStore } from '../store.ts';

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
  };
}

export type ImageCache = ReturnType<typeof createImageCache>;

// La imagen de `path`, o nada que mostrar (`null`, sin imagen). Una que no llegó se vuelve a pedir
// cuando vuelve la conexión.
export function useImage(cache: ImageCache, path: string | null): ImageState | null {
  const back = useBack();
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
  }, [cache, path, back]);
  return state;
}

// Cuántas veces volvió la conexión: cambia solo al volver, no al irse.
function useBack() {
  const online = useStore(onlineStore);
  // local: si había conexión en el dibujo anterior, y cuántas veces volvió
  const seen = useRef({ online, back: 0 });
  if (online && !seen.current.online) seen.current.back += 1;
  seen.current.online = online;
  return seen.current.back;
}

// La dirección para mostrarla, si llegó.
export const urlOf = (state: ImageState | null) =>
  state !== null && typeof state === 'object' ? state.url : undefined;
