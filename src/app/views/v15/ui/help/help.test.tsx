import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { narrowOnly, stubMedia } from '../../../../testing/media.ts';
import { Help } from './Help.tsx';
import { Said } from './Said.tsx';

const words = {
  short: 'Margen',
  long: 'Lo que se le suma al costo para llegar al precio, antes del redondeo.',
};

function asPhone(): void {
  Object.defineProperty(navigator, 'userAgentData', {
    configurable: true,
    get: () => ({ mobile: true }),
  });
}

describe('la ayuda «?» de la 1.5', () => {
  afterEach(() => Reflect.deleteProperty(navigator, 'userAgentData'));

  it('Zócalo 00 · E18: en la computadora, el texto corto, su «?» sin letra fija y el globo con el largo', () => {
    render(<Said words={words} ok="Entendido" />);
    const help = screen.getByRole('button', { name: 'Margen' });
    expect(help.textContent).toBe('?');
    expect(help.hasAttribute('data-key')).toBe(false);
    fireEvent.click(help);
    expect(screen.getByRole('tooltip').textContent).toBe(words.long);
    fireEvent.click(help);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('Zócalo 00 · E18: en el celular, la misma «?» abre una hoja con el mismo texto largo y «Entendido»', () => {
    asPhone();
    // La hoja deja inerte la aplicación, que vive en #app.
    const app = document.body.appendChild(
      Object.assign(document.createElement('div'), { id: 'app' }),
    );
    render(<Said words={words} ok="Entendido" />, { container: app });
    fireEvent.click(screen.getByRole('button', { name: 'Margen' }));
    const sheet = screen.getByRole('dialog', { name: 'Margen' });
    expect(within(sheet).getByText(words.long)).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Entendido' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    app.remove();
  });

  it('Zócalo 00 · E19: con la ventana angosta se ve la forma corta y la ayuda dice lo mismo que en la ancha', () => {
    const said = () => {
      const view = render(<Said words={words} ok="Entendido" />);
      const shown = view.container.textContent;
      fireEvent.click(screen.getByRole('button', { name: 'Margen' }));
      const seen = [shown, screen.getByRole('tooltip').textContent];
      view.unmount();
      return seen;
    };
    stubMedia(() => false);
    const wide = said();
    stubMedia(narrowOnly);
    expect(said()).toEqual(wide);
    expect(wide[0]?.startsWith('Margen')).toBe(true);
    expect(wide[0]).not.toContain('Lo que se le suma');
  });

  it('Zócalo 00 · E62: lo que se explica solo no lleva «?» ni texto que explique', () => {
    const { container } = render(
      <>
        <Said words={{ short: 'Nombre', long: 'Nombre' }} ok="Entendido" />
        <Help label="Precio" text={undefined} ok="Entendido" />
      </>,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.textContent).toBe('Nombre');
  });

  it('tocar afuera cierra el globo', () => {
    render(
      <>
        <p>Afuera</p>
        <Help label="Margen" text={words.long} ok="Entendido" />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Margen' }));
    fireEvent.click(screen.getByText('Afuera'));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});
