// La foto con el celular (03, § 3; 07 · R8.12; diseño de 07b2b, § 11): en la computadora, «Sacar con el
// celular» en la ficha y la franja según cómo está el celular; en el celular, la hoja del pedido. Con
// la computadora y el celular vinculados en dos marcos de la misma página, el directo de mentira pasa
// el espejo de verdad de un marco al otro (device-link-fakes.ts): la hoja aparece sola, y la foto que
// se elige en el celular se achica en su navegador, viaja y la computadora la sube.
import { expect, type Frame, type Page, test } from '@playwright/test';
import { ana, id, now, signedIn } from './catalog-data.ts';
import { fakeWebRtc } from './device-link-fakes.ts';

const header = { 'X-Ferrebress': 'v=screens; e=testing', 'X-Ferrebress-Time': '0' };
const day = 24 * 3_600_000;
const pairing = (side: 'computer' | 'phone') => ({
  id: '0190a000-0000-7000-8000-0000000d1e01',
  side,
  other: { label: side === 'computer' ? 'Chrome en Android' : 'Chrome en Windows' },
  since: now.getTime() - 9 * day,
  lastMirrored: now.getTime(),
  expiresAt: now.getTime() + 30 * day,
  lastsDays: 30,
  paused: false,
});
const sideOf = (frame: string) => (frame === 'phone' ? 'phone' : 'computer');
// La oferta de la computadora, como la deja pasar el servidor: la responde el celular.
const offer = [
  'v=0',
  'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
  'c=IN IP4 0.0.0.0',
  'a=fingerprint:sha-256 AA:BB:CC',
  'a=candidate:1 1 udp 2122260223 captura.local 5000 typ host',
  '',
].join('\r\n');

test('photo-request: sin celular vinculado, la franja ofrece vincularlo, en la computadora', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await signedIn(page);
  await page.goto(`/catalog/products/${id(3)}`);
  await page.getByRole('button', { name: 'Sacar con el celular' }).click();
  const strip = page.getByRole('region', { name: 'Foto con el celular' });
  await expect(strip).toContainText('La foto se saca con la cámara del celular');
  await expect(page).toHaveScreenshot('photo-request-unlinked-desktop.png');
});

// Los dos marcos, del tamaño de cada dispositivo, uno al lado del otro.
const stage = (base: string) => `<!doctype html>
<html><body style="margin:0;display:flex;gap:0">
<iframe name="computer" src="${base}/catalog/products/${id(3)}" style="width:1366px;height:768px;border:0"></iframe>
<iframe name="phone" src="${base}/catalog" style="width:390px;height:844px;border:0"></iframe>
</body></html>`;
const frameOf = (page: Page, wanted: string) =>
  page.frames().find((frame) => frame.name() === wanted) as Frame;

// Los dos vinculados: cada marco es su dispositivo y el servidor del vínculo dice que sí a todo.
async function answerLink(page: Page) {
  // Cada marco es otro dispositivo: sin el candado del navegador, que los trataría como dos pestañas
  // del mismo, cada uno espeja.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'locks', { get: () => undefined });
    if (window.name === 'phone')
      Object.defineProperty(navigator, 'userAgentData', { get: () => ({ mobile: true }) });
  });
  await page.addInitScript(fakeWebRtc);
  await signedIn(page);
  const reply = (body: unknown) => ({ json: body, headers: header });
  await page.route('**/api/start', async (route) => {
    const start = await (await route.fetch()).json();
    const side = sideOf(route.request().frame().name());
    await route.fulfill(
      reply({ ...start, person: ana, parts: { ...start.parts, pairing: pairing(side) } }),
    );
  });
  await page.route('**/api/device-link/check*', (route) =>
    route.fulfill(reply({ pairing: pairing(sideOf(route.request().frame().name())), peer: 'ok' })),
  );
  for (const path of ['signal', 'report', 'relay', 'pause', 'resume', 'unpair'])
    await page.route(`**/api/device-link/${path}`, (route) => route.fulfill(reply({ ok: true })));
}

// Vinculados y conectados directo; lo que la computadora sube queda en `uploads`.
async function linked(page: Page, base: string) {
  await page.setViewportSize({ width: 1756, height: 844 });
  await answerLink(page);
  const uploads: Buffer[] = [];
  await page.route('**/photo?*', (route) => {
    uploads.push(route.request().postDataBuffer() as Buffer);
    return route.abort();
  });
  await page.route('**/photo-stage', (route) =>
    route.fulfill({ contentType: 'text/html', body: stage(base) }),
  );
  await page.goto('/photo-stage');
  // Se encuentran por el servidor y se conectan directo.
  const attempt = '0a1b2c3d';
  const push = (data: unknown) =>
    page.request.get(
      `/__push?topic=device-link.pairing&data=${encodeURIComponent(JSON.stringify(data))}`,
    );
  const computer = frameOf(page, 'computer');
  const phone = frameOf(page, 'phone');
  await expect(computer.getByRole('button', { name: 'Sacar con el celular' })).toBeEnabled();
  const pill = phone.locator('.link-pill').filter({ visible: true }).first();
  await expect(computer.locator('.link-indicator')).toContainText('Esperando');
  await expect(pill).toContainText('Esperando');
  await push({ present: true, attempt });
  await push({ signal: { attempt, kind: 'offer', sdp: offer } });
  await expect(computer.locator('.link-indicator')).toContainText('Directo');
  // El espejo anda: el celular sigue a la computadora hasta la ficha.
  await expect(phone.getByRole('heading', { name: 'Martillo carpintero 27 mm' })).toBeVisible();
  return { computer, phone, uploads };
}

// Una foto grande, de 3000 × 2000, hecha en el navegador, con un EXIF que dice dónde se sacó.
const exif = Buffer.concat([
  Buffer.from([0xff, 0xe1, 0x00, 0x1b]),
  Buffer.from('Exif\0\0GPS -34.6037 -58.38', 'latin1'),
]);
const withExif = (jpeg: Buffer) => Buffer.concat([jpeg.subarray(0, 2), exif, jpeg.subarray(2)]);

const bigPhoto = (page: Page) =>
  page.evaluate(async () => {
    const canvas = new OffscreenCanvas(3000, 2000);
    const paint = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
    paint.fillStyle = '#c84';
    paint.fillRect(0, 0, 3000, 2000);
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
    return [...new Uint8Array(await blob.arrayBuffer())];
  });

// El ancho y el alto de unos bytes de imagen, leídos por el navegador.
const sizeOf = (page: Page, bytes: Buffer) =>
  page.evaluate(
    async (data) => {
      const image = await createImageBitmap(new Blob([new Uint8Array(data)]));
      return [image.width, image.height];
    },
    [...bytes],
  );

test('photo-request: la computadora pide, el celular muestra la hoja y la foto llega achicada', async ({
  page,
  baseURL,
}) => {
  const { computer, phone, uploads } = await linked(page, baseURL as string);
  await computer.getByRole('button', { name: 'Sacar con el celular' }).click();
  const strip = computer.getByRole('region', { name: 'Foto con el celular' });
  await expect(strip).toContainText('Esperando la foto del celular…');
  const sheet = phone.getByRole('dialog', {
    name: 'La computadora quiere una foto de Martillo carpintero 27 mm',
  });
  await expect(sheet).toBeVisible();
  // Lo que manda el servidor por minuto depende del espejo de verdad: no sale igual dos veces.
  const mask = ['computer', 'phone'].map((name) =>
    page.frameLocator(`iframe[name=${name}]`).locator('.link-rate, .link-pill b'),
  );
  await expect(page.locator('iframe[name=computer]')).toHaveScreenshot(
    'photo-request-waiting-desktop.png',
    { mask },
  );
  await expect(page.locator('iframe[name=phone]')).toHaveScreenshot(
    'photo-request-sheet-phone.png',
    { mask },
  );
  // Con la franja, la ficha deja lugar abajo: corrida hasta el final, lo último queda arriba de ella.
  await computer.locator('.product').evaluate((product) => {
    product.scrollTop = product.scrollHeight;
  });
  await expect(page.locator('iframe[name=computer]')).toHaveScreenshot(
    'photo-request-waiting-scrolled-desktop.png',
    { mask },
  );
  // Elegida de la galería: el celular la achica a 1200 de lado y la computadora la sube.
  const buffer = withExif(Buffer.from(await bigPhoto(page)));
  await sheet
    .locator('input[type=file]')
    .nth(1)
    .setInputFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer });
  await expect.poll(() => uploads.length, { timeout: 15_000 }).toBe(1);
  expect(await sizeOf(page, uploads[0] as Buffer)).toEqual([1200, 800]);
  // Sale sin EXIF: dónde se sacó no viaja (diseño de 07b2b, § 9).
  expect(buffer.includes('Exif')).toBe(true);
  expect((uploads[0] as Buffer).includes('Exif')).toBe(false);
  expect((uploads[0] as Buffer).includes('GPS')).toBe(false);
  await expect(sheet).toBeHidden();
});
