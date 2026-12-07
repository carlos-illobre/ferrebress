// El lector frente a lo que llega del otro dispositivo (03 · R9; diseño de 07b1, § 8): un valor sin su
// forma no entra, y una respuesta con el vínculo sin conectar no se usa.
import { describe, expect, it } from 'vitest';
import { link, side, two } from '../../testing/scanner-sides.ts';
import type { Json } from '../mirror/registry.ts';
import { otherDevice } from '../peer/other.ts';
import { createScanner } from './create.ts';
import { appScannerDeps } from './scanner.ts';

describe('el lector y lo que llega del otro', () => {
  it('device-link-R9.5: con el vínculo sin conectar, la respuesta del otro no se usa', () => {
    const { pc, cel, connected } = two();
    pc.scanner.open('catalog.search', pc.onCode);
    connected.now = false;
    cel.scanner.answer('7790001000017');
    expect(pc.got).toEqual([]);
    expect(pc.scanner.state.get().own?.place).toBe('catalog.search');
  });

  it('device-link-R9.1: un valor del otro sin su forma no entra', () => {
    const { pc, mirrors } = two();
    const why: string[] = [];
    mirrors.computer.onDiscard((discard) => why.push(discard.why));
    const sent = (v: Json) =>
      mirrors.computer.receive([
        { k: 'scanner.phone', v, c: mirrors.computer.highestClock() + 1, l: false },
      ]);
    pc.scanner.open('catalog.search', pc.onCode);
    const nonce = pc.scanner.state.get().own?.nonce as string;
    sent({ ask: null, answer: { nonce, code: '7790001000017', by: 'x' }, cancel: null });
    sent({ ask: null, answer: { nonce, code: '779\u001b0001' }, cancel: null });
    sent({ ask: null, answer: { nonce, code: 'A'.repeat(65) }, cancel: null });
    expect(pc.got).toEqual([]);
    expect(why).toEqual(['schema', 'schema', 'schema']);
    // Con su forma, sí.
    sent({ ask: null, answer: { nonce, code: '7790001000017' }, cancel: null });
    expect(pc.got).toEqual(['7790001000017']);
  });

  it('device-link-R9.5: de arranque, mira el vínculo en otherDevice', () => {
    const mirrors = link();
    mirrors.connect();
    const pc = createScanner({ ...appScannerDeps, mirror: mirrors.computer, phone: () => false });
    const cel = side(mirrors.phone, true);
    const stop = pc.start();
    const got: string[] = [];
    pc.open('catalog.search', (code) => got.push(code));
    otherDevice.set({ kind: 'away' });
    cel.scanner.answer('7790001000017');
    expect(got).toEqual([]);
    otherDevice.set({ kind: 'connected' });
    pc.open('catalog.search', (code) => got.push(code));
    cel.scanner.answer('7790001000024');
    expect(got).toEqual(['7790001000024']);
    otherDevice.set({ kind: 'none' });
    stop();
  });
});
