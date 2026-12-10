// El «Para vos» del espejo (Zócalo 03 · R6.1, R11.2; 02 · R9.2, R9.5), en el grupo Configuración.
import type { PermissionDef } from './permission-catalog/create-permission-catalog.ts';

export const deviceLinkPermissions = [
  {
    id: 'device-link.mirror',
    group: 'settings',
    name: 'Espejo',
    explanation:
      'Con el celular y la computadora vinculados y conectados, los dos muestran la misma pantalla, y lo que se toca en uno pasa en el otro.',
    includes: [],
    personal: true,
  },
] as const satisfies readonly PermissionDef[];
