// Lo que dice ser un archivo por sus primeros bytes (07 · R8.4).
import { describe, expect, it } from 'vitest';
import { sniff } from './sniff.ts';

const bytes = (...parts: (string | number[])[]) =>
  new Uint8Array(
    parts.flatMap((part) =>
      typeof part === 'string' ? [...part].map((char) => char.charCodeAt(0)) : part,
    ),
  );

describe('la primera mirada a un archivo', () => {
  it('reconoce una JPEG, una PNG y una WebP', () => {
    expect(sniff(bytes([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpeg');
    expect(sniff(bytes([0x89], 'PNG\r\n\x1a\n'))).toBe('png');
    expect(sniff(bytes('RIFF', [1, 2, 3, 4], 'WEBPVP8 '))).toBe('webp');
  });

  it('una HEIC del iPhone es HEIC, por cualquiera de sus marcas; una AVIF es otra cosa', () => {
    for (const brand of ['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']) {
      expect(sniff(bytes([0, 0, 0, 24], 'ftyp', brand))).toBe('heic');
    }
    expect(sniff(bytes([0, 0, 0, 24], 'ftyp', 'avif'))).toBe('other');
  });

  it('otra cosa, un archivo vacío o uno parecido no son imágenes', () => {
    expect(sniff(bytes('<svg xmlns'))).toBe('other');
    expect(sniff(bytes())).toBe('other');
    expect(sniff(bytes('RIFF', [1, 2, 3, 4], 'WAVEfmt '))).toBe('other');
    expect(sniff(bytes([0x89], 'PNG\r\n'))).toBe('other');
  });
});
