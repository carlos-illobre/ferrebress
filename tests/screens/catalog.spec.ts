// Catálogo → Productos y la ficha (capítulo 07, pantallas 1 y 2), en la computadora (la lista con la
// ficha al lado) y en el celular (la lista, y la ficha en su lugar): que se vea entera y que el toque le
// llegue.
import { expect, type Page, test } from '@playwright/test';
import { id, signedIn } from './catalog-data.ts';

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
