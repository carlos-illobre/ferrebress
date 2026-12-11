// El control del armado del servidor (assembly.md § 4): el de lo compartido (los roles fijos, la cabecera)
// más lo propio del servidor, los puertos hacia adelante. Corre al arrancar, antes de tocar la base, y
// en una prueba; el error dice el registro y el módulo.
import { checkRegistries as checkShared } from '@ferrebress/shared/assembly/check';
import type { PortInfo } from './ports.ts';

export type Registries = Parameters<typeof checkShared>[0];

export function checkRegistries({
  ports,
  ...shared
}: Registries & { readonly ports: readonly PortInfo[] }): void {
  checkShared(shared);
  const [open] = ports;
  if (open)
    throw new Error(
      `El armado no cierra: los puertos de «${open.asks}»: «${open.name}» no está lleno (lo llena «${open.fills}»)`,
    );
}
