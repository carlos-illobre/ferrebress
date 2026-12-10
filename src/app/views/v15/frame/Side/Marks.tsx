// Lo que acompaña el nombre de una parte, una pestaña o una opción de Más, igual en el menú, la barra de
// abajo y Más: su número (Zócalo 00 · R1.9), «Pronto» si todavía no existe (R1.3) o «Sin conexión» si
// sin conexión no anda (R4.4). Lo decide el modelo; acá solo se dibuja.
import { type ShownPart, texts } from '../../../../modules/frame/model.ts';
import './marks.css';

type Marked = Pick<ShownPart, 'number' | 'soon' | 'off'>;

export function Marks({ item }: { item: Marked }) {
  if (item.soon) return <span class="soon">{texts.comingSoon}</span>;
  if (item.off) return <span class="soon">{texts.offlineOption}</span>;
  return item.number ? <span class="count">{item.number}</span> : null;
}

// Para una pestaña de la tira, que solo lleva texto: el nombre con su marca.
export const markedName = (item: Marked & { name: { short: string } }) =>
  item.soon
    ? `${item.name.short} · ${texts.comingSoon}`
    : item.off
      ? `${item.name.short} · ${texts.offlineOption}`
      : item.name.short;
