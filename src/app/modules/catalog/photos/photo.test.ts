// Las reglas de la foto, sin pantalla (07 · R8.3, R8.4, R8.8): qué se ofrece en cada dispositivo, qué se
// acepta antes de subir, cómo se dice cada rechazo del servidor y el avance.
import { describe, expect, it } from 'vitest';
import type { Refusal } from '../../../platform/view/save-choice.ts';
import { photoActions, photoChecked, photoRefusal, uploadingText } from './photo.ts';

const mb = 2 ** 20;
const photo = { sha: 'a'.repeat(64), thumb: 'b'.repeat(64), width: 300, height: 400 };
const file = (type: string, size = 1000, name = 'foto') => ({ type, size, name });
const refusal = (error: string, more: object = {}) => ({ ok: false, error, ...more }) as Refusal;

describe('la foto, sin pantalla', () => {
  it('catalog-R8.3: en el celular la cámara y la galería; en la computadora el archivo; «Quitar», si tiene', () => {
    const fromFile = { label: 'Elegir un archivo', camera: false, keyed: true };
    expect(photoActions(true, null)).toEqual({
      picks: [
        { label: 'Sacar la foto', camera: true, keyed: true },
        { label: 'Elegir de la galería', camera: false, keyed: false },
      ],
      hint: undefined,
      remove: false,
    });
    expect(photoActions(true, photo).picks[0]?.label).toBe('Sacar otra foto');
    expect(photoActions(true, photo).remove).toBe(true);
    expect(photoActions(false, photo)).toEqual({
      picks: [fromFile],
      hint: 'También podés arrastrarla a la ficha o pegarla con Ctrl + V.',
      remove: true,
    });
  });

  it('catalog-R8.4, E60, E61: JPEG, PNG o WebP hasta el tope; una HEIC, por su tipo o su nombre, lo dice aparte', () => {
    expect(photoChecked(file('image/jpeg'), 20)).toEqual({ type: 'jpeg' });
    expect(photoChecked(file('image/png'))).toEqual({ type: 'png' });
    expect(photoChecked(file('image/webp', 20 * mb), 20)).toEqual({ type: 'webp' });
    const format = { refused: 'Una foto JPEG, PNG o WebP de hasta 20 MB' };
    expect(photoChecked(file('application/pdf'), 20)).toEqual(format);
    expect(photoChecked(file('image/gif'))).toEqual(format);
    expect(photoChecked(file('image/jpeg', 21 * mb), 20)).toEqual(format);
    expect(photoChecked(file('image/jpeg', 6 * mb), 5)).toEqual({
      refused: 'Una foto JPEG, PNG o WebP de hasta 5 MB',
    });
    const heic = { refused: 'Ese formato no se puede usar: sacala con la cámara' };
    expect(photoChecked(file('image/heic'))).toEqual(heic);
    expect(photoChecked(file('image/heif'))).toEqual(heic);
    expect(photoChecked(file('', 1000, 'IMG_0001.HEIC'))).toEqual(heic);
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
