// Administración de la 1.5 armada como la maqueta (phone/administration y admin-jump.js), con el servidor de
// mentira: la página de «El negocio» en el celular, con la zona y su hora y la condición frente al IVA de
// «elegí», y los accesos directos con el número de las anomalías, también desde otra pantalla.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { forgetCounts, watchCounts } from '../../modules/frame/registry/counts.ts';
import { forgetFields, readFields } from '../../platform/server/fields.ts';
import {
  forgetSamples,
  openAdministration,
  sampleScreen,
} from '../../views/v15/administration/kit.tsx';
import type { Menu } from '../frame/index.ts';

// Anomalías con su número, del campo «a» de la cabecera, e IA.
function anomaliesAndAi() {
  sampleScreen({
    id: 'anomalies',
    need: 'session',
    title: 'Anomalías',
    jump: true,
    count: { field: 'a' },
  });
  sampleScreen({ id: 'ai', need: 'session', title: 'IA', jump: true });
  const menu = {
    parts: [{ id: 'm', tabs: [{ id: 'anomalies', count: { field: 'a' } }] }],
    more: [],
  };
  return watchCounts(menu as unknown as Menu);
}

describe('Administración de la 1.5, armada como la maqueta', () => {
  afterEach(() => {
    forgetSamples();
    forgetCounts();
    forgetFields();
  });

  it('06 · R16.2, E91: en el celular, «El negocio» dice la zona con su hora y, sin cargar, «Falta cargarlo»; la condición frente al IVA se elige con «elegí»', async () => {
    openAdministration({ phone: true });
    fireEvent.click(await screen.findByRole('button', { name: /^El negocio/ }));
    const page = within(await screen.findByRole('dialog', { name: 'El negocio' }));
    expect(page.getByText(/^Buenos Aires · son las/)).toBeTruthy();
    expect(page.getByText('Falta cargarlo')).toBeTruthy();
    fireEvent.click(page.getByRole('button', { name: /Elegila/ }));
    const vat = within(screen.getByRole('dialog', { name: 'Condición frente al IVA' }));
    fireEvent.click(vat.getByRole('menuitem', { name: 'Monotributista' }));
    expect(await page.findByRole('button', { name: /Monotributista/ })).toBeTruthy();
  });

  it('06 · R2.2: en el celular, lo que no vale lo dice debajo del ajuste, en su página', async () => {
    openAdministration({ phone: true });
    fireEvent.click(await screen.findByRole('button', { name: /^Acceso/ }));
    const box = (await screen.findByRole('textbox', {
      name: 'Días del vínculo',
    })) as HTMLInputElement;
    box.value = '400';
    fireEvent.focusOut(box);
    expect(await screen.findByText('Entre 1 y 365 días.')).toBeTruthy();
  });

  it('06 · E97: en el celular, el acceso a Anomalías lleva su número; desde Anomalías, la fila de arriba vuelve a los ajustes', async () => {
    const stop = anomaliesAndAi();
    openAdministration({ phone: true });
    await screen.findByText('Los ajustes');
    await act(() => readFields({ a: '9' }));
    fireEvent.click(await screen.findByRole('button', { name: /^Anomalías\s*9$/ }));
    expect(await screen.findByText('Pantalla de Anomalías')).toBeTruthy();
    const jumps = within(screen.getByRole('navigation', { name: 'Administración' }));
    expect(jumps.getByRole('button', { name: /^IA/ })).toBeTruthy();
    fireEvent.click(jumps.getByRole('button', { name: /^Ajustes/ }));
    expect(await screen.findByText('Los ajustes')).toBeTruthy();
    stop();
  });

  it('06 · R1.10, E97: en la computadora, desde IA, el acceso a Anomalías lleva su número', async () => {
    const stop = anomaliesAndAi();
    openAdministration();
    await screen.findByText('Redondeo');
    await act(() => readFields({ a: '9' }));
    fireEvent.click(screen.getByRole('button', { name: /^IA/ }));
    expect(await screen.findByText('Pantalla de IA')).toBeTruthy();
    const jumps = within(screen.getByRole('navigation', { name: 'Administración' }));
    await waitFor(() =>
      expect(jumps.getByRole('button', { name: /^Anomalías\s*9$/ })).toBeTruthy(),
    );
    stop();
  });
});
