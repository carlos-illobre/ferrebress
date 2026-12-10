// La muestra de colores (Configuración, «Colores»): una tarjetita por paleta, que se ve sin leer, con sus
// propios colores en el modo puesto (el fondo, una tarjeta con el texto y el secundario, lo elegido y la
// acción). Es un grupo de radios de verdad, así las flechas pasan de una a otra; elegir una avisa
// cuál, y guardarla es del modelo.
import { useId } from 'preact/hooks';
import { Icon } from '../icon/Icon.tsx';
import './palette-pick.css';

export type Palette = { id: string; name: string };

export type PalettePickProps = {
  label: string;
  palettes: readonly Palette[];
  selected: string;
  onPick: (id: string) => void;
};

export function PalettePick({ label, palettes, selected, onPick }: PalettePickProps) {
  const name = useId();
  return (
    <fieldset class="palette-pick" aria-label={label}>
      {palettes.map((palette) => (
        <label
          key={palette.id}
          class={palette.id === selected ? 'pal-sw is-selected' : 'pal-sw'}
          data-v={palette.id}
        >
          <input
            type="radio"
            class="pal-input"
            name={name}
            checked={palette.id === selected}
            onChange={() => onPick(palette.id)}
          />
          <span class="pal-mini" aria-hidden="true">
            <span class="pal-card">
              <i class="l1" />
              <i class="l2" />
              <span class="pal-row">
                <i class="pal-sel" />
                <i class="pal-act" />
              </span>
            </span>
            <span class="pal-check">
              <Icon name="check" />
            </span>
          </span>
          {palette.name}
        </label>
      ))}
    </fieldset>
  );
}
