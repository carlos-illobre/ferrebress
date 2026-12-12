// La lista vacía de la 1.5 (00 · R3.6): su título y la acción que la llena, si la tiene; por qué
// está vacía o cómo se llena va en su «?», no a la vista. Un capítulo puede pedir además una línea corta.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { HelpQ } from '../help/HelpQ.tsx';
import { Icon } from '../icon/Icon.tsx';
import './empty.css';

export type EmptyProps = {
  title: string;
  icon: IconName;
  // La explicación, para su «?», y el «Entendido» de la hoja del celular.
  why?: string | undefined;
  ok: string;
  // La acción que la llena (un botón de ui/button).
  action?: ComponentChildren;
  line?: string;
};

export function Empty({ title, icon, why, ok, action, line }: EmptyProps) {
  return (
    <section class="empty" aria-label={title}>
      <span class="empty-badge" aria-hidden="true">
        <Icon name={icon} size="xl" />
      </span>
      <h2 class="empty-title">
        {title}
        <HelpQ label={title} body={why} ok={ok} />
      </h2>
      {line && <p class="empty-line">{line}</p>}
      {action}
    </section>
  );
}
