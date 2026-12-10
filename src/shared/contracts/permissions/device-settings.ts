// El «Para vos» de la configuración del dispositivo (Zócalo 04 · R12.3; 02 · R9.2, R9.5), con el grupo
// Configuración, donde van los «Para vos».
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const settingsGroup: PermissionGroupDef = {
  id: 'settings',
  name: 'Configuración',
  detail: 'Lo que cada uno prende para sí',
};

export const deviceSettingsPermissions = [
  {
    id: 'device-settings.full',
    group: 'settings',
    name: 'Configuración completa',
    explanation:
      'Los colores, las animaciones, el formato de la hora, el nombre del dispositivo, «Así la tenés» y «Volver a como viene», y el recibo de lo cortado.',
    includes: [],
    personal: true,
  },
] as const satisfies readonly PermissionDef[];
