// Los íconos que llegan con cada pantalla, todos de entrada: la página del kit y la de muestra los usan
// sin abrir las pantallas. `everyIcon` es la lista de todos los nombres que la vista sabe dibujar.
import { administrationShapes } from '../ui/icon/administration-shapes.tsx';
import { auditLogShapes } from '../ui/icon/audit-log-shapes.tsx';
import { catalogShapes } from '../ui/icon/catalog-shapes.tsx';
import { deviceSettingsShapes } from '../ui/icon/device-settings-shapes.tsx';
import { addShapes, type IconName } from '../ui/icon/Icon.tsx';
import { linkShapes } from '../ui/icon/link-shapes.tsx';
import { menuShapes } from '../ui/icon/menu-shapes.tsx';
import { peopleShapes } from '../ui/icon/people-shapes.tsx';
import { permissionShapes } from '../ui/icon/permission-shapes.tsx';
import { phoneShapes } from '../ui/icon/phone-shapes.tsx';
import { priceListsShapes } from '../ui/icon/price-lists-shapes.tsx';
import { rolesShapes } from '../ui/icon/roles-shapes.tsx';
import { shapes } from '../ui/icon/shapes.tsx';

const later = [
  administrationShapes,
  auditLogShapes,
  catalogShapes,
  deviceSettingsShapes,
  linkShapes,
  peopleShapes,
  permissionShapes,
  phoneShapes,
  priceListsShapes,
  rolesShapes,
];
for (const more of later) addShapes(more);

export const everyIcon = [
  ...new Set([shapes, menuShapes, ...later].flatMap((drawn) => Object.keys(drawn))),
] as IconName[];
