import { fireEvent, render, screen, within } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { appForEachTest, asDesk, asPhone, pressEscape } from '../../../../testing/layers.ts';
import { Explain } from './Explain.tsx';

const calc = {
  title: 'Así se calcula',
  lines: [
    { label: 'Suma de los renglones', value: '$ 100.200' },
    { label: 'Recargo', value: '$ 800', tone: 'sur' },
  ],
  total: { label: 'Total', value: '$ 101.000' },
  note: 'Con el redondeo de la lista.',
};

const texts = (root: Element, selector: string) =>
  [...root.querySelectorAll(selector)].map((line) => `${line.className}: ${line.textContent}`);

describe('el número que dice de dónde sale (C2, v15-components.md § 4.2)', () => {
  appForEachTest();

  it('Explain: el número subrayado abre su cuenta en el menú flotante; otro toque o Esc la cierran', () => {
    asDesk();
    render(<Explain {...calc}>$ 101.000</Explain>);
    const number = screen.getByRole('button', { name: '$ 101.000' });
    expect(number.className).toBe('explain num');
    fireEvent.click(number);
    const pop = screen.getByRole('dialog', { name: 'Así se calcula' });
    const box = pop.querySelector('.pad.calc') as HTMLElement;
    expect(texts(box, ':scope > div')).toEqual([
      't-label: Así se calcula',
      'line: Suma de los renglones$ 100.200',
      'line sur: Recargo$ 800',
      'line total: Total$ 101.000',
      't-detail: Con el redondeo de la lista.',
    ]);
    fireEvent.click(number);
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(number);
    pressEscape();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Explain en el celular: la cuenta en una hoja, con la calculadora; sin total ni nota, solo los renglones', () => {
    asPhone();
    const { rerender } = render(
      <Explain {...calc} className="t-total" label="El total">
        $ 101.000
      </Explain>,
    );
    const number = screen.getByRole('button', { name: 'El total' });
    expect(number.className).toBe('explain t-total');
    fireEvent.click(number);
    const sheet = screen.getByRole('dialog', { name: 'Así se calcula' });
    expect(
      texts(within(sheet).getByText('Total').closest('.calc') as Element, '.line'),
    ).toHaveLength(3);
    expect(sheet.querySelector('.sheet-body > .t-detail')?.textContent).toBe(calc.note);
    rerender(
      <Explain title="Así se calcula" lines={calc.lines} className="t-total" label="El total">
        $ 101.000
      </Explain>,
    );
    expect(sheet.querySelectorAll('.line.total, .t-detail')).toHaveLength(0);
  });

  it('Explain en la computadora sin nota ni total', () => {
    asDesk();
    render(
      <Explain title="Así se calcula" lines={calc.lines}>
        $ 101.000
      </Explain>,
    );
    fireEvent.click(screen.getByRole('button', { name: '$ 101.000' }));
    expect(screen.getByRole('dialog').querySelectorAll('.line.total, .t-detail')).toHaveLength(0);
  });
});
