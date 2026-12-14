import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { CostButton, ReviewChange, ReviewGroup, ReviewRow } from './ReviewRow.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const kids = (element: Element | null | undefined) => [...(element?.children ?? [])].map(classOf);

describe('la familia de las listas de precios (C9b, v15-components.md § 4.12)', () => {
  it('ReviewRow: el código, la descripción con la marca, el costo que se toca, el de antes y cuánto cambió', () => {
    const onCost = vi.fn();
    const { container } = render(
      <ReviewRow
        code="BU-1007"
        name="Arandela plana"
        brand="Fixser"
        pills={<span class="pill">Oferta</span>}
        cost={
          <CostButton
            value="$ 47.374"
            usd="US$ 38"
            label="Así se calcula el costo"
            onPress={onCost}
          />
        }
        was="$ 11.498"
        change={<ReviewChange up>+312 %</ReviewChange>}
        review
      />,
    );
    const row = container.firstElementChild;
    expect(classOf(row)).toBe('item rv-row is-review');
    expect(kids(row)).toEqual(['main', 'end']);
    expect(kids(row?.children[0])).toEqual(['code', 't-row clamp-2', 'pills']);
    expect(row?.children[0]?.children[1]?.textContent).toBe('Arandela plana · Fixser');
    expect(kids(row?.children[1])).toEqual(['cost-btn', 'was num', 'chg up']);
    const cost = screen.getByRole('button', { name: 'Así se calcula el costo' });
    expect(kids(cost)).toEqual(['num', 'usd']);
    fireEvent.click(cost);
    expect(onCost).toHaveBeenCalledOnce();
  });

  it('ReviewRow: la fila que no se leyó dice por qué, sin marca y sin lado derecho; el que bajó va en verde', () => {
    const { container } = render(
      <>
        <ReviewRow code="Fila 214" name="Codo 1/2" detail="Sin precio" />
        <ReviewRow
          code="BU-1"
          name="Tuerca"
          change={<ReviewChange up={false}>−6 %</ReviewChange>}
        />
      </>,
    );
    const [skipped, down] = [...container.children];
    expect(classOf(skipped)).toBe('item rv-row');
    expect(kids(skipped)).toEqual(['main']);
    expect(kids(skipped?.firstElementChild)).toEqual(['code', 't-row', 't-detail']);
    expect(kids(down?.children[1])).toEqual(['chg down']);
  });

  it('ReviewGroup: el título del grupo, en rojo el de revisar', () => {
    const { container } = render(
      <>
        <ReviewGroup review>Para revisar</ReviewGroup>
        <ReviewGroup>Cambian de costo</ReviewGroup>
      </>,
    );
    expect(kids(container)).toEqual(['rv-group review', 'rv-group']);
  });
});
