// Lo que avisa arriba de la pantalla que sin conexión no anda (maqueta, common/frame.js «applyConn»;
// 00 · R4.4; v15-components.md § 4.4): `div.offline-banner` con el ícono, el texto y lo que se puede hacer
// (la ayuda «?», «Reintentar»). Ámbar o rojo (`amber`, `red`) cuando lo pide su estado (15 · R4.4, R10.3).
// Se ve sin tocar nada: el lector lo anuncia.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../../ui/icon/Icon.tsx';

export type OfflineBannerProps = {
  text: string;
  icon?: IconName;
  tone?: 'amber' | 'red';
  // Lo que va al final: la ayuda, un botón.
  children?: ComponentChildren;
};

export function OfflineBanner({ text, icon = 'wifi-off', tone, children }: OfflineBannerProps) {
  return (
    <div
      class={tone ? `offline-banner fade-in ${tone}` : 'offline-banner fade-in'}
      role="status"
      aria-label={text}
    >
      <Icon name={icon} />
      <span class="grow">{text}</span>
      {children}
    </div>
  );
}
