// La cabecera de una pantalla del celular (v15-components.md § 4.5; maqueta, phone-frame.js `buildFrame`):
// volver, si se llegó desde otra pantalla; el título grande con el ojo (si hay importes que tapar), el sol
// y la luna (00 · R11.2) y los botones de la pantalla; debajo, el vínculo y la luz (`status`, R4.1). Sin
// permiso, la pantalla no pone sus botones ni hay ojo.
import type { ComponentChildren } from 'preact';
import { Eye } from '../Eye/Eye.tsx';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.tsx';
import { type Back, BackLink } from './Back.tsx';

export type PhHeadProps = {
  title: string;
  back?: Back | undefined;
  // Sin permiso para la pantalla, no hay ojo.
  eye?: boolean;
  actions?: ComponentChildren;
  status?: ComponentChildren;
};

export function PhHead({ title, back, eye = true, actions, status }: PhHeadProps) {
  return (
    <header class="ph-head">
      {back && (
        <BackLink back={back} className="ph-back">
          <span>{back.label}</span>
        </BackLink>
      )}
      <div class="ph-title-row">
        <h1 class="t-title">{title}</h1>
        {eye && <Eye />}
        <ThemeToggle />
        <div class="ph-actions">{actions}</div>
      </div>
      <div class="ph-status">{status}</div>
    </header>
  );
}
