// Las imágenes de las fotos, en memoria mientras la aplicación está abierta (07 · R8.9; diseño de
// 07b2a, § 5 y § 9): 400 miniaturas y 20 grandes. La misma huella es siempre la misma imagen, así que
// una ya vista no se vuelve a bajar. Cada dispositivo pide las suyas.
import { createImageCache, useImage } from '../../../platform/images/images.ts';
import { catalogApi } from '../api.ts';

export const thumbs = createImageCache(400);
export const larges = createImageCache(20);

// La miniatura de un renglón (`null`, sin foto) y la grande de la ficha, por su huella.
export const useThumb = (sha: string | null) =>
  useImage(thumbs, sha === null ? null : catalogApi.image(sha));
export const useLarge = (sha: string) => useImage(larges, catalogApi.image(sha));
