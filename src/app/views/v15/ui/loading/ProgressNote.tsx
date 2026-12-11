// Lo que se está haciendo, con la ruedita (maqueta, v15.css «.progress-note»; 00 · R7.3): lo que aparece
// pasado un segundo de espera. El texto lo da el modelo.
import { Spinner } from './Spinner.tsx';

export function ProgressNote({ children }: { children: string }) {
  return (
    <span class="progress-note" role="status">
      <Spinner small />
      {children}
    </span>
  );
}
