// Un servidor con personas y entrar, y lo que necesita una prueba para hablarle como la
// aplicación: el origen, el dispositivo, la llave de prueba y la cookie de la sesión.
import { generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { deviceProofHeaderName, deviceProofMessage } from '@ferrebress/shared/contracts/sign-in';
import type { Kysely } from 'kysely';
import type { createServer } from '../../app.ts';
import { boot } from '../../assembly/boot.ts';
import { createModules } from '../../assembly/modules.ts';
import type { SettingConfirmations } from '../../modules/administration/index.ts';
import type { PriceListsOptions } from '../../modules/price-lists/index.ts';
import { type UsersTables, usersData } from '../../modules/users/data.ts';
import { addFirstAdministrator } from '../../modules/users/first.ts';
import { type RolesTables, rolesData } from '../../modules/users/roles/data.ts';
import type { Clock } from '../../platform/clock.ts';
import type { Platform } from '../../platform/modules.ts';
import { appHeaders, testConfig } from '../config.ts';
import { createTestGoogle } from './google.ts';

export const chromeWindows =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36';

export type SignInServerOptions = {
  wait?: (ms: number) => Promise<void>;
  confirmations?: SettingConfirmations;
  // Las listas de precios: dónde se guardan los archivos (el proceso lector los lee del disco), dónde
  // están los lectores de un programador y los procesos lectores.
  filesPath?: string;
  // Dónde está el contenedor de las fotos (ADR-023); sin ella, un proceso propio.
  imagesUrl?: string;
  priceLists?: PriceListsOptions;
  // Achicar la imagen de prueba al arrancar, como el servidor de verdad: solo las pruebas de las fotos.
  checkImages?: boolean;
  // Rutas que suma la prueba (lo que harán módulos que todavía no están), antes del primer pedido.
  testRoutes?: (platform: Platform) => void;
};

// Da de baja a alguien como lo hace Usuarios, desde otra persona activa que se suma para eso, es
// Superadministrador y ya entró: así la regla de no quedarse sin nadie (02 · R1.3; Zócalo 02 · R7.15)
// no frena las pruebas que dan de baja a la única. La otra se carga directo en la base: autorizar pide
// que quien lo hace tenga lo que da (Zócalo 02 · R7.14).
function deactivator(
  server: Awaited<ReturnType<typeof createServer>>,
  users: Modules['users'],
  people: Modules['people'],
) {
  return async (userId: string) => {
    const system = await rolesData(server.platform.db as Kysely<RolesTables>).systemRoleId();
    const email = `otra-${userId}@example.com`;
    const added = { id: randomUUID(), email, name: null, authorizedBy: userId };
    const other = {
      user: await usersData(server.platform.db as Kysely<UsersTables>).insert(added, [system]),
    } as {
      user: { id: string };
    };
    await users.recordSignIn(other.user.id, server.platform.clock.now());
    const user = (await users.findById(userId)) as { version: number };
    return people().deactivate(other.user.id, userId, user.version);
  };
}

type Modules = ReturnType<typeof createModules>;

export async function createSignInServer(clock?: Clock, options: SignInServerOptions = {}) {
  const google = await createTestGoogle(testConfig.GOOGLE_CLIENT_ID);
  const { filesPath, imagesUrl, testRoutes, ...moduleOptions } = options;
  const assembled = createModules({
    googleKeys: google.keys,
    checkImages: false,
    ...moduleOptions,
  });
  const jobs: (() => void)[] = [];
  const schedule = (_: number, run: () => void) => {
    jobs.push(run);
    return () => {};
  };
  // Cuántas consultas a la base hizo el servidor: las pruebas miran cuántas suma cada pedido.
  const queries = { count: 0 };
  const config = {
    ...testConfig,
    ...(filesPath && { FILES_PATH: filesPath }),
    ...(imagesUrl && { IMAGES_URL: imagesUrl }),
  };
  const { users, people, administration, anomalies, catalog, priceLists } = assembled;
  const server = await boot(config, assembled, {
    ...(clock && { clock }),
    schedule,
    onQuery: () => void queries.count++,
  });
  testRoutes?.(server.platform);
  // La primera persona, como la carga la instalación (02 · R1.2).
  await addFirstAdministrator(server.platform.db, server.platform.clock, 'admin@example.com');
  const deactivate = deactivator(server, users, people);
  // Corre ya los trabajos periódicos, como si hubiera pasado su tiempo, y espera que terminen (cada uno
  // devuelve su promesa); después, un momento más para lo que dejan andando.
  const runJobs = async () => {
    await Promise.all(jobs.map((job) => (job as () => unknown)()));
    await new Promise((resolve) => setTimeout(resolve, 50));
  };
  // Cuántas consultas hace lo que se le pase.
  const countQueries = async (run: () => Promise<unknown>) => {
    const before = queries.count;
    await run();
    return queries.count - before;
  };
  return {
    ...server,
    ...{ users, people: people(), administration, deactivate, google, runJobs, countQueries },
    ...{ anomalies, catalog, priceLists },
  };
}

export type SignInServer = Awaited<ReturnType<typeof createSignInServer>>;

type Device = {
  id: string;
  cookie: string;
  proveDevice?: (proofPublicKey: string) => Promise<string>;
};

// Un pedido como lo hace la aplicación, desde Caddy, que anota la cookie que le devuelve el servidor.
async function request(
  server: SignInServer,
  device: Device,
  agent: { userAgent: string; ip: string },
  path: string,
  body?: unknown,
  extra: Record<string, string> = {},
  method = 'POST',
) {
  // Lo que abre una sesión lleva la prueba del dispositivo (diseño de 01, § 6), como la aplicación.
  const proof = (body as { proofPublicKey?: string } | undefined)?.proofPublicKey;
  const headers: Record<string, string> = {
    ...appHeaders(device.id),
    ...(proof &&
      device.proveDevice && { [deviceProofHeaderName]: await device.proveDevice(proof) }),
    ...extra,
    ...(agent.userAgent && { 'User-Agent': agent.userAgent }),
    'X-Real-IP': agent.ip,
    ...(device.cookie && { Cookie: device.cookie }),
  };
  const post = {
    method,
    body: body instanceof Uint8Array ? (body as Uint8Array<ArrayBuffer>) : JSON.stringify(body),
    headers: {
      ...headers,
      Origin: testConfig.PUBLIC_ORIGIN,
      'Content-Type': extra['Content-Type'] ?? 'application/json',
    },
  };
  const fromCaddy = { incoming: { socket: { remoteAddress: testConfig.TRUSTED_PROXY } } };
  const response = await server.http.request(
    path,
    body === undefined ? { headers } : post,
    fromCaddy,
  );
  const cookie = response.headers.get('Set-Cookie');
  if (cookie) device.cookie = cookie.includes('Max-Age=0') ? '' : (cookie.split(';')[0] as string);
  const header = response.headers.get('X-Ferrebress');
  return { status: response.status, body: await response.json(), cookie, header };
}

// Un dispositivo: su identificador, su llave de prueba y la cookie que le dio el servidor.
export function createDevice(
  server: SignInServer,
  { userAgent = chromeWindows, ip = '190.1.2.3' } = {},
) {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  // La llave del dispositivo, que no cambia (diseño de 01, § 6).
  const deviceKey = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const devicePublicKey = deviceKey.publicKey
    .export({ format: 'der', type: 'spki' })
    .toString('base64url');
  const device = {
    id: randomUUID(),
    cookie: '',
    userAgent,
    ip,
    proofPublicKey: publicKey.export({ format: 'der', type: 'spki' }).toString('base64url'),
    prove: (message: string) =>
      sign('sha256', Buffer.from(message), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString(
        'base64url',
      ),
    // Con cuerpo es un POST, salvo que se pida otro método (el PUT de los atajos).
    request: (path: string, body?: unknown, extra?: Record<string, string>, method?: string) =>
      request(server, device, { userAgent, ip }, path, body, extra, method),
    // La cabecera que prueba ser este dispositivo para la sesión que se abre con esa llave de prueba.
    async proveDevice(proofPublicKey: string) {
      const { nonce } = (await device.request('/api/sign-in/device-nonce')).body as {
        nonce: string;
      };
      const message = deviceProofMessage(device.id, nonce, proofPublicKey);
      const signature = sign('sha256', Buffer.from(message), {
        key: deviceKey.privateKey,
        dsaEncoding: 'ieee-p1363',
      }).toString('base64url');
      return `${nonce}.${devicePublicKey}.${signature}`;
    },
    // Abre la aplicación y entra con Google con estos datos del pase.
    async signInWithGoogle(claims: Record<string, unknown>) {
      const start = await device.request('/api/start');
      const credential = await server.google.credential({
        nonce: start.body.googleNonce,
        ...claims,
      });
      return device.request('/api/sign-in/google', {
        credential,
        proofPublicKey: device.proofPublicKey,
      });
    },
  };
  return device;
}
