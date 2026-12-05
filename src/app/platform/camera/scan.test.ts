import { afterEach, describe, expect, it, vi } from 'vitest';
import { camera, cleanCamera, native, zxing } from '../../testing/camera.ts';
import { platformSettings } from '../settings.ts';
import { scan } from './scan.ts';

const every = platformSettings.camera.scanEveryMs;

describe('la cámara', () => {
  afterEach(cleanCamera);

  it('lee con BarcodeDetector cada 250 ms hasta encontrar algo, y apaga la cámara al cerrar', async () => {
    vi.useFakeTimers();
    const { track, video } = camera();
    native(
      vi
        .fn()
        .mockResolvedValueOnce([])
        .mockRejectedValueOnce(new Error('cuadro'))
        .mockResolvedValue([{ rawValue: 'texto', format: 'qr_code' }]),
    );
    const onText = vi.fn();
    const stop = await scan(video, onText, () => {});
    await vi.advanceTimersByTimeAsync(every * 2);
    expect(onText).toHaveBeenCalledWith('texto');
    stop();
    expect(track.stop).toHaveBeenCalled();
  });

  it('después de leer un QR ajeno sigue leyendo (revisión de código, 1.10)', async () => {
    vi.useFakeTimers();
    const { video } = camera();
    native(
      vi
        .fn()
        .mockResolvedValueOnce([{ rawValue: 'https://otro.example/producto', format: 'qr_code' }])
        .mockResolvedValue([{ rawValue: 'el bueno', format: 'qr_code' }]),
    );
    const onText = vi.fn();
    const stop = await scan(video, onText, () => {});
    await vi.advanceTimersByTimeAsync(every);
    expect(onText.mock.calls.map(([text]) => text)).toEqual([
      'https://otro.example/producto',
      'el bueno',
    ]);
    stop();
  });

  it('si se cierra mientras busca, deja de leer y no avisa lo que llega después', async () => {
    vi.useFakeTimers();
    const { video } = camera();
    let found: (hits: unknown[]) => void = () => {};
    const detect = vi.fn(() => new Promise((done) => (found = done)));
    native(detect);
    const onText = vi.fn();
    const stop = await scan(video, onText, () => {});
    await vi.advanceTimersByTimeAsync(0);
    stop();
    found([{ rawValue: 'tarde', format: 'qr_code' }]);
    await vi.advanceTimersByTimeAsync(every * 3);
    expect(detect).toHaveBeenCalledTimes(1);
    expect(onText).not.toHaveBeenCalled();
  });

  it('device-link-R9.1, E48: los códigos de los artículos, sin un QR', async () => {
    vi.useFakeTimers();
    const { video } = camera();
    native(
      vi
        .fn()
        .mockResolvedValueOnce([{ rawValue: 'https://x.example', format: 'qr_code' }])
        .mockResolvedValue([{ rawValue: '7790001000017', format: 'ean_13' }]),
    );
    const onText = vi.fn();
    const stop = await scan(video, onText, () => {}, { kind: 'products' });
    await vi.advanceTimersByTimeAsync(every);
    expect(onText.mock.calls).toEqual([['7790001000017']]);
    stop();
  });

  it('se apaga sola al ocultarse la pestaña y a los 2 minutos sin leer, y lo avisa', async () => {
    vi.useFakeTimers();
    const first = camera();
    native(vi.fn(async () => []));
    const onEnd = vi.fn();
    await scan(
      first.video,
      () => {},
      () => {},
      { onEnd },
    );
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(onEnd).toHaveBeenCalledWith('hidden');
    expect(first.track.stop).toHaveBeenCalled();
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });

    const second = camera();
    const idle = vi.fn();
    await scan(
      second.video,
      () => {},
      () => {},
      { onEnd: idle },
    );
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(platformSettings.camera.openMaxMs);
    expect(idle).toHaveBeenCalledExactlyOnceWith('idle');
    expect(second.track.stop).toHaveBeenCalled();
  });

  it('lo que lee vuelve a contar los 2 minutos', async () => {
    vi.useFakeTimers();
    const { video } = camera();
    // Lee algo al minuto: los 2 minutos se cuentan desde ahí.
    let frames = 0;
    const minute = 60_000 / every;
    native(
      vi.fn(async () => (++frames === minute ? [{ rawValue: 'algo', format: 'qr_code' }] : [])),
    );
    const onEnd = vi.fn();
    const stop = await scan(
      video,
      () => {},
      () => {},
      { onEnd },
    );
    await vi.advanceTimersByTimeAsync(platformSettings.camera.openMaxMs + every);
    expect(onEnd).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onEnd).toHaveBeenCalledWith('idle');
    stop();
  });

  it('device-link-R9.2: si se apaga mientras se pide el permiso, apaga la cámara apenas llega', async () => {
    const { video } = camera();
    let granted: (stream: unknown) => void = () => {};
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: { getUserMedia: vi.fn(() => new Promise((done) => (granted = done))) },
    });
    const { reset } = zxing([]);
    const scanning = scan(
      video,
      () => {},
      () => {},
    );
    // Se oculta antes de tener la cámara, sin nadie que escuche cómo terminó.
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    const track = { stop: vi.fn() };
    granted({ getTracks: () => [track] });
    await scanning;
    expect(track.stop).toHaveBeenCalled();
    // No llega a leer: ni el video ni quien lee se prenden.
    expect(reset).not.toHaveBeenCalled();
  });

  it('sin cámara o sin permiso, avisa', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: { getUserMedia: vi.fn(async () => Promise.reject(new Error('sin permiso'))) },
    });
    const onFail = vi.fn();
    const stop = await scan(document.createElement('video'), () => {}, onFail);
    expect(onFail).toHaveBeenCalledOnce();
    stop();
  });
});
