// Achicar una foto en el celular antes de mandarla (03 · R10.3, R10.4; diseño de 07b2b, § 4): mira qué
// es por sus primeros bytes y sus medidas por la cabecera, sin abrirla; la abre recién si entra en la
// memoria, y la vuelve a dibujar en JPEG con el lado más largo que pide la pantalla (una más chica no se
// agranda). El dibujo no copia nada del archivo: ni la ubicación ni el modelo del teléfono. Si no entra
// en el tope, baja la calidad de a poco. Abrir y dibujar lo hace el navegador (canvas.ts): esto solo
// decide.
import { sniff } from '@ferrebress/shared/images/sniff';
import { platformSettings } from '../settings.ts';
import { dimensionsOf, type Size } from './dimensions.ts';

// Lo que se ofrece elegir: JPEG, PNG o WebP (07 · R8.4, 03 · R10.4). Así la galería del iPhone entrega
// JPEG y no HEIC.
export const photoAccept = 'image/jpeg,image/png,image/webp';

export type Refusal = 'heic' | 'format' | 'too-big' | 'unreadable' | 'too-heavy';
export type Shrunk = { bytes: Uint8Array } | { refused: Refusal };

// Una foto abierta: sus medidas ya derechas, cómo dibujarla en JPEG y cómo soltarla.
export type Opened = Size & {
  encode(width: number, height: number, quality: number): Promise<Blob | null>;
  close(): void;
};
export type Opener = (file: Blob) => Promise<Opened | undefined>;

// Lo que se lee antes de abrirla: alcanza para la cabecera de una foto de cámara con su EXIF.
const headBytes = 512 * 1024;

export function targetSize({ width, height }: Size, maxSide: number): Size {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

// Qué es y si se puede abrir, sin abrirla.
async function check(file: Blob): Promise<Refusal | undefined> {
  const head = new Uint8Array(await file.slice(0, headBytes).arrayBuffer());
  const kind = sniff(head);
  if (kind === 'heic') return 'heic';
  if (kind === 'other') return 'format';
  const size = dimensionsOf(kind, head);
  if (!size) return 'unreadable';
  if (size.width * size.height > platformSettings.photoRequest.maxSourcePixels) return 'too-big';
  return undefined;
}

// Las calidades que se prueban: de la primera, bajando de a un paso; la última es la mínima.
function qualities(): number[] {
  const { start, step, min } = platformSettings.photoRequest.quality;
  const steps = Math.ceil((start - min) / step - 1e-9);
  return Array.from({ length: steps + 1 }, (_, at) => Math.max(min, start - at * step));
}

// Dibujarla con cada calidad hasta que entre en el tope.
async function encodeFitting(opened: Opened, maxSide: number): Promise<Shrunk> {
  const { partBytes, maxParts } = platformSettings.photoRequest;
  const { width, height } = targetSize(opened, maxSide);
  for (const q of qualities()) {
    const blob = await opened.encode(width, height, q);
    if (!blob) return { refused: 'unreadable' };
    if (blob.size <= partBytes * maxParts)
      return { bytes: new Uint8Array(await blob.arrayBuffer()) };
  }
  return { refused: 'too-heavy' };
}

export async function shrinkPhoto(file: Blob, maxSide: number, open: Opener): Promise<Shrunk> {
  const refused = await check(file);
  if (refused) return { refused };
  const opened = await open(file);
  if (!opened) return { refused: 'unreadable' };
  try {
    return await encodeFitting(opened, maxSide);
  } finally {
    opened.close();
  }
}
