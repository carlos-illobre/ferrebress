import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { later } from '../../../testing/later.ts';
import { Button } from './button/Button.tsx';
import { GoRow } from './go-row/GoRow.tsx';
import { GroupHead } from './group-head/GroupHead.tsx';
import { Hero } from './hero/Hero.tsx';
import { Key } from './key/Key.tsx';
import { KeyHint } from './key-hint/KeyHint.tsx';
import { OfflinePill } from './offline-pill/OfflinePill.tsx';
import { PalettePick } from './palette-pick/PalettePick.tsx';
import { PaymentMethod } from './payment-method/PaymentMethod.tsx';
import { ProgressWait } from './progress-wait/ProgressWait.tsx';
import { SettingRow } from './setting-row/SettingRow.tsx';

describe('las piezas de la 1.5, segunda parte', () => {
  afterEach(() => {
    vi.useRealTimers();
    shortcutHints.set({});
  });

  it('el botón principal se destaca y es lo que toca Enter; los demás, en su aspecto', () => {
    const onPress = vi.fn();
    render(
      <>
        <Button doing="Guardando" onPress={onPress} primary icon="save" size="large">
          Guardar
        </Button>
        <Button doing="Cerrando" onPress={() => {}} look="plain" size="small" icon="x" closes>
          Cancelar
        </Button>
        <Button doing="Borrando" onPress={() => {}} disabled>
          Borrar
        </Button>
      </>,
    );
    const save = screen.getByRole('button', { name: 'Guardar' });
    expect(save.className).toBe('btn btn-primary btn-large');
    expect(save.hasAttribute('data-primary')).toBe(true);
    fireEvent.click(save);
    expect(onPress).toHaveBeenCalledOnce();
    const cancel = screen.getByRole('button', { name: 'Cancelar' });
    expect(cancel.className).toBe('btn btn-plain btn-small');
    expect(cancel.hasAttribute('data-close')).toBe(true);
    expect((screen.getByRole('button', { name: 'Borrar' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it('Zócalo 00 · R7.2, E41: pasados 300 ms el botón muestra la marca y no se vuelve a tocar', async () => {
    vi.useFakeTimers();
    const onPress = vi.fn(() => new Promise((resolve) => setTimeout(resolve, 1000)));
    render(
      <Button doing="Mandando" onPress={onPress}>
        Mandar
      </Button>,
    );
    const button = screen.getByRole('button');
    fireEvent.click(button);
    await later(300);
    expect(button.className).toBe('btn btn-secondary is-busy keeps-moving');
    expect(button.getAttribute('aria-busy')).toBe('true');
    fireEvent.click(button);
    await later(700);
    expect(onPress).toHaveBeenCalledOnce();
    expect(button.className).toBe('btn btn-secondary');
  });

  it('la tecla del atajo va sobre su botón solo si la capa de los atajos la puso', () => {
    const shortcut = { screen: 'stock', command: 'adjust' };
    const { rerender } = render(
      <Button doing="Ajustando" onPress={() => {}} shortcut={shortcut}>
        Ajustar
      </Button>,
    );
    expect(screen.getByRole('button').textContent).toBe('Ajustar');
    shortcutHints.set({ stock: { adjust: 'J' } });
    rerender(
      <Button doing="Ajustando" onPress={() => {}} shortcut={shortcut}>
        Ajustar
      </Button>,
    );
    expect(screen.getByRole('button').textContent).toBe('AjustarJ');
    render(<KeyHint screen="sell" command="charge" />);
  });

  it('la tecla se ve siempre, y la cambiada o la que espera llevan su marca', () => {
    render(
      <>
        <Key>Enter</Key>
        <Key state="changed">R</Key>
      </>,
    );
    expect(screen.getByText('Enter').className).toBe('key');
    expect(screen.getByText('R').className).toBe('key key-changed');
  });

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

  it('las marcas de lo hecho sin conexión dicen su estado', () => {
    render(
      <>
        <OfflinePill state="unsent" label="Sin mandar" />
        <OfflinePill state="inReview" label="En revisión" small />
      </>,
    );
    expect(screen.getByText('Sin mandar').className).toBe('offline-pill pill-unsent');
    expect(screen.getByText('En revisión').className).toBe('offline-pill pill-in-review sm');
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

  it('Zócalo 00 · R7.3: la espera dice qué hace, cuánto lleva si se mide, que sigue si no, y «Listo»', () => {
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
