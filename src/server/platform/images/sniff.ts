// Qué dice ser un archivo por sus primeros bytes (07 · R8.4; ADR-023): una JPEG, una PNG, una WebP, una
// HEIC (la del iPhone, que tiene su propio mensaje) u otra cosa. Es solo la primera mirada: quien la abre
// mira de nuevo que el formato sea este. Una AVIF tiene la misma caja que una HEIC, con otra marca: es
// otra cosa.
export type Sniffed = 'jpeg' | 'png' | 'webp' | 'heic' | 'other';

// Cuántos bytes hacen falta para decidir: la marca de una HEIC está en los bytes 8 a 11.
export const sniffBytes = 16;

const heicBrands = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']);
const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));
const startsWith = (bytes: Uint8Array, start: number[]) =>
  start.every((byte, at) => bytes[at] === byte);

export function sniff(bytes: Uint8Array): Sniffed {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (startsWith(bytes, png)) return 'png';
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'webp';
  if (ascii(bytes, 4, 8) === 'ftyp' && heicBrands.has(ascii(bytes, 8, 12))) return 'heic';
  return 'other';
}
