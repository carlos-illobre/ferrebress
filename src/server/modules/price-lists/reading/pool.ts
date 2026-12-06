// Los procesos lectores (diseño de 08, § 7; ADR-021): el grupo de procesos de la plataforma con la
// entrada del lector. Uno que muere, se pasa de memoria o no dice nada por mucho tiempo se termina y se
// reemplaza, y su lista queda con el motivo `crashed`.
import { createWorkerPool } from '../../../platform/workers/pool.ts';
import type { Job, JobMessage } from './messages.ts';

export type PoolOptions = { processes: number; memoryMb: number; heapMb: number; stallMs: number };

const ends = new Set<JobMessage['type']>(['done', 'failed', 'size']);

export function createReadingPool(options: PoolOptions) {
  const pool = createWorkerPool<Job, JobMessage>({
    ...options,
    entry: new URL('./process.ts', import.meta.url),
    ends: (message) => ends.has(message.type),
    crashed: { type: 'failed', reason: 'crashed' },
  });
  return { ...pool, read: pool.run };
}

export type ReadingPool = ReturnType<typeof createReadingPool>;
