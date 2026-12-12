// El sol y la luna (00 · R11.2; frame.md § 7.10): un toque pasa al otro modo, y su nombre dice a
// cuál lleva. Está en el menú de la computadora (también minimizado) y en la cabecera del celular. El sol
// y la luna giran al cambiar, solo con transform y opacidad; los dibujos son los de la maqueta. En el
// menú de la computadora lleva su letra sola para el teclado (`letter`, 21 · R2.7). El chico (`sm`) va en
// la barra que aparece al bajar y en las páginas del celular.
import { useThemeToggle } from '../../../../modules/frame/model.ts';
import { Key } from '../../ui/key/Key.tsx';
import './theme-toggle.css';

const draw = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </>
  ),
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
};

function Glyph({ name }: { name: keyof typeof draw }) {
  return (
    <span class={`theme-ico ${name}`}>
      <svg
        class="icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        {draw[name]}
      </svg>
    </span>
  );
}

export function ThemeToggle({ letter, size }: { letter?: string; size?: 'sm' }) {
  const theme = useThemeToggle();
  return (
    <button
      type="button"
      class={size ? `theme-btn ${size}` : 'theme-btn'}
      aria-pressed={theme.dark}
      aria-label={theme.label}
      title={theme.label}
      data-tip={theme.label}
      {...(letter && { 'data-mark': '', 'data-key': letter })}
      onClick={theme.toggle}
    >
      <Glyph name="sun" />
      <Glyph name="moon" />
      <Key letter={letter} scope="menu" />
    </button>
  );
}
