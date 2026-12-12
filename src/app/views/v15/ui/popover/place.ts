// Dónde va un menú flotante (maqueta, frame.js `FB.popover`): abajo de lo que lo abrió y alineado a su
// izquierda (o a su derecha, `alignRight`), sin salirse de la ventana; si abajo no entra, arriba (`up`).
// `right` lo pone al costado derecho. Siempre a 12 px o más del borde.
export type Side = 'bottom' | 'right' | 'top';

type Box = { left: number; right: number; top: number; bottom: number };
type Size = { width: number; height: number };

export type Placed = { left: number; top: number; up: boolean };

const margin = 12;

function along(side: Side, at: Box, own: Size, view: Size): Placed {
  if (side === 'right') {
    const top = Math.min(at.top, view.height - own.height - margin);
    return { left: at.right + 8, top, up: false };
  }
  if (side === 'top') return { left: at.left, top: at.top - own.height - 8, up: true };
  const left = Math.min(at.left, view.width - own.width - margin);
  const below = at.bottom + 6;
  if (below + own.height <= view.height - margin) return { left, top: below, up: false };
  return { left, top: at.top - own.height - 6, up: true };
}

export function place(
  at: Box,
  own: Size,
  view: Size,
  { side = 'bottom', alignRight = false }: { side?: Side; alignRight?: boolean } = {},
): Placed {
  const spot = along(side, at, own, view);
  const left = alignRight ? at.right - own.width : spot.left;
  return { left: Math.max(margin, left), top: Math.max(margin, spot.top), up: spot.up };
}
