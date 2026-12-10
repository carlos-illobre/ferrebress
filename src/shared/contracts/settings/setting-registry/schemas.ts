// Las formas que se repiten en los ajustes: un entero de una lista de opciones o de un rango.
import * as z from 'zod/mini';

export const oneOf = (options: readonly number[]) =>
  z.int().check(z.refine((n) => options.includes(n)));

export const between = (range: { readonly min: number; readonly max: number }) =>
  z.int().check(z.minimum(range.min), z.maximum(range.max));
