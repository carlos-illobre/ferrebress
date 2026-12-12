// Lo que la vista necesita de la página y no puede hacer sola (ADR-019): ir a una parte de la
// pantalla, seguir lo que marca el teclado, avisar cuando algo entra a la vista y lo que frena todo
// encima de la aplicación. Es el único lugar de la vista que toca document.
import type { RefObject } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { useCurrent } from '../current.ts';
import { isPhone } from '../device/device.ts';
import { still } from '../motion.ts';

// Lleva a la vista la parte con ese id: deslizando salvo con el movimiento reducido (04 · R2.2), o de
// un salto (`smooth: false`), y alineada arriba si se pide (`block`).
export function showPart(
  id: string,
  { smooth = true, block }: { smooth?: boolean; block?: ScrollLogicalPosition } = {},
): void {
  document.getElementById(id)?.scrollIntoView({
    ...(smooth && { behavior: still() ? 'auto' : 'smooth' }),
    ...(block && { block }),
  });
}

// Cada vez que la navegación del teclado marca algo (o lo desmarca), avisa qué. Sin la capa del
// teclado nunca avisa. Escucha siempre lo de ahora de `follow`.
export function useMarked(follow: (element: HTMLElement | undefined) => void): void {
  const now = useRef(follow);
  now.current = follow;
  useEffect(() => {
    const listener = (event: Event) =>
      now.current((event as CustomEvent<HTMLElement | undefined>).detail);
    document.addEventListener('mark', listener);
    return () => document.removeEventListener('mark', listener);
  }, []);
}

// Lo mismo, con el id (data-id) de lo marcado.
export function useMarkedId(follow: (id: string) => void): void {
  useMarked((element) => {
    const id = element?.dataset.id;
    if (id) follow(id);
  });
}

// Mientras algo está abierto (`active`), tocar afuera de lo que dice `keep` (un selector) o cambiar
// el tamaño de la ventana lo cierra. El toque que lo abrió no cuenta: en el navegador, lo abierto
// puede terminar de dibujarse antes de que ese toque llegue arriba de la página.
export function useOutside(active: boolean, keep: string, close: () => void): void {
  useEffect(() => {
    if (!active) return undefined;
    const since = performance.now();
    const outside = (event: Event) => {
      if (event.timeStamp >= since && !(event.target as Element).closest(keep)) close();
    };
    addEventListener('resize', close);
    document.addEventListener('click', outside);
    return () => {
      removeEventListener('resize', close);
      document.removeEventListener('click', outside);
    };
  }, [active]);
}

// Dónde se dibuja lo que va encima de todo.
export const pageTop = (): HTMLElement => document.body;

// Mientras lo de `box` está abierto, la aplicación de atrás queda inerte: ni el mouse ni Tab llegan
// (00 · R5.5). En la computadora el cursor arranca en su caja principal (data-autofocus, 00 · R2.2)
// o en su botón principal (data-primary), así Enter lo toca; en el celular no (00 · R2.12). Con
// `active` en falso no hace nada: lo abierto se muestra quieto, sin tapar la página (la de muestra).
export function useModal(box: RefObject<HTMLElement | null>, active = true): void {
  useEffect(() => {
    if (!active) return undefined;
    const app = document.getElementById('app') as HTMLElement;
    app.inert = true;
    const first = box.current?.querySelector<HTMLElement>('[data-autofocus]');
    if (!isPhone()) (first ?? box.current?.querySelector<HTMLElement>('[data-primary]'))?.focus();
    return () => {
      app.inert = false;
    };
  }, []);
}

// Avisa cuando el elemento entra a la vista (el último renglón de una lista larga, para traer la
// página siguiente): la vista le pasa el elemento y el modelo decide qué hacer. Sin
// IntersectionObserver no avisa.
export function useSeen(onSeen: () => void): (element: Element | null) => void {
  const current = useCurrent(onSeen);
  const observer = useRef<IntersectionObserver | undefined>(undefined);
  useEffect(() => () => observer.current?.disconnect(), []);
  return useRef((element: Element | null) => {
    observer.current?.disconnect();
    if (!element || typeof IntersectionObserver === 'undefined') return;
    observer.current = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) current();
    });
    observer.current.observe(element);
  }).current;
}
