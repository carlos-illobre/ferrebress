import { fireEvent, render, screen, within } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { appForEachTest, asDesk, asPhone, pressEscape } from '../../../../testing/layers.ts';
import { HelpQ } from './HelpQ.tsx';
import { Said } from './Said.tsx';

const words = {
  short: 'Margen',
  long: 'Lo que se le suma al costo para llegar al precio, antes del redondeo.',
};

describe('la ayuda «?» de la 1.5 (C2, v15-components.md § 4.2)', () => {
  appForEachTest();

  it('00 · E18: en la computadora, el texto corto, su «?» sin letra fija y el globo con el largo', () => {
    asDesk();
    render(<Said words={words} ok="Entendido" />);
    const help = screen.getByRole('button', { name: 'Margen' });
    expect([help.localName, help.className, help.textContent]).toEqual(['button', 'help-q', '?']);
    expect(help.hasAttribute('data-key')).toBe(false);
    fireEvent.click(help);
    expect(help.className).toBe('help-q is-open');
    const tip = screen.getByRole('tooltip');
    expect(tip.className).toBe('popover');
    expect(tip.textContent).toBe(words.long);
    fireEvent.click(help);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('00 · E18: en el celular, la misma «?» abre una hoja con el mismo texto largo y «Entendido»', () => {
    asPhone();
    render(<Said words={words} ok="Entendido" />);
    fireEvent.click(screen.getByRole('button', { name: 'Margen' }));
    const sheet = screen.getByRole('dialog', { name: 'Margen' });
    expect(within(sheet).getByText(words.long).className).toBe('help-body');
    const ok = within(sheet).getByRole('button', { name: 'Entendido' });
    expect(ok.className).toBe('btn btn-soft block');
    fireEvent.click(ok);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('00 · E19: con la ventana angosta se ve la forma corta y la ayuda dice lo mismo que en la ancha', () => {
    const said = () => {
      const view = render(<Said words={words} ok="Entendido" />);
      const shown = view.container.textContent;
      fireEvent.click(screen.getByRole('button', { name: 'Margen' }));
      const long = document.querySelector('.help-body')?.textContent;
      view.unmount();
      return [shown, long];
    };
    asDesk();
    const wide = said();
    asPhone();
    expect(said()).toEqual(wide);
    expect(wide[0]).toBe('Margen ?');
  });

  it('00 · E62: lo que se explica solo no lleva «?» ni texto que explique', () => {
    const { container } = render(
      <>
        <Said words={{ short: 'Nombre', long: 'Nombre' }} ok="Entendido" />
        <HelpQ label="Precio" body={undefined} ok="Entendido" />
      </>,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.textContent).toBe('Nombre');
  });

  it('HelpQ: el globo con su título y su ícono, de párrafos; tocar afuera y Esc lo cierran', () => {
    asDesk();
    render(
      <>
        <p>Afuera</p>
        <HelpQ
          label="Qué es"
          title="El total"
          size="lg"
          ok="Entendido"
          body={
            <>
              <p>La suma de los renglones.</p>
              <p>Más el redondeo.</p>
            </>
          }
        />
      </>,
    );
    const help = screen.getByRole('button', { name: 'Qué es' });
    expect(help.className).toBe('help-q lg');
    fireEvent.click(help);
    const pop = screen.getByRole('tooltip').querySelector('.help-pop') as HTMLElement;
    expect([...pop.children].map((child) => child.className)).toEqual(['help-title', 'help-body']);
    expect(pop.querySelector('.help-title svg')?.getAttribute('class')).toBe('icon-s');
    expect(pop.querySelectorAll('.help-body p')).toHaveLength(2);
    fireEvent.click(screen.getByText('Afuera'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.click(help);
    pressEscape();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('HelpQ en el celular: la hoja lleva el título y el ícono de la ayuda', () => {
    asPhone();
    render(<HelpQ label="Qué es" title="El total" size="sm" body="La suma." ok="Entendido" />);
    fireEvent.click(screen.getByRole('button', { name: 'Qué es' }));
    const sheet = screen.getByRole('dialog', { name: 'El total' });
    expect(sheet.querySelector('.head-icon')).toBeTruthy();
  });
});
