import nodeConsole from 'node:console';
import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../../testing/media.ts';
import { type Look, Showcase } from './Showcase.tsx';
import { type ShowcasePiece, sections } from './sections.ts';

const mockup = '/__mockup/';
const light: Look = { theme: 'light', palette: 'lavender' };

// El navegador de las pruebas no carga páginas en un marco y lo dice en cada uno por la consola de Node.
beforeEach(() => {
  vi.spyOn(nodeConsole, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const frameOf = (name: string) => screen.getByTitle(`La maqueta: ${name}`) as HTMLIFrameElement;

// La maqueta, ya cargada en su marco (el navegador de las pruebas no carga páginas en un marco).
function loaded(frame: HTMLIFrameElement, body: string) {
  const page = document.implementation.createHTMLDocument('maqueta');
  page.body.innerHTML = body;
  Object.defineProperty(frame, 'contentDocument', { value: page });
  Object.defineProperty(frame, 'contentWindow', { value: { scrollTo: vi.fn(), scrollY: 0 } });
  fireEvent.load(frame);
  return frame.contentWindow as unknown as { scrollTo: ReturnType<typeof vi.fn> };
}

describe('la página de muestra de la biblioteca de la 1.5 (diseño de los componentes, § 8)', () => {
  it('E1a.59: una sección por componente del catálogo, vacía, con la maqueta de la computadora al lado', () => {
    stubMedia(() => false);
    render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
    for (const piece of sections) {
      const section = within(screen.getByRole('region', { name: piece.name }));
      if (!piece.sample)
        expect(section.getByText(`Todavía no está: lo hace ${piece.pack}.`)).toBeTruthy();
      if (!piece.desktop) continue;
      const frame = frameOf(piece.name);
      expect(frame.getAttribute('src')).toBe(
        `${mockup}${piece.desktop.page}?theme=light&palette=lavender`,
      );
      expect(frame.getAttribute('width')).toBe('1366');
    }
  });

  it('E1a.60: las secciones de la base tienen su muestra, en la computadora y en el celular', () => {
    for (const answer of [() => false, narrowOnly]) {
      stubMedia(answer);
      const { unmount } = render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
      const base = sections.filter((piece) => piece.pack === 'C1 (E1a.60)');
      expect(base.map((piece) => piece.name)).toEqual([
        'Icon',
        'Button',
        'Key, Hint',
        'Pill, Pills',
        'Count, Dot, Soon',
        'Thumb, Avatar, Tile, TypeIco, Meter',
        'Skeleton, Spinner, ProgressNote',
        'Money',
      ]);
      for (const piece of base) {
        const section = within(screen.getByRole('region', { name: piece.name }));
        expect(section.queryByText(/^Todavía no está/)).toBeNull();
      }
      // La muestra de la espera queda esperando: es la que deja ver la ruedita.
      const waits = screen.getByRole('button', { name: 'Esperar (no termina)' });
      fireEvent.click(waits);
      expect(waits.getAttribute('aria-busy')).toBe('true');
      unmount();
    }
  });

  it('E1a.64: las secciones de los campos y los filtros tienen su muestra, en los dos anchos, y se tocan', () => {
    for (const answer of [() => false, narrowOnly]) {
      stubMedia(answer);
      const { unmount } = render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
      const fields = sections.filter((piece) => piece.pack === 'C5 (E1a.64)');
      expect(fields.map((piece) => piece.name)).toEqual([
        'Field, Input, Select, Textarea, InputGroup',
        'Check, Switch, Qty',
        'Search',
        'Chip, Chips',
        'Segmented',
        'PickButton',
      ]);
      for (const piece of fields) {
        const section = within(screen.getByRole('region', { name: piece.name }));
        expect(section.queryByText(/^Todavía no está/)).toBeNull();
      }
      const marked = screen.getByRole('checkbox', { name: 'Marcado' }) as HTMLInputElement;
      fireEvent.click(marked);
      expect(marked.checked).toBe(false);
      fireEvent.click(screen.getByRole('radio', { name: 'Otro' }));
      expect((screen.getByRole('radio', { name: 'Otro' }) as HTMLInputElement).checked).toBe(true);
      const motion = screen.getByRole('switch', { name: 'Animaciones' });
      fireEvent.click(motion);
      expect(motion.getAttribute('aria-checked')).toBe('false');
      fireEvent.click(screen.getByRole('button', { name: 'Sacar la marca' }));
      expect((screen.getByRole('searchbox', { name: 'Marca' }) as HTMLInputElement).value).toBe('');
      fireEvent.input(screen.getByRole('searchbox', { name: 'Marca' }), {
        target: { value: 'Tramontina' },
      });
      expect(screen.getByRole('button', { name: 'Sacar la marca' })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Bajo 5' }));
      expect(screen.getByRole('button', { name: 'Bajo 5', pressed: true })).toBeTruthy();
      fireEvent.click(screen.getAllByRole('button', { name: 'Mes' })[0] as HTMLElement);
      expect(screen.getAllByRole('button', { name: 'Mes', pressed: true })).toHaveLength(2);
      unmount();
    }
  });

  it('E1a.61: las secciones de las capas tienen su muestra, abierta en su recuadro, en los dos anchos', () => {
    for (const answer of [() => false, narrowOnly]) {
      stubMedia(answer);
      const { unmount } = render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
      const layers = sections.filter((piece) => piece.pack === 'C2 (E1a.61)');
      expect(layers).toHaveLength(11);
      for (const piece of layers) {
        const section = within(screen.getByRole('region', { name: piece.name }));
        expect(section.queryByText(/^Todavía no está/)).toBeNull();
      }
      const dialogs = within(screen.getByRole('region', { name: 'Dialog' }));
      expect(dialogs.getAllByRole('dialog').length).toBeGreaterThan(0);
      unmount();
    }
    const phoneOnly = within(screen.queryByRole('region', { name: 'Page' }) ?? document.body);
    expect(phoneOnly.queryByRole('dialog')).toBeNull();
  });

  it('E1a.63: las secciones del marco del celular tienen su muestra en el celular, y en la computadora dicen que es del celular', async () => {
    const phonePieces = sections.filter((piece) => piece.pack === 'C4 (E1a.63)');
    expect(phonePieces).toHaveLength(5);
    stubMedia(narrowOnly);
    const { unmount } = render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
    for (const piece of phonePieces) {
      const section = within(screen.getByRole('region', { name: piece.name }));
      expect(section.queryByText(/^(Todavía no está|Es del celular)/)).toBeNull();
    }
    const camera = within(screen.getByRole('region', { name: 'Camera' }));
    expect(camera.getAllByRole('dialog', { name: 'Escanear' })).toHaveLength(2);
    const door = within(screen.getByRole('region', { name: 'PhoneNoPermission' }));
    await act(() => door.getByRole('button', { name: /^Copiar/ }).click());
    unmount();
    stubMedia(() => false);
    render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
    const wide = within(screen.getByRole('region', { name: 'PhotoAsk' }));
    expect(wide.getByText(/^Es del celular/)).toBeTruthy();
  });

  it('E1a.59: el modo cambia en los dos lados a la vez', () => {
    stubMedia(() => false);
    const onLook = vi.fn();
    render(<Showcase mockup={mockup} look={light} onLook={onLook} />);
    fireEvent.click(screen.getByRole('button', { name: 'Oscuro' }));
    expect(onLook).toHaveBeenLastCalledWith({ theme: 'dark', palette: 'lavender' });
    expect(screen.getByRole('button', { name: 'Oscuro', pressed: true })).toBeTruthy();
    expect(frameOf('Button').getAttribute('src')).toContain('?theme=dark&palette=lavender');
    fireEvent.click(screen.getByRole('button', { name: 'Claro' }));
    expect(frameOf('Button').getAttribute('src')).toContain('?theme=light&palette=lavender');
  });

  it.each([
    ['Lavanda', 'lavender'],
    ['Arcilla', 'clay'],
    ['Acero', 'steel'],
    ['Bosque', 'forest'],
  ])('E1a.59: la paleta %s cambia en los dos lados a la vez', (name, palette) => {
    stubMedia(() => false);
    const onLook = vi.fn();
    render(<Showcase mockup={mockup} look={{ theme: 'dark', palette: 'clay' }} onLook={onLook} />);
    fireEvent.click(screen.getByRole('button', { name }));
    expect(onLook).toHaveBeenLastCalledWith({ theme: 'dark', palette });
    expect(frameOf('Card').getAttribute('src')).toContain(`?theme=dark&palette=${palette}`);
  });

  it('E1a.59: angosta, la maqueta es la del celular, a 390, y dice lo que el celular no dibuja', () => {
    stubMedia(narrowOnly);
    render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
    const sheet = sections.find((piece) => piece.name === 'Sheet') as ShowcasePiece;
    expect(frameOf('Sheet').getAttribute('src')).toBe(
      `${mockup}${sheet.phone?.page}?theme=light&palette=lavender`,
    );
    expect(frameOf('Sheet').getAttribute('width')).toBe('390');
    const key = within(screen.getByRole('region', { name: 'Key, Hint' }));
    expect(key.getByText('La maqueta no lo dibuja en el celular.')).toBeTruthy();
  });

  it('sin el servidor de desarrollo no hay maqueta: lo dice en lugar del marco', () => {
    stubMedia(() => false);
    render(<Showcase mockup={undefined} look={light} onLook={vi.fn()} />);
    expect(screen.queryByTitle('La maqueta: Button')).toBeNull();
    expect(screen.getAllByText('La maqueta se ve solo con el servidor de desarrollo.').length).toBe(
      sections.filter((piece) => piece.desktop).length,
    );
    expect(screen.queryByRole('button', { name: 'Ver el HTML' })).toBeNull();
  });
});

describe('«Ver el HTML» en una sección de ejemplo', () => {
  const example: ShowcasePiece = {
    name: 'Ejemplo',
    pack: 'C1 (E1a.60)',
    desktop: { page: 'common/index.html', piece: '.btn', near: '.row' },
    sample: () => (
      <button type="button" class="btn">
        Guardar
      </button>
    ),
  };

  it('E1a.59: muestra el HTML del componente y el de la maqueta, uno al lado del otro', () => {
    stubMedia(() => false);
    render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} pieces={[example]} />);
    const view = loaded(
      frameOf('Ejemplo'),
      '<div class="row"><button class="btn" data-key-placed="1" data-tip="x">Guardar <svg class="icon-s"><path d="M0"/></svg></button></div>',
    );
    // Al cargar, la maqueta se corre hasta la pieza (o lo que la abre).
    expect(view.scrollTo).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ver el HTML' }));
    const ours = screen.getByRole('figure', { name: 'El componente' });
    const theirs = screen.getByRole('figure', { name: 'La maqueta' });
    expect(ours.textContent).toContain('<button type="button" class="btn">');
    expect(theirs.textContent).toBe(
      'La maqueta<button class="btn">\n  Guardar\n  <svg class="icon-s"></svg>\n</button>',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ver el HTML', pressed: true }));
    expect(screen.queryByRole('figure', { name: 'El componente' })).toBeNull();
  });

  it('si la pieza no está a la vista en la maqueta, lo dice', () => {
    stubMedia(() => false);
    const empty = { ...example, sample: undefined, desktop: { page: 'common/index.html' } };
    render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} pieces={[empty]} />);
    const view = loaded(frameOf('Ejemplo'), '<p>Nada</p>');
    expect(view.scrollTo).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Ver el HTML' }));
    expect(screen.getByRole('figure', { name: 'El componente' }).textContent).toContain(
      'Todavía no hay componente.',
    );
    expect(screen.getByRole('figure', { name: 'La maqueta' }).textContent).toContain(
      'La pieza no está a la vista en la maqueta: abrila en el marco y volvé a tocar «Ver el HTML».',
    );
  });
});
