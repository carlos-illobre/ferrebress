// Lo que un campo (`Field`) le pasa a su control sin que la pantalla lo repita: el id que nombra su
// rótulo, lo que lo explica (la ayuda y el error, para el lector de pantalla) y si lo escrito no vale.
// Un control suelto, sin campo, no recibe nada y se nombra con su `label`.
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';

export type FieldLink = {
  id: string;
  // El rótulo, para lo que no es una caja (el botón que abre «elegí»).
  labelId: string;
  describedBy: string | undefined;
  invalid: boolean;
};

export const FieldContext = createContext<FieldLink | undefined>(undefined);

export const useFieldLink = () => useContext(FieldContext);

// Lo que lleva el control: su id y su nombre, lo que lo explica y si lo escrito no vale (lo dice el
// campo o el control suelto).
export function controlAttributes(
  link: FieldLink | undefined,
  label: string | undefined,
  invalid: boolean | undefined,
) {
  return {
    id: link?.id,
    'aria-label': label,
    'aria-describedby': link?.describedBy,
    'aria-invalid': invalid || link?.invalid || undefined,
  };
}
