// Las escenas de las capturas del manual (diseño del manual, § 3): cómo se arma cada pantalla con
// respuestas de mentira y qué señala cada punto. Siempre como en producción (sin el marco ni el
// cartel del ambiente de pruebas), con una persona inventada y el reloj fijo.

import { type BrowserContext, expect, type Locator, type Page } from '@playwright/test';
import { catalog } from '../../src/shared/assembly/permissions.ts';
import type { Device } from '../../src/shared/contracts/manual.ts';
import type { Person, StartResponse } from '../../src/shared/contracts/sign-in.ts';

export type Scene = {
  name: string;
  device: Device;
  prepare: (page: Page, context: BrowserContext) => Promise<void>;
  points: Record<string, (page: Page) => Locator>;
};

export const now = new Date('2026-10-28T12:00:00-03:00');
export const ana: Person = {
  userId: 'u1',
  name: 'Ana Gómez',
  email: 'ana@example.com',
  roles: [{ id: '0190a000-0000-7000-8000-00000000a001', name: 'Administrador' }],
  permissions: catalog.permissions.map((one) => one.id),
  rolesChangedBy: null,
  rolesChangedAt: null,
};

// La cabecera de producción, con la hora del reloj fijo: «hace…» no cambia de un día a otro.
const time = { 'X-Ferrebress-Time': String(now.getTime()) };
export const header = () => ({ 'X-Ferrebress': 'v=screens; e=production', ...time });

export const start = (person?: Person): StartResponse => ({
  environment: 'production',
  version: 'screens',
  googleClientId: 'screens',
  googleScriptUrl: '/google-button-screens.js',
  businessTimeZone: 'America/Argentina/Buenos_Aires',
  googleNonce: 'screens',
  ...(person && { person }),
});

// /api/start contesta como producción, con la persona si hay sesión guardada.
export async function answerStart(page: Page, person?: Person): Promise<void> {
  await page.route('**/api/start', (route) =>
    route.fulfill({ json: start(person), headers: header() }),
  );
}

// Los roles de las escenas: el Administrador, que tienen todos (02 · R7.4).
const adminRole = ana.roles[0] as { id: string; name: string };
export const sceneRoles = [
  { ...adminRole, description: 'Puede todo: las personas, sus sesiones y los roles.' },
];
export const sceneRoleRows = () => [
  { ...sceneRoles[0], system: true, version: 1, permissions: ana.permissions },
];

// La lista de Usuarios, que el marco abre al entrar: la persona y dos más, inventadas.
export const hour = 3_600_000;
export const row = (id: string, name: string, lastSignInAt: number | null, self = false) => ({
  id,
  name,
  displayName: name,
  email: self ? ana.email : `${id}@example.com`,
  active: true,
  self,
  authorizedAt: now.getTime() - 900 * hour,
  authorizedBy: null,
  deactivatedAt: null,
  lastSignInAt,
  neverSignedIn: lastSignInAt === null,
  version: 1,
  sessions: lastSignInAt === null ? 0 : 1,
  phones: 0,
  roleIds: [adminRole.id],
  outranks: false,
});

export async function answerUsers(page: Page | BrowserContext, person: Person): Promise<void> {
  const people = [
    // Lejos del borde de la hora: con 2 horas justas, unos milisegundos cambian el texto.
    row(person.userId, person.name, now.getTime() - 2.5 * hour, true),
    row('lucia', 'Lucía Fernández', now.getTime() - 50 * hour),
    row('pedro', 'Pedro Giménez', null),
  ];
  await page.route('**/api/users', (route) =>
    route.fulfill({ json: { people, roles: sceneRoles }, headers: header() }),
  );
  const roles = { roles: sceneRoleRows() };
  await page.route('**/api/roles', (route) => route.fulfill({ json: roles, headers: header() }));
  // La tarjeta de la primera, que la computadora abre sola.
  await page.route('**/api/users/*/access', (route) =>
    route.fulfill({ json: { sessions: [], phones: [] }, headers: header() }),
  );
}

// Con la sesión guardada; `answer` contesta lo de Usuarios (las escenas de 02 traen más personas).
export async function signedIn(page: Page, person: Person, answer = answerUsers): Promise<void> {
  await page.addInitScript((saved) => localStorage.setItem('session', JSON.stringify(saved)), {
    sessionId: 's',
    person,
  });
  await answerStart(page, person);
  await answer(page, person);
  await page.goto('/');
  await page.locator('.users-row').first().waitFor({ state: 'attached' });
}

async function entrance(page: Page): Promise<void> {
  await answerStart(page);
  await page.goto('/');
  await expect(page.locator('.google[data-drawn] iframe')).toBeVisible();
}

// La G del botón de Google, que se dibuja en su propio marco: el aro va sobre ella (pedido de Carlos).
const googleMark = (page: Page) =>
  page.frameLocator('.google iframe').locator('[role="button"] > span').first();

const offlineNotice = (page: Page) => page.getByText('Para entrar hace falta internet');
const buttonIcon = (name: RegExp) => (page: Page) =>
  page.getByRole('button', { name }).locator('svg').first();

async function openMore(page: Page, person: Person): Promise<void> {
  await signedIn(page, person);
  await page.getByRole('button', { name: 'Más', exact: true }).click();
}

export const scenes: Scene[] = [
  {
    name: 'desktop-entrance',
    device: 'computer',
    prepare: async (page) => {
      await entrance(page);
      await expect(page.locator('.qr > svg > path')).toBeVisible();
    },
    points: { qr: (page) => page.locator('.qr'), google: googleMark },
  },
  {
    name: 'desktop-entrance-offline',
    device: 'computer',
    prepare: async (page, context) => {
      await entrance(page);
      await context.setOffline(true);
      await expect(offlineNotice(page)).toBeVisible();
    },
    points: { notice: offlineNotice },
  },
  {
    name: 'desktop-frame-sign-out',
    device: 'computer',
    prepare: async (page) => {
      await signedIn(page, ana);
      await expect(page.getByRole('button', { name: /Salir/ })).toBeVisible();
      // La tarjeta de la primera de la lista, que se abre sola, ya cargada.
      await expect(page.getByText(/No te podés dar de baja vos/)).toBeVisible();
    },
    points: {
      card: (page) => page.getByRole('region', { name: 'Tu sesión' }),
      'sign-out': (page) => page.getByRole('button', { name: /Salir/ }),
      first: (page) => page.getByRole('heading', { name: 'Usuarios', level: 1 }),
    },
  },
  {
    name: 'phone-entrance',
    device: 'phone',
    prepare: entrance,
    points: {
      google: googleMark,
      fingerprint: buttonIcon(/Ingresar con huella/),
      scan: buttonIcon(/Escanear código QR/),
    },
  },
  {
    name: 'phone-google-offline',
    device: 'phone',
    prepare: async (page, context) => {
      await entrance(page);
      await context.setOffline(true);
      await expect(offlineNotice(page)).toBeVisible();
    },
    points: { notice: offlineNotice },
  },
  {
    name: 'phone-offline-finger',
    device: 'phone',
    prepare: async (page, context) => {
      const contact = now.getTime() - 3_600_000;
      await page.addInitScript(
        ({ at, person }) => {
          localStorage.setItem('offline-option', JSON.stringify({ person, revoked: false }));
          localStorage.setItem('offline-contact', JSON.stringify({ at, maxSeenAt: at }));
        },
        { at: contact, person: ana },
      );
      await entrance(page);
      await context.setOffline(true);
      await expect(page.getByText(/Sin conexión: podés entrar con la huella hasta/)).toBeVisible();
    },
    points: { until: (page) => page.getByText(/Sin conexión: podés entrar con la huella hasta/) },
  },
  {
    name: 'phone-not-confirmed',
    device: 'phone',
    prepare: async (page) => {
      await page.addInitScript(
        (person) =>
          localStorage.setItem(
            'session',
            JSON.stringify({ person, closedReason: 'offline-not-confirmed' }),
          ),
        ana,
      );
      await entrance(page);
      await expect(page.getByText('No se pudo confirmar tu entrada sin conexión')).toBeVisible();
    },
    points: { notice: (page) => page.getByText('No se pudo confirmar tu entrada sin conexión') },
  },
  {
    name: 'phone-settings-offline',
    device: 'phone',
    prepare: async (page) => {
      await openMore(page, { ...ana, offline: true });
      await page.getByRole('button', { name: /Configuración/ }).click();
      const option = page.getByRole('switch', { name: 'Trabajar sin conexión' });
      await option.click();
      await expect(option).toHaveAttribute('aria-checked', 'true');
    },
    points: {
      offline: (page) =>
        page.getByRole('switch', { name: 'Trabajar sin conexión' }).locator('.switch'),
    },
  },
  {
    name: 'phone-more-sign-out',
    device: 'phone',
    prepare: async (page) => {
      await openMore(page, ana);
      // Hasta el final, siempre igual, y sin el foco del botón tocado: la captura sale idéntica.
      await page.locator('.phone-more').evaluate((more) => {
        more.scrollTop = more.scrollHeight;
        (document.activeElement as HTMLElement | null)?.blur();
      });
    },
    points: {
      more: (page) => page.getByRole('button', { name: 'Más', exact: true }),
      'sign-out': (page) => page.getByRole('button', { name: /Salir/ }).last(),
    },
  },
];
