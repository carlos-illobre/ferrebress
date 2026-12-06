// Ctrl + V con una imagen copiada (07 · R8.11, E59; diseño de 07b2a, § 5 y § 13): con un producto
// elegido y el permiso, lo pegado en cualquier lugar de la pantalla, también con el cursor en la
// búsqueda, sube como su foto si trae una imagen, y no se pega como texto. Un texto copiado se pega
// como siempre, donde está el cursor.
import { useEffect } from 'preact/hooks';
import { useCurrent } from '../../../platform/current.ts';

export function usePaste(take: (files: Iterable<File>) => boolean) {
  const current = useCurrent(take);
  useEffect(() => {
    const pasted = (event: ClipboardEvent) => {
      const files = event.clipboardData?.files;
      if (files && files.length > 0 && current(files)) event.preventDefault();
    };
    document.addEventListener('paste', pasted);
    return () => document.removeEventListener('paste', pasted);
  }, []);
}
