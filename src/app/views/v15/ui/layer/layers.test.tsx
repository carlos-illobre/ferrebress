import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { appForEachTest, asDesk, asPhone, pressEscape } from '../../../../testing/layers.ts';
import { Dialog } from '../dialog/Dialog.tsx';
import { Drawer } from '../dialog/Drawer.tsx';
import { Sheet } from '../sheet/Sheet.tsx';
import { LayerRoot } from './LayerRoot.tsx';
import { Tip } from './Tip.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');

describe('las capas de la 1.5 (C2, v15-components.md § 4.3)', () => {
  const { app } = appForEachTest();

  it('LayerRoot: las capas y las tostadas van al final de la página, fuera de la aplicación', () => {
    render(
      <LayerRoot closeLabel="Cerrar la hoja" toasts={<p>Guardado</p>} tip={<Tip text="Vender" />}>
        <Sheet title="Cobrar" onClose={() => {}}>
          Adentro
        </Sheet>
      </LayerRoot>,
      { container: app() },
    );
    const root = document.body.querySelector(':scope > .layer-root') as HTMLElement;
    expect(within(root).getByRole('dialog', { name: 'Cobrar' })).toBeTruthy();
    expect(within(root).getByRole('button', { name: 'Cerrar la hoja' })).toBeTruthy();
    expect(classOf(screen.getByText('Guardado').parentElement)).toBe('toast-stack');
    expect(classOf(root.nextElementSibling?.nextElementSibling)).toBe('tip is-in');
    expect(app().inert).toBe(true);
  });

  it('LayerRoot en su lugar: quieta, sin tapar la página, y con las tostadas sobre la barra', () => {
    const { container } = render(
      <LayerRoot inPlace overBar toasts={<p>Guardado</p>}>
        <Dialog title="Aviso" foot={<button type="button">Listo</button>}>
          Adentro
        </Dialog>
      </LayerRoot>,
      { container: app() },
    );
    expect(container.querySelector('.layer-root .dialog')).toBeTruthy();
    expect(classOf(screen.getByText('Guardado').parentElement)).toBe('toast-stack over-bar');
    expect(app().inert).toBe(false);
  });

  it('Tip: el nombre al lado del botón, y nada mientras no hay', () => {
    const { container, rerender } = render(<Tip text="Vender" at={{ left: 80, top: 120 }} />);
    const tip = container.firstElementChild as HTMLElement;
    expect([classOf(tip), tip.style.left, tip.style.top]).toEqual(['tip is-in', '80px', '120px']);
    rerender(<Tip text={undefined} />);
    expect([classOf(tip), tip.textContent]).toEqual(['tip', '']);
  });

  it('Dialog: cabecera con ícono y tono, cuerpo y pie; entra, deja inerte lo de atrás y arranca en su botón principal', async () => {
    asDesk();
    const { unmount } = render(
      <Dialog
        title="¿Borrar?"
        subtitle="No se deshace"
        icon="trash-2"
        tone="error"
        size="sm"
        foot={
          <button type="button" data-primary="">
            Borrar
          </button>
        }
      >
        Adentro
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: '¿Borrar?' });
    expect(classOf(dialog)).toBe('dialog sm');
    expect(classOf(dialog.previousElementSibling)).toBe('backdrop');
    await waitFor(() => expect(classOf(dialog)).toBe('dialog sm is-in'));
    expect(classOf(dialog.previousElementSibling)).toBe('backdrop is-in');
    const head = dialog.firstElementChild as HTMLElement;
    expect([...head.children].map(classOf)).toEqual(['head-icon error', 'titles']);
    expect(within(head).getByText('No se deshace').localName).toBe('p');
    expect([...dialog.children].map(classOf)).toEqual([
      'dialog-head',
      'dialog-body',
      'dialog-foot',
    ]);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Borrar' }));
    expect(app().inert).toBe(true);
    act(() => unmount());
    expect(app().inert).toBe(false);
  });

  it('Dialog: sin onClose no tiene cruz y el fondo no lo cierra; con onClose, la cruz, Esc y el fondo', () => {
    asDesk();
    const onClose = vi.fn();
    const { rerender } = render(<Dialog title="Aviso">Adentro</Dialog>);
    expect(screen.queryByRole('button', { name: 'Cerrar' })).toBeNull();
    expect(classOf(screen.getByRole('dialog').firstElementChild?.firstElementChild)).toBe('titles');
    rerender(
      <Dialog title="Aviso" onClose={onClose}>
        Adentro
      </Dialog>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    pressEscape();
    fireEvent.click(screen.getByRole('dialog').previousElementSibling as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('Dialog: avisa cuando el mouse entra y sale de la tarjeta, no al pasar de una parte a otra', () => {
    asDesk();
    const inside = vi.fn();
    render(
      <Dialog title="Aviso" onPointerInside={inside}>
        <p>Adentro</p>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog');
    fireEvent.pointerEnter(dialog);
    fireEvent.pointerLeave(screen.getByText('Adentro'), { relatedTarget: dialog });
    fireEvent.pointerLeave(dialog, { relatedTarget: document.body });
    expect(inside.mock.calls).toEqual([[true], [false]]);
  });

  it('Dialog en el celular: es una hoja, y la grande ocupa la pantalla', () => {
    asPhone();
    const { rerender } = render(
      <Dialog title="Ítem libre" size="lg">
        Adentro
      </Dialog>,
    );
    expect(classOf(screen.getByRole('dialog'))).toBe('sheet full');
    rerender(
      <Dialog title="Ítem libre" size="sm">
        Adentro
      </Dialog>,
    );
    expect(classOf(screen.getByRole('dialog'))).toBe('sheet');
  });

  it('Drawer: al costado, sin tapar ni dejar inerte la lista; la cruz y Esc la cierran', () => {
    asDesk();
    const onClose = vi.fn();
    render(
      <Drawer
        title="Martillo"
        subtitle="Bahco"
        back="Atrás"
        size="lg"
        onClose={onClose}
        foot={<button type="button">Guardar</button>}
      >
        Adentro
      </Drawer>,
    );
    const drawer = screen.getByRole('dialog', { name: 'Martillo' });
    expect([drawer.localName, classOf(drawer)]).toEqual(['aside', 'drawer lg']);
    expect([...drawer.children].map(classOf)).toEqual([
      'dialog-head',
      'dialog-body',
      'dialog-foot',
    ]);
    expect(document.querySelector('.backdrop')).toBeNull();
    expect(app().inert).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('Drawer en el celular: una página con «‹ Atrás»', () => {
    asPhone();
    const onClose = vi.fn();
    render(
      <Drawer title="Martillo" back="Atrás" onClose={onClose}>
        Adentro
      </Drawer>,
    );
    expect(classOf(screen.getByRole('dialog', { name: 'Martillo' }))).toBe('page');
    fireEvent.click(screen.getByRole('button', { name: 'Atrás' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
