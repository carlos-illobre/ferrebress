// El «Para vos» de los atajos de teclado (Zócalo 13 · R1.1; 02 · R9.2, R9.5), en el grupo Configuración.
import type { PermissionDef } from './permission-catalog/create-permission-catalog.ts';

export const keyboardShortcutsPermissions = [
  {
    id: 'keyboard-shortcuts.use',
    group: 'settings',
    name: 'Atajos de teclado',
    explanation: 'Usar la aplicación con el teclado en la computadora y elegir los atajos propios.',
    includes: [],
    personal: true,
  },
] as const satisfies readonly PermissionDef[];
