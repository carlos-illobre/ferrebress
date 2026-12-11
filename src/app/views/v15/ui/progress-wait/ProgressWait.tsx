// La espera con avance de lo que tarda más de un segundo (00 · R7.3): qué está haciendo y, si se
// puede medir (subir o leer un archivo), cuánto lleva y cuánto falta; si no (esperar al servidor), que
// sigue trabajando. Al terminar dice «Listo» un instante. Cuándo aparece y cuánto dura «Listo» lo decide
// el modelo; los textos también. Sin medida es la nota de la maqueta (ProgressNote); la barra con avance y
// «Listo», que la maqueta no dibuja, van en su hoja.
import { ProgressNote } from '../loading/ProgressNote.tsx';
import './progress-wait.css';

export type ProgressWaitProps = {
  doing: string;
  // Lo hecho y el total, si se puede medir, con lo que lleva y lo que falta dicho por el modelo.
  measured?: { done: number; total: number; text: string } | undefined;
  // El texto de «Listo», cuando terminó.
  done?: string | undefined;
};

export function ProgressWait({ doing, measured, done }: ProgressWaitProps) {
  if (done) {
    return (
      <div class="progress-wait is-done" role="status">
        {done}
      </div>
    );
  }
  if (!measured) return <ProgressNote>{doing}</ProgressNote>;
  return (
    <div class="progress-wait" role="status">
      <span class="progress-doing">{doing}</span>
      <progress value={measured.done} max={measured.total} aria-label={doing} />
      <span class="progress-text">{measured.text}</span>
    </div>
  );
}
