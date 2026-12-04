// Un valor que cambia seguido (lo que se escribe en un buscador), recién cuando deja de cambiar por
// un rato: así se pide una vez después de la última letra y no una por cada letra.
import { useEffect, useState } from 'preact/hooks';

export function useSettled<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const wait = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(wait);
  }, [value, ms]);
  return settled;
}
