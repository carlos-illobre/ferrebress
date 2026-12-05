// El lugar de Catálogo: las pestañas Productos · Listas, cada parte según la dirección, y las pantallas de
// un proveedor y de ver qué cambia; cada una se baja al abrirla y, sin red y sin poder bajarla, lo dice.
import { act, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigate, route } from '../../../platform/router.ts';

describe('el lugar de Catálogo', () => {
  afterEach(() => {
    navigate('/', { replace: true });
    vi.doUnmock('../price-lists/review/Review.tsx');
    vi.doUnmock('../price-lists/supplier/SupplierScreen.tsx');
    vi.doUnmock('../price-lists/Suppliers.tsx');
    vi.doUnmock('./Products.tsx');
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('catalog-E35: abre en Productos, sin ninguno elegido; la pestaña Listas lleva a las listas', async () => {
    vi.doMock('./Products.tsx', () => ({
      Products: ({ productId }: { productId?: string }) => (
        <p>{`productos ${productId ?? 'ninguno'}`}</p>
      ),
    }));
    vi.doMock('../price-lists/Suppliers.tsx', () => ({ Suppliers: () => <p>las listas</p> }));
    navigate('/catalog');
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect(await screen.findByText('productos ninguno')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Productos' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Listas' }));
    expect(await screen.findByText('las listas')).toBeTruthy();
    expect(route.get().path).toBe('/catalog/suppliers');
    fireEvent.click(screen.getByRole('tab', { name: 'Productos' }));
    expect(await screen.findByText('productos ninguno')).toBeTruthy();
  });

  it('el producto elegido sale de la dirección; uno que no es un identificador, ninguno', async () => {
    vi.doMock('./Products.tsx', () => ({
      Products: ({ productId }: { productId?: string }) => (
        <p>{`productos ${productId ?? 'ninguno'}`}</p>
      ),
    }));
    const productId = '0190f000-0000-7000-8000-000000000001';
    navigate(`/catalog/products/${productId}`);
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect(await screen.findByText(`productos ${productId}`)).toBeTruthy();
    // El enrutador que ve el lugar: el de la prueba quedó de antes de `resetModules`.
    const router = await import('../../../platform/router.ts');
    act(() => router.navigate('/catalog/products/nada'));
    expect(await screen.findByText('productos ninguno')).toBeTruthy();
  });

  it('en la dirección de una lista, ver qué cambia de esa lista', async () => {
    const listId = '0190e000-0000-7000-8000-000000000003';
    vi.doMock('../price-lists/review/Review.tsx', () => ({
      Review: ({ listId: shown }: { listId: string }) => <p>la lista {shown}</p>,
    }));
    navigate(`/catalog/lists/${listId}`);
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect(await screen.findByText(`la lista ${listId}`)).toBeTruthy();
  });

  it('en la dirección de un proveedor, su pantalla; sin red, lo dice', async () => {
    const supplierId = '0190d000-0000-7000-8000-000000000001';
    vi.doMock('../price-lists/supplier/SupplierScreen.tsx', () => ({
      SupplierScreen: ({ supplierId: shown }: { supplierId: string }) => (
        <p>el proveedor {shown}</p>
      ),
    }));
    navigate(`/catalog/suppliers/${supplierId}`);
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect(await screen.findByText(`el proveedor ${supplierId}`)).toBeTruthy();
  });

  it('sin red, tampoco el proveedor', async () => {
    vi.doMock('../price-lists/supplier/SupplierScreen.tsx', () => Promise.reject(new Error('no')));
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    navigate('/catalog/suppliers/0190d000-0000-7000-8000-000000000001');
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect((await screen.findByRole('status')).textContent).toContain('Sin conexión');
  });

  it('sin red, tampoco ver qué cambia', async () => {
    vi.doMock('../price-lists/review/Review.tsx', () => Promise.reject(new Error('no está')));
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    navigate('/catalog/lists/0190e000-0000-7000-8000-000000000003');
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect((await screen.findByRole('status')).textContent).toContain('Sin conexión');
  });

  it('sin red, dice «Sin conexión», en Productos y en Listas', async () => {
    vi.doMock('./Products.tsx', () => Promise.reject(new Error('no está')));
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect((await screen.findByRole('status')).textContent).toContain('Sin conexión');
  });

  it('sin red, tampoco Listas', async () => {
    vi.doMock('../price-lists/Suppliers.tsx', () => Promise.reject(new Error('no está')));
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    navigate('/catalog/suppliers');
    const { CatalogSlot } = await import('./Slot.tsx');
    render(<CatalogSlot />);
    expect((await screen.findByRole('status')).textContent).toContain('Sin conexión');
  });
});
