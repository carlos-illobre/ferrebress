// La limpieza de las fotos, cada hora (07 · R8.2; diseño de 07b2a, § 3): borra las filas de las que
// ningún producto usa desde hace más de una hora (no cuándo se guardaron: una foto vieja que se acaba
// de cambiar sigue para «Deshacer») y recién después sus archivos. Después, los archivos del almacén
// que ninguna fila nombra: los de una subida cortada entre guardar la fila y elegirla.
import type { Kysely } from 'kysely';
import type { Clock } from '../../platform/clock.ts';
import type { FileStore } from '../../platform/storage/files.ts';
import { photosData } from './data/photos.ts';
import type { CatalogTables } from './data/products.ts';
import { catalogSettings } from './settings.ts';

// De a cuántos archivos se pregunta a la base.
const chunk = 1000;

export async function cleanPhotos(db: Kysely<CatalogTables>, files: FileStore, clock: Clock) {
  const data = photosData(db);
  const since = new Date(clock.now().getTime() - catalogSettings.photos.unusedMs);
  for (const sha of await data.removeUnused(since)) await files.remove(sha);
  const stored = await files.list();
  for (let at = 0; at < stored.length; at += chunk) {
    const some = stored.slice(at, at + chunk);
    const named = await data.named(some);
    for (const sha of some) if (!named.has(sha)) await files.remove(sha);
  }
}
