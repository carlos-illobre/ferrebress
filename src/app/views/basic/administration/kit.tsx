// Lo que comparten las pruebas de Administración: los ajustes de arranque como los trae el servidor y
// la pantalla montada con un servidor de mentira, vista por un Administrador o por quien no tiene el
// permiso.
import { render, screen } from '@testing-library/preact';
import { initial, now } from '../../../modules/administration/scenario-kit.ts';
import { person as me } from '../../../modules/sign-in/index.ts';
import { online } from '../../../platform/server/api.ts';
import { syncServerTime } from '../../../platform/server/clock.ts';
import { fakeServer, type Reply } from '../../../testing/fake-server.ts';
import { administrator } from '../../../testing/person.ts';
import { Toasts } from '../ui/toast/Toast.tsx';
import { Administration } from './Administration.tsx';

export { initial, now, seller } from '../../../modules/administration/scenario-kit.ts';

const empty = { body: { total: 0, changes: {}, examples: [] } };
const holders = { body: { roles: ['Administrador'] } };

export function openAdministration(
  routes: Record<string, Reply | Reply[]> = {},
  who: Parameters<typeof me.set>[0] = {
    userId: 'ruben',
    name: 'Rubén Paredes',
    email: 'ruben@example.com',
    ...administrator,
  },
) {
  syncServerTime(now);
  online.set(true);
  me.set(who);
  const server = fakeServer({
    '/api/administration': { body: initial },
    '/api/administration/rounding': empty,
    '/api/permissions/settings.change/roles': holders,
    ...routes,
  });
  render(
    <>
      <div id="app" data-layer="">
        <Administration />
      </div>
      <Toasts />
    </>,
  );
  return server;
}

export const toast = () => document.querySelector('.toast')?.textContent ?? '';
export const tab = (name: RegExp) => screen.getByRole('tab', { name });
export const option = (name: RegExp) =>
  screen
    .getAllByRole('button', { name })
    .find((one) => one.classList.contains('admin-option')) as HTMLElement;
export const saveOf = (key: string) => `/api/administration/settings/${key}`;

// Las partes de Administración que las pruebas miran (ADR-019).
const parts = {
  weeks: '.admin-weeks i',
  clockTime: '.admin-clock-time',
  bigNumber: '.admin-big b',
} as const;
export const one = (name: keyof typeof parts) => document.querySelector<HTMLElement>(parts[name]);
export const all = (name: keyof typeof parts) => [
  ...document.querySelectorAll<HTMLElement>(parts[name]),
];
// Si un botón es una de las opciones de un ajuste.
export const isOption = (button: Element) => button.classList.contains('admin-option');
