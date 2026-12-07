// Abrir y dibujar una foto con el navegador (diseño de 07b2b, § 4): derecha según su EXIF, en un
// `canvas` del tamaño pedido, en JPEG. Solo habla con el navegador (ADR-005): lo prueban las capturas.
import { type Opened, type Opener, shrinkPhoto } from './shrink.ts';

function canvasOf(width: number, height: number) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const toJpeg = (canvas: OffscreenCanvas | HTMLCanvasElement, quality: number) =>
  canvas instanceof HTMLCanvasElement
    ? new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality))
    : canvas.convertToBlob({ type: 'image/jpeg', quality });

export const openPhoto: Opener = async (file) => {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(
    () => undefined,
  );
  if (!bitmap) return undefined;
  const opened: Opened = {
    width: bitmap.width,
    height: bitmap.height,
    async encode(width, height, quality) {
      const canvas = canvasOf(width, height);
      const context = canvas.getContext('2d') as
        | OffscreenCanvasRenderingContext2D
        | CanvasRenderingContext2D
        | null;
      if (!context) return null;
      context.drawImage(bitmap, 0, 0, width, height);
      return toJpeg(canvas, quality).catch(() => null);
    },
    close: () => bitmap.close(),
  };
  return opened;
};

// Achicar una foto con el navegador.
export const shrinkInBrowser = (file: File, maxSide: number) =>
  shrinkPhoto(file, maxSide, openPhoto);
