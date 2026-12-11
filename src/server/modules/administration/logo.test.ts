// El logo de los datos del negocio (06 · R16.2; diseño de 06, § 13.10, tarea 5), con el proceso de las
// imágenes de verdad: un PNG o un JPG de hasta 1 MB, achicado al tamaño de la factura y guardado; lo que
// devuelve es lo que guarda el ajuste `business`.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { memoryFiles, type Stored, single } from '../../platform/storage/files.ts';
import { held } from '../../testing/catalog/photo-scene.ts';
import { appHeaders, testConfig } from '../../testing/config.ts';
import { claimsHuge, noise, plain } from '../../testing/images.ts';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';
import { catalogSettings } from '../catalog/settings.ts';
import { logoOf, removeUnnamedLogos } from './logo.ts';
import { administrationSettings } from './settings.ts';

const octets = { 'Content-Type': 'application/octet-stream' };
const business = {
  legalName: 'Ferretería Del Barrio SRL',
  address: 'Av. Siempreviva 1234, Lanús',
  vatCondition: 'registered',
  pointOfSale: 3,
  phone: '11 5555-0100',
};

describe('el logo del negocio', () => {
  let kit: RolesKit;
  beforeAll(async () => {
    // En el disco, como el servidor de verdad.
    kit = await createRolesKit({ filesPath: mkdtempSync(join(tmpdir(), 'logos-')) });
  });
  afterAll(() => kit.server.close());

  const upload = (data: Uint8Array, device = kit.admin) =>
    device.request('/api/administration/business/logo', data, octets);

  it('06 · R16.2: un PNG se achica al tamaño de la factura, y su identificador queda en los datos del negocio', async () => {
    const sent = await upload(await plain(2400, 1200).png().toBuffer());
    expect(sent).toMatchObject({
      status: 200,
      body: { logo: expect.stringMatching(/^[0-9a-f]{64}$/) },
    });
    const logo = sent.body.logo as string;
    const stored = (await kit.server.administration.business.logo(logo)) as Uint8Array;
    const meta = await sharp(stored).metadata();
    const { side } = administrationSettings.logo.output;
    expect([meta.format, meta.width, meta.height]).toEqual(['webp', side, side / 2]);
    // 06 · E67: hasta cargarlos, no hay datos del negocio.
    expect(kit.server.administration.business.get()).toBeUndefined();
    const saved = await kit.admin.request('/api/administration/settings/business', {
      value: { ...business, logo },
      version: 0,
    });
    expect(saved.status).toBe(200);
    // 06 · E112: sin nombre de fantasía, el nombre es la razón social.
    expect(kit.server.administration.business.get()).toMatchObject({
      logo,
      name: 'Ferretería Del Barrio SRL',
    });
  });

  it('06 · R16.2: un JPG también', async () => {
    const sent = await upload(await plain(300, 200).jpeg().toBuffer());
    expect(sent.status).toBe(200);
  });

  it('06 · R16.2: otro formato no se acepta', async () => {
    for (const other of [
      await plain(300, 200).webp().toBuffer(),
      await plain(300, 200).gif().toBuffer(),
      new TextEncoder().encode('no soy una imagen'),
    ])
      expect(await upload(other)).toMatchObject({
        status: 400,
        body: { error: 'logo-unreadable' },
      });
  });

  it('06 · R16.2: uno de más de 1 MB no se acepta', async () => {
    const big = await noise(800).png().toBuffer();
    expect(big.byteLength).toBeGreaterThan(2 ** 20);
    expect(await upload(big)).toMatchObject({
      status: 413,
      body: { error: 'file-too-large', maxMb: 1 },
    });
  });

  it('una imagen que el proceso no puede abrir (dice tener demasiados píxeles) no se acepta', async () => {
    expect(await upload(claimsHuge(6000))).toMatchObject({
      status: 400,
      body: { error: 'logo-unreadable' },
    });
  });

  it('con el proceso de las imágenes lleno, se dice antes de recibirlo', async () => {
    const { images } = catalogSettings.photos;
    const waiting = images.waiting;
    images.waiting = 0;
    try {
      expect(await upload(await plain(30, 20).png().toBuffer())).toMatchObject({
        status: 503,
        body: { error: 'logo-busy' },
      });
    } finally {
      images.waiting = waiting;
    }
  });

  // Una subida de a partes, como un navegador; `length`, el largo que dice el pedido.
  const streamed = async (body: AsyncIterable<Uint8Array>, length?: number) => {
    const { id, cookie } = kit.admin as unknown as { id: string; cookie: string };
    const response = await kit.server.http.request(
      '/api/administration/business/logo',
      {
        method: 'POST',
        body: Readable.toWeb(Readable.from(body)),
        duplex: 'half',
        headers: {
          ...appHeaders(id),
          ...{ Cookie: cookie, Origin: testConfig.PUBLIC_ORIGIN, ...octets },
          ...(length !== undefined && { 'Content-Length': String(length) }),
        },
      } as RequestInit,
      { incoming: { socket: { remoteAddress: testConfig.TRUSTED_PROXY } } },
    );
    return [response.status, await response.json()];
  };

  it('uno que dice pesar más de 1 MB se rechaza sin leerlo', async () => {
    const slow = held(await plain(30, 20).png().toBuffer());
    const sent = await streamed(slow.body, 2 ** 20 + 1).finally(slow.release);
    expect(sent).toEqual([413, { error: 'file-too-large', maxMb: 1 }]);
  });

  it('una subida que se queda sin datos se corta', async () => {
    const { receive } = administrationSettings.logo;
    const idle = receive.idleMs;
    receive.idleMs = 200;
    const slow = held(await plain(30, 20).png().toBuffer());
    const sent = await streamed(slow.body).finally(() => {
      slow.release();
      receive.idleMs = idle;
    });
    expect(sent).toEqual([400, { error: 'bad-request' }]);
  });

  it('sin «Cambiar los ajustes», no se sube', async () => {
    const { device } = await kit.person([await kit.role('Mira', ['users.view'])]);
    expect(await upload(await plain(30, 20).png().toBuffer(), device)).toMatchObject({
      status: 403,
      body: { error: 'forbidden', permission: 'settings.change' },
    });
  });

  it('un logo que no está, o un identificador que no es uno, no se lee', async () => {
    expect(await kit.server.administration.business.logo('f'.repeat(64))).toBeUndefined();
    expect(await kit.server.administration.business.logo('../x')).toBeUndefined();
    // En el disco no estar es un error; en la memoria (las pruebas), nada.
    expect(await logoOf({ logos: memoryFiles() }, 'f'.repeat(64))).toBeUndefined();
  });
});

describe('los logos que ningún ajuste nombra', () => {
  it('se borran al arrancar: los que se subieron y no se guardaron, y los que otro reemplazó', async () => {
    const logos = memoryFiles();
    const one = (await logos.save(single(new Uint8Array([1])), 10)) as Stored;
    const other = (await logos.save(single(new Uint8Array([2])), 10)) as Stored;
    await removeUnnamedLogos(logos, other.sha256);
    expect(await logos.list()).toEqual([other.sha256]);
    await removeUnnamedLogos(logos, undefined);
    expect(await logos.list()).toEqual([]);
    expect(one.sha256).not.toBe(other.sha256);
  });
});
