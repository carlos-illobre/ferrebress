// Abrir un producto (diseño de la aplicación de 07, § 1): solo con un UUID, que se pega a la dirección.
import { afterEach, describe, expect, it } from 'vitest';
import { navigate, route } from '../../platform/router.ts';
import { id } from '../../views/basic/catalog/products-kit.tsx';
import { openProduct } from './pages.ts';

describe('abrir un producto', () => {
  afterEach(() => navigate('/', { replace: true }));

  it('con un UUID, su ficha; con otro texto, nada', () => {
    navigate('/catalog', { replace: true });
    openProduct('../../administration');
    expect(route.get().path).toBe('/catalog');
    openProduct(id(3));
    expect(route.get().path).toBe(`/catalog/products/${id(3)}`);
  });
});
