// La cámara de mentira para las pruebas de quien lee códigos: getUserMedia con una pista, un video,
// BarcodeDetector con los formatos que se digan y ZXing, que lee un cuadro por vez.
import { type Mock, vi } from 'vitest';

export function camera(): { track: { stop: Mock }; video: HTMLVideoElement } {
  const track = { stop: vi.fn() };
  vi.stubGlobal('navigator', {
    ...navigator,
    mediaDevices: { getUserMedia: vi.fn(async () => ({ getTracks: () => [track] })) },
  });
  const video = document.createElement('video');
  Object.defineProperty(video, 'srcObject', { set: () => {} });
  video.play = vi.fn(async () => {});
  return { track, video };
}

// BarcodeDetector con los formatos que dice tener.
export function native(
  detect: ReturnType<typeof vi.fn>,
  supported = ['qr_code', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'],
) {
  vi.stubGlobal(
    'BarcodeDetector',
    class {
      static getSupportedFormats = async () => supported;
      detect = detect;
    },
  );
}

// ZXing de mentira: lee un cuadro por vez con `decode`.
export function zxing(
  texts: (string | undefined)[],
  format = 'QR_CODE',
): { decode: Mock; reset: Mock } {
  const reset = vi.fn();
  const decode = vi.fn(() => {
    const text = texts.shift();
    if (!text) throw new Error('nada');
    return { getText: () => text, getBarcodeFormat: () => 0 };
  });
  const Reader = class {
    decode = decode;
    reset = reset;
  };
  vi.doMock('@zxing/library', () => ({
    BarcodeFormat: {
      0: format,
      QR_CODE: 0,
      EAN_13: 1,
      EAN_8: 2,
      UPC_A: 3,
      UPC_E: 4,
      CODE_128: 5,
      CODE_39: 6,
    },
    DecodeHintType: { POSSIBLE_FORMATS: 2 },
    BrowserQRCodeReader: Reader,
    BrowserMultiFormatReader: Reader,
  }));
  return { decode, reset };
}

export function cleanCamera() {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.doUnmock('@zxing/library');
}
