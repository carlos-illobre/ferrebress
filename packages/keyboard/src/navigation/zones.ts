// Las flechas en la pantalla de abajo, por zonas (21 · R2.2, R2.3): el menú (la primera región con
// letras propias), las pestañas de la parte (data-tabs: sus [role=tab] o, si el diseño muestra las vistas
// como cajones u objetos, sus data-mark) y lo demás, los renglones de la pantalla.
//   menú        ↑ ↓ recorren sus opciones; → pasa a las pestañas
//   pestañas    ← → las recorren y ← desde la primera pasa al menú; ↓ baja a los renglones
//   renglones   ↑ ↓ los recorren; ← → salen al menú del costado
//   sin marca, o con el cursor en una caja: ↑ ↓ van a los renglones (la marca se mueve y el cursor
//               sigue en la caja); ← → a las pestañas, o al menú si no hay; con la marca en una fila de
//               una grilla o una tabla, al menú
// Con el cursor en una caja, ← y → mueven el cursor dentro del texto salvo al principio o al final.
// Con algo abierto encima, o en una página sin menú ni pestañas, no hay zonas: las flechas recorren lo
// marcable en orden (navigation.ts).
import { layers, topLayer, visible } from '../layers.ts';
import { isTextBox } from './boxes.ts';
import { mark, marked, marks } from './marks.ts';

type Zones = { top: Element; menu: Element | null; tabs: Element | null };
type Where = 'menu' | 'tabs' | 'rows' | 'free';
type Target = (zones: Zones, current: HTMLElement) => HTMLElement | undefined;

const inside = (zone: Element | null, element: Element | null) =>
  Boolean(zone && element && zone.contains(element));

const tabsOf = ({ tabs }: Zones) =>
  tabs
    ? [...tabs.querySelectorAll<HTMLElement>('[role="tab"], [data-mark]')].filter(
        (one) => !one.hasAttribute('disabled') && visible(one),
      )
    : [];

const rowsOf = (zones: Zones) =>
  marks(zones.top).filter((one) => !inside(zones.menu, one) && !inside(zones.tabs, one));

// Lo de al lado en una lista; nada si se pasa del principio o del final.
const beside = (items: HTMLElement[], current: HTMLElement, step: 1 | -1) =>
  items[items.indexOf(current) + step];

// En el menú, lo que está abierto (aria-current) o lo primero.
export const menuHome = (menu: Element | null) =>
  menu
    ? (menu.querySelector<HTMLElement>('[data-mark][aria-current]') ?? marks(menu)[0])
    : undefined;

const tabsHome: Target = (zones) => {
  const tabs = tabsOf(zones);
  return tabs.find((one) => one.matches('[aria-selected="true"], [aria-current]')) ?? tabs[0];
};

const toMenu: Target = (zones) => menuHome(zones.menu);
const outward: Target = (zones, current) => tabsHome(zones, current) ?? toMenu(zones, current);
const stay: Target = () => undefined;

// ↑ ↓ por los renglones; sin renglones, por todo lo marcable, como en una página sin zonas.
const rowStep =
  (step: 1 | -1): Target =>
  (zones, current) => {
    const rows = rowsOf(zones);
    const items = rows.length > 0 ? rows : marks(zones.top);
    if (items.includes(current)) return beside(items, current, step);
    return step === 1 ? items[0] : items.at(-1);
  };

const menuStep =
  (step: 1 | -1): Target =>
  (zones, current) =>
    beside(marks(zones.menu as Element), current, step);

const moves: Record<Where, Record<string, Target>> = {
  menu: { ArrowUp: menuStep(-1), ArrowDown: menuStep(1), ArrowLeft: stay, ArrowRight: tabsHome },
  tabs: {
    ArrowLeft: (zones, current) => beside(tabsOf(zones), current, -1) ?? toMenu(zones, current),
    ArrowRight: (zones, current) => beside(tabsOf(zones), current, 1),
    ArrowDown: (zones) => rowsOf(zones)[0],
    ArrowUp: stay,
  },
  rows: { ArrowUp: rowStep(-1), ArrowDown: rowStep(1), ArrowLeft: toMenu, ArrowRight: toMenu },
  free: { ArrowUp: rowStep(-1), ArrowDown: rowStep(1), ArrowLeft: outward, ArrowRight: outward },
};

function zones(): Zones | undefined {
  if (layers().length > 1) return undefined;
  const top = topLayer();
  const found = { top, menu: top.querySelector('[data-letters]'), tabs: top.querySelector('[data-tabs]') };
  return found.menu || found.tabs ? found : undefined;
}

function whereIs(found: Zones, current: HTMLElement | null, target: EventTarget | null): Where {
  if (inside(found.menu, current)) return 'menu';
  if (inside(found.tabs, current)) return 'tabs';
  if (!current) return 'free';
  // Desde una caja, ← → van a las pestañas, salvo con la marca en una fila de una grilla (R2.3).
  return isTextBox(target) && !current.closest('table, [role="grid"]') ? 'free' : 'rows';
}

// Mueve la marca por zonas; avisa si la flecha fue suya. `caretKeeps`: si la flecha mueve el cursor
// dentro del texto (entonces es del texto, y la marca no se mueve). Lo que abre algo (aria-expanded,
// como Más) sigue siendo de la navegación de siempre.
export function zonedArrow(event: KeyboardEvent, caretKeeps: (event: KeyboardEvent) => boolean) {
  const found = zones();
  if (!found) return false;
  const current = marked();
  const where = whereIs(found, current, event.target);
  if ((where === 'free' || where === 'rows') && caretKeeps(event)) return true;
  if (event.key === 'ArrowRight' && current?.getAttribute('aria-expanded') === 'false') return false;
  event.preventDefault();
  const next = (moves[where][event.key] as Target)(found, current as HTMLElement);
  if (next && next !== current) mark(next);
  return true;
}
