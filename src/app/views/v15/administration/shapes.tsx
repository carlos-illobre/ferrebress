// El ícono de cada grupo de Administración y el de «Grupos», como en la maqueta (desktop/administration,
// GROUPS): la forma es de la vista. Llegan con la pantalla, que se baja a pedido.
import { administrationShapes } from '../ui/icon/administration-shapes.tsx';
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
  truck: permissionShapes.truck,
  // «‹ Atrás» en el celular.
  'chevron-left': peopleShapes['chevron-left'],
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
