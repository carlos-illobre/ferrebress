// La foto a pantalla completa (07 · R8.6, E70; diseño de 07b2a, § 5): se espeja (lo abierto encima se
// ve en los dos, 03 · R6.2) como el producto que la abrió; elegir otro la cierra. Esc o «atrás» la
// cierran, con un paso del historial mientras está abierta.
import { productId } from '@ferrebress/shared/contracts/catalog';
import * as z from 'zod/mini';
import { useBackStepWhile } from '../../../platform/back-step.ts';
import { useMirrored } from '../../../platform/mirror/use-mirrored.ts';

const schema = z.nullable(productId);

export function useEnlarged(id: string | undefined, has: boolean) {
  const [open, setOpen] = useMirrored<string | null>('catalog.enlarged', null, schema);
  const enlarged = has && id !== undefined && open === id;
  const close = () => setOpen(null);
  useBackStepWhile(enlarged, close);
  return {
    enlarged,
    enlarge: () => has && id !== undefined && setOpen(id),
    closeEnlarged: close,
  };
}
