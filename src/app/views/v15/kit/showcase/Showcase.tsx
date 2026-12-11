// La página de muestra de la biblioteca de la 1.5 (diseño de los componentes, § 8): una sección por
// componente, con la misma pieza de la maqueta al lado. El modo y la paleta se eligen arriba y cambian
// en los dos lados a la vez; el ancho es el de la ventana (la computadora desde 900 px, el celular por
// debajo), así el componente y la maqueta son siempre del mismo dispositivo. Solo la abre el servidor de
// desarrollo: es para quien revisa, no es parte de la aplicación.
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { ShowcaseSection } from './ShowcaseSection.tsx';
import { type ShowcasePiece, sections } from './sections.ts';
import '../../styles/index.css';
import './showcase.css';

export type Look = { theme: 'light' | 'dark'; palette: 'lavender' | 'clay' | 'steel' | 'forest' };

const themes = [
  ['light', 'Claro'],
  ['dark', 'Oscuro'],
] as const;
const palettes = [
  ['lavender', 'Lavanda'],
  ['clay', 'Arcilla'],
  ['steel', 'Acero'],
  ['forest', 'Bosque'],
] as const;

function Choice<T extends string>(props: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onPick: (value: T) => void;
}) {
  return (
    <fieldset class="segmented" aria-label={props.label}>
      {props.options.map(([value, name]) => (
        <button
          key={value}
          type="button"
          class={value === props.value ? 'is-selected' : undefined}
          aria-pressed={value === props.value}
          onClick={() => props.onPick(value)}
        >
          {name}
        </button>
      ))}
    </fieldset>
  );
}

export type ShowcaseProps = {
  // Dónde sirve la maqueta el servidor de desarrollo; sin él, no hay marco.
  mockup: string | undefined;
  look: Look;
  // Avisa el modo y la paleta elegidos, para ponerlos en la página.
  onLook: (look: Look) => void;
  pieces?: readonly ShowcasePiece[];
};

export function Showcase({ mockup, look: first, onLook, pieces = sections }: ShowcaseProps) {
  // vista: el modo y la paleta con que se mira la página, que no se guardan.
  const [look, setLook] = useState(first);
  const device = useNarrow() ? 'phone' : 'desktop';
  const src =
    mockup === undefined
      ? undefined
      : (page: string) => `${mockup}${page}?theme=${look.theme}&palette=${look.palette}`;
  const change = (next: Look) => {
    setLook(next);
    onLook(next);
  };
  return (
    <main class="kit-showcase" aria-label="La biblioteca de la 1.5">
      <header class="kit-showcase-bar">
        <h1 class="t-title">La biblioteca de la 1.5</h1>
        <Choice
          label="Modo"
          options={themes}
          value={look.theme}
          onPick={(theme) => change({ ...look, theme })}
        />
        <Choice
          label="Paleta"
          options={palettes}
          value={look.palette}
          onPick={(palette) => change({ ...look, palette })}
        />
        <span class="t-detail">
          {device === 'phone'
            ? 'El celular: la ventana mide menos de 900 px.'
            : 'La computadora: achicá la ventana por debajo de 900 px para ver el celular.'}
        </span>
      </header>
      {pieces.map((piece) => (
        <ShowcaseSection
          key={piece.name}
          piece={piece}
          place={piece[device]}
          device={device}
          src={src}
        />
      ))}
    </main>
  );
}
