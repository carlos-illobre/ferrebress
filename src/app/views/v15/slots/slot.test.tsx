import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { forgetSlots, registerSlot } from '../../../modules/frame/index.ts';
import { person } from '../../../modules/sign-in/model.ts';
import { checkOfferedSlots, slotNames } from './names.ts';
import { Slot } from './Slot.tsx';

const signedIn = (...permissions: string[]) =>
  person.set({
    roles: [],
    permissions: permissions as never,
    rolesChangedBy: null,
    rolesChangedAt: null,
  } as never);

const cardSaying =
  (label: string) =>
  ({ productId }: { productId: string }) => <p>{`${label} ${productId}`}</p>;

// La tabla «Los lugares con nombre» de la arquitectura: la primera columna de cada renglón.
const architecture = readFileSync('docs/technical/architecture.md', 'utf8');
const table = architecture.split('### Los lugares con nombre')[1]?.split('###')[0] ?? '';
const documented = table
  .split('\n')
  .filter((line) => line.startsWith('| `'))
  .flatMap((line) => [...(line.split('|')[1] ?? '').matchAll(/`([^`]+)`/g)].map((one) => one[1]));

describe('el lugar con nombre en la vista 1.5 (frame.md § 7.12)', () => {
  afterEach(() => {
    forgetSlots();
    person.set(undefined);
  });

  it('dibuja, en el orden en que se registraron, las tarjetas que la persona puede ver, con solo el identificador', () => {
    registerSlot({ slot: 'catalog.product-sheet', need: 'stock.view', card: cardSaying('Stock') });
    registerSlot({
      slot: 'catalog.product-sheet',
      need: 'purchases.view',
      card: cardSaying('Compras'),
    });
    registerSlot({ slot: 'catalog.product-sheet', need: 'session', card: cardSaying('Conteo') });
    signedIn('stock.view');
    render(<Slot name="catalog.product-sheet" props={{ productId: 'p1' }} />);
    expect(screen.getAllByText(/ p1$/).map((one) => one.textContent)).toEqual([
      'Stock p1',
      'Conteo p1',
    ]);
    expect(screen.queryByText('Compras p1')).toBeNull();
  });

  it('sin nadie que ponga algo, o sin sesión, el lugar queda vacío', () => {
    const empty = render(<Slot name="customers.customer-sheet" props={{ customerId: 'c1' }} />);
    expect(empty.container.innerHTML).toBe('');
    registerSlot({ slot: 'customers.customer-sheet', need: 'session', card: () => <p>Ventas</p> });
    render(<Slot name="customers.customer-sheet" props={{ customerId: 'c1' }} />);
    expect(screen.queryByText('Ventas')).toBeNull();
    signedIn();
    render(<Slot name="customers.customer-sheet" props={{ customerId: 'c1' }} />);
    expect(screen.getByText('Ventas')).toBeTruthy();
  });

  it('la lista de los lugares es la de la arquitectura, entera', () => {
    expect([...slotNames].sort()).toEqual([...documented].sort());
  });

  it('el arranque falla si un módulo pone algo en un lugar que nadie ofrece', () => {
    registerSlot({ slot: 'catalog.product-sheet', need: 'session', card: () => null });
    expect(() => checkOfferedSlots(new Set())).not.toThrow();
    registerSlot({ slot: 'catalog.sheet', need: 'session', card: () => null });
    expect(() => checkOfferedSlots(new Set())).toThrow('«catalog.sheet»');
  });
});
