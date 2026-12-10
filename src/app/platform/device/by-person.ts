// Lo que el dispositivo guarda de cada persona bajo una clave (`{ [persona]: valor }`), con un tope de
// personas: la que guardó hace más tiempo sale primero. Lo guardado lo puede tocar cualquiera con el
// dispositivo, así que se valida al leer con el esquema y lo que no tiene forma se descarta. Sin nada
// del negocio.
import type * as z from 'zod/mini';
import { readStored, store } from './storage.ts';

export function byPerson<T>(key: string, schema: z.ZodMiniType<T>, max: number) {
  // Lo guardado que tiene forma, la que guardó más recientemente al final.
  const read = (): [string, T][] => {
    const raw = readStored<unknown>(key);
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return [];
    return Object.entries(raw)
      .flatMap(([id, value]): [string, T][] => {
        const parsed = schema.safeParse(value);
        return parsed.success ? [[id, parsed.data]] : [];
      })
      .slice(-max);
  };
  return {
    get: (id: string): T | undefined => read().find(([saved]) => saved === id)?.[1],
    set(id: string, value: T): void {
      const others = read().filter(([saved]) => saved !== id);
      store(key, Object.fromEntries([...others, [id, value]].slice(-max)));
    },
  };
}
