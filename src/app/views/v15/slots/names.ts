// Los lugares con nombre que ofrece la aplicación (arquitectura, «Los lugares con nombre»): uno por
// renglón de esa tabla, y una prueba controla que sean los mismos. Al arrancar, `checkOfferedSlots`
// hace fallar el arranque si un módulo pone algo en un lugar que no está acá o con un permiso que no está
// en el catálogo que le pasa el armado.
import { checkSlots } from '../../../modules/frame/model.ts';

export const slotNames = [
  'catalog.product-sheet',
  'price-lists.supplier-sheet',
  'stock.sector-extra',
  'customers.customer-sheet',
  'sales.charge-invoice',
  'customers.charge-allocations',
  'administration.screens',
  'administration.panels',
  'device-settings.sections',
  'anomalies.action',
  'frame.pinned-dialogs',
] as const;

export type SlotName = (typeof slotNames)[number];

export const checkOfferedSlots = (catalog: ReadonlySet<string>) => checkSlots(slotNames, catalog);
