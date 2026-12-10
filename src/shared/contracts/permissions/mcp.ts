// El permiso de conectar una IA (Zócalo 11 · R2.1), con su grupo, que va último.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const mcpGroup: PermissionGroupDef = {
  id: 'mcp',
  name: 'Conectar una IA',
  detail: 'Una IA propia que hace lo que puede la persona',
};

export const mcpPermissions = [
  {
    id: 'mcp.connect',
    group: 'mcp',
    name: 'Conectar una IA',
    explanation: 'Conectar una IA propia, que puede lo que puede la persona.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
