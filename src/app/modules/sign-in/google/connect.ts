// La aplicación del lado del marco del botón de Google: le manda qué dibujar cuando el marco está
// listo, venga antes o después su aviso, y escucha cuándo quedó dibujado y el pase.
import { type FromFrame, messageFrom, type ShowGoogle, type ToFrame } from './messages.ts';

export type FrameEvents = { drawn: () => void; credential: (credential: string) => void };

export function connectGoogleFrame(frame: HTMLIFrameElement, events: FrameEvents) {
  let ready = false;
  let pending: ShowGoogle | undefined;
  const send = (show: ShowGoogle) =>
    frame.contentWindow?.postMessage({ type: 'show', ...show } satisfies ToFrame, location.origin);
  const listen = (event: MessageEvent) => {
    const message = messageFrom<FromFrame>(event, frame.contentWindow);
    if (message?.type === 'ready' && !ready) {
      ready = true;
      if (pending) send(pending);
    }
    if (message?.type === 'drawn') events.drawn();
    if (message?.type === 'credential') events.credential(message.credential);
  };
  addEventListener('message', listen);
  // El marco avisa `ready` una vez, al cargar: si cargó antes de que la aplicación escuchara (con la
  // página ocupada), ese aviso se perdió y el botón no se dibujaba nunca. Se le pregunta; si todavía
  // no cargó, su propio aviso llega después.
  frame.contentWindow?.postMessage({ type: 'hello' } satisfies ToFrame, location.origin);
  return {
    show(show: ShowGoogle) {
      pending = show;
      if (ready) send(show);
    },
    stop: () => removeEventListener('message', listen),
  };
}
