import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { GoRow } from './go-row/GoRow.tsx';
import { GroupHead } from './group-head/GroupHead.tsx';
import { Hero } from './hero/Hero.tsx';
import { PalettePick } from './palette-pick/PalettePick.tsx';
import { PaymentMethod } from './payment-method/PaymentMethod.tsx';
import { ProgressWait } from './progress-wait/ProgressWait.tsx';
import { SettingRow } from './setting-row/SettingRow.tsx';

describe('las piezas de la 1.5, segunda parte', () => {
  it('la fila de un ajuste, la que lleva a otra pantalla, el número grande y el encabezado', () => {
    const onGo = vi.fn();
    render(
      <>
        <GroupHead>Caja</GroupHead>
        <SettingRow name="Días" help="Cuántos días se guarda" ok="Entendido" range="de 1 a 30">
          <input aria-label="Días" />
        </SettingRow>
        <SettingRow name="Nombre" ok="Entendido">
          <input aria-label="Nombre" />
        </SettingRow>
        <GoRow icon="settings" title="Lectores" line="3 configurados" onGo={onGo} />
        <GoRow icon="settings" title="IA" onGo={onGo} />
        <Hero
          label="Se debe"
          help="Lo que deben los clientes"
          ok="Entendido"
          value="$ 1.234"
          line="12 clientes"
        />
        <Hero label="Caja" ok="Entendido" value="$ 9" small />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Caja' })).toBeTruthy();
    expect(screen.getByText('de 1 a 30')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /Días|Se debe/ })).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: /Lectores/ }));
    expect(onGo).toHaveBeenCalledOnce();
    expect(screen.getByText('$ 9').className).toBe('hero-n sm');
    expect(screen.getByText('$ 1.234').className).toBe('hero-n');
  });

  it('la muestra de colores es un grupo de opciones con la elegida marcada', () => {
    const onPick = vi.fn();
    const palettes = [
      { id: 'lavender', name: 'Lavanda' },
      { id: 'clay', name: 'Arcilla' },
    ];
    render(<PalettePick label="Colores" palettes={palettes} selected="lavender" onPick={onPick} />);
    expect((screen.getByRole('radio', { name: 'Lavanda' }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Arcilla' }));
    expect(onPick).toHaveBeenCalledWith('clay');
  });

  it('00 · R11.10: el medio de pago toma su color por su nombre; apagado, el motivo corto y la ayuda', () => {
    const onPick = vi.fn();
    render(
      <>
        <PaymentMethod
          method="cash"
          label="Efectivo"
          amount="$ 500"
          selected
          onPick={onPick}
          ok="Entendido"
        />
        <PaymentMethod
          method="account"
          label="Cuenta corriente"
          onPick={onPick}
          off={{ short: 'Pasa el límite', long: 'La cuenta de Juan tiene un límite de $ 10.000.' }}
          ok="Entendido"
        />
      </>,
    );
    const cash = screen.getByRole('button', { name: /Efectivo/ });
    expect((cash.parentElement as HTMLElement).style.getPropertyValue('--pay')).toBe('var(--cash)');
    expect(cash.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(cash);
    expect(onPick).toHaveBeenCalledOnce();
    const account = screen.getByRole('button', { name: /Cuenta corriente/ }) as HTMLButtonElement;
    expect(account.disabled).toBe(true);
    expect(screen.getByText('Pasa el límite')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Pasa el límite' }));
    expect(screen.getByRole('tooltip').textContent).toContain('límite de $ 10.000');
  });

  it('00 · R7.3: la espera dice qué hace, cuánto lleva si se mide, que sigue si no, y «Listo»', () => {
    const { rerender } = render(<ProgressWait doing="Esperando al servidor" />);
    expect(screen.getByRole('status').textContent).toBe('Esperando al servidor');
    expect(screen.queryByRole('progressbar')).toBeNull();
    rerender(
      <ProgressWait
        doing="Subiendo la lista"
        measured={{ done: 3, total: 10, text: '3 de 10 MB' }}
      />,
    );
    expect(
      screen.getByRole('progressbar', { name: 'Subiendo la lista' }).getAttribute('value'),
    ).toBe('3');
    expect(screen.getByText('3 de 10 MB')).toBeTruthy();
    rerender(<ProgressWait doing="Subiendo la lista" done="Listo" />);
    expect(screen.getByRole('status').textContent).toBe('Listo');
  });
});
