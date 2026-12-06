// Lo que las vistas usan del catálogo (ADR-019): qué parte está abierta, las pestañas, los modelos de
// sus pantallas y sus textos. Las vistas no importan nada más del módulo.
export { type CatalogPage, slotTexts, tabsOf, useCatalogPage } from './pages.ts';
export { useLarge, useThumb } from './photos/images.ts';
export { type PhotoActions, type PhotoPick, photoAccept } from './photos/photo.ts';
export type { BarcodeLines } from './product/barcode.ts';
export type { SheetLines } from './product/lines.ts';
export { unitOptions, vatOptions } from './product/lines.ts';
export type { ProductSheet } from './product/use-product.ts';
export type { NoticeLines } from './products/assign.ts';
export type { RowLines } from './products/lines.ts';
export { type Place, type Products, useProducts } from './products/use-products.ts';
export { catalogTexts } from './texts.ts';
