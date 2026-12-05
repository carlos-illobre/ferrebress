// Quién lee los códigos: BarcodeDetector si tiene todos los formatos que se buscan; si no, ZXing.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { camera, cleanCamera, native, zxing } from '../../testing/camera.ts';
import { platformSettings } from '../settings.ts';
import { scan } from './scanner.ts';

const every = platformSettings.camera.scanEveryMs;

describe('quién lee los códigos', () => {
  afterEach(cleanCamera);

  it('donde no hay BarcodeDetector, ZXing lee un cuadro por vez y se cierra al apagar', async () => {
    const { video } = camera();
    const { decode, reset } = zxing([undefined, 'zxing']);
    vi.useFakeTimers();
    const onText = vi.fn();
    const stop = await scan(video, onText, () => {});
    await vi.advanceTimersByTimeAsync(every);
    expect(onText).toHaveBeenCalledWith('zxing');
    stop();
    expect(reset).toHaveBeenCalled();
    const calls = decode.mock.calls.length;
    await vi.advanceTimersByTimeAsync(every * 3);
    expect(decode).toHaveBeenCalledTimes(calls);
  });

  it('si BarcodeDetector no tiene todos los formatos de los artículos, usa ZXing con esos formatos', async () => {
    const { video } = camera();
    const detect = vi.fn(async () => []);
    native(detect, ['qr_code', 'ean_13']);
    zxing(['7790001000017'], 'EAN_13');
    vi.useFakeTimers();
    const onText = vi.fn();
    const stop = await scan(video, onText, () => {}, { kind: 'products' });
    await vi.advanceTimersByTimeAsync(0);
    expect(onText).toHaveBeenCalledWith('7790001000017');
    expect(detect).not.toHaveBeenCalled();
    stop();
  });

  it('si BarcodeDetector no dice qué formatos tiene, usa ZXing', async () => {
    const { video } = camera();
    vi.stubGlobal(
      'BarcodeDetector',
      class {
        static getSupportedFormats = () => Promise.reject(new Error('no'));
        detect = vi.fn();
      },
    );
    zxing(['zxing']);
    vi.useFakeTimers();
    const onText = vi.fn();
    const stop = await scan(video, onText, () => {});
    await vi.advanceTimersByTimeAsync(0);
    expect(onText).toHaveBeenCalledWith('zxing');
    stop();
  });
});
