// Las listas de precios (capítulo 08): a los demás módulos les dan cómo se dicen los motivos de una
// lista y sus filas salteadas, para las anomalías (06 · R9, 08 · R9.2); y al catálogo (07), sus
// pantallas por su dirección y la cuenta del costo, para la ficha de un producto. Lo que usan las
// vistas está en model.ts (ADR-019), y sus pantallas, en cada vista (views/<view>/price-lists/).
export { skippedRows } from './api.ts';
export {
  type ListsPage,
  openReview,
  openSupplier,
  openSuppliers,
  pageOf,
  suppliersPath,
} from './pages.ts';
export { stepsLines } from './review/rules.ts';
export { listReasonTexts, skipReasonTexts } from './texts-status.ts';
export { watchUploads } from './uploads/mirror.ts';
