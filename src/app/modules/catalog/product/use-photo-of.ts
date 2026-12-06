// La foto en la ficha (07 · R8; diseño de 07b2a, § 5): lo que ofrece, pegar una imagen, verla entera y
// lo que vuelve de una subida.
import type { ProductChangeResponse, ProductRow } from '@ferrebress/shared/contracts/catalog';
import { useEffect } from 'preact/hooks';
import { useCurrent } from '../../../platform/current.ts';
import { onPhotoRow } from '../photos/uploads.ts';
import type { Shown } from './lines.ts';
import { useEnlarged } from './use-enlarged.ts';
import { usePaste } from './use-paste.ts';
import { usePhoto } from './use-photo.ts';

// Lo de la ficha que usa la foto.
type PhotoSheet = {
  id: string | undefined;
  may: { products: boolean };
  narrow: boolean;
  changed: (row: ProductRow) => void;
};

// La foto: lo de la ficha, pegar una imagen, verla entera y lo que vuelve de una subida (a la ficha si
// es de este producto; si no, a la lista).
export function usePhotoOf(
  sheet: PhotoSheet,
  shown: Shown | undefined,
  dataOf: Shown | undefined,
  apply: (row: ProductChangeResponse) => void,
) {
  const photo = usePhoto({ dataOf, shown, may: sheet.may.products, narrow: sheet.narrow });
  usePaste(photo.takeImage);
  const landed = useCurrent((row: ProductChangeResponse) =>
    row.id === sheet.id ? apply(row) : sheet.changed(row),
  );
  useEffect(() => onPhotoRow(landed), []);
  return { ...photo, ...useEnlarged(sheet.id, !!photo.photo) };
}
