// Lo que acompaña el nombre de una parte, una pestaña o una opción de Más, igual en el menú, la barra de
// abajo y Más: su número (00 · R1.9), «Pronto» si todavía no existe (R1.3) o «Sin conexión» si
// sin conexión no anda (R4.4), con las piezas de la biblioteca. La elige el modelo (`mark`); acá solo se
// dibuja. En el menú minimizado va solo el número, arriba del ícono como en la maqueta: «Pronto» y «Sin
// conexión» no entran en 44 px, y el nombre de la parte ya lo dice el globo.
import type { Mark } from '../../../../modules/frame/model.ts';
import { Count } from '../../ui/pill/Count.tsx';
import { Soon } from '../../ui/pill/Soon.tsx';

export function Marks({ mark, collapsed }: { mark: Mark | undefined; collapsed?: boolean }) {
  if (!mark || (collapsed && mark.kind !== 'count')) return null;
  return mark.kind === 'count' ? <Count>{mark.text}</Count> : <Soon>{mark.text}</Soon>;
}
