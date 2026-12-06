// Lo que se abre encima de una pantalla entera (la cámara) suma un paso al historial mientras está
// abierto: el botón atrás del celular lo cierra y vuelve a la pantalla de abajo, en lugar de
// salir de la aplicación. Si se cierra de otra forma, se saca ese paso (si sigue siendo el de ahora y
// la dirección no cambió: si se fue a otra, volver llevaría a la de antes).
import { useEffect } from 'preact/hooks';
import { useCurrent } from './current.ts';

// Suma el paso; devuelve cómo sacarlo si sigue siendo el de ahora, en la misma dirección.
function pushStep(): () => void {
  const step = crypto.randomUUID();
  const at = location.pathname;
  history.pushState({ step }, '');
  return () => {
    const ours = (history.state as { step?: string } | null)?.step === step;
    if (ours && location.pathname === at) history.back();
  };
}

export function useBackStep(close: () => void): void {
  const current = useCurrent(close);
  useEffect(() => {
    const pop = pushStep();
    addEventListener('popstate', current);
    return () => {
      removeEventListener('popstate', current);
      pop();
    };
  }, []);
}

// Lo mismo, pero solo mientras `open`: el paso se suma al abrirse y se saca al cerrarse de otra forma.
export function useBackStepWhile(open: boolean, close: () => void): void {
  const current = useCurrent(close);
  useEffect(() => {
    if (!open) return undefined;
    const pop = pushStep();
    addEventListener('popstate', current);
    return () => {
      removeEventListener('popstate', current);
      pop();
    };
  }, [open]);
}

// Volver como el botón atrás.
export const goBack = () => history.back();
