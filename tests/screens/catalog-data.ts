// Lo que contesta la API de mentira en las capturas del catálogo (07): quien entró, los renglones de la
// lista y la ficha del martillo.
import type { Page } from '@playwright/test';
import { administrator } from './person.ts';

// Con los permisos del catálogo y de las listas, que el Administrador también tiene.
export const ana = {
  userId: 'u1',
  name: 'Ana Gómez',
  email: 'ana@example.com',
  ...administrator,
  permissions: [
    ...administrator.permissions,
    'price-lists.costs',
    'price-lists.suppliers',
    'price-lists.load',
    'catalog.margins',
    'catalog.products',
  ],
};
export const now = new Date('2026-11-06T17:05:00Z');
export const id = (n: number) => `0190f000-0000-7000-8000-${String(n).padStart(12, '0')}`;

export const row = (n: number, description: string, more: Record<string, unknown> = {}) => ({
  id: id(n),
  code: `T-${n}`,
  barcode: null,
  description,
  brand: 'Fischer',
  unit: 'un.',
  vat: 210,
  vatManual: false,
  barcodeManual: false,
  sale: '400000',
  state: 'priced',
  discontinued: false,
  version: 1,
  margin: 100,
  cost: '1500000000',
  photo: null,
  ...more,
});

export const rows = [
  row(1, 'Arandela plana 8 mm', { brand: 'Bremen', sale: '15000', margin: 50 }),
  row(2, 'Clavo punta paris 2"', { brand: null, sale: undefined, state: 'no-price', margin: null }),
  row(3, 'Martillo carpintero 27 mm', { barcode: '7790001000017' }),
  row(4, 'Pinza universal 8"', { brand: 'Bahco', sale: '1264000', margin: 80 }),
  row(5, 'Tornillo autoperforante 8 x 1', { sale: '2000', margin: 120 }),
  row(6, 'Tarugo S8 con tope', { sale: undefined, state: 'no-cost', margin: 60, cost: null }),
];

export const product = {
  ...rows[2],
  stepCents: 100_000,
  supplier: { id: '0190d000-0000-7000-8000-000000000001', name: 'Ferretería Norte' },
  basis: {
    listPrice: '1500000000',
    vatIncluded: false,
    vat: 210,
    brand: 'fischer',
    discounts: [{ name: 'Contado', percent: 500 }],
    listId: '0190e000-0000-7000-8000-000000000003',
    listDate: '2026-08-14',
  },
  raw: '363000',
  quickMargins: [300, 200, 100, 50, 25],
  // El mismo código en otro producto (07 · R7.4).
  sameBarcode: [{ id: id(6), description: 'Tarugo S8 con tope', discontinued: false }],
  sameBarcodeMore: 0,
};

export async function signedIn(page: Page) {
  await page.addInitScript((saved) => localStorage.setItem('session', JSON.stringify(saved)), {
    sessionId: 's',
    person: ana,
  });
  await page.route('**/api/start', async (route) => {
    const start = await (await route.fetch()).json();
    await route.fulfill({
      json: { ...start, person: ana },
      headers: {
        'X-Ferrebress': `v=screens; e=testing`,
        'X-Ferrebress-Time': String(now.getTime()),
      },
    });
  });
  await page.route('**/api/catalog/products?*', (route) =>
    route.fulfill({
      json: {
        products: rows,
        total: 3486,
        noPrice: 412,
        noPhoto: 3486,
        stepCents: 100_000,
        byCode: 0,
      },
    }),
  );
  await page.route('**/api/catalog/products', (route) =>
    route.fulfill({
      json: {
        products: rows,
        total: 3486,
        noPrice: 412,
        noPhoto: 3486,
        stepCents: 100_000,
        byCode: 0,
      },
    }),
  );
  await page.route(`**/api/catalog/products/${id(3)}`, (route) => route.fulfill({ json: product }));
  await page.clock.setFixedTime(now);
}
