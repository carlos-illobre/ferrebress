// Lo que se está haciendo, con la ruedita (maqueta, v15.css «.progress-note»; 00 · R7.3): lo que aparece
// pasado un segundo de espera, al lado de lo que se tocó (`FB.busy`). Al terminar (`done`), el tilde con
// «Listo» en lugar de la ruedita. El texto lo da el modelo.
import { addShapes, Icon } from '../icon/Icon.tsx';
import { phoneShapes } from '../icon/phone-shapes.tsx';
import { Spinner } from './Spinner.tsx';

addShapes({ 'circle-check': phoneShapes['circle-check'] });

export function ProgressNote({ children, done }: { children: string; done?: boolean }) {
  return (
    <span class="progress-note fade-in" role="status">
      {done ? <Icon name="circle-check" size="s" /> : <Spinner small />}
      {children}
    </span>
  );
}
