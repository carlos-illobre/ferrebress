// Lo que llega en el cuerpo de una subida, de a partes, para guardarlo o recibirlo (files.ts) sin
// tenerlo entero en memoria: se corta si no llega nada por un rato o si pasa el tiempo total (alguien
// que manda de a un byte no ocupa el servidor para siempre). Los primeros bytes quedan aparte, para
// mirar qué dice ser el archivo: 16 alcanzan (la marca de una HEIC está en los bytes 8 a 11).
export const headBytes = 16;

export type Head = { bytes: Uint8Array };
export type Limits = { idleMs: number; totalMs?: number };

const cut = (ms: number) => {
  let timer: NodeJS.Timeout | undefined;
  const promise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('sin datos')), ms);
  });
  return { promise, stop: () => clearTimeout(timer) };
};

export async function* incoming(body: ReadableStream<Uint8Array>, limits: Limits, head: Head) {
  const reader = body.getReader();
  const ends = Date.now() + (limits.totalMs ?? Number.POSITIVE_INFINITY);
  try {
    for (;;) {
      const timer = cut(Math.min(limits.idleMs, ends - Date.now()));
      const part = await Promise.race([reader.read(), timer.promise]).finally(timer.stop);
      if (part.done) return;
      if (head.bytes.length < headBytes) {
        const joined = Uint8Array.from([...head.bytes, ...part.value.subarray(0, headBytes)]);
        head.bytes = joined.subarray(0, headBytes);
      }
      yield part.value;
    }
  } finally {
    reader.releaseLock();
  }
}
