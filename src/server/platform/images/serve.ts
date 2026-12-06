// La entrada del contenedor de las imágenes (ADR-023, deploy/compose.yml): lee sus topes del entorno,
// sin valores por omisión, y atiende en su puerto. Queda fuera de la cobertura, como process.ts: la
// lógica está en service.ts, que se prueba en el mismo proceso.
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { diskFiles } from '../storage/files.ts';
import { createImages } from './images.ts';
import { createImagesService } from './service.ts';

const number = (name: string) => {
  const value = Number(process.env[name]);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`Falta o está mal ${name}`);
  return value;
};

const images = createImages({
  memoryMb: number('IMAGES_MEMORY_MB'),
  heapMb: number('IMAGES_HEAP_MB'),
  timeMs: number('IMAGES_TIME_MS'),
  waiting: number('IMAGES_WAITING'),
});
const service = createImagesService(images, diskFiles(join(tmpdir(), 'images')), {
  maxBytes: number('IMAGES_MAX_BYTES'),
  receive: { idleMs: number('IMAGES_IDLE_MS'), totalMs: number('IMAGES_TOTAL_MS') },
  maxPixels: number('IMAGES_MAX_PIXELS'),
});
service.listen(number('IMAGES_PORT'));
for (const signal of ['SIGTERM', 'SIGINT'] as const)
  process.once(signal, () => {
    service.close();
    void images.close();
  });
