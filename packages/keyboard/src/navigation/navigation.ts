// La capa de la navegación con el teclado: las flechas, Enter, Esc, / y las páginas, con las mismas
// reglas en toda la aplicación. Las pantallas no escuchan
// teclas, solo marcan en su HTML qué se puede recorrer, y esta capa lo hace andar:
//   data-layer   una capa (la pantalla, o lo que se abre encima): solo vale la de más arriba
//   data-mark    lo que recorren las flechas y activa Enter; → abre lo que tiene
//                aria-expanded, como Más, y ← cierra lo que se abrió encima
//   data-close   lo que hace Esc en esa capa
//   data-region  lo que no es una capa, como una franja que no tapa la pantalla: con el foco adentro,
//                Esc toca su data-close
//   data-arrows  una capa que recorre pasos: ← y → tocan sus botones data-arrow="previous" y
//                "next", salvo con el cursor en una caja con texto (el manual)
//   data-slash   la caja a la que lleva / (también desde una caja de solo números); data-clear, la
//                que Esc vacía antes de cerrar nada
//   aria-controls una caja con su lista (un buscador): ↑ ↓ eligen sin salir de la caja (boxes.ts)
//   data-page    los botones de una lista por páginas: RePág toca "previous" y AvPág, "next"
//   data-letters una región con letras propias, como el menú: con la marca adentro, la letra sola
//                toca su botón data-key; una combinación (toMenu, Alt+0) lleva la marca ahí, a lo
//                que tiene aria-current
//   data-tabs    las pestañas de la parte: con el menú, reparten las flechas por zonas (zones.ts)
//   data-dots    el botón que abre «Otras cosas»; data-card, una ficha. Otra combinación (toDots,
//                Alt+.) abre el del renglón marcado, si no el de la ficha y si no el de la pantalla
//                (dots.ts)
// La marca y su evento están en marks.ts. En el celular no hay atajos ni marca.
import { layers, lettersOf, topLayer, visible } from '../layers.ts';
import { comboOf } from '../shortcuts/combo.ts';
import {
  comboboxArrow,
  enterInBox,
  escapeInForm,
  isTextBox,
  numbersOnly,
  roving,
  space,
  watchAutofocus,
} from './boxes.ts';
import { dotsOpener } from './dots.ts';
import { mark, marked, marks, unmark } from './marks.ts';
import { menuHome, zonedArrow } from './zones.ts';

const somethingOnTop = () => layers().length > 1;

// Lo de encima se abrió con el cursor abajo, en una caja (Alt + . desde el buscador): las teclas son de
// lo de encima, no de la caja.
const beneath = (event: KeyboardEvent) =>
  isTextBox(event.target) && somethingOnTop() && !topLayer().contains(event.target);

// Adónde vuelve la marca al cerrar la capa de arriba que se abrió con el teclado.
let opener: HTMLElement | undefined;

function move(step: 1 | -1): void {
  const items = marks(topLayer());
  if (items.length === 0) return;
  const current = marked();
  const index =
    current && items.includes(current) ? items.indexOf(current) + step : step === 1 ? 0 : -1;
  mark(items.at(Math.min(index, items.length - 1)));
}

// `back`: adónde vuelve la marca al cerrar lo que se abre; si no, a lo que lo abrió.
function open(element: HTMLElement, back: HTMLElement | null = element): void {
  opener = back ?? undefined;
  element.click();
  // La capa nueva se dibuja después del clic: recién ahí se marca lo primero de adentro.
  setTimeout(() => mark(marks(topLayer())[0]));
}

function closeTop(): void {
  const wasMarkedInside = topLayer().contains(marked());
  topLayer().querySelector<HTMLElement>('[data-close]')?.click();
  const back = opener?.isConnected ? opener : undefined;
  opener = undefined;
  if (wasMarkedInside) setTimeout(() => mark(back));
}

// En una caja con texto, ← y → mueven el cursor salvo en el principio o el final.
function caretKeepsArrow(event: KeyboardEvent): boolean {
  const target = event.target as HTMLInputElement;
  if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') return false;
  if (event.key === 'ArrowLeft') return Number(target.selectionStart) > 0;
  if (event.key === 'ArrowRight') return Number(target.selectionEnd) < target.value.length;
  return false;
}

const steps: Record<string, 1 | -1> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

function arrow(event: KeyboardEvent): void {
  const current = marked();
  if (event.key === 'ArrowRight' && current?.getAttribute('aria-expanded') === 'false')
    open(current);
  else if (event.key === 'ArrowLeft' && somethingOnTop()) closeTop();
  else move(steps[event.key] as 1 | -1);
  event.preventDefault();
}

const sideways: Record<string, string> = { ArrowLeft: 'previous', ArrowRight: 'next' };
const pages: Record<string, string> = { PageUp: 'previous', PageDown: 'next' };

// ← y → en una capa que recorre pasos: con texto en la caja son del cursor; si no, pasan de paso.
function layerArrow(event: KeyboardEvent): boolean {
  const direction = sideways[event.key];
  if (!direction || !topLayer().hasAttribute('data-arrows')) return false;
  if (isTextBox(event.target) && event.target.value !== '') return true;
  topLayer().querySelector<HTMLElement>(`[data-arrow="${direction}"]`)?.click();
  event.preventDefault();
  return true;
}

function slash(event: KeyboardEvent): void {
  const box = topLayer().querySelector<HTMLElement>('[data-slash]');
  if (!box || (isTextBox(event.target) && !numbersOnly(event.target))) return;
  event.preventDefault();
  box.focus();
}

// Esc en una caja data-clear con texto la vacía, y avisa como si se hubiera borrado.
function clearBox(event: KeyboardEvent): boolean {
  const box = event.target;
  if (!isTextBox(box) || !box.hasAttribute('data-clear') || box.value === '') return false;
  box.value = '';
  box.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}

// Con el foco en una región que no es capa, Esc toca lo que la cierra.
function closeRegion(event: KeyboardEvent): boolean {
  const region = (event.target as Partial<Element>).closest?.('[data-region]');
  const close = region?.querySelector<HTMLElement>('[data-close]');
  if (!close) return false;
  close.click();
  return true;
}

function onEscape(event: KeyboardEvent): void {
  if (clearBox(event) || escapeInForm(event) || closeRegion(event)) return;
  if (somethingOnTop()) closeTop();
  else unmark();
}

const onArrow = (event: KeyboardEvent) => {
  if (comboboxArrow(event)) return;
  if (sideways[event.key] && roving(event)) return;
  if (layerArrow(event) || zonedArrow(event, caretKeepsArrow)) return;
  if (!caretKeepsArrow(event)) arrow(event);
};

// Enter: lo marcado; si no hay nada marcado y el cursor está en una caja, lo de la caja.
function onEnter(event: KeyboardEvent): void {
  const current = marked();
  if (current) current.click();
  else enterInBox(event);
}

const onPage = (event: KeyboardEvent) =>
  topLayer().querySelector<HTMLElement>(`[data-page="${pages[event.key]}"]`)?.click();

// La región con letras propias donde está la marca, o el cursor en una casilla (un botón tocado con
// el mouse no cuenta: si no, una letra cualquiera abriría algo), o la capa de arriba si es una.
function lettersHere(event: KeyboardEvent): Element | undefined {
  const top = topLayer();
  if (top.hasAttribute('data-letters')) return top;
  const box = event.target instanceof HTMLInputElement && event.target;
  const here = [marked(), box].find((one) => one && top.contains(one));
  return here ? lettersOf(here) : undefined;
}

// Una letra o un número sin Alt en una región con letras propias: toca su botón.
function letter(event: KeyboardEvent): boolean {
  const region = lettersHere(event);
  const key = /^(Key|Digit)(.)$/.exec(event.code)?.[2]?.toLowerCase();
  // Escribiendo en una caja, las letras son del texto, salvo que la caja quedó abajo de lo abierto.
  const typing = isTextBox(event.target) && !beneath(event);
  if (!region || !key || event.ctrlKey || event.metaKey || typing) return false;
  const button = [
    ...region.querySelectorAll<HTMLElement>(`[data-key="${key}"]:not([disabled])`),
  ].find(visible);
  if (!button) return false;
  event.preventDefault();
  // Como Enter: la marca queda donde estaba, y lo que abre algo encima marca lo primero de adentro.
  if (button.getAttribute('aria-expanded') === 'false') open(button);
  else button.click();
  return true;
}

// Lleva la marca a la primera región con letras propias de la capa de arriba (el menú): a lo que
// está abierto (aria-current) o, si no hay, a lo primero.
// Desde una caja, el cursor sale de ella: si no, las letras serían del texto y no del menú.
function toLetters(event: KeyboardEvent): void {
  const region = topLayer().querySelector('[data-letters]');
  if (!region) return;
  event.preventDefault();
  if (isTextBox(event.target)) event.target.blur();
  mark(menuHome(region));
}

// Abre «Otras cosas» con la primera opción marcada (21 · R2.8, R2.9); al cerrarlo, la marca vuelve a
// donde estaba. Aunque el cursor esté en una caja: no escribe nada en ella.
function toDots(event: KeyboardEvent): void {
  const button = dotsOpener();
  if (!button) return;
  event.preventDefault();
  open(button, marked());
}

// Con lo de encima abierto desde una caja de abajo: Esc lo cierra, Enter toca lo marcado y las flechas
// lo recorren.
const overTop: Record<string, (event: KeyboardEvent) => void> = {
  Escape: closeTop,
  Enter: onEnter,
  ...Object.fromEntries(Object.keys(steps).map((key) => [key, arrow])),
};

// Lo que hace cada tecla sin Alt; las demás no hacen nada.
const actions: Record<string, (event: KeyboardEvent) => void> = {
  ...Object.fromEntries(Object.keys(steps).map((key) => [key, onArrow])),
  ...Object.fromEntries(Object.keys(pages).map((key) => [key, onPage])),
  Enter: onEnter,
  ' ': space,
  Escape: onEscape,
  '/': slash,
};

// Lo que hace cada tecla: las combinaciones de la navegación, las letras y las demás sin Alt.
function keyDown(event: KeyboardEvent, combos: Record<string, (event: KeyboardEvent) => void>) {
  const combo = combos[comboOf(event)];
  if (combo) return combo(event);
  if (event.altKey || letter(event)) return;
  const over = beneath(event) && overTop[event.key];
  (over || actions[event.key])?.(event);
}

// Prende la navegación; devuelve cómo apagarla. Sin teclado físico (un celular), no hace nada.
// `toMenu`: la combinación que lleva la marca al menú («Alt+0»); `toDots`, la que abre «Otras cosas»
// («Alt+.»); sin ellas, no hay.
export function startNavigation({
  touchOnly = false,
  toMenu,
  toDots: dots,
}: { touchOnly?: boolean; toMenu?: string; toDots?: string } = {}): () => void {
  if (touchOnly) return () => {};
  const combos = {
    ...(toMenu && { [toMenu]: toLetters }),
    ...(dots && { [dots]: toDots }),
  };
  const onKeyDown = (event: KeyboardEvent) => {
    // Una tecla que ya usó un atajo (o una pantalla que se queda con las flechas) no navega.
    if (!event.defaultPrevented) keyDown(event, combos);
  };
  const listeners: [string, EventListener][] = [
    ['keydown', onKeyDown as EventListener],
    ['mousemove', unmark],
  ];
  for (const [type, listener] of listeners) addEventListener(type, listener);
  const stopWatching = watchAutofocus();
  return () => {
    for (const [type, listener] of listeners) removeEventListener(type, listener);
    stopWatching();
  };
}
