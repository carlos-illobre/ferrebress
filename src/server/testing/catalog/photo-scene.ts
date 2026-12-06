// La escena de las pruebas de la foto (07 · R8): el kit con el proceso de las fotos de verdad, tres
// productos de un proveedor, y archivos que dicen ser imágenes sin serlo o que llegan de a partes.
import { plain, sideways } from '../images.ts';
import { createPhotoKit } from './photo-kit.ts';

export type Photo = { sha: string; thumb: string; width: number; height: number };

export const text = new TextEncoder().encode('Esto es un texto que se llama foto.jpg');
export const pdf = new TextEncoder().encode('%PDF-1.7\n1 0 obj << >> endobj\n');
export const heic = Uint8Array.from([
  ...[0, 0, 0, 24],
  ...new TextEncoder().encode('ftypheic'),
  ...[0, 0, 0, 0],
]);

export async function* parts(...chunks: Uint8Array[]) {
  for (const chunk of chunks) yield chunk;
}

// Manda una parte y se queda esperando hasta que se la suelte: si el servidor leyera el cuerpo, la
// respuesta no llegaría.
export function held(first: Uint8Array) {
  let release!: () => void;
  const done = new Promise<void>((resolve) => {
    release = resolve;
  });
  async function* body() {
    yield first;
    await done;
  }
  return { body: body(), release };
}

// El martillo, la pinza y el tarugo, sin foto; una JPEG de costado y una PNG.
export async function createPhotoScene() {
  const kit = await createPhotoKit();
  const norte = await kit.supplier('Ferretería Norte');
  await kit.applyList(norte, [
    ['M1', 'Martillo', 1500, 21, 'Bremen'],
    ['P1', 'Pinza', 900, 21, 'Bremen'],
    ['T1', 'Tarugo S8', 100, 21, 'Fischer'],
  ]);
  return {
    kit,
    norte,
    martillo: await kit.idOf(norte, 'M1'),
    pinza: await kit.idOf(norte, 'P1'),
    tarugo: await kit.idOf(norte, 'T1'),
    jpeg: await sideways(),
    png: await plain(800, 600).png().toBuffer(),
    photoOf: async (id: string) => (await kit.product(id)).photo as Photo | null,
  };
}

export type PhotoScene = Awaited<ReturnType<typeof createPhotoScene>>;
