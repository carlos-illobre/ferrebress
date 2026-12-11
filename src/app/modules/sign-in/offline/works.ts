// Si este dispositivo trabaja sin conexión para quien entró (Zócalo 08 · R5; frame.md § 7.2): tiene
// «Trabajar sin conexión» prendido y es suyo. El marco de la 1.5 lo usa para dejar encendido, sin red,
// lo que declara que anda sin ella (Zócalo 00 · E24, E25); lo pasa la composición de la vista.
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { useStore } from '../../../platform/store.ts';
import { offlineOption } from './option.ts';

export function useWorksOffline(who: Person | undefined): boolean {
  const option = useStore(offlineOption);
  return who !== undefined && option?.person.userId === who.userId;
}
