// Subir una lista (08 · R4.1, R4.2; diseño de 08, § 3): el archivo llega como flujo y va al almacén
// sin tenerlo entero en memoria, contando los bytes; pasado el tope o sin datos por un rato, se corta.
// Recién guardado se mira su formato; si no sirve, se borra, salvo que otra lista tenga el mismo
// contenido.
import type { Context } from 'hono';
import type { FileStore, Stored } from '../../../platform/storage/files.ts';
import { incoming } from '../../../platform/storage/receive.ts';
import { formatFits } from '../rules/format.ts';

export type ListReceived = Stored | 'too-big' | 'format' | 'cut';

export async function receive(
  c: Context,
  files: FileStore,
  options: {
    name: string;
    maxBytes: number;
    idleMs: number;
    used: (sha: string) => Promise<boolean>;
  },
): Promise<ListReceived> {
  const head = { bytes: new Uint8Array() };
  let stored: Stored | 'too-big';
  try {
    const body = c.req.raw.body as ReadableStream<Uint8Array>;
    stored = await files.save(incoming(body, { idleMs: options.idleMs }, head), options.maxBytes);
  } catch {
    return 'cut';
  }
  if (stored === 'too-big') return stored;
  if (formatFits(options.name, head.bytes)) return stored;
  if (!(await options.used(stored.sha256))) await files.remove(stored.sha256);
  return 'format';
}
