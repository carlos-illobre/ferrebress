// Las esperas (00 · R7): lo que tarda menos de 300 ms no muestra nada; pasado ese tiempo, lo que se
// tocó muestra su marca, y pasado 1 segundo una barra dice qué se está haciendo; si llegó a decirlo y
// salió bien, al terminar dice «Listo» un instante (`done`). Mientras tanto, volver a tocarlo no hace
// nada, para que nada se mande dos veces.
import { useEffect, useRef, useState } from 'preact/hooks';
import { platformSettings } from './settings.ts';
import { createStore } from './store.ts';

export type WaitPhase = 'idle' | 'quiet' | 'mark' | 'bar';

// Lo que dice la barra; la muestra el marco, una sola para toda la aplicación.
export const waitBar = createStore<string | undefined>(undefined);

// Los temporizadores de una espera: empezar unos nuevos corta los de antes, y se cortan al desmontarse.
function useTimers() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => {
    for (const timer of timers.current) clearTimeout(timer);
    timers.current = [];
  };
  useEffect(() => stop, []);
  const start = (...steps: [() => void, number][]) => {
    stop();
    timers.current = steps.map(([step, ms]) => setTimeout(step, ms));
  };
  return { start, stop };
}

export function useWaiting() {
  const [phase, setPhase] = useState<WaitPhase>('idle');
  const [done, setDone] = useState(false);
  const running = useRef(false);
  const timers = useTimers();

  // Corre la tarea con sus esperas; si ya hay una corriendo, no hace nada y devuelve undefined.
  async function run<T>(doing: string, task: () => Promise<T>): Promise<T | undefined> {
    if (running.current) return undefined;
    running.current = true;
    const { markAfterMs, barAfterMs, doneMs } = platformSettings.waiting;
    setDone(false);
    setPhase('quiet');
    let said = false;
    const say = () => {
      said = true;
      setPhase('bar');
      waitBar.set(doing);
    };
    timers.start([() => setPhase('mark'), markAfterMs], [say, barAfterMs]);
    let ok = false;
    try {
      const result = await task();
      ok = true;
      return result;
    } finally {
      timers.stop();
      if (waitBar.get() === doing) waitBar.set(undefined);
      running.current = false;
      setPhase('idle');
      if (ok && said) {
        setDone(true);
        timers.start([() => setDone(false), doneMs]);
      }
    }
  }

  return { phase, busy: phase !== 'idle', done, run };
}
