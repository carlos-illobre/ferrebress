// Una lista y todo lo que la contiene, que en algunas pantallas se desplaza entero: si están arriba de
// todo (a menos de `topPx`) y llevarlos arriba. Pieza genérica: quien la usa la registra con `register`,
// que devuelve cómo soltarla.
import { useEffect } from 'preact/hooks';

export type ScrollChain = { atTop: () => boolean; toTop: () => void };

export function useScrollChain(
  ref: { current: HTMLElement | null },
  topPx: number,
  register: (chain: ScrollChain) => () => void,
) {
  useEffect(() => {
    const chain = () => {
      const found: HTMLElement[] = [];
      for (let element = ref.current; element; element = element.parentElement) found.push(element);
      return found;
    };
    return register({
      atTop: () => chain().every((element) => element.scrollTop < topPx),
      toTop: () => {
        for (const element of chain()) element.scrollTop = 0;
      },
    });
  }, []);
}
