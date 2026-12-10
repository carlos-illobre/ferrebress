import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import { hidden } from '@ferrebress/shared/visibility/hide';
import { fireEvent, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detail,
  events,
  first,
  openAuditLog,
  page,
  rows,
} from '../../views/basic/audit-log/audit-test-kit.tsx';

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
});
