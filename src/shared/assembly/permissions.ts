// El catálogo de permisos de la ferretería (ADR-027, ADR-042): junta lo que declara cada módulo y fija
// el orden de los grupos (02 · E66). Lo reciben el servidor y la aplicación al arrancar; si algo no
// cierra, falla acá.
import {
  administrationGroup,
  administrationPermissions,
} from '../contracts/permissions/administration.ts';
import { aiPermissions } from '../contracts/permissions/ai.ts';
import { anomaliesPermissions } from '../contracts/permissions/anomalies.ts';
import { auditLogPermissions } from '../contracts/permissions/audit-log.ts';
import {
  businessGroup,
  businessOverviewPermissions,
  cashGroup,
} from '../contracts/permissions/business-overview.ts';
import { catalogGroup, catalogPermissions } from '../contracts/permissions/catalog.ts';
import { customersGroup, customersPermissions } from '../contracts/permissions/customers.ts';
import { deviceLinkPermissions } from '../contracts/permissions/device-link.ts';
import {
  deviceSettingsPermissions,
  settingsGroup,
} from '../contracts/permissions/device-settings.ts';
import { keyboardShortcutsPermissions } from '../contracts/permissions/keyboard-shortcuts.ts';
import { mcpGroup, mcpPermissions } from '../contracts/permissions/mcp.ts';
import { offlineGroup, offlinePermissions } from '../contracts/permissions/offline.ts';
import { createPermissionCatalog } from '../contracts/permissions/permission-catalog/create-permission-catalog.ts';
import { priceListsPermissions } from '../contracts/permissions/price-lists.ts';
import { processesGroup, processesPermissions } from '../contracts/permissions/processes.ts';
import { purchasesGroup, purchasesPermissions } from '../contracts/permissions/purchases.ts';
import { salesGroup, salesPermissions } from '../contracts/permissions/sales.ts';
import { stockGroup, stockPermissions } from '../contracts/permissions/stock.ts';
import { stockCountsPermissions } from '../contracts/permissions/stock-counts.ts';
import { ticketsGroup, ticketsPermissions } from '../contracts/permissions/tickets.ts';
import { usersGroup, usersPermissions } from '../contracts/permissions/users.ts';

// El orden de la lista es el de cada grupo por dentro, salvo en los que da `order`.
export const catalog = createPermissionCatalog(
  [
    ...usersPermissions,
    ...auditLogPermissions,
    ...priceListsPermissions,
    ...catalogPermissions,
    ...stockPermissions,
    ...stockCountsPermissions,
    ...purchasesPermissions,
    ...customersPermissions,
    ...businessOverviewPermissions,
    ...ticketsPermissions,
    ...processesPermissions,
    ...offlinePermissions,
    ...administrationPermissions,
    ...anomaliesPermissions,
    ...aiPermissions,
    ...salesPermissions,
    ...deviceSettingsPermissions,
    ...deviceLinkPermissions,
    ...keyboardShortcutsPermissions,
    ...mcpPermissions,
  ],
  {
    groups: [
      usersGroup,
      salesGroup,
      catalogGroup,
      stockGroup,
      purchasesGroup,
      customersGroup,
      cashGroup,
      businessGroup,
      ticketsGroup,
      processesGroup,
      offlineGroup,
      administrationGroup,
      settingsGroup,
      mcpGroup,
    ],
    // Los grupos que declaran varios módulos, en el orden de 02 · R7.1 y de la maqueta.
    order: {
      catalog: [
        'price-lists.costs',
        'price-lists.suppliers',
        'price-lists.load',
        'catalog.margins',
        'catalog.products',
        'catalog.merge',
        'price-lists.ai-chat',
        'catalog.duplicates',
        'price-lists.ai-readers',
        'price-lists.formats',
        'price-lists.own',
        'price-lists.dollars',
      ],
      administration: [
        'settings.change',
        'anomalies.review',
        'administration.full',
        'ai.use',
        'ai.key',
        'sales.arca-certificate',
      ],
    },
    // Quién hizo qué todavía muestra los costos sin taparlos: hasta que E1a.23 ponga `shownWith` en sus
    // grupos, quien lo ve tiene que tener «Ver costos» (05 · R3.1).
    extends: { 'audit-log.view': ['price-lists.costs'] },
  },
);

export type PermissionId = (typeof catalog.permissions)[number]['id'];
