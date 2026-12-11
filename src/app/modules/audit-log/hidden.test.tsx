// Los importes tapados en Quién hizo qué (05 · R3.1, R3.2; diseño de 05, § 14.5): lo que la persona no
// puede ver llega como una marca y se dibuja «$ •••», en la lista y en el detalle, con el permiso que lo
// muestra para quien no ve la pantalla. Corre con las dos vistas (proyecto app-v15).
import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import { hidden } from '@ferrebress/shared/visibility/hide';
import { fireEvent, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detail,
  events,
  first,
  one,
  openAuditLog,
  page,
  rows,
} from '../../views/basic/audit-log/audit-test-kit.tsx';
import { hiddenLabel } from './detail-lines.ts';

// Un cambio de margen como lo manda el servidor a quien no tiene «Ver costos»: el margen tapado y el
// precio de venta, que ve cualquiera, a la vista.
const marginHidden: AuditView = {
  ...(events[2] as AuditView),
  id: '2026:8',
  type: 'products.margin-changed',
  targets: [{ kind: 'product', id: 'p-1', name: 'Tornillo' }],
  changes: {
    margin: { before: hidden, after: hidden },
    price: { before: '1500000', after: '1550000' },
  },
};

describe('Quién hizo qué: un importe tapado', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('audit-log-R3.1: sin «Ver costos», el cambio de margen se ve igual, con «$ •••» en lugar del margen, en la lista y en el detalle', async () => {
    openAuditLog({ [first]: { body: page({ events: [marginHidden, ...events] }) } });
    await screen.findByText('25 acciones');
    const [row] = rows() as [HTMLElement];
    expect(row.textContent).toContain('Cambió el margen de Tornillo: $ •••');
    expect(row.textContent).not.toContain('sin margen');
    expect(screen.getAllByRole('img', { name: /tapado/i })).not.toHaveLength(0);
    fireEvent.click(row);
    expect(detail()).toContain('$ •••');
    expect(detail()).not.toContain('[object Object]');
  });

  it('05 · R3.1, R3.2: en el detalle, el antes y el después tapados dicen con qué permiso se ven', async () => {
    openAuditLog({ [first]: { body: page({ events: [marginHidden, ...events] }) } });
    await screen.findByText('25 acciones');
    fireEvent.click(rows()[0] as HTMLElement);
    await screen.findAllByRole('img', { name: /se ve con «Ver costos»/ });
    // En el detalle: el texto de la acción y, en lo que cambió, el antes y el después.
    const shown = within(one('detail') as HTMLElement).getAllByRole('img', {
      name: /se ve con «Ver costos»/,
    });
    expect(shown.map((mark) => mark.textContent)).toEqual(['$ •••', '$ •••', '$ •••']);
  });

  it('05 · R3.1, R3.2; diseño de 05, § 14.5: en la lista, el «$ •••» también dice con qué permiso se ve', async () => {
    openAuditLog({ [first]: { body: page({ events: [marginHidden, ...events] }) } });
    await screen.findByText('25 acciones');
    const [row] = rows() as [HTMLElement];
    const shown = within(row).getAllByRole('img', { name: /tapado/i });
    expect(shown.map((one) => one.getAttribute('aria-label'))).toEqual([
      'Importe tapado: se ve con «Ver costos»',
    ]);
  });

  it('si el servidor no manda el resumen, la lista se ve igual, sin los números del día', async () => {
    openAuditLog({
      [first]: { body: (({ summary: _summary, strip: _strip, ...rest }) => rest)(page()) },
    });
    await screen.findByText('25 acciones');
    expect(rows().length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /Rechazos/ })).toBeNull();
  });

  it('dice con qué permiso se ve: el del campo en `shownWith`, también si sale de una cuenta', () => {
    const named = 'Importe tapado: se ve con «Ver costos»';
    const path = 'changes.cost.after';
    expect(hiddenLabel({ [path]: 'price-lists.costs' }, marginHidden, path)).toBe(named);
    expect(
      hiddenLabel({ [path]: () => ({ any: ['price-lists.costs'] }) }, marginHidden, path),
    ).toBe(named);
    const generic = 'Importe tapado: hace falta otro permiso para verlo';
    expect(hiddenLabel({ 'changes.x': 'no.such' as never }, marginHidden, 'changes.x')).toBe(
      generic,
    );
    expect(hiddenLabel(undefined, marginHidden, path)).toBe(generic);
  });
});
