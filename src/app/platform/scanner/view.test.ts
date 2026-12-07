// Qué ve cada lado del lector (03 · R9.5, R9.6; diseño de 07b1, § 5).
import { describe, expect, it } from 'vitest';
import type { OtherDevice } from '../peer/other.ts';
import { type ScannerInput, scannerView } from './view.ts';

const input = (more: Partial<ScannerInput>): ScannerInput => ({
  own: false,
  theirs: false,
  phone: false,
  peer: { kind: 'connected' },
  camera: false,
  failed: false,
  ...more,
});
const on = (peer: OtherDevice) => scannerView(input({ own: true, peer }));

describe('lo que ve cada lado del lector', () => {
  it('sin pedidos, nada', () => {
    expect(scannerView(input({ phone: true }))).toEqual({
      state: 'closed',
      typing: false,
      actions: [],
    });
  });

  it('device-link-E52: el celular con un pedido de la computadora no prende la cámara sin el toque', () => {
    expect(scannerView(input({ phone: true, theirs: true }))).toEqual({
      state: 'asked',
      typing: false,
      actions: ['openCamera'],
    });
    expect(scannerView(input({ phone: true, theirs: true, camera: true })).state).toBe('camera');
    expect(scannerView(input({ phone: true, own: true, camera: true })).state).toBe('camera');
    // Con la cámara apagada al ocultarse la pestaña, el pedido sigue y se vuelve a abrir con un toque.
    expect(scannerView(input({ phone: true, own: true })).state).toBe('asked');
  });

  it('device-link-E50: sin cámara o sin permiso, lo dice y deja tipear', () => {
    expect(scannerView(input({ phone: true, own: true, failed: true }))).toEqual({
      state: 'blocked',
      typing: true,
      actions: [],
    });
  });

  it('device-link-R9.5, R9.6: la computadora, según el celular', () => {
    expect(on({ kind: 'connected' }).state).toBe('remote');
    expect(on({ kind: 'away' }).state).toBe('waiting');
    expect(on({ kind: 'none' })).toEqual({ state: 'typing', typing: true, actions: [] });
    const resume = () => undefined;
    expect(on({ kind: 'paused', resume })).toEqual({
      state: 'paused',
      typing: true,
      actions: ['resume'],
    });
    expect(on({ kind: 'paused' }).actions).toEqual([]);
    expect(on({ kind: 'unlinked', link: resume }).actions).toEqual(['link']);
    expect(on({ kind: 'unlinked' }).actions).toEqual([]);
  });

  it('la computadora con un pedido del celular lo mira y puede tipearle el código', () => {
    expect(scannerView(input({ theirs: true }))).toEqual({
      state: 'watching',
      typing: true,
      actions: [],
    });
  });
});
