// La foto del producto (07 · R8, diseño de 07b2a, § 11): la lista con las miniaturas y con «Sin foto»,
// la ficha con la foto en la computadora y en el celular, la foto entera y lo que dice mientras sube.
// Las imágenes son las fotos de muestra de los diseños, servidas como las sirve el servidor.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Page, test } from '@playwright/test';
import { id, product, rows, signedIn } from './catalog-data.ts';

const samples = join(import.meta.dirname, '../../docs/design/common/photos');
// Una huella de 64 letras hexadecimales por foto.
const sha = (letter: string) => letter.repeat(64);
const pictures: Record<string, string> = {
  a: 'nails.webp',
  b: 'hammer.webp',
  c: 'pliers.webp',
  d: 'screws.webp',
  e: 'wall-plugs.webp',
};
const photo = (letter: string) => ({
  sha: sha(letter),
  thumb: sha(letter),
  width: 800,
  height: 800,
});

const withPhotos = [
  rows[0],
  { ...rows[1], photo: photo('a') },
  { ...rows[2], photo: photo('b') },
  { ...rows[3], photo: photo('c') },
  { ...rows[4], photo: photo('d') },
  { ...rows[5], photo: photo('e') },
];
const listed = (products: unknown[]) => ({
  json: { products, total: 3486, noPrice: 412, noPhoto: 1208, stepCents: 100_000, byCode: 0 },
});

// Después de `signedIn`: estas rutas van primero.
async function withPictures(page: Page) {
  await signedIn(page);
  await page.route('**/api/catalog/products?*', (route) =>
    route.fulfill(
      listed(new URL(route.request().url()).searchParams.has('noPhoto') ? [rows[0]] : withPhotos),
    ),
  );
  await page.route('**/api/catalog/products', (route) => route.fulfill(listed(withPhotos)));
  await page.route(`**/api/catalog/products/${id(3)}`, (route) =>
    route.fulfill({ json: { ...product, photo: photo('b') } }),
  );
  await page.route('**/api/catalog/photos/*', (route) => {
    const letter = route.request().url().slice(-1);
    return route.fulfill({
      body: readFileSync(join(samples, pictures[letter] as string)),
      headers: { 'Content-Type': 'image/webp', 'Content-Disposition': 'inline' },
    });
  });
}

const loaded = (page: Page, name: string) =>
  expect
    .poll(() =>
      page
        .getByRole('img', { name })
        .first()
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);

test('catalog-photo: la lista con las miniaturas y la ficha con la foto, en la computadora', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await withPictures(page);
  await page.goto(`/catalog/products/${id(3)}`);
  await expect(page.getByText('Ferretería Norte')).toBeVisible();
  await loaded(page, 'Foto de Martillo carpintero 27 mm');
  await loaded(page, 'Foto de Tarugo S8 con tope');
  await expect(page).toHaveScreenshot('catalog-photo-desktop.png');
});

test('catalog-photo: «Sin foto» deja los que no tienen, en la computadora', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await withPictures(page);
  await page.goto('/catalog');
  await page.getByRole('button', { name: 'Sin foto' }).click();
  await expect(page.getByRole('option')).toHaveCount(1);
  await expect(page).toHaveScreenshot('catalog-no-photo-desktop.png');
});

test('catalog-photo: la foto entera, en la computadora', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await withPictures(page);
  await page.goto(`/catalog/products/${id(3)}`);
  await page
    .getByRole('button', { name: 'Ver la foto de Martillo carpintero 27 mm entera' })
    .click();
  const enlarged = page.getByRole('dialog');
  await expect(enlarged).toBeVisible();
  await expect
    .poll(() =>
      enlarged
        .locator('img')
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  await expect(page).toHaveScreenshot('catalog-photo-enlarged-desktop.png');
});

test('catalog-photo: subiendo, con su avance, en la computadora', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await withPictures(page);
  // Le quitaron la foto recién: la ficha es más nueva que su renglón, y lo pone al día.
  const removed = { ...rows[3], photo: null, version: (rows[3]?.version ?? 0) + 1 };
  await page.route(`**/api/catalog/products/${id(4)}`, (route) =>
    route.fulfill({ json: { ...product, ...removed, sameBarcode: [] } }),
  );
  // La subida va por el 40 % y no termina: el pedido no sale, y el avance lo da la página.
  await page.addInitScript(() => {
    const send = XMLHttpRequest.prototype.send;
    const opened = new WeakMap<XMLHttpRequest, string>();
    const open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, ...args: unknown[]) {
      opened.set(this, String(args[1]));
      return (open as (...a: unknown[]) => void).apply(this, args);
    };
    XMLHttpRequest.prototype.send = function (this: XMLHttpRequest, body) {
      if (!opened.get(this)?.includes('/photo?')) return send.call(this, body);
      const progress = { lengthComputable: true, loaded: 40, total: 100 };
      setTimeout(() => this.upload.dispatchEvent(new ProgressEvent('progress', progress)), 0);
    };
  });
  await page.goto(`/catalog/products/${id(4)}`);
  await expect(page.getByRole('button', { name: /Elegir un archivo/ })).toBeEnabled();
  await page.locator('input[type=file]').first().setInputFiles(join(samples, 'pliers.webp'));
  await expect(page.getByText('Subiendo la foto… 40 %')).toBeVisible();
  await expect(page).toHaveScreenshot('catalog-photo-uploading-desktop.png');
});

test.describe('en el celular', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('catalog-photo: la lista con las miniaturas y la ficha con la foto', async ({ page }) => {
    await withPictures(page);
    await page.goto('/catalog');
    await loaded(page, 'Foto de Martillo carpintero 27 mm');
    await loaded(page, 'Foto de Tarugo S8 con tope');
    await expect(page).toHaveScreenshot('catalog-photo-list-phone.png');
    await page.getByRole('option', { name: /Martillo/ }).click();
    await expect(page.getByText('Ferretería Norte')).toBeVisible();
    await loaded(page, 'Foto de Martillo carpintero 27 mm');
    await expect(page).toHaveScreenshot('catalog-photo-product-phone.png');
  });
});
