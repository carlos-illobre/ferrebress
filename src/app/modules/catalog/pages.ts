// Qué parte de Catálogo está abierta (07 · pantallas 1 y 2; diseño de la aplicación de 07, § 1), desde
// la dirección: Productos es `/catalog` y, con uno elegido, `/catalog/products/<id>`;
// `/catalog/suppliers` y `/catalog/lists/…` son de las listas de precios (Listas, un proveedor, ver qué
// cambia). El identificador se valida antes de pedir nada: uno que no es un UUID abre Productos sin
// ninguno elegido.
import { productId } from '@ferrebress/shared/contracts/catalog';
import { goBack } from '../../platform/back-step.ts';
import { navigate, route } from '../../platform/router.ts';
import { useStore } from '../../platform/store.ts';
import { type ListsPage, pageOf as listsPageOf, openSuppliers } from '../price-lists/index.ts';

export type CatalogPage = { page: 'products'; productId?: string } | ListsPage;

export const productsPath = '/catalog';
const productPath = /^\/catalog\/products\/([^/]+)$/;

// Lo de las listas, por su dirección; lo demás (también `/`, que abre Catálogo) es Productos.
const listsPath = /^\/catalog\/(suppliers|lists)(\/|$)/;

export function pageOf(path: string): CatalogPage {
  if (listsPath.test(path)) return listsPageOf(path);
  const chosen = path.match(productPath)?.[1];
  return chosen !== undefined && productId.safeParse(chosen).success
    ? { page: 'products', productId: chosen }
    : { page: 'products' };
}

export const useCatalogPage = (): CatalogPage => pageOf(useStore(route).path);

// Elegir un producto: desde la lista en el celular agrega un paso al historial («atrás» vuelve a la
// lista); con ↑ ↓ o desde el espejo, lo reemplaza, así «atrás» no recorre los productos de a uno.
// El paso agregado lleva `fromList`, que reemplazarlo conserva.
// Uno que no es un UUID no se abre: pegado a la dirección, podría llevar a otra parte.
export function openProduct(id: string, push = false) {
  if (!productId.safeParse(id).success) return;
  navigate(
    `${productsPath}/products/${id}`,
    push ? { state: { fromList: true } } : { replace: true },
  );
}

// Sin ninguno elegido: la lista, y en la computadora «Elegí un producto».
export const closeProduct = () => navigate(productsPath, { replace: true, state: {} });

// «Volver» de la ficha en el celular: como atrás si se abrió desde la lista, así no queda un paso de
// más; si no (llegó por el espejo o por la dirección), la cierra.
export const backToList = () =>
  (history.state as { fromList?: boolean } | null)?.fromList ? goBack() : closeProduct();

export const openProducts = () => navigate(productsPath);

// Las dos partes de Catálogo, en pestañas (pantalla 1): solo en Productos y en Listas; la de un
// proveedor y la de ver qué cambia no las llevan. Sus textos viven acá porque van en el arranque.
type CatalogTab = 'products' | 'lists';
const tabNames: Record<CatalogTab, string> = { products: 'Productos', lists: 'Listas' };

// Los textos del lugar de Catálogo, que también van en el arranque.
export const slotTexts = {
  tabs: 'Catálogo',
  offline: 'Sin conexión: Catálogo vuelve solo cuando vuelva la conexión.',
};

// Las pestañas, en su orden, con cuál está abierta.
export const tabsOf = (page: CatalogPage) =>
  (['products', 'lists'] as const).map((id) => ({
    id,
    name: tabNames[id],
    open: id === (page.page === 'products' ? 'products' : 'lists'),
    choose: id === 'products' ? openProducts : openSuppliers,
  }));
