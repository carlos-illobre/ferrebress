// Catálogo → Productos y la ficha (capítulo 07, pantallas 1 y 2), en la computadora (la lista con la
// ficha al lado) y en el celular (la lista, y la ficha en su lugar): que se vea entera y que el toque le
// llegue.
import { expect, type Page, test } from '@playwright/test';
import { administrator } from './person.ts';

// Con los permisos del catálogo y de las listas, que el Administrador también tiene.
const ana = {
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
const now = new Date('2026-11-06T17:05:00Z');
const id = (n: number) => `0190f000-0000-7000-8000-${String(n).padStart(12, '0')}`;

const row = (n: number, description: string, more: Record<string, unknown> = {}) => ({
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
  margin: 100,
  cost: '1500000000',
  photo: null,
  ...more,
});

const rows = [
  row(1, 'Arandela plana 8 mm', { brand: 'Bremen', sale: '15000', margin: 50 }),
  row(2, 'Clavo punta paris 2"', { brand: null, sale: undefined, state: 'no-price', margin: null }),
  row(3, 'Martillo carpintero 27 mm', { barcode: '7790001000017' }),
  row(4, 'Pinza universal 8"', { brand: 'Bahco', sale: '1264000', margin: 80 }),
  row(5, 'Tornillo autoperforante 8 x 1', { sale: '2000', margin: 120 }),
  row(6, 'Tarugo S8 con tope', { sale: undefined, state: 'no-cost', margin: 60, cost: null }),
];

const product = {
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

async function signedIn(page: Page) {
  await page.addInitScript((saved) => localStorage.setItem('session', JSON.stringify(saved)), {
    sessionId: 's',
    person: ana,
  });
  await page.route('**/api/start', async (route) => {
    const start = await (await route.fetch()).json();
    await route.fulfill({
      json: { ...start, person: ana },
      headers: { 'X-Ferrebress': `v=screens; t=${now.getTime()}; e=testing` },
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

test('catalog: la lista con la ficha al lado, en la computadora', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await signedIn(page);
  await page.goto(`/catalog/products/${id(3)}`);
  await expect(page.getByText('Ferretería Norte')).toBeVisible();
  await expect(page).toHaveScreenshot('catalog-desktop.png');
});

test('catalog: la lista en el celular, y tocar un producto abre su ficha', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signedIn(page);
  await page.goto('/catalog');
  await expect(page.getByText('3.486 productos · 412 sin precio · 3.486 sin foto')).toBeVisible();
  await expect(page).toHaveScreenshot('catalog-phone.png');
  await page.getByRole('option', { name: /Martillo/ }).click();
  await expect(page.getByText('Ferretería Norte')).toBeVisible();
  await expect(page).toHaveScreenshot('catalog-product-phone.png');
});

test('catalog: el código de barras en la ficha, en la computadora', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await signedIn(page);
  await page.goto(`/catalog/products/${id(3)}`);
  const barcode = page.locator('.product-barcode');
  await barcode.scrollIntoViewIfNeeded();
  await expect(barcode).toHaveScreenshot('catalog-barcode-desktop.png');
});

test('catalog: un código que ningún producto tiene, leído con el lector', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await signedIn(page);
  await page.route('**/api/catalog/products?q=7790009999990', (route) =>
    route.fulfill({
      json: {
        products: [],
        total: 3486,
        noPrice: 412,
        noPhoto: 3486,
        stepCents: 100_000,
        byCode: 0,
      },
    }),
  );
  await page.goto('/catalog');
  await page.getByRole('button', { name: /^Escanear/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveScreenshot('catalog-scanner-desktop.png');
  await page.getByLabel('O escribí el código').fill('7790009999990');
  await page.getByLabel('O escribí el código').press('Enter');
  await expect(page.getByText('Ningún producto tiene el código 7790009999990')).toBeVisible();
  await expect(page).toHaveScreenshot('catalog-none-has-desktop.png');
});

test('catalog: el modo de cargarle el código a un producto', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await signedIn(page);
  await page.route('**/api/catalog/products?q=7790009999990', (route) =>
    route.fulfill({
      json: {
        products: [],
        total: 3486,
        noPrice: 412,
        noPhoto: 3486,
        stepCents: 100_000,
        byCode: 0,
      },
    }),
  );
  await page.goto('/catalog');
  await page.getByRole('button', { name: /^Escanear/ }).click();
  await page.getByLabel('O escribí el código').fill('7790009999990');
  await page.getByLabel('O escribí el código').press('Enter');
  await page.getByRole('button', { name: 'Cargarlo a un producto' }).click();
  await expect(page.getByText(/cargarle el código 7790009999990/)).toBeVisible();
  await expect(page).toHaveScreenshot('catalog-assign-desktop.png');
});

// El lector en el celular (03, pantallas del lector): sin permiso para la cámara, con cómo darlo; y con
// la pestaña oculta mientras la cámara se abría, la pregunta para volver a abrirla (R9.2). Sin cámara
// de verdad: `getUserMedia` dice que no, o no contesta.
test.describe('el lector en el celular', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/141 Mobile',
    isMobile: true,
    hasTouch: true,
  });
  const camera = (page: Page, answer: 'denied' | 'never') =>
    page.addInitScript((how) => {
      Object.defineProperty(navigator, 'userAgentData', { get: () => ({ mobile: true }) });
      navigator.mediaDevices.getUserMedia = () => {
        (window as { cameraAsked?: boolean }).cameraAsked = true;
        return how === 'denied'
          ? Promise.reject(new DOMException('No', 'NotAllowedError'))
          : new Promise(() => {});
      };
    }, answer);

  test('scanner: sin permiso para la cámara', async ({ page }) => {
    await camera(page, 'denied');
    await signedIn(page);
    await page.goto('/catalog');
    await page.getByRole('button', { name: /^Escanear/ }).tap();
    await expect(page.getByText('No se puede usar la cámara')).toBeVisible();
    await expect(page).toHaveScreenshot('scanner-blocked-phone.png');
  });

  test('scanner: la pestaña se ocultó con la cámara abriéndose', async ({ page }) => {
    await camera(page, 'never');
    await signedIn(page);
    await page.goto('/catalog');
    await page.getByRole('button', { name: /^Escanear/ }).tap();
    await expect(page.getByRole('dialog')).toBeVisible();
    // La cámara ya se pidió (y no contesta): recién ahí escucha si la pestaña se oculta.
    await page.waitForFunction(() => (window as { cameraAsked?: boolean }).cameraAsked);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { get: () => true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'hidden', { get: () => false, configurable: true });
    });
    await expect(page.getByRole('button', { name: 'Abrir la cámara' })).toBeVisible();
    await expect(page).toHaveScreenshot('scanner-asked-phone.png');
  });
});
