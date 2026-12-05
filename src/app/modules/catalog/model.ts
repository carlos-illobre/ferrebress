// Lo que las vistas usan del catálogo (ADR-019): qué parte está abierta, las pestañas, los modelos de
// sus pantallas y sus textos. Las vistas no importan nada más del módulo.
export {
  type CatalogPage,
  type CatalogTab,
  openTab,
  tabNames,
  tabOf,
  useCatalogPage,
} from './pages.ts';
export type { SheetLines } from './product/lines.ts';
export { unitOptions, vatOptions } from './product/lines.ts';
export type { ProductSheet } from './product/use-product.ts';
export type { RowLines } from './products/lines.ts';
export { type Place, type Products, useProducts } from './products/use-products.ts';
export { catalogTexts } from './texts.ts';
