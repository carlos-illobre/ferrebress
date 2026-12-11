// Lo que acompaña el nombre de una parte, una pestaña o una opción de Más, igual en el menú, la barra de
// abajo y Más: su número (Zócalo 00 · R1.9), «Pronto» si todavía no existe (R1.3) o «Sin conexión» si
// sin conexión no anda (R4.4). La elige el modelo (`mark`); acá solo se dibuja.
import type { Mark } from '../../../../modules/frame/model.ts';
import './marks.css';

export function Marks({ mark }: { mark: Mark | undefined }) {
  if (!mark) return null;
  return <span class={mark.kind === 'count' ? 'count' : 'soon'}>{mark.text}</span>;
}
