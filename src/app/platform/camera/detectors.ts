// Quién mira cada cuadro (diseño de 07b1, § 5): BarcodeDetector, si el navegador lo tiene con todos
// los formatos pedidos; si no, ZXing, que se baja recién al abrir la cámara. Los dos leen un solo
// cuadro por vez, cuando `scan` se lo pide: ninguno sigue leyendo por su cuenta, y ZXing se cierra
// con `reset()`. Cada lectura dice su formato, para comprobarlo después.
// `qr`: un código QR; `linear`: los de barras de una línea que llevan los artículos de un comercio.
export type ScanKind = 'qr' | 'linear';
export type Read = { text: string; format: string };
export type Detector = { read(video: HTMLVideoElement): Promise<Read | undefined>; close(): void };

// Los formatos de cada tipo, con los nombres de BarcodeDetector (03 · R9.1).
export const formats: Record<ScanKind, readonly string[]> = {
  qr: ['qr_code'],
  linear: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'],
};

type Hit = { rawValue: string; format: string };
type Native = {
  new (options: { formats: string[] }): { detect(source: HTMLVideoElement): Promise<Hit[]> };
  getSupportedFormats?: () => Promise<string[]>;
};

async function native(kind: ScanKind): Promise<Detector | undefined> {
  const Native = (globalThis as { BarcodeDetector?: Native }).BarcodeDetector;
  const supported = (await Native?.getSupportedFormats?.().catch(() => [])) ?? [];
  if (!Native || !formats[kind].every((format) => supported.includes(format))) return undefined;
  const detector = new Native({ formats: [...formats[kind]] });
  return {
    async read(video) {
      const [hit] = await detector.detect(video);
      return hit && { text: hit.rawValue, format: hit.format };
    },
    close() {},
  };
}

async function zxing(kind: ScanKind): Promise<Detector> {
  const z = await import('@zxing/library');
  const wanted = formats[kind].map((name) => z.BarcodeFormat[name.toUpperCase() as 'QR_CODE']);
  const reader =
    kind === 'qr'
      ? new z.BrowserQRCodeReader()
      : new z.BrowserMultiFormatReader(new Map([[z.DecodeHintType.POSSIBLE_FORMATS, wanted]]));
  return {
    async read(video) {
      try {
        const result = reader.decode(video);
        return {
          text: result.getText(),
          format: z.BarcodeFormat[result.getBarcodeFormat()].toLowerCase(),
        };
      } catch {
        return undefined;
      }
    },
    close: () => reader.reset(),
  };
}

export const detectorFor = async (kind: ScanKind): Promise<Detector> =>
  (await native(kind)) ?? zxing(kind);
