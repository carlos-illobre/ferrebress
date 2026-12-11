// El conductor del teclado en el marco de la 1.5 (ADR-019; 21 · R2): abre el marco con una pantalla de
// prueba armada con las piezas de la 1.5 (una caja principal, sus renglones con «Otras cosas», una
// ficha, la tabla de una grilla y una hoja), aprieta teclas como la persona y sabe dónde está la marca,
// qué letras se ven y qué está abierto. Las pruebas de los escenarios no tocan el HTML.
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, screen, within } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { type Mock, vi } from 'vitest';
import { groupActions } from '../../../modules/frame/model.ts';
import { useScreen } from '../../../platform/screens.ts';
import { part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { Dots } from '../ui/dots/Dots.tsx';
import { FlipCard } from '../ui/dots/FlipCard.tsx';
import { Sheet } from '../ui/sheet/Sheet.tsx';
import { frameKit, openFrame } from './kit.tsx';

const who: Person = {
  userId: '0190a000-0000-7000-8000-000000000301',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};

// Lo que hace cada botón de la pantalla de prueba, para ver qué se tocó.
export type Done = {
  primary: Mock;
  opened: Mock;
  rowAction: Mock;
  cardAction: Mock;
  screenAction: Mock;
  margins: Mock;
};

// `card`: la pantalla tiene una ficha con dorso; `grid`: los renglones son las filas de una tabla.
export type Shape = { card?: boolean; grid?: boolean };

const named = (label: string, run: () => void) => groupActions([{ id: label, label, run }]);

function Rows({ done, grid }: { done: Done; grid: boolean }) {
  const rows = ['Tornillo', 'Tuerca'].map((name, index) => ({ name, index }));
  const dots = groupActions([
    { id: 'refresh', label: 'Actualizar', run: () => done.rowAction('Actualizar') },
    { id: 'remove', label: 'Borrar', run: () => done.rowAction('Borrar') },
  ]);
  if (grid)
    return (
      <table aria-label="Productos">
        <tbody>
          {rows.map(({ name }) => (
            <tr key={name} aria-label={name} data-mark="">
              <td>{name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <ul aria-label="Productos">
      {rows.map(({ name, index }) => (
        // biome-ignore lint/a11y/useKeyWithClickEvents: Enter sobre el renglón lo maneja la navegación del teclado (ADR-019), no la vista.
        <li key={name} aria-label={name} data-mark="" onClick={() => done.opened(name)}>
          {name}
          {index === 0 && <Dots label="Otras cosas" groups={dots} />}
        </li>
      ))}
    </ul>
  );
}

function Fixture({ done, shape }: { done: Done; shape: Shape }) {
  const [sheet, setSheet] = useState(false); // vista: la hoja abierta
  const close = () => setSheet(false);
  useScreen('keyboard-fixture', done);
  return (
    <section aria-label="Pantalla de prueba">
      <input type="search" aria-label="Buscar" data-autofocus="" />
      <button type="button" data-default="" onClick={() => done.primary()}>
        Nueva venta
      </button>
      {/* Su tecla, Alt M, la pone la prueba con un atajo de la pantalla. */}
      <button type="button">Márgenes</button>
      <button type="button" onClick={() => setSheet(true)}>
        Abrir la hoja
      </button>
      <Dots
        label="Otras cosas de la pantalla"
        groups={named('Bajar la planilla', () => done.screenAction())}
      />
      {shape.card && (
        <FlipCard
          label="Otras cosas de la ficha"
          groups={named('Ver el historial', () => done.cardAction())}
        >
          <h3>Martillo</h3>
        </FlipCard>
      )}
      <Rows done={done} grid={shape.grid ?? false} />
      {sheet && (
        <Sheet title="La hoja" onClose={close}>
          <button type="button" data-close="" onClick={close}>
            Cerrar
          </button>
        </Sheet>
      )}
    </section>
  );
}

// Abre el marco en Vender, con la pantalla de prueba en su primera pestaña, y espera a que baje.
export async function openKeyboardFrame(shape: Shape = {}): Promise<Done> {
  const done: Done = {
    primary: vi.fn(),
    opened: vi.fn(),
    rowAction: vi.fn(),
    cardAction: vi.fn(),
    screenAction: vi.fn(),
    margins: vi.fn(),
  };
  const sell = {
    ...tab('sell', 'Vender'),
    lazy: async () => () => <Fixture done={done} shape={shape} />,
  };
  openFrame({
    who,
    path: '/sell',
    more: [],
    parts: [
      part('sell', 'Vender', [
        sell,
        tab('salesToday', 'Ventas del día'),
        tab('quotes', 'Presupuestos'),
      ]),
      part('catalog', 'Catálogo', [tab('products', 'Productos'), tab('priceLists', 'Listas')]),
    ],
  });
  await frameKit.settle();
  await frameKit.settle();
  return done;
}

const box = () => screen.getByRole('searchbox', { name: 'Buscar' }) as HTMLInputElement;
const marked = () => document.querySelector<HTMLElement>('.marked');
const nameOf = (element: HTMLElement) =>
  element.getAttribute('aria-label') ?? (element.textContent as string).trim();
// Lo que se abre después de una tecla (una capa, la marca adentro) se dibuja en la vuelta siguiente.
const after = () => act(() => new Promise((resolve) => setTimeout(resolve)));

export const keys = {
  // Una tecla apretada donde está el cursor, como la persona.
  press: async (key: string, more: KeyboardEventInit = {}) => {
    act(() => {
      fireEvent.keyDown(document.activeElement as Element, { key, ...more });
    });
    await after();
  },
  alt: (key: string, code: string) => keys.press(key, { altKey: true, code }),
  letter: (key: string) => keys.press(key, { code: `Key${key.toUpperCase()}` }),
  // Escribe en la caja principal y deja el cursor en `caret` (por defecto, al final).
  type: (text: string, caret = text.length) => {
    fireEvent.input(box(), { target: { value: text } });
    box().setSelectionRange(caret, caret);
  },
  box,
  boxText: () => box().value,
  cursorInBox: () => document.activeElement === box(),
  // El nombre de lo marcado, o nada.
  marked: () => {
    const one = marked();
    return one ? nameOf(one) : undefined;
  },
  markedIsTab: () => marked()?.getAttribute('role') === 'tab',
  markedInMenu: () => Boolean(marked() && frameKit.menu().contains(marked())),
  // Las letras que se ven: las del menú o lo abierto donde está la marca (mark.css).
  lettersShown: () => {
    const region = marked()?.closest('[data-letters]');
    return region
      ? [...region.querySelectorAll('.menu-key')].map((key) => key.getAttribute('data-letter'))
      : [];
  },
  moveMouse: () => fireEvent.mouseMove(document),
  openSheet: () => fireEvent.click(screen.getByRole('button', { name: 'Abrir la hoja' })),
  sheetOpen: () => screen.queryByRole('dialog', { name: 'La hoja' }) !== null,
  // «Otras cosas» abierto: su nombre y sus opciones, o nada.
  dotsOpen: () => screen.queryByRole('menu')?.getAttribute('aria-label') ?? undefined,
  dotsOptions: () =>
    within(screen.getByRole('menu'))
      .getAllByRole('menuitem')
      .map((one) => one.textContent),
  cardFront: () => screen.queryByRole('heading', { name: 'Martillo' }) !== null,
  moreOpen: () => screen.queryByRole('menu', { name: 'Más' }) !== null,
};
