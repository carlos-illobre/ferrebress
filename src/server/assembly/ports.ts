// Los puertos hacia adelante (ADR-028; arquitectura, «Los puertos»): lo que un módulo le pide a uno que va
// después. El armado crea el puerto antes que los dos, se lo da al que lo pide y lo llena con la fachada
// del otro cuando ya existe. Un puerto sin llenar es un error de armado: lo encuentra el control al
// arrancar (check.ts), no la primera persona que lo usa.

export type PortInfo = { readonly name: string; readonly asks: string; readonly fills: string };

export type Port<T> = { get(): T; fill(value: T): void };

export function createPorts() {
  const open = new Set<PortInfo>();
  const port = <T>(info: PortInfo): Port<T> => {
    let filled: T | undefined;
    open.add(info);
    return {
      // Solo se usa después del control, que ya vio que está lleno.
      get: () => filled as T,
      fill: (value) => {
        filled = value;
        open.delete(info);
      },
    };
  };
  return { port, unfilled: (): readonly PortInfo[] => [...open] };
}

export type Ports = ReturnType<typeof createPorts>;
