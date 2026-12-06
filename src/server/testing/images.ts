// Imágenes armadas para las pruebas de las fotos (ADR-023): se arman de cero, sin abrir ninguna (los
// lectores de sharp quedan cerrados en el proceso que prueba `job.ts`), y se guardan en una carpeta
// temporal, porque el proceso de las fotos necesita un camino.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import sharp from 'sharp';

const dir = mkdtempSync(join(tmpdir(), 'images-'));
let count = 0;

export const saved = (data: Uint8Array, name = 'foto') => {
  const path = join(dir, `${++count}-${name}`);
  writeFileSync(path, data);
  return path;
};

// Una imagen de un color, de `width` × `height`.
export const plain = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: { r: 200, g: 80, b: 30 } } });

// Ruido: no se comprime, así una WebP de calidad alta pesa más de 1 MB.
export const noise = (side: number) =>
  sharp(
    Buffer.from(Array.from({ length: side * side * 3 }, () => Math.floor(Math.random() * 256))),
    {
      raw: { width: side, height: side, channels: 3 },
    },
  );

// Una JPEG de 400 × 300 sacada de costado (orientación 6), con la ubicación en EXIF y en XMP.
export const sideways = () =>
  plain(400, 300)
    .withExif({
      IFD0: { Make: 'Celular', Model: 'Modelo 7' },
      IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '34/1 36/1 0/1' },
    })
    .withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF/>Ubicacion -34.6</x:xmpmeta>')
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();

// Una PNG que dice medir `side` × `side` en su cabecera, con casi nada adentro.
export function claimsHuge(side: number) {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const sized = Buffer.alloc(4);
    sized.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([sized, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(side, 0);
  header.writeUInt32BE(side, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const data = deflateSync(Buffer.alloc(1024));
  return Buffer.concat([
    signature,
    ...[chunk('IHDR', header), chunk('IDAT', data), chunk('IEND', Buffer.alloc(0))],
  ]);
}

function crc32(data: Buffer) {
  let crc = ~0;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}
