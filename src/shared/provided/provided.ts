// Lo que un módulo genérico recibe de afuera al arrancar (ADR-025, T152; assembly.md § 6): el catálogo de
// permisos, el registro de los ajustes. Lo genérico lo usa sin importar a quien lo arma; el armado se lo
// da desde el `main.ts` de cada lado, y las pruebas, desde su `setup.ts`. Usarlo antes de que llegue
// falla con su nombre, así un arranque mal armado no sigue con un registro vacío.

export type Provided<T extends object> = {
  provide(value: T): void;
  // Lee lo que llegó en cada uso: lo pueden nombrar los módulos antes de que llegue.
  readonly value: T;
};

// Guardado en la página o el proceso, no en el módulo: una prueba que vuelve a cargar los módulos
// (`vi.resetModules`) sigue viendo lo que dio el armado.
const store = globalThis as { [key: symbol]: object | undefined };

export function provided<T extends object>(what: string): Provided<T> {
  const key = Symbol.for(`provided: ${what}`);
  const current = (): T => {
    const given = store[key];
    if (!given) throw new Error(`Falta ${what}: lo da el armado al arrancar`);
    return given as T;
  };
  return {
    provide: (value) => {
      store[key] = value;
    },
    value: new Proxy({} as T, { get: (_, name) => Reflect.get(current(), name) }),
  };
}
