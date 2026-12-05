// La forma de lo que el catálogo pone en valores con nombre (ADR-019): lo buscado y los filtros, con
// los topes del contrato (07 · R3.1), y la primera página. Lo que llega del otro dispositivo sin esa
// forma no entra.
import { type ProductsPage, searchLimits } from '@ferrebress/shared/contracts/catalog';
import * as z from 'zod/mini';

const text = z.string().check(z.maxLength(searchLimits.letters));

export const catalogSchemas = {
  max: searchLimits.letters,
  q: text,
  brand: z.nullable(text),
  show: z.enum(['all', 'noPrice', 'discontinued']),
  page: z.custom<ProductsPage>(
    (value) =>
      typeof value === 'object' &&
      value !== null &&
      Array.isArray((value as { products?: unknown }).products),
  ),
};
