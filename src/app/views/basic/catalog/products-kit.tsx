// Lo que comparten las pruebas de Catálogo → Productos y la ficha (07 · pantallas 1 y 2): los productos
// como los trae el servidor, quién los mira y la pantalla montada con un servidor de mentira, en la
// dirección que diga la prueba.

import type { Product, ProductRow, ProductsPage } from '@ferrebress/shared/contracts/catalog';
import type { PermissionId } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import { fireEvent, screen } from '@testing-library/preact';
import { useCatalogPage } from '../../../modules/catalog/model.ts';
import { navigate } from '../../../platform/router.ts';
import type { Reply } from '../../../testing/fake-server.ts';
import { administrator } from '../../../testing/person.ts';
import { mountScreen, type Who } from '../screen-kit.tsx';
import { Products } from './Products.tsx';

export const now = Date.parse('2026-11-04T17:30:00Z');
export const id = (n: number) => `0190f000-0000-7000-8000-${String(n).padStart(12, '0')}`;

// `sale: undefined` es un producto sin precio, como lo manda el servidor (sin el campo).
type RowMore = { [K in keyof ProductRow]?: ProductRow[K] | undefined };

export const row = (n: number, more: RowMore = {}): ProductRow => ({
  id: id(n),
  code: `C${n}`,
  barcode: null,
  description: `Producto ${n}`,
  brand: null,
  unit: 'un.',
  vat: 210,
  vatManual: false,
  barcodeManual: false,
  photo: null,
  sale: '400000',
  state: 'priced',
  discontinued: false,
  version: 1,
  margin: 100,
  cost: '1500000000',
  ...(more as Partial<ProductRow>),
});

export const rows: ProductRow[] = [
  row(1, { description: 'Arandela A12 plana', brand: 'Fischer', code: 'X9' }),
  row(2, { description: 'Clavo punta paris', sale: undefined, state: 'no-price', margin: null }),
  row(3, { description: 'Martillo carpintero', code: 'MC-1', barcode: '7790001000017' }),
];

export const page = (products: ProductRow[], more: Partial<ProductsPage> = {}): ProductsPage => ({
  products,
  total: products.length,
  noPrice: products.filter((one) => one.sale === undefined).length,
  noPhoto: products.filter((one) => one.photo === null).length,
  stepCents: 100_000,
  byCode: 0,
  ...more,
});

// La ficha entera de un producto, con su cuenta y los márgenes rápidos.
export const detail = (base: ProductRow, more: Partial<Product> = {}): Product => ({
  ...base,
  stepCents: 100_000,
  sameBarcode: [],
  sameBarcodeMore: 0,
  supplier: { id: '0190d000-0000-7000-8000-000000000001', name: 'Ferretería Norte' },
  basis: {
    listPrice: '1500000000',
    vatIncluded: false,
    vat: 210,
    brand: null,
    discounts: [],
    listId: '0190e000-0000-7000-8000-000000000003',
    listDate: '2026-08-14',
  },
  raw: '363000',
  quickMargins: [300, 200, 100, 50, 25],
  ...more,
});

export const admin: Who = {
  userId: 'ruben',
  name: 'Rubén Paredes',
  email: 'ruben@example.com',
  ...administrator,
};

// Alguien con solo esos permisos.
export const only = (...permissions: PermissionId[]): Who =>
  ({
    ...(admin as object),
    userId: 'marta',
    permissions,
  }) as Who;

export const productsPath = '/api/catalog/products';
export const productPath = (n: number) => `${productsPath}/${id(n)}`;

function Screen() {
  const at = useCatalogPage();
  return <Products productId={at.page === 'products' ? at.productId : undefined} />;
}

export function openProducts(
  routes: Record<string, Reply | Reply[]> = {},
  { who = admin, path = '/catalog' }: { who?: Who; path?: string } = {},
) {
  navigate(path, { replace: true });
  return mountScreen(Screen, {
    routes: { [productsPath]: { body: page(rows) }, ...routes },
    who,
    now,
  });
}

// Las descripciones de la lista, en orden.
export const names = () =>
  screen
    .queryAllByRole('option')
    .filter((one) => one.classList.contains('catalog-row'))
    .map((one) => one.querySelector('.catalog-row-name')?.textContent);

export const sheet = () => screen.getByRole('region', { name: 'Ficha del producto' });

// El precio de venta de la ficha.
export const salePrice = () => sheet().querySelector('.product-price b')?.textContent;

// Lo que dice la ficha del código de barras (R7.1 a R7.4).
export const barcodeShown = () => sheet().querySelector('.product-barcode p')?.textContent;

// Manda el formulario de esa caja, como Enter.
export const submitBox = (box: HTMLElement) => fireEvent.submit(box.closest('form') as HTMLElement);

// Los precios que dicen los márgenes rápidos (E32).
export const quickPrices = () =>
  [...sheet().querySelectorAll('.product-quick-price')].map((one) => one.textContent);

// Si la lista se ve en gris, como lo último que se vio (E22).
export const listGray = () => !!document.querySelector('.catalog-body.catalog-stale');

// Si la lista está escondida (en el celular, con la ficha abierta).
export const listHidden = () => (document.querySelector('.catalog-list') as HTMLElement).hidden;

// Lo que la captura de «Algo salió mal» deja ver de la pantalla: todo menos lo marcado como privado.
// Con lo escrito en las cajas, que la captura también muestra.
export function capturedText(): string {
  const copy = document.body.cloneNode(true) as HTMLElement;
  for (const hidden of copy.querySelectorAll('[data-private]')) hidden.remove();
  const typed = [...document.body.querySelectorAll('input')]
    .filter((one) => !one.closest('[data-private]'))
    .map((one) => one.value);
  return [copy.textContent, ...typed].join(' ');
}
