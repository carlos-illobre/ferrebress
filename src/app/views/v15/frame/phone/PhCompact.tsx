// La barra chica del celular (v15-components.md § 4.5; maqueta, phone.css «.ph-compact»): al bajar, el
// título sigue a la vista arriba, con volver y el sol y la luna chicos (00 · R11.2). Cuándo aparece lo
// decide el marco, que sabe cuánto se bajó (`shown`, `is-in`); mientras no se ve, no se la alcanza ni la
// lee el lector de pantalla (la maqueta solo la vuelve transparente).
import { classes } from '../../ui/classes.ts';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.tsx';
import { type Back, BackLink } from './Back.tsx';

export type PhCompactProps = { title: string; back?: Back | undefined; shown: boolean };

export function PhCompact({ title, back, shown }: PhCompactProps) {
  return (
    <div class={classes('ph-compact', shown && 'is-in')} aria-hidden={!shown} inert={!shown}>
      {back && <BackLink back={back} className="back-mini" />}
      <span class="ttl">{title}</span>
      <ThemeToggle size="sm" />
    </div>
  );
}
