// El producto en un renglón del depósito, en la computadora (v15-components.md § 4.12; depot.css «.dp-prod»):
// la foto (o el ícono), la descripción y, abajo, la marca y el código. En el celular el renglón es un
// `PhoneItem` de la familia (`dp-row`), no esta pieza.
import type { IconName } from '../../../platform/view/icon-name.ts';
import { Thumb } from '../ui/figure/Thumb.tsx';

export type DepotProductProps = {
  name: string;
  // «FV · FV-411».
  meta: string;
  photo?: string | undefined;
  icon?: IconName | undefined;
};

export function DepotProduct({ name, meta, photo, icon }: DepotProductProps) {
  return (
    <div class="dp-prod">
      <Thumb {...(icon ? { photo, icon } : { photo })} />
      <div class="txt">
        <div class="name">{name}</div>
        <div class="meta">{meta}</div>
      </div>
    </div>
  );
}
