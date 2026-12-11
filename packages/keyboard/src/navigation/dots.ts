// Qué «Otras cosas» abre la combinación de la navegación (21 · R2.8): el del renglón marcado; si no
// hay renglón marcado, o el renglón no tiene, el de la ficha que se ve (data-card; una ficha con dorso
// se da vuelta); si no hay ficha, el de la pantalla. Todo dentro de la capa de arriba: con «Otras cosas»
// ya abierto, no abre otro.
import { topLayer, visible } from '../layers.ts';
import { marked } from './marks.ts';

export function dotsOpener(): HTMLElement | undefined {
  const top = topLayer();
  const openers = [...top.querySelectorAll<HTMLElement>('[data-dots]')].filter(visible);
  const row = marked();
  const outsideRows = (one: HTMLElement) => !one.closest('[data-mark]');
  return (
    (row && top.contains(row) ? openers.find((one) => row.contains(one)) : undefined) ??
    openers.find((one) => outsideRows(one) && one.closest('[data-card]')) ??
    openers.find((one) => outsideRows(one) && !one.closest('[data-card]'))
  );
}
