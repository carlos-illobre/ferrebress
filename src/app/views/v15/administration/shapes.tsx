// Los íconos de Administración como en la maqueta (desktop/administration y phone/administration, GROUPS y
// los accesos): el de cada grupo, el de cada panel con título y el de cada acceso directo, con su tono. La
// forma es de la vista. Llegan con la pantalla, que se baja a pedido; los que no están en el contrato de
// los íconos (los de los accesos que ponen otros módulos) son de Lucide 0.460, copiados de la maqueta.
import { administrationShapes } from '../ui/icon/administration-shapes.tsx';
import { auditLogShapes } from '../ui/icon/audit-log-shapes.tsx';
import { catalogShapes } from '../ui/icon/catalog-shapes.tsx';
import type { IconName } from '../ui/icon/Icon.tsx';
import { menuShapes } from '../ui/icon/menu-shapes.tsx';
import { peopleShapes } from '../ui/icon/people-shapes.tsx';
import { permissionShapes } from '../ui/icon/permission-shapes.tsx';

export const groupShapes = {
  ...administrationShapes,
  tags: menuShapes.tags,
  'shopping-cart': menuShapes['shopping-cart'],
  users: menuShapes.users,
  bug: menuShapes.bug,
  receipt: catalogShapes.receipt,
  image: catalogShapes.image,
  truck: permissionShapes.truck,
  'log-in': auditLogShapes['log-in'],
  // «‹ Atrás» en el celular.
  'chevron-left': peopleShapes['chevron-left'],
  bot: (
    <>
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="2" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      <path d="M15 13v2" />
      <path d="M9 13v2" />
    </>
  ),
  plug: (
    <>
      <path d="M12 22v-5" />
      <path d="M9 8V2" />
      <path d="M15 8V2" />
      <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
    </>
  ),
  'hard-drive': (
    <>
      <line x1="22" x2="2" y1="12" y2="12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      <line x1="6" x2="6.01" y1="16" y2="16" />
      <line x1="10" x2="10.01" y1="16" y2="16" />
    </>
  ),
  'scan-text': (
    <>
      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <path d="M7 8h8" />
      <path d="M7 12h10" />
      <path d="M7 16h6" />
    </>
  ),
};

// El ícono de cada grupo, por su identificador (el de la maqueta).
const icons: Record<string, string> = {
  prices: 'tags',
  lists: 'file-spreadsheet',
  sell: 'shopping-cart',
  invoice: 'receipt',
  warehouse: 'warehouse',
  purchases: 'truck',
  customers: 'users',
  cash: 'calculator',
  business: 'store',
  access: 'lock',
  offline: 'wifi-off',
  tickets: 'bug',
};
export const groupIcon = (id: string) => icons[id] as IconName;

// El de cada panel con título dentro de un grupo.
const blocks: Record<string, string> = { photos: 'camera', files: 'hard-drive', entry: 'log-in' };
export const blockIcon = (id: string) => blocks[id] as IconName;

// El de cada acceso directo, por la pantalla que abre (las de administration.md § 13.5), y el tono de su
// cuadrito: Anomalías, en ámbar.
const jumps: Record<string, string> = {
  settings: 'sliders-horizontal',
  anomalies: 'triangle-alert',
  ai: 'bot',
  mcp: 'plug',
  'price-lists': 'hard-drive',
  'list-files': 'hard-drive',
  readers: 'scan-text',
};
export const jumpIcon = (id: string) => jumps[id] as IconName;
export const jumpTone = (id: string) => (id === 'anomalies' ? 'amber' : 'pine');
