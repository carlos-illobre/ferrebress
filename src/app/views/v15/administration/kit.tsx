// El conductor de Administración en la 1.5 (ADR-019, ADR-026): la pantalla montada con el servidor de
// mentira, en la computadora o en el celular, con las pantallas y los paneles de muestra que ponen otros
// módulos (IA, Archivos de listas y los demás llegan con su módulo), y cómo está armado su HTML.
import { cleanup, render } from '@testing-library/preact';
import { vi } from 'vitest';
import { initial, now } from '../../../modules/administration/scenario-kit.ts';
import { forgetSlots, registerSlot } from '../../../modules/frame/index.ts';
import type { AdministrationPanel, AdministrationScreen } from '../../../modules/frame/model.ts';
import { person as me } from '../../../modules/sign-in/index.ts';
import { navigate } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { syncServerTime } from '../../../platform/server/clock.ts';
import { fakeServer, type Reply } from '../../../testing/fake-server.ts';
import * as media from '../../../testing/media.ts';
import { administrator } from '../../../testing/person.ts';
import { Administration } from './Administration.tsx';

export { initial, seller } from '../../../modules/administration/scenario-kit.ts';

type Who = Parameters<typeof me.set>[0];

export const admin: Who = {
  userId: 'ruben',
  name: 'Rubén Paredes',
  email: 'ruben@example.com',
  ...administrator,
};

// Una pantalla de muestra de otro módulo, entre los accesos directos.
export function sampleScreen(
  entry: Omit<AdministrationScreen, 'slot' | 'screen' | 'title'> & {
    title: string;
  },
) {
  registerSlot<AdministrationScreen>({
    ...entry,
    slot: 'administration.screens',
    title: { long: entry.title, short: entry.title },
    screen: () => <p>{`Pantalla de ${entry.title}`}</p>,
  });
}

// Un panel de muestra de otro módulo, dentro de un grupo.
export function samplePanel(entry: Omit<AdministrationPanel, 'slot' | 'panel'>, says: string) {
  registerSlot<AdministrationPanel>({
    ...entry,
    slot: 'administration.panels',
    panel: () => <p>{says}</p>,
  });
}

// `phone`: en el celular, con la lista de los grupos y una página por grupo.
export function openAdministration({
  routes = {},
  who = admin,
  phone = false,
}: {
  routes?: Record<string, Reply | Reply[]>;
  who?: Who;
  phone?: boolean;
} = {}) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(phone ? 'Android' : 'Windows');
  // El celular es lo angosto (ADR-034): la pantalla elige con el ancho.
  media.stubMedia((query) => query.includes('max-width') && phone);
  syncServerTime(now);
  online.set(true);
  // Cada vez otra persona: lo último que se vio es de cada una (sin conexión, R1.6).
  me.set(who && { ...who });
  navigate('/administration');
  const server = fakeServer({
    '/api/administration': { body: initial },
    '/api/administration/rounding': { body: { total: 0, changes: {}, examples: [] } },
    '/api/permissions/settings.change/roles': { body: { roles: ['Administrador'] } },
    ...routes,
  });
  render(
    <div id="app" data-layer="">
      <Administration />
    </div>,
  );
  return server;
}

// Cierra la pantalla y olvida lo de muestra, para abrirla de nuevo en la misma prueba.
export const forgetSamples = () => {
  cleanup();
  forgetSlots();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
};

// Las partes de Administración que las pruebas miran (ADR-019).
const parts = {
  // Las letras de los grupos, sin la de «Grupos» (Alt + G).
  letters: '.group-nav label .key',
  marked: '.marked',
  focused: ':focus',
  // Lo que haría cada opción, plegado (Previews.tsx): el desplegable, sus semanas y la tira del día.
  preview: '.setting details',
  weeks: '.weeks i',
  strip: '.day-strip',
} as const;
export const one = (name: keyof typeof parts) => document.querySelector<HTMLElement>(parts[name]);
export const all = (name: keyof typeof parts) => [
  ...document.querySelectorAll<HTMLElement>(parts[name]),
];
