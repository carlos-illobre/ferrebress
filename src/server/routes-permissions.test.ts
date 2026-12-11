// Cerrado por defecto (diseño de 02, § 21): cada ruta de /api dice qué pide, su `need` o solo la
// sesión, o que es pública (entrar, la salud del servidor). Esta prueba recorre las rutas que tiene
// Hono y lee lo que declara cada una en sus pasos: una ruta nueva que no está en la tabla, o que no
// pide lo que dice la tabla, no pasa. Y cada una se pide sin lo que pide: sin la sesión, 401; sin el
// permiso, 403 con el que falta, y la sesión sigue (02 · R7.6).
import { missingPermission, type Need } from '@ferrebress/shared/contracts/can';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { needOf } from './platform/permissions.ts';
import { createDevice } from './testing/sign-in/sign-in-server.ts';
import { createRolesKit, type RolesKit } from './testing/users/roles-kit.ts';

type Needs = 'public' | 'session' | Need;

const routes: Record<string, Needs> = {
  'GET /api/health': 'public',
  'GET /api/start': 'public',
  'GET /api/sign-in/google/nonce': 'public',
  'POST /api/sign-in/google': 'public',
  'POST /api/sign-in/passkey/options': 'public',
  'POST /api/sign-in/passkey': 'public',
  'POST /api/sign-in/offline': 'public',
  'POST /api/sign-in/codes': 'public',
  // El canal común se abre con sesión o sin ella: lo que pide cada tema lo decide el tema (diseño de
  // 03, § 3.3), y un tema con sesión, sin ella, se rechaza.
  'GET /api/realtime': 'public',
  'POST /api/realtime/subscriptions': 'public',
  // El vínculo (capítulo 03): con sesión, sin permiso propio (R1.2).
  'GET /api/sign-in/device-nonce': 'public',
  'POST /api/me/device-name': 'session',
  'GET /api/me/devices': 'session',
  'POST /api/me/sessions/:sessionId/close': 'session',
  'POST /api/me/sessions/close': 'session',
  'POST /api/me/devices/:deviceKey/cut': 'session',
  'POST /api/me/passkey/remove': 'session',
  'POST /api/device-link/codes/read': 'session',
  'POST /api/device-link/codes/accept': 'session',
  'POST /api/device-link/unpair': 'session',
  'POST /api/device-link/pause': 'session',
  'POST /api/device-link/resume': 'session',
  'GET /api/device-link/check': 'session',
  'POST /api/device-link/signal': 'session',
  'POST /api/device-link/relay': 'session',
  'POST /api/device-link/report': 'session',
  'POST /api/sign-in/codes/claim': 'public',
  'POST /api/sign-in/codes/cancel': 'public',
  'POST /api/sign-out': 'public',
  // Leer un código no pide sesión (el celular puede no tenerla); aprobarlo, la huella.
  'POST /api/sign-in/codes/read': 'public',
  'POST /api/sign-in/codes/approve': 'public',
  'POST /api/passkeys/options': 'session',
  'POST /api/passkeys': 'session',
  'GET /api/session': 'session',
  'POST /api/session/confirm/google': 'session',
  'POST /api/session/confirm/passkey/options': 'session',
  'POST /api/session/confirm/passkey': 'session',
  // Los nombres de los roles que cambian los ajustes, para Administración: con sesión (06 · R1.2).
  'GET /api/permissions/settings.change/roles': 'session',
  'GET /api/permissions/:permission/holders': 'users.view',
  'GET /api/users': 'users.view',
  'GET /api/users/:id/access': 'users.cut',
  'POST /api/users': 'users.manage',
  'POST /api/users/:id': 'users.manage',
  'POST /api/users/:id/delete': 'users.manage',
  'POST /api/users/:id/deactivate': 'users.manage',
  'POST /api/users/:id/activate': 'users.manage',
  'POST /api/users/:id/sessions/:sessionId/close': 'users.cut',
  'POST /api/users/:id/sessions/close': 'users.cut',
  'POST /api/users/:id/phones/:phoneId/cut': 'users.cut',
  'GET /api/lost-phones': 'users.cut',
  'GET /api/roles': 'roles.manage',
  'POST /api/roles': 'roles.manage',
  'POST /api/roles/:id': 'roles.manage',
  'POST /api/roles/:id/delete': 'roles.manage',
  'POST /api/users/:id/roles': 'roles.manage',
  'GET /api/audit-log': 'audit-log.view',
  // Administración (capítulo 06): los ajustes se ven con sesión (R1.2); cada uno pide lo suyo para
  // cambiarlo, y lo mira la ruta con la clave (diseño de 06, § 13.3). El logo, lo de los datos del negocio.
  'GET /api/administration': 'session',
  'GET /api/administration/rounding': 'session',
  'POST /api/administration/settings/:key': 'session',
  'POST /api/administration/business/logo': 'settings.change',
  'GET /api/anomalies': 'anomalies.review',
  'POST /api/anomalies/:id/review': 'anomalies.review',
  'POST /api/anomalies/:id/reopen': 'anomalies.review',
  // El catálogo (capítulo 07): ver pide la sesión (R4.1); cambiar, su permiso (R4.2).
  'GET /api/catalog/products': 'session',
  'GET /api/catalog/products/:id': 'session',
  'GET /api/catalog/brands': 'session',
  'GET /api/catalog/photos/:sha': 'session',
  'POST /api/catalog/products/:id/photo': 'catalog.products',
  'POST /api/catalog/products/:id/photo/choose': 'catalog.products',
  'POST /api/catalog/products/:id/barcode': 'catalog.products',
  'POST /api/catalog/products/:id/margin': 'catalog.margins',
  'POST /api/catalog/products/:id/unit': 'catalog.products',
  'POST /api/catalog/products/:id/vat': 'catalog.products',
  'GET /api/price-lists/suppliers': 'session',
  'GET /api/price-lists/suppliers/inactive': 'price-lists.suppliers',
  'GET /api/price-lists/suppliers/:id': 'session',
  'POST /api/price-lists/suppliers': 'price-lists.suppliers',
  'POST /api/price-lists/suppliers/:id': 'price-lists.suppliers',
  'POST /api/price-lists/suppliers/:id/terms': 'price-lists.suppliers',
  'POST /api/price-lists/suppliers/:id/deactivate': 'price-lists.suppliers',
  'POST /api/price-lists/suppliers/:id/reactivate': 'price-lists.suppliers',
  'POST /api/price-lists/lists': 'price-lists.load',
  'GET /api/price-lists/lists/:id': 'price-lists.costs',
  'POST /api/price-lists/lists/:id/size': 'price-lists.load',
  'POST /api/price-lists/lists/:id/scope': 'price-lists.load',
  'POST /api/price-lists/lists/:id/cancel': 'price-lists.load',
  'POST /api/price-lists/lists/:id/supplier': 'price-lists.load',
  'POST /api/price-lists/lists/:id/apply': 'price-lists.load',
  'POST /api/price-lists/lists/:id/discard': 'price-lists.load',
  'GET /api/price-lists/lists/:id/rows': 'price-lists.costs',
  'GET /api/price-lists/suppliers/:id/lists': 'price-lists.costs',
  'GET /api/price-lists/suppliers/:id/items': 'price-lists.costs',
  'GET /api/price-lists/readers': 'session',
  'POST /api/price-lists/readers/:id/active': 'settings.change',
  'POST /api/price-lists/readers/:id/supplier': 'settings.change',
  'GET /api/price-lists/files': 'price-lists.costs',
  'POST /api/price-lists/files/:sha/delete': 'settings.change',
  'POST /api/price-lists/files/:sha/restore': 'settings.change',
  'GET /api/price-lists/lists/:id/file': 'price-lists.costs',
  'GET /api/audit-log/new': 'audit-log.view',
  'GET /api/audit-log/people': 'audit-log.view',
  'GET /api/audit-log/day': 'audit-log.view',
  // Los atajos elegidos (Zócalo 13 · R5): solo los de la persona de la sesión, con su permiso.
  'GET /api/me/shortcuts': 'keyboard-shortcuts.use',
  'PUT /api/me/shortcuts': 'keyboard-shortcuts.use',
};

const anyId = '00000000-0000-7000-8000-000000000999';
const pathOf = (route: string) =>
  (route.split(' ')[1] as string).replace(':permission', 'users.view').replace(/:\w+/g, anyId);

describe('lo que pide cada ruta de /api', () => {
  let kit: RolesKit;
  beforeAll(async () => {
    kit = await createRolesKit();
  });
  afterAll(() => kit.server.close());

  // Las únicas que piden la sesión dentro de la ruta y no en un paso: vincular la huella mira además
  // que se haya pasado por Google hace poco (sign-in, `requireSession`). Su 401 lo prueba abajo.
  const sessionInside = ['POST /api/passkeys/options', 'POST /api/passkeys'];

  // Lo que declara cada ruta registrada en sus pasos: el `need` del paso de permisos o, si no tiene, la
  // sesión si la exige, y si no, nada.
  const declared = () => {
    const steps = new Map<string, unknown[]>();
    // Los pasos de todas las rutas (`/api/*`) no son rutas; una ruta para todos los métodos, sí.
    for (const route of kit.server.http.routes as {
      method: string;
      path: string;
      handler: unknown;
    }[])
      if (route.path.startsWith('/api/') && !route.path.endsWith('*')) {
        const key = `${route.method} ${route.path}`;
        steps.set(key, [...(steps.get(key) ?? []), route.handler]);
      }
    const needOfRoute = (handlers: unknown[]): Needs =>
      handlers.map(needOf).find((need) => need !== undefined) ??
      (handlers.includes(kit.server.platform.sessions.require) ? 'session' : 'public');
    return Object.fromEntries(
      [...steps].map(([key, handlers]) => [
        key,
        sessionInside.includes(key) ? 'session' : needOfRoute(handlers),
      ]),
    );
  };

  it('cada ruta registrada declara su `need`, y es el de la tabla', () => {
    expect(declared()).toEqual(routes);
  });

  // Lo mismo con los temas del canal: cada uno dice si se escucha sin sesión, y uno nuevo que no está
  // en la tabla no pasa. Sin sesión, uno con sesión no se abre.
  const topics: Record<string, 'public' | 'session'> = {
    'price-lists.list': 'session',
    'sign-in.codes': 'public',
    'device-link.code': 'session',
    'device-link.pairing': 'session',
    'audit-log.new': 'session',
  };

  it('cada tema del canal dice si se escucha sin sesión; sin ella, uno con sesión no se abre', async () => {
    const declared = kit.server.platform.realtime.topics();
    expect(
      Object.fromEntries(declared.map((t) => [t.name, t.anonymous ? 'public' : 'session'])),
    ).toEqual(topics);
    const stranger = createDevice(kit.server);
    for (const [name, needs] of Object.entries(topics)) {
      if (needs === 'public') continue;
      const reply = await stranger.request(`/api/realtime?s=${name}`);
      expect([name, reply.status]).toEqual([name, 401]);
    }
  });

  // La subida de una lista, la de una foto y la del logo del negocio son los únicos caminos que reciben
  // un archivo (diseño de 08, § 3, de 07b2a, § 3, y de 06, § 13.10).
  const uploads = [
    'POST /api/price-lists/lists',
    'POST /api/catalog/products/:id/photo',
    'POST /api/administration/business/logo',
  ];
  const as = (route: string) =>
    uploads.includes(route) ? { 'Content-Type': 'application/octet-stream' } : {};

  it('sin la sesión, 401', async () => {
    const stranger = createDevice(kit.server);
    for (const [route, needs] of Object.entries(routes)) {
      if (needs === 'public') continue;
      const method = route.split(' ')[0];
      const reply = await stranger.request(
        pathOf(route),
        method === 'GET' ? undefined : {},
        as(route),
        method,
      );
      expect([route, reply.status]).toEqual([route, 401]);
    }
  });

  it('users-E47: sin el permiso, 403 con el que falta, y la sesión sigue', async () => {
    const granted = ['offline.work'] as const;
    const nobody = await kit.person([await kit.role('Sin Usuarios', [...granted])]);
    for (const [route, needs] of Object.entries(routes)) {
      if (needs === 'public' || needs === 'session') continue;
      const method = route.split(' ')[0];
      const reply = await nobody.device.request(
        pathOf(route),
        method === 'GET' ? undefined : {},
        as(route),
        method,
      );
      expect([route, reply.status, reply.body]).toEqual([
        route,
        403,
        { error: 'forbidden', permission: missingPermission({ permissions: granted }, needs) },
      ]);
    }
    expect((await nobody.device.request('/api/start')).body.person.userId).toBe(nobody.id);
  });
});
