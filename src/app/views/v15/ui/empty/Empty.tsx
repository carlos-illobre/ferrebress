// La lista vacía de la 1.5 (maqueta, v15.css y phone.css «Estado vacío»; 00 · R3.6; v15-components.md
// § 4.7 y § 5, I5): una sola forma en todas las pantallas, `div.empty > div.badge` con el ícono a 32 px,
// el título en `div.t-section` con su «?» directo adentro, y, si el capítulo la pide, una línea corta y la
// acción que la llena. Por qué está vacía o cómo se llena va en la «?», no a la vista. El título es un
// título para el lector de pantalla: el `div` lleva el rol, porque un `h2` le sumaría el margen del
// navegador donde la maqueta no lo pone.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';

export type EmptyProps = {
  title: string;
  icon: IconName;
  // La «?» del título.
  help?: ComponentChildren;
  line?: string | undefined;
  // La acción que la llena (un botón de ui/button).
  action?: ComponentChildren;
  // Llena el alto de lo que la tiene, como el detalle al costado sin nada elegido (`DetailPane`).
  fill?: boolean;
};

export function Empty({ title, icon, help, line, action, fill }: EmptyProps) {
  return (
    <div class="empty" style={fill ? 'height:100%' : undefined}>
      <div class="badge">
        <Icon name={icon} size="xl" />
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: la maqueta lo dibuja con un div (ver arriba). */}
      <div class="t-section" role="heading" aria-level={2}>
        {title}
        {help}
      </div>
      {line && <p>{line}</p>}
      {action}
    </div>
  );
}
