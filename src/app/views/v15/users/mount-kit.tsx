// Lo que comparten los conductores de Usuarios de la 1.5 (ADR-019): montar una pestaña como la ve Lucía
// Ferreyra, con sus permisos, en la computadora o en el celular, con la hora y el servidor de mentira.

import { render } from '@testing-library/preact';
import type { ComponentType } from 'preact';
import { person as me } from '../../../modules/sign-in/index.ts';
import { navigate } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { syncServerTime } from '../../../platform/server/clock.ts';
import { fakeServer, type Reply } from '../../../testing/fake-server.ts';
import { stubMedia } from '../../../testing/media.ts';
import { administrator } from '../../../testing/person.ts';

// La hora que dice el servidor de mentira en cada respuesta.
export const now = 1_700_000_000_000;

export type Mount = {
  routes: Record<string, Reply | Reply[]>;
  // `phone`: menos de 900 px.
  phone: boolean;
  path: string;
  // Los permisos que no tiene quien mira.
  without?: string[];
};

export function mountUsers(Tab: ComponentType, { routes, phone, path, without = [] }: Mount) {
  syncServerTime(now);
  online.set(true);
  me.set({
    userId: 'lucia',
    name: 'Lucía Ferreyra',
    email: 'lucia@example.com',
    ...administrator,
    permissions: administrator.permissions.filter((id) => !without.includes(id)),
  });
  stubMedia((query) => query.includes('max-width') === phone);
  navigate(path, { replace: true, force: true });
  const server = fakeServer(routes);
  render(
    <div id="app" data-layer="">
      <Tab />
    </div>,
  );
  return server;
}
