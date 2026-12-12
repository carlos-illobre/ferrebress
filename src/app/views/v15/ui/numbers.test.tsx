import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Stat, Stats } from './stat/Stat.tsx';
import { StatPill } from './stat/StatPill.tsx';
import { Steps } from './steps/Steps.tsx';
import { Track } from './steps/Track.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const desk = () => stubMedia(() => false);
const phone = () => stubMedia(narrowOnly);

const shortcut = { screen: 'customers', command: 'debt' };

afterEach(() => {
  vi.unstubAllGlobals();
  shortcutHints.set({});
});

describe('los números de arriba y los pasos de la 1.5 (C7, v15-components.md § 4.9)', () => {
  it('Stat (I2): en la computadora, la tarjeta con su ícono, que filtra, con su tono y elegida', () => {
    desk();
    shortcutHints.set({ customers: { debt: '1' } });
    const pick = vi.fn();
    const { container } = render(
      <Stats compact>
        <Stat
          label="Deben todos"
          value="$ 845.300"
          tone="error"
          icon="hand-coins"
          selected
          shortcut={shortcut}
          onPress={pick}
        />
        <Stat label="Vendido hoy" value="12" className="apart" />
      </Stats>,
    );
    expect(classOf(container.firstElementChild)).toBe('stats compact');
    const debt = screen.getByRole('button', { name: /Deben todos/ });
    expect(classOf(debt)).toBe('stat error is-selected');
    expect(debt.getAttribute('aria-pressed')).toBe('true');
    expect(debt.querySelector('.ico > svg.icon')).not.toBeNull();
    expect(debt.querySelector(':scope > div')?.outerHTML).toBe(
      '<div><div class="label">Deben todos</div><div class="value num">$ 845.300</div></div>',
    );
    expect(debt.lastElementChild?.textContent).toBe('1');
    fireEvent.click(debt);
    expect(pick).toHaveBeenCalledOnce();
    const plain = screen.getByText('Vendido hoy').closest('.stat');
    expect(plain?.tagName).toBe('DIV');
    expect(classOf(plain)).toBe('stat apart');
    expect(plain?.querySelector('.ico')).toBeNull();
  });

  it('Stat (I2): en el celular, el rótulo y el número sin ícono, con lo de abajo', () => {
    phone();
    render(
      <Stats className="au-stats">
        <Stat
          label="Rechazos"
          value="3"
          tone="urgent"
          icon="shield-alert"
          selected={false}
          onPress={vi.fn()}
        />
        <Stat label="Tarjetas" value="$ 10" sub="4 op." />
      </Stats>,
    );
    const refused = screen.getByRole('button', { name: /Rechazos/ });
    expect(classOf(refused)).toBe('stat urgent');
    expect(refused.getAttribute('aria-pressed')).toBe('false');
    expect(refused.innerHTML).toBe(
      '<span class="label">Rechazos</span><span class="value num">3</span>',
    );
    expect(screen.getByText('4 op.').tagName).toBe('SMALL');
    expect(classOf(refused.parentElement)).toBe('stats au-stats');
  });

  it('StatPill (I2): la píldora chica que filtra, con su ícono, su tono, elegida y su letra', () => {
    desk();
    shortcutHints.set({ customers: { debt: '1' } });
    const pick = vi.fn();
    render(
      <>
        <StatPill
          label="Para revisar"
          value={4}
          tone="urgent"
          icon="clock"
          selected
          shortcut={shortcut}
          onPress={pick}
        />
        <StatPill label="Al día" value={0} icon="check" onPress={vi.fn()} />
      </>,
    );
    const review = screen.getByRole('button', { name: /Para revisar/ });
    expect(classOf(review)).toBe('pl-stat urgent is-selected');
    expect(review.getAttribute('aria-pressed')).toBe('true');
    expect(review.querySelector(':scope > svg.icon-s + span.label + b.value')?.textContent).toBe(
      '4',
    );
    fireEvent.click(review);
    expect(pick).toHaveBeenCalledOnce();
    expect(review.lastElementChild?.textContent).toBe('1');
    expect(classOf(screen.getByRole('button', { name: /Al día/ }))).toBe('pl-stat');
  });

  it('StatPill: en el celular, sin la letra', () => {
    phone();
    shortcutHints.set({ customers: { debt: '1' } });
    render(
      <StatPill label="Vencidas" value={2} icon="clock" shortcut={shortcut} onPress={vi.fn()} />,
    );
    expect(screen.getByRole('button', { name: /Vencidas/ }).lastElementChild?.outerHTML).toBe(
      '<b class="value">2</b>',
    );
  });

  it('Steps (I9): los pasos numerados en círculo, los hechos, el de ahora y la raya entre ellos', () => {
    const { container } = render(<Steps steps={['El otro', 'Cuál queda', 'Cómo queda']} at={1} />);
    const steps = container.firstElementChild as HTMLElement;
    expect(classOf(steps)).toBe('steps');
    expect([...steps.children].map((step) => classOf(step))).toEqual([
      'st done',
      'sep',
      'st on',
      'sep',
      'st',
    ]);
    const now = steps.children[2] as HTMLElement;
    expect(now.getAttribute('aria-current')).toBe('step');
    expect(now.innerHTML).toBe('<b>2</b>Cuál queda');
    expect(steps.children[0]?.getAttribute('aria-current')).toBeNull();
  });

  it('Track: los pasos en segmentos, el de ahora a medias, que abre los pasos o lleva a uno', () => {
    const open = vi.fn();
    const step = vi.fn();
    render(
      <>
        <Track count={3} at={1} label="Ir a un paso" onPress={open} />
        <Track count={4} at={2} stepLabel={(index) => `Paso ${index + 1}`} onStep={step} />
      </>,
    );
    const track = screen.getByRole('button', { name: 'Ir a un paso' });
    expect(classOf(track)).toBe('track');
    expect(
      [...track.querySelectorAll('.seg > b')].map((fill) => (fill as HTMLElement).style.transform),
    ).toEqual(['scaleX(1)', 'scaleX(0.5)', 'scaleX(0)']);
    fireEvent.click(track);
    expect(open).toHaveBeenCalledOnce();
    const first = screen.getByRole('button', { name: 'Paso 1' });
    expect(classOf(first.parentElement)).toBe('track');
    expect(first.parentElement?.tagName).toBe('DIV');
    expect(
      ['Paso 1', 'Paso 2', 'Paso 3', 'Paso 4'].map((name) =>
        classOf(screen.getByRole('button', { name })),
      ),
    ).toEqual(['seg done', 'seg done', 'seg on', 'seg']);
    fireEvent.click(first);
    expect(step).toHaveBeenCalledWith(0);
  });
});
