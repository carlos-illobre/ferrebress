import { render } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { administrationShapes } from './icon/administration-shapes.tsx';
import { auditLogShapes } from './icon/audit-log-shapes.tsx';
import { catalogShapes } from './icon/catalog-shapes.tsx';
import { deviceSettingsShapes } from './icon/device-settings-shapes.tsx';
import { addShapes, Icon, type IconName } from './icon/Icon.tsx';
import { linkShapes } from './icon/link-shapes.tsx';
import { menuShapes } from './icon/menu-shapes.tsx';
import { peopleShapes } from './icon/people-shapes.tsx';
import { permissionShapes } from './icon/permission-shapes.tsx';
import { phoneShapes } from './icon/phone-shapes.tsx';
import { priceListsShapes } from './icon/price-lists-shapes.tsx';
import { rolesShapes } from './icon/roles-shapes.tsx';
import { salesShapes } from './icon/sales-shapes.tsx';
import { shapes } from './icon/shapes.tsx';

describe('las piezas de la 1.5, primera parte', () => {
  it('dibuja cada ícono del contrato, también los que llegan con su pantalla', () => {
    const lazy = [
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
    for (const more of lazy) addShapes(more);
    const names = [shapes, menuShapes, salesShapes, ...lazy].flatMap((drawn) => Object.keys(drawn));
    for (const name of names) {
      const { container, unmount } = render(<Icon name={name as IconName} />);
      expect(container.firstElementChild?.childElementCount).toBeGreaterThan(0);
      unmount();
    }
  });
});
