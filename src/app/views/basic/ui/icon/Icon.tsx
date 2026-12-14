// Un ícono de Lucide (docs/design/visual-language.md), del color del texto que acompaña. Están
// dibujados en la aplicación, sin bajar nada, y solo los que usa alguna pantalla.
import './icon.css';
import type { VNode } from 'preact';
import type { administrationShapes } from './administration-shapes.tsx';
import type { auditLogShapes } from './audit-log-shapes.tsx';
import type { catalogShapes } from './catalog-shapes.tsx';
import type { deviceSettingsShapes } from './device-settings-shapes.tsx';
import type { linkShapes } from './link-shapes.tsx';
import { menuShapes } from './menu-shapes.tsx';
import type { peopleShapes } from './people-shapes.tsx';
import type { permissionShapes } from './permission-shapes.tsx';
import type { phoneShapes } from './phone-shapes.tsx';
import type { priceListsShapes } from './price-lists-shapes.tsx';
import type { rolesShapes } from './roles-shapes.tsx';
import { salesShapes } from './sales-shapes.tsx';
import { shapes } from './shapes.tsx';

const all: Record<string, VNode> = { ...shapes, ...menuShapes, ...salesShapes };

import type { IconName } from '../../../../platform/view/icon-name.ts';

export type { IconName };

// Los que dibuja esta vista: tienen que ser exactamente los del contrato (platform/view/icon-name.ts).
type Drawn =
  | keyof typeof shapes
  | keyof typeof menuShapes
  | keyof typeof peopleShapes
  | keyof typeof rolesShapes
  | keyof typeof auditLogShapes
  | keyof typeof priceListsShapes
  | keyof typeof linkShapes
  | keyof typeof deviceSettingsShapes
  | keyof typeof administrationShapes
  | keyof typeof catalogShapes
  | keyof typeof permissionShapes
  | keyof typeof phoneShapes
  | keyof typeof salesShapes;
export const drawsEveryIcon: [IconName] extends [Drawn]
  ? [Drawn] extends [IconName]
    ? true
    : never
  : never = true;

// Los íconos de una pantalla que se baja a pedido llegan con ella.
export function addShapes(more: Record<string, VNode>): void {
  Object.assign(all, more);
}

// Decorativo: lo que significa lo dice el texto de al lado, así que el lector de pantalla lo saltea.
// stroke: el trazo, si la maqueta lo pide más fino que el de siempre.
export function Icon({
  name,
  size,
  stroke = 2,
}: {
  name: IconName;
  size?: 'small' | 'large' | 'huge';
  stroke?: number;
}) {
  return (
    <svg
      class={size ? `icon icon-${size}` : 'icon'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={stroke}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {all[name]}
    </svg>
  );
}
