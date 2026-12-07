// Las reglas de la foto, sin pantalla (07 · R8.3, R8.4, R8.8): qué se ofrece en cada dispositivo, qué se
// acepta antes de subir, cómo se dice cada rechazo del servidor y el avance.
import { describe, expect, it } from 'vitest';
import type { Refusal } from '../../../platform/view/save-choice.ts';
import { headOf, photoActions, photoChecked, photoRefusal, uploadingText } from './photo.ts';

const mb = 2 ** 20;
const photo = { sha: 'a'.repeat(64), thumb: 'b'.repeat(64), width: 300, height: 400 };
const file = (size = 1000) => ({ size });
// Los primeros bytes de cada formato.
const heads = {
  jpeg: [0xff, 0xd8, 0xff, 0xe0],
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  webp: [...'RIFF\0\0\0\0WEBP'].map((c) => c.charCodeAt(0)),
  heic: [...'\0\0\0\x18ftypheic'].map((c) => c.charCodeAt(0)),
  gif: [...'GIF89a'].map((c) => c.charCodeAt(0)),
};
const head = (kind: keyof typeof heads) => new Uint8Array(heads[kind]);
const refusal = (error: string, more: object = {}) => ({ ok: false, error, ...more }) as Refusal;

describe('la foto, sin pantalla', () => {
  it('catalog-R8.3: en el celular la cámara y la galería; en la computadora el archivo; «Quitar», si tiene', () => {
    const fromFile = { label: 'Elegir un archivo', camera: false, keyed: true };
    expect(photoActions(true, null, true, 'connected')).toEqual({
      picks: [
        { label: 'Sacar la foto', camera: true, keyed: true },
        { label: 'Elegir de la galería', camera: false, keyed: false },
      ],
      fromPhone: false,
      hint: undefined,
      remove: false,
    });
    expect(photoActions(true, photo, true, 'none').picks[0]?.label).toBe('Sacar otra foto');
    expect(photoActions(true, photo, true, 'none').remove).toBe(true);
    expect(photoActions(false, photo, false, 'none')).toEqual({
      picks: [fromFile],
      fromPhone: false,
      hint: 'También podés arrastrarla a la ficha o pegarla con Ctrl + V.',
      remove: true,
    });
  });

  it('catalog-R8.12: «Sacar con el celular», en la computadora con el vínculo, aunque no esté conectado', () => {
    expect(photoActions(false, null, false, 'connected').fromPhone).toBe(true);
    expect(photoActions(false, null, false, 'unlinked').fromPhone).toBe(true);
    expect(photoActions(true, null, false, 'away').fromPhone).toBe(true);
    expect(photoActions(false, null, false, 'none').fromPhone).toBe(false);
    expect(photoActions(true, null, true, 'connected').fromPhone).toBe(false);
  });

  it('catalog-R8.4, E60, E61: JPEG, PNG o WebP hasta el tope, por su contenido; una HEIC lo dice aparte', async () => {
    expect(photoChecked(file(), head('jpeg'), 20)).toEqual({ type: 'jpeg' });
    expect(photoChecked(file(), head('png'))).toEqual({ type: 'png' });
    expect(photoChecked(file(20 * mb), head('webp'), 20)).toEqual({ type: 'webp' });
    const format = { refused: 'Una foto JPEG, PNG o WebP de hasta 20 MB' };
    expect(photoChecked(file(), new Uint8Array([37, 80, 68, 70]), 20)).toEqual(format);
    expect(photoChecked(file(), head('gif'))).toEqual(format);
    expect(photoChecked(file(21 * mb), head('jpeg'), 20)).toEqual(format);
    expect(photoChecked(file(6 * mb), head('jpeg'), 5)).toEqual({
      refused: 'Una foto JPEG, PNG o WebP de hasta 5 MB',
    });
    expect(photoChecked(file(), head('heic'))).toEqual({
      refused: 'Ese formato no se puede usar: sacala con la cámara',
    });
    // Lo que se mira son sus primeros bytes, no su nombre ni su tipo.
    const named = new File([head('png'), new Uint8Array(100)], 'foto.jpg', { type: 'image/jpeg' });
    expect(photoChecked(named, await headOf(named))).toEqual({ type: 'png' });
  });

  it('catalog-R8.4, R8.8, R1.5: lo que contesta el servidor, en palabras', () => {
    const cases: [Refusal, string][] = [
      [refusal('photo-heic'), 'Ese formato no se puede usar: sacala con la cámara'],
      [refusal('photo-unreadable'), 'No se pudo leer la foto'],
      [refusal('file-too-large', { maxMb: 8 }), 'Una foto JPEG, PNG o WebP de hasta 8 MB'],
      [refusal('file-too-large'), 'Una foto JPEG, PNG o WebP de hasta 20 MB'],
      [refusal('product-changed'), 'Lo cambió otra persona recién'],
      [
        refusal('list-applying'),
        'Se está aplicando una lista de este proveedor: probá en un momento',
      ],
      [refusal('too-many-attempts'), 'Muchos pedidos seguidos: esperá un momento.'],
      [refusal('not-found'), 'Este producto ya no está.'],
      [
        refusal('forbidden', { permission: 'catalog.products' }),
        'Falta el permiso «Cambiar los datos de un producto».',
      ],
      [refusal('photos-no-space'), 'No hay lugar para más fotos: avisale al administrador'],
      [refusal('photos-busy'), 'No se pudo guardar. Probá de nuevo.'],
      [refusal('network'), 'No se pudo guardar. Probá de nuevo.'],
    ];
    for (const [one, text] of cases) expect(photoRefusal(one)).toBe(text);
  });

  it('catalog-R8.8: el avance, en por ciento y sin pasar de 100', () => {
    expect(uploadingText(0, 0)).toBe('Subiendo la foto… 0 %');
    expect(uploadingText(400, 1000)).toBe('Subiendo la foto… 40 %');
    expect(uploadingText(1200, 1000)).toBe('Subiendo la foto… 100 %');
  });
});
