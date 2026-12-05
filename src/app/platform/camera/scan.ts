// Leer un código con la cámara (diseño de 01, § 10; de 07b1, § 5): un QR, o los de barras de una
// línea (03 · R9.1). Lee un cuadro cada `everyMs` hasta que se cierre la cámara, y avisa cada texto
// que toma: quien la usa decide si le sirve, así un QR ajeno (el de un producto, uno de un pago) no
// la deja sin leer. Apagada es apagada: después de `stop` no avisa nada. Se apaga sola al ocultarse
// la pestaña y a los `idleMs` sin tomar nada, y lo avisa con `onEnd`. No le pide nada al servidor ni
// sabe de qué aplicación es: los tiempos y el largo los da quien la usa.
import { accepter } from './accept.ts';
import { type Detector, detectorFor, type ScanKind } from './detectors.ts';

export type { ScanKind } from './detectors.ts';

export type ScanOptions = {
  kind?: ScanKind;
  // Cada cuánto se mira un cuadro, y cuánto sin tomar nada la apaga.
  everyMs?: number;
  idleMs?: number;
  // Lo más largo que se toma (si no, el de cada tipo).
  maxLength?: number;
  // Se apagó sola: la pestaña se ocultó o pasó el tiempo sin leer nada.
  onEnd?: (why: 'hidden' | 'idle') => void;
};

// Prende la cámara de atrás en el video y avisa lo que lee; devuelve cómo apagarla. Si no hay cámara
// o no dan permiso, avisa con onFail.
export async function scan(
  video: HTMLVideoElement,
  onText: (text: string) => void,
  onFail: () => void,
  { kind = 'qr', onEnd = () => {}, everyMs = 250, idleMs = 120_000, maxLength }: ScanOptions = {},
): Promise<() => void> {
  let stopped = false;
  let stream: MediaStream | undefined;
  let detector: Detector | undefined;
  const stop = () => {
    stopped = true;
    idle.clear();
    document.removeEventListener('visibilitychange', onHidden);
    detector?.close();
    for (const track of stream?.getTracks() ?? []) track.stop();
  };
  // Ya apagada, no la llama nadie: `stop` saca el aviso de la pestaña y el tiempo.
  const end = (why: 'hidden' | 'idle') => {
    stop();
    onEnd(why);
  };
  const idle = idleTimer(idleMs, () => end('idle'));
  const onHidden = () => document.hidden && end('hidden');
  document.addEventListener('visibilitychange', onHidden);
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    // Apagada mientras se pedía el permiso: la cámara que llega tarde se apaga ahí.
    if (stopped) {
      stop();
      return stop;
    }
    video.srcObject = stream;
    await video.play();
    detector = await detectorFor(kind);
    if (stopped) detector.close();
    else
      loop(
        video,
        detector,
        { accept: accepter(kind, maxLength), everyMs },
        () => stopped,
        (text) => {
          idle.restart();
          onText(text);
        },
      );
  } catch {
    stop();
    onFail();
  }
  return stop;
}

// El tope sin leer nada: empieza ya y vuelve a empezar con cada lectura.
function idleTimer(ms: number, onIdle: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const restart = () => {
    clearTimeout(timer);
    timer = setTimeout(onIdle, ms);
  };
  restart();
  return { restart, clear: () => clearTimeout(timer) };
}

function loop(
  video: HTMLVideoElement,
  detector: Detector,
  { accept, everyMs }: { accept: ReturnType<typeof accepter>; everyMs: number },
  stopped: () => boolean,
  onText: (text: string) => void,
) {
  const tick = async () => {
    if (stopped()) return;
    const text = accept(await detector.read(video).catch(() => undefined));
    if (stopped()) return;
    if (text) onText(text);
    setTimeout(tick, everyMs);
  };
  void tick();
}
