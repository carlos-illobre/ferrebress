// El lugar de Catálogo en el marco (07 · pantallas 1 y 2; 08 · pantallas 1, 3 y 4): las pestañas
// Productos · Listas y la parte abierta, o la pantalla de un proveedor o de ver qué cambia, según la
// dirección. Cada una baja su código recién al abrirla, así no pesa en el arranque. Sin red y sin
// poder bajarla, lo dice.
import {
  type CatalogTab,
  openTab,
  tabNames,
  tabOf,
  useCatalogPage,
} from '../../../modules/catalog/model.ts';
import { useLazy } from '../../../platform/view/lazy.ts';
import './Slot.css';

const offline = 'Sin conexión: Catálogo vuelve solo cuando vuelva la conexión.';
const Unloaded = () => (
  <p class="admin-unloaded" role="status">
    {offline}
  </p>
);

function ProductsPage({ productId }: { productId: string | undefined }) {
  const screen = useLazy(() => import('./Products.tsx'));
  if (screen === 'offline') return <Unloaded />;
  return screen ? <screen.Products productId={productId} /> : null;
}

function SuppliersPage() {
  const screen = useLazy(() => import('../price-lists/Suppliers.tsx'));
  if (screen === 'offline') return <Unloaded />;
  return screen ? <screen.Suppliers /> : null;
}

function ReviewPage({ listId }: { listId: string }) {
  const screen = useLazy(() => import('../price-lists/review/Review.tsx'));
  if (screen === 'offline') return <Unloaded />;
  return screen ? <screen.Review listId={listId} /> : null;
}

function SupplierPage({ supplierId }: { supplierId: string }) {
  const screen = useLazy(() => import('../price-lists/supplier/SupplierScreen.tsx'));
  if (screen === 'offline') return <Unloaded />;
  return screen ? <screen.SupplierScreen supplierId={supplierId} /> : null;
}

function Tabs({ open }: { open: CatalogTab }) {
  return (
    <div class="catalog-tabs" role="tablist" aria-label="Catálogo">
      {(['products', 'lists'] as const).map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          class="catalog-tab"
          data-mark=""
          aria-selected={tab === open}
          onClick={() => openTab(tab)}
        >
          {tabNames[tab]}
        </button>
      ))}
    </div>
  );
}

export function CatalogSlot() {
  const page = useCatalogPage();
  if (page.page === 'supplier')
    return <SupplierPage key={page.supplierId} supplierId={page.supplierId} />;
  if (page.page === 'review') return <ReviewPage key={page.listId} listId={page.listId} />;
  return (
    <div class="catalog-slot">
      <Tabs open={tabOf(page)} />
      {page.page === 'products' ? <ProductsPage productId={page.productId} /> : <SuppliersPage />}
    </div>
  );
}
