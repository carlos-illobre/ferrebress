import { fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { appForEachTest, pressEscape } from '../../../../testing/layers.ts';
import { Page } from './Page.tsx';
import { Sheet } from './Sheet.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');

// El dedo, con la hora en que se movió (en ms), para saber a qué velocidad bajó la hoja.
function finger(target: Element, type: string, clientY: number, at: number): void {
  const event = new PointerEvent(type, { bubbles: true, clientY });
  Object.defineProperty(event, 'timeStamp', { value: at });
  fireEvent(target, event);
}

describe('la hoja y la página del celular (C2, v15-components.md § 4.3)', () => {
  const { app } = appForEachTest();

  it('Sheet: la manija, la cabecera y el pie con el porqué; tocar el fondo, la cruz o Esc la cierran', async () => {
    const onClose = vi.fn();
    render(
      <Sheet
        title="Cobrar"
        subtitle="Juan"
        icon="banknote"
        tone="action"
        size="tall"
        stackFoot
        footWhy="Falta elegir el medio"
        onClose={onClose}
        foot={<button type="button">Cobrar</button>}
      >
        Adentro
      </Sheet>,
    );
    const sheet = screen.getByRole('dialog', { name: 'Cobrar' });
    await waitFor(() => expect(classOf(sheet)).toBe('sheet tall is-in'));
    expect([...sheet.children].map(classOf)).toEqual([
      'grabber',
      'sheet-head',
      'sheet-body',
      'sheet-foot stack-foot',
    ]);
    expect(classOf(screen.getByText('Falta elegir el medio'))).toBe('foot-why');
    expect(classOf(within(sheet).getByRole('button', { name: 'Cerrar' }).firstElementChild)).toBe(
      'icon-s',
    );
    fireEvent.click(sheet.previousElementSibling as HTMLElement);
    fireEvent.click(within(sheet).getByRole('button', { name: 'Cerrar' }));
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('Sheet: bajarla de la manija la cierra; poco y despacio vuelve; desde un botón no se baja', () => {
    const onClose = vi.fn();
    render(
      <Sheet title="Cobrar" onClose={onClose}>
        Adentro
      </Sheet>,
    );
    const sheet = screen.getByRole('dialog');
    const grabber = sheet.firstElementChild as HTMLElement;
    finger(grabber, 'pointerdown', 100, 0);
    finger(grabber, 'pointermove', 140, 500);
    expect(classOf(sheet)).toContain('is-dragging');
    expect(sheet.style.transform).toBe('translateY(40px)');
    finger(grabber, 'pointerup', 140, 1000);
    expect(onClose).not.toHaveBeenCalled();
    expect(sheet.style.transform).toBe('');
    finger(grabber, 'pointerup', 400, 1100);
    finger(grabber, 'pointermove', 400, 1100);
    expect(onClose).not.toHaveBeenCalled();
    finger(within(sheet).getByRole('button', { name: 'Cerrar' }), 'pointerdown', 100, 1200);
    finger(grabber, 'pointerup', 400, 1300);
    expect(onClose).not.toHaveBeenCalled();
    const head = grabber.nextElementSibling as HTMLElement;
    finger(head, 'pointerdown', 100, 2000);
    finger(head, 'pointercancel', 300, 4000);
    expect(onClose).toHaveBeenCalledOnce();
    finger(grabber, 'pointerdown', 100, 5000);
    finger(grabber, 'pointerup', 130, 5010);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('Sheet sin onClose: no tiene cruz y no se cierra tocando el fondo ni bajándola', () => {
    render(<Sheet title="Cobrando">Adentro</Sheet>);
    const sheet = screen.getByRole('dialog');
    expect(screen.queryByRole('button')).toBeNull();
    fireEvent.click(sheet.previousElementSibling as HTMLElement);
    fireEvent.pointerDown(sheet.firstElementChild as HTMLElement, { clientY: 100 });
    expect(classOf(sheet)).not.toContain('is-dragging');
  });

  it('Page: «‹ Atrás», el título, lo de la derecha, el cuerpo y el pie; Esc vuelve', () => {
    const onBack = vi.fn();
    render(
      <Page
        title="Martillo"
        back="Productos"
        onBack={onBack}
        right={<button type="button">Sol</button>}
      >
        Adentro
      </Page>,
    );
    const page = screen.getByRole('dialog', { name: 'Martillo' });
    const head = page.firstElementChild as HTMLElement;
    expect([...head.children].map(classOf)).toEqual(['side', 'ttl', 'side r']);
    expect(within(head).getByRole('button', { name: 'Sol' })).toBeTruthy();
    expect([...page.children].map(classOf)).toEqual(['page-head', 'page-body', 'page-foot']);
    expect(app().inert).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Productos' }));
    pressEscape();
    expect(onBack).toHaveBeenCalledTimes(2);
  });

  it('Page: sin título en la cabecera, se llama por `label`', () => {
    render(
      <Page title="" label="Precios" back="Atrás" onBack={vi.fn()}>
        Adentro
      </Page>,
    );
    const page = screen.getByRole('dialog', { name: 'Precios' });
    expect(page.firstElementChild?.children[1]?.textContent).toBe('');
  });
});
