// Lo que otros módulos necesitan saber de los ajustes para todos: el tamaño máximo de una lista (R8.3)
// y el de una foto (R12.1), para rechazar un archivo antes de subirlo (08 · R4.2, 07 · R8.4). Sin poder
// traerlo, o sin verlo (son de la versión completa, 06 · R23.4), no se sabe, y el servidor lo rechaza
// igual.
import { administrationApi } from './api.ts';

export async function listMaxMb(): Promise<number | undefined> {
  const result = await administrationApi.settings();
  return result.ok ? result.data.settings.maxFileMb?.value : undefined;
}

export async function photoMaxMb(): Promise<number | undefined> {
  const result = await administrationApi.settings();
  return result.ok ? result.data.settings.photoMaxMb?.value : undefined;
}
