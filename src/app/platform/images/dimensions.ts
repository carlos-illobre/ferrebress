// Las medidas de una foto JPEG, PNG o WebP, leídas de su cabecera, sin abrirla (diseño de 07b2b, § 4):
// así el celular no abre una imagen que no le entra en la memoria. Lo que no se encuentra en los
// primeros bytes es `undefined`.
export type Size = { width: number; height: number };

const u16 = (bytes: Uint8Array, at: number) => ((bytes[at] ?? 0) << 8) | (bytes[at + 1] ?? 0);
const u16le = (bytes: Uint8Array, at: number) => (bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8);
const u24le = (bytes: Uint8Array, at: number) => u16le(bytes, at) | ((bytes[at + 2] ?? 0) << 16);
const u32 = (bytes: Uint8Array, at: number) => u16(bytes, at) * 65_536 + u16(bytes, at + 2);
const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));

// Los marcadores que dicen las medidas (SOF0 a SOF15, salvo los de tablas).
const isFrame = (marker: number) =>
  marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;

// Los que van solos, sin largo: el inicio, el de prueba y los de reinicio.
const isBare = (marker: number) =>
  marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7);

// Cuánto saltar desde un marcador: un relleno (0xFF de más), uno solo o un segmento con su largo.
const skip = (bytes: Uint8Array, at: number, marker: number) =>
  marker === 0xff ? 1 : isBare(marker) ? 2 : 2 + u16(bytes, at + 2);

function jpeg(bytes: Uint8Array): Size | undefined {
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return undefined;
    const marker = bytes[at + 1] as number;
    if (isFrame(marker)) return { height: u16(bytes, at + 5), width: u16(bytes, at + 7) };
    at += skip(bytes, at, marker);
  }
  return undefined;
}

function webp(bytes: Uint8Array): Size | undefined {
  const chunk = ascii(bytes, 12, 16);
  if (chunk === 'VP8 ')
    return { width: u16le(bytes, 26) & 0x3fff, height: u16le(bytes, 28) & 0x3fff };
  if (chunk === 'VP8X') return { width: 1 + u24le(bytes, 24), height: 1 + u24le(bytes, 27) };
  if (chunk !== 'VP8L') return undefined;
  const [b1, b2, b3, b4] = [21, 22, 23, 24].map((at) => bytes[at] ?? 0) as [
    number,
    number,
    number,
    number,
  ];
  return {
    width: 1 + (((b2 & 0x3f) << 8) | b1),
    height: 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6)),
  };
}

export function dimensionsOf(kind: 'jpeg' | 'png' | 'webp', bytes: Uint8Array): Size | undefined {
  const size =
    kind === 'jpeg'
      ? jpeg(bytes)
      : kind === 'png'
        ? { width: u32(bytes, 16), height: u32(bytes, 20) }
        : webp(bytes);
  return size && size.width > 0 && size.height > 0 ? size : undefined;
}
