// El transporte por el servidor (diseño de 03, § 4.3): lo que sale en los mismos 50 ms va en un lote,
// y lo que llega viene por el canal común. Sale un lote por vez: el siguiente, cuando contestó el
// anterior, así el servidor no los entrega en otro orden (la foto en partes se perdería). Cada lote
// cabe en lo que el servidor acepta. Quien lo crea le da cómo mandar un lote y cómo recibir: el
// transporte no nombra ninguna ruta ni tema. La latencia es lo que tarda el último envío, por dos.
// Si el servidor dice «muchos pedidos», espera lo que dice y manda el mismo lote, hasta tres veces:
// pasarse del tope demora, no corta (diseño de 07b2b, § 4). Cerrarlo manda lo que quedaba pendiente,
// salvo lo que quien lo usa dice que se puede tirar (las partes de una foto que ya no va a llegar).
// Lo urgente (el adiós) no espera los 50 ms: sale ya, con lo que se venía juntando, antes de que quien
// se despide deje el canal.
import type { Json } from '../mirror/registry.ts';
import { platformSettings } from '../settings.ts';
import { bytesOf, createTransport } from './transport.ts';

// Lo que contesta el servidor a un lote: lo tomó, no (se cierra), o que se espere y se vuelva a mandar.
export type Sent = boolean | { retryInMs: number };

type Options = {
  send(batch: Json[]): Promise<Sent>;
  subscribe(receive: (batch: Json[]) => void): () => void;
  droppable?: (message: Json) => boolean;
  urgent?: (message: Json) => boolean;
  // Llegó un mensaje de más de 64 KB, que no se leyó (para el diario).
  tooBig?: () => void;
};

// El próximo lote: hasta 100 mensajes y 60 KB, en orden. Uno solo siempre entra (el transporte ya
// rechazó los de más de 64 KB).
function takeBatch(pending: { message: Json; bytes: number }[]): Json[] {
  const { maxMessages, maxBytes } = platformSettings.relayed;
  const batch: Json[] = [];
  let bytes = 0;
  while (pending.length > 0 && batch.length < maxMessages) {
    const next = pending[0] as { message: Json; bytes: number };
    if (batch.length > 0 && bytes + next.bytes > maxBytes) break;
    batch.push(next.message);
    bytes += next.bytes;
    pending.shift();
  }
  return batch;
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

// Un lote, de nuevo tras lo que pida el servidor, hasta `retries` veces; true si lo tomó. Avisa cuánto
// tardó cada envío.
async function sendWithRetries(
  send: Options['send'],
  batch: Json[],
  closed: () => boolean,
  took: (ms: number) => void,
): Promise<boolean> {
  for (let tries = 0; !closed(); tries++) {
    const started = Date.now();
    const sent = await send(batch);
    took(Date.now() - started);
    if (typeof sent === 'boolean') return sent;
    if (tries >= platformSettings.relayed.retries) return false;
    await wait(sent.retryInMs);
  }
  return false;
}

export function createRelayed({ send, subscribe, droppable, urgent, tooBig }: Options) {
  const pending: { message: Json; bytes: number }[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let sending = false;
  let closed = false;
  let roundTrip: number | undefined;

  const flush = async () => {
    timer = undefined;
    sending = true;
    const took = (ms: number) => {
      roundTrip = ms * 2;
    };
    while (pending.length > 0 && !closed)
      if (!(await sendWithRetries(send, takeBatch(pending), () => closed, took)))
        base.transport.close('lost');
    sending = false;
  };

  const base = createTransport(
    'relayed',
    (text) => {
      const message = JSON.parse(text) as Json;
      pending.push({ message, bytes: bytesOf(text) });
      if (sending) return;
      if (urgent?.(message)) {
        clearTimeout(timer);
        void flush();
      } else timer ??= setTimeout(() => void flush(), platformSettings.relayed.batchMs);
    },
    // Al cerrar, lo que quedaba por mandar sale igual (el adiós, la pausa), sin esperar respuesta.
    () => {
      closed = true;
      clearTimeout(timer);
      const left = pending.splice(0).filter((one) => !droppable?.(one.message));
      while (left.length > 0) void send(takeBatch(left));
      stopReceiving();
    },
    tooBig,
  );
  // Lo que llega del otro, cada mensaje del lote. Se cierra siempre después de esto.
  const stopReceiving = subscribe((batch) => {
    for (const message of batch) base.deliver(JSON.stringify(message));
  });
  return { transport: base.transport, roundTripMs: () => roundTrip };
}
