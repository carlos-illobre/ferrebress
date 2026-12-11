// El kit de la 1.5 en un navegador de verdad (frame.md § 7.10, tarea 9): la página de prueba del kit,
// medida en las cuatro paletas y los dos modos (todo texto 4,5:1 o más, cada color con significado lejos
// de los otros y de la acción, lo impreso neutro), y la captura de cada pieza en claro y oscuro, en la
// computadora y el celular (T172), con el importe sensible con el ojo abierto y cerrado.
import { expect, type Page, test } from '@playwright/test';
import {
  callLowContrast,
  callTokenColors,
  colorDistance,
  type LowText,
  measuring,
  type Rgba,
} from './kit-measure.ts';

const palettes = ['lavender', 'clay', 'steel', 'forest'] as const;
const modes = ['light', 'dark'] as const;
const devices = { desktop: { width: 1366, height: 768 }, phone: { width: 390, height: 844 } };

// Zócalo 00 · R11.11: el mínimo de todo texto, salvo el de un botón apagado.
const minimumContrast = 4.5;
// La distancia de color mínima entre dos colores con significado, y con la acción (00 · R11.10). Las
// reglas no dan un número: es el ΔE de 1976 desde el que dos colores se toman por distintos de un
// vistazo, no solo uno al lado del otro.
const minimumDistance = 20;
const paymentMethods = ['cash', 'transfer', 'card', 'account'];
const signals = ['success', 'urgent', 'error'];

type Open = { palette?: string; theme?: string; eye?: string; layer?: string };

// Quieta, como con las animaciones apagadas: se mide y se captura cada cosa en reposo.

async function openKit(page: Page, asked: Open, device: keyof typeof devices = 'desktop') {
  await page.setViewportSize(devices[device]);
  await page.goto(`/kit.html?${new URLSearchParams({ motion: 'off', ...asked })}`);
  await expect(page.getByRole('main', { name: 'El kit de la 1.5' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: measuring });
  // Con la carga de todas las pruebas juntas, una transición podía estar a mitad de camino al medir.
  await page.addStyleTag({ content: '*, ::before, ::after { transition: none !important; }' });
}

const colorsOf = (page: Page, names: string[]) =>
  page.evaluate<Record<string, Rgba>>(callTokenColors(names));

const farApart = (colors: Record<string, Rgba>, names: string[]) =>
  names.flatMap((name, index) =>
    names
      .slice(index + 1)
      .map((other) => ({
        pair: `${name} · ${other}`,
        distance: Math.round(colorDistance(colors[name] as Rgba, colors[other] as Rgba)),
      }))
      .filter(({ distance }) => distance < minimumDistance),
  );

for (const palette of palettes)
  for (const mode of modes) {
    test(`00 · E75, E85; Zócalo 00 · E75, E85: con ${palette} en ${mode}, todo texto se lee y cada color con significado se distingue`, async ({
      page,
    }) => {
      for (const device of ['desktop', 'phone'] as const) {
        await openKit(page, { palette, theme: mode }, device);
        expect(await page.evaluate<LowText[]>(callLowContrast(minimumContrast)), device).toEqual(
          [],
        );
      }
      const colors = await colorsOf(page, [...paymentMethods, ...signals, 'action']);
      expect(farApart(colors, [...paymentMethods, 'action']), 'medios de pago').toEqual([]);
      expect(farApart(colors, [...signals, 'action']), 'señales').toEqual([]);
    });
  }

test('Zócalo 00 · E83, E86: en oscuro y con otra paleta, lo impreso sale en claro y con los mismos neutros que Lavanda', async ({
  page,
}) => {
  const printed = async (asked: Open) => {
    await openKit(page, asked);
    await page.emulateMedia({ media: 'print' });
    const colors = await colorsOf(page, [
      'background',
      'surface',
      'ink',
      'text-2',
      'action',
      ...paymentMethods,
      ...signals,
    ]);
    await page.emulateMedia({ media: 'screen' });
    return colors;
  };
  const lavenderLight = await printed({});
  expect(lavenderLight.background).toEqual([255, 255, 255, 1]);
  expect(await printed({ theme: 'dark' })).toEqual(lavenderLight);
  for (const palette of palettes.slice(1))
    expect(await printed({ palette, theme: 'dark' }), palette).toEqual(lavenderLight);
});

const parts = {
  charge: 'Cobrar',
  signals: 'Señales',
  grounds: 'Fondos',
  buttons: 'Botones y teclas',
  help: 'Ayuda y desplegable',
  choices: 'Pestañas y elecciones',
  rows: 'Filas',
  search: 'Buscar y dividir',
  amounts: 'Importes',
  waits: 'Esperas',
  icons: 'Íconos',
};

for (const device of ['desktop', 'phone'] as const)
  for (const mode of modes) {
    test(`T172: cada pieza del kit en ${mode}, en ${device === 'desktop' ? 'la computadora' : 'el celular'}`, async ({
      page,
    }) => {
      await openKit(page, { theme: mode }, device);
      for (const [id, name] of Object.entries(parts))
        await expect(page.getByRole('region', { name, exact: true })).toHaveScreenshot(
          `kit-${id}-${mode}-${device}.png`,
        );
    });

    test(`Zócalo 00 · E99: con el ojo cerrado, el importe sensible es «$ ••••» y los demás siguen a la vista, en ${mode}, ${device}`, async ({
      page,
    }) => {
      await openKit(page, { theme: mode, eye: 'hidden' }, device);
      const amounts = page.getByRole('region', { name: 'Importes', exact: true });
      await expect(amounts).toHaveScreenshot(`kit-amounts-eye-closed-${mode}-${device}.png`);
      // biome-ignore lint/performance/useDomNodeTextContent: innerText deja afuera lo que el ojo esconde
      const seen = await amounts.innerText();
      expect(seen).toContain('$ ••••');
      expect(seen).toContain('12.500');
      expect(seen).not.toContain('8.300');
    });

    for (const layer of ['sheet', 'dialog', 'toast'])
      test(`T172: ${layer} encima, en ${mode}, ${device}`, async ({ page }) => {
        await openKit(page, { theme: mode, layer }, device);
        await expect(page).toHaveScreenshot(`kit-${layer}-${mode}-${device}.png`);
      });
  }
