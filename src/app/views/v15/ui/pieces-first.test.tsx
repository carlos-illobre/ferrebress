import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './dialog/Dialog.tsx';
import { Disclosure } from './disclosure/Disclosure.tsx';
import { administrationShapes } from './icon/administration-shapes.tsx';
import { auditLogShapes } from './icon/audit-log-shapes.tsx';
import { catalogShapes } from './icon/catalog-shapes.tsx';
import { deviceSettingsShapes } from './icon/device-settings-shapes.tsx';
import { addShapes, Icon, type IconName } from './icon/Icon.tsx';
import { linkShapes } from './icon/link-shapes.tsx';
import { menuShapes } from './icon/menu-shapes.tsx';
import { peopleShapes } from './icon/people-shapes.tsx';
import { permissionShapes } from './icon/permission-shapes.tsx';
import { priceListsShapes } from './icon/price-lists-shapes.tsx';
import { rolesShapes } from './icon/roles-shapes.tsx';
import { shapes } from './icon/shapes.tsx';
import { SearchTop } from './search-top/SearchTop.tsx';
import { Sheet } from './sheet/Sheet.tsx';
import { Split } from './split/Split.tsx';
import { Toast } from './toast/Toast.tsx';

describe('las piezas de la 1.5, primera parte', () => {
  it('el desplegable muestra su resumen con el valor y arranca abierto solo si se pide', () => {
    const { rerender } = render(
      <Disclosure summary="Más datos" value="3 cambios" inCard>
        Adentro
      </Disclosure>,
    );
    const details = screen.getByText('Más datos').parentElement as HTMLDetailsElement;
    expect(details.open).toBe(false);
    expect(details.className).toBe('disclosure in-card');
    expect(screen.getByText('3 cambios')).toBeTruthy();
    rerender(
      <Disclosure summary="Más datos" open>
        Adentro
      </Disclosure>,
    );
    expect(details.open).toBe(true);
    expect(details.className).toBe('disclosure');
  });

  it('el buscador avisa lo escrito, manda con Enter y escanea', () => {
    const onInput = vi.fn();
    const onSubmit = vi.fn();
    const onScan = vi.fn();
    render(
      <SearchTop
        label="Buscá un producto"
        query=""
        onInput={onInput}
        onSubmit={onSubmit}
        scan={{ label: 'Escanear', onScan }}
        photo={<span>Foto</span>}
      />,
    );
    const box = screen.getByRole('searchbox', { name: 'Buscá un producto' });
    fireEvent.input(box, { target: { value: 'clavo' } });
    expect(onInput).toHaveBeenCalledWith('clavo');
    fireEvent.submit((box as HTMLInputElement).form as HTMLFormElement);
    expect(onSubmit).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: /Escanear/ }));
    expect(onScan).toHaveBeenCalledOnce();
  });

  it('el buscador sin lector ni envío: solo la caja', () => {
    render(<SearchTop label="Buscá" query="x" onInput={() => {}} />);
    fireEvent.submit((screen.getByRole('searchbox') as HTMLInputElement).form as HTMLFormElement);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('la pantalla dividida muestra la ficha elegida o lo que dice sin nada elegido', () => {
    const { rerender } = render(
      <Split list={<p>Lista</p>} card={undefined} none="Elegí un producto" cardLabel="Ficha" />,
    );
    expect(screen.getByRole('complementary', { name: 'Ficha' }).textContent).toBe(
      'Elegí un producto',
    );
    rerender(<Split list={<p>Lista</p>} card={<p>Martillo</p>} none="Elegí" cardLabel="Ficha" />);
    expect(screen.getByRole('complementary').textContent).toBe('Martillo');
  });

  it('la hoja deja inerte lo de atrás y se dibuja arriba de todo, aunque la abra algo que se mueve', () => {
    const app = document.createElement('div');
    app.id = 'app';
    document.body.append(app);
    const moved = document.createElement('div');
    moved.style.transform = 'rotateY(180deg)';
    app.append(moved);
    const { unmount } = render(
      <Sheet title="Ayuda" onClose={() => {}}>
        Adentro
      </Sheet>,
      { container: moved },
    );
    const sheet = screen.getByRole('dialog', { name: 'Ayuda' });
    expect(app.inert).toBe(true);
    expect(moved.contains(sheet)).toBe(false);
    expect(sheet.parentElement).toBe(document.body);
    act(() => unmount());
    expect(app.inert).toBe(false);
    app.remove();
  });

  it('la hoja es otra pantalla con su título; se cierra afuera o deslizándola, salvo trabada', () => {
    const app = document.createElement('div');
    app.id = 'app';
    document.body.append(app);
    const onClose = vi.fn();
    const { rerender } = render(
      <Sheet
        title="Cobrar"
        line="Juan"
        onClose={onClose}
        foot={<button type="button">Listo</button>}
      >
        Adentro
      </Sheet>,
    );
    const sheet = screen.getByRole('dialog', { name: 'Cobrar' });
    expect(within(sheet).getByText('Juan')).toBeTruthy();
    fireEvent.pointerDown(sheet, { clientY: 100 });
    fireEvent.pointerUp(sheet, { clientY: 200 });
    fireEvent.pointerUp(sheet, { clientY: 200 });
    expect(onClose).toHaveBeenCalledOnce();
    fireEvent.click(sheet.previousElementSibling as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(2);
    rerender(
      <Sheet title="Cobrar" onClose={onClose} locked>
        Adentro
      </Sheet>,
    );
    fireEvent.click(screen.getByRole('dialog').previousElementSibling as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(2);
    app.remove();
  });

  it('el diálogo deja inerte lo de atrás y muestra su título, su línea y sus botones', () => {
    const app = document.createElement('div');
    app.id = 'app';
    document.body.append(app);
    const { unmount } = render(
      <Dialog
        title="¿Borrar?"
        line="No se deshace"
        size="small"
        foot={<button type="button">Sí</button>}
      >
        Adentro
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: '¿Borrar?' });
    expect(dialog.className).toBe('dialog dialog-small');
    expect(app.inert).toBe(true);
    unmount();
    render(<Dialog title="Aviso">Adentro</Dialog>);
    expect(screen.getByRole('dialog').className).toBe('dialog');
    app.remove();
  });

  it('la tostada dice la forma corta y su botón avisa', () => {
    const onAct = vi.fn();
    const words = { long: 'Se guardó el aviso para mandarlo', short: 'Aviso guardado' };
    const { rerender } = render(
      <Toast
        notice={{ words, icon: 'check', action: { label: 'Deshacer', run: () => {} } }}
        onAct={onAct}
      />,
    );
    expect(screen.getByRole('status').textContent).toContain('Aviso guardado');
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(onAct).toHaveBeenCalledOnce();
    rerender(<Toast notice={{ words, icon: 'check' }} onAct={onAct} />);
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<Toast notice={undefined} onAct={onAct} />);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('dibuja cada ícono del contrato, también los que llegan con su pantalla', () => {
    const lazy = [
      administrationShapes,
      auditLogShapes,
      catalogShapes,
      deviceSettingsShapes,
      linkShapes,
      peopleShapes,
      permissionShapes,
      priceListsShapes,
      rolesShapes,
    ];
    for (const more of lazy) addShapes(more);
    const names = [shapes, menuShapes, ...lazy].flatMap((drawn) => Object.keys(drawn));
    for (const name of names) {
      const { container, unmount } = render(<Icon name={name as IconName} />);
      expect(container.firstElementChild?.childElementCount).toBeGreaterThan(0);
      unmount();
    }
  });

  it('el ícono es decorativo y toma su tamaño', () => {
    const { container } = render(<Icon name="check" size="large" />);
    const svg = container.firstElementChild as SVGElement;
    expect(svg.getAttribute('class')).toBe('icon icon-large');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });
});
