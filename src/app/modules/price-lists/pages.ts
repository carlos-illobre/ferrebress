// Las pantallas de Catálogo que son de las listas de precios (08 · pantallas 1, 3 y 4): cada una en su
// dirección, así el menú la reconoce como de Catálogo y el espejo la lleva al otro dispositivo. Cuál
// está abierta sale de la dirección; Listas es `/catalog/suppliers` (la segunda parte de Catálogo, 07 ·
// pantalla 1), y lo que no es de las listas lo decide Catálogo.
import { navigate } from '../../platform/router.ts';

export type ListsPage =
  | { page: 'suppliers' }
  | { page: 'review'; listId: string }
  | { page: 'supplier'; supplierId: string };

const reviewPath = /^\/catalog\/lists\/([0-9a-f-]{36})$/;
const supplierPath = /^\/catalog\/suppliers\/([0-9a-f-]{36})$/;

export function pageOf(path: string): ListsPage {
  const listId = path.match(reviewPath)?.[1];
  if (listId) return { page: 'review', listId };
  const supplierId = path.match(supplierPath)?.[1];
  return supplierId ? { page: 'supplier', supplierId } : { page: 'suppliers' };
}

export const openReview = (listId: string) => navigate(`/catalog/lists/${listId}`);
export const suppliersPath = '/catalog/suppliers';
export const openSuppliers = () => navigate(suppliersPath);
export const openSupplier = (supplierId: string) => navigate(`/catalog/suppliers/${supplierId}`);
