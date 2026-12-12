// El ojo que tapa los importes (00 · R1.13 a R1.15; frame.md § 7.4): uno solo, arriba, en la
// computadora y en el celular; en la computadora, el botón liso de solo el ícono de la maqueta
// (`eyeButton`). Sigue a quien entró (le engancha la sesión de `sign-in`, que `frame` no
// conoce) y su nombre dice qué hace. Sin sesión no hay ojo; con sesión está siempre (00 · R1.15).
import { useEye } from '../../../../modules/frame/model.ts';
import { person } from '../../../../modules/sign-in/model.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import './eye.css';

// Los dibujos de la maqueta: el ojo abierto y el tachado.
const open = (
  <>
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
    <circle cx="12" cy="12" r="3" />
  </>
);
const closed = (
  <>
    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
    <path d="m2 2 20 20" />
  </>
);

export function Eye() {
  const eye = useEye(person);
  const phone = useNarrow();
  if (!eye) return null;
  return (
    <button
      type="button"
      class={phone ? 'eye-btn' : 'eye-btn btn btn-plain btn-icon'}
      aria-pressed={eye.hidden}
      aria-label={eye.label}
      title={eye.label}
      onClick={eye.toggle}
    >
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
        {eye.hidden ? closed : open}
      </svg>
    </button>
  );
}
