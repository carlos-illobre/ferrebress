// Lo que mide la prueba del kit dentro de la página: el contraste de cada texto contra lo que tiene
// detrás (Zócalo 00 · R11.11) y los colores con significado ya resueltos por la paleta y el modo
// (00 · R11.10). Las funciones de la página se le cargan con `measuring` y se llaman por su nombre; cada
// color se lee pintándolo en un lienzo, así vale cualquier forma en que el navegador lo devuelva (rgb,
// color-mix, oklab).

export type Rgba = [number, number, number, number];
export type LowText = { text: string; ratio: number };

function readColor(css: string): Rgba {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const pen = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  pen.fillStyle = css;
  pen.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data as unknown as Rgba;
  return [r, g, b, a / 255];
}

function over(top: Rgba, below: Rgba): Rgba {
  const [r, g, b, a] = top;
  return [r * a + below[0] * (1 - a), g * a + below[1] * (1 - a), b * a + below[2] * (1 - a), 1];
}

// Lo que se pinta debajo del centro del texto: sus antepasados y también un hermano, como la píldora
// de la pestaña elegida. Solo se ve lo que está en la ventana: primero se lo trae.
function under(element: Element): Element[] {
  const text = [...element.childNodes].find((node) => node.nodeType === 3) as Text;
  element.scrollIntoView({ block: 'center', inline: 'center' });
  const range = document.createRange();
  range.selectNodeContents(text);
  const box = range.getBoundingClientRect();
  const stack = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2);
  const from = stack.indexOf(element);
  if (from >= 0) return stack.slice(from);
  const chain: Element[] = [];
  for (let at: Element | null = element; at; at = at.parentElement) chain.push(at);
  return chain;
}

// El color de lo que se ve detrás, del más alejado al más cercano, sobre blanco.
function behind(element: Element): Rgba {
  const layers: Rgba[] = [];
  for (const at of under(element)) {
    const color = readColor(getComputedStyle(at).backgroundColor);
    if (color[3] > 0) layers.push(color);
    if (color[3] >= 1) break;
  }
  return layers.reduceRight((seen, layer) => over(layer, seen), [255, 255, 255, 1] as Rgba);
}

function opacityOf(element: Element): number {
  let value = 1;
  for (let at: Element | null = element; at; at = at.parentElement)
    value *= Number(getComputedStyle(at).opacity);
  return value;
}

function contrast(one: Rgba, other: Rgba): number {
  const luminance = ([r, g, b]: Rgba) => {
    const linear = (c: number) =>
      c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4;
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  };
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a) as [
    number,
    number,
  ];
  return (light + 0.05) / (dark + 0.05);
}

// Los elementos con texto propio que se ven, salvo los de un botón apagado.
function textElements(): Element[] {
  return [...document.querySelectorAll('body *')].filter(
    (element) =>
      [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim()) &&
      element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
      !element.closest(':disabled, [aria-disabled="true"]'),
  );
}

// Los textos por debajo del mínimo.
function lowContrast(minimum: number): LowText[] {
  return textElements().flatMap((element) => {
    const ground = behind(element);
    const ink = readColor(getComputedStyle(element).color);
    const seen = over([ink[0], ink[1], ink[2], ink[3] * opacityOf(element)], ground);
    const ratio = Math.round(contrast(seen, ground) * 100) / 100;
    return ratio < minimum
      ? [{ text: (element.textContent ?? '').trim().slice(0, 40), ratio }]
      : [];
  });
}

// Cada variable de color, como la resolvió la paleta y el modo.
function tokenColors(names: string[]): Record<string, Rgba> {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    names.map((name) => [name, readColor(style.getPropertyValue(`--${name}`).trim())]),
  );
}

// Lo que se le carga a la página para medir, y cómo se lo llama.
export const measuring = [
  readColor,
  over,
  under,
  behind,
  opacityOf,
  contrast,
  textElements,
  lowContrast,
  tokenColors,
]
  .map(String)
  .join('\n');
export const callLowContrast = (minimum: number) => `lowContrast(${minimum})`;
export const callTokenColors = (names: string[]) => `tokenColors(${JSON.stringify(names)})`;

// La distancia entre dos colores en CIELAB (ΔE de 1976): cuánto se ven distintos a simple vista.
export function colorDistance(one: Rgba, other: Rgba): number {
  const lab = ([r, g, b]: Rgba) => {
    const linear = (c: number) =>
      c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4;
    const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
    const [x, y, z] = [
      (0.4124 * lr + 0.3576 * lg + 0.1805 * lb) / 0.95047,
      0.2126 * lr + 0.7152 * lg + 0.0722 * lb,
      (0.0193 * lr + 0.1192 * lg + 0.9505 * lb) / 1.08883,
    ].map((t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)) as [number, number, number];
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  const [a, b] = [lab(one), lab(other)];
  return Math.hypot(...a.map((value, index) => value - (b[index] as number)));
}
