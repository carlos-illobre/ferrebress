// El número grande de un resumen de la 1.5: el rótulo con su «?», el número y una línea chica. El número
// lo da la pantalla: un importe sensible va con `ui/amount/`, que lo tapa el ojo.
import type { ComponentChildren } from 'preact';
import { HelpQ } from '../help/HelpQ.tsx';
import './hero.css';

export type HeroProps = {
  label: string;
  help?: string | undefined;
  ok: string;
  value: ComponentChildren;
  line?: string;
  small?: boolean;
};

export function Hero({ label, help, ok, value, line, small }: HeroProps) {
  return (
    <div class="hero">
      <span class="hero-label">
        {label}
        <HelpQ label={label} body={help} ok={ok} />
      </span>
      <span class={small ? 'hero-n sm' : 'hero-n'}>{value}</span>
      {line && <span class="hero-line">{line}</span>}
    </div>
  );
}
