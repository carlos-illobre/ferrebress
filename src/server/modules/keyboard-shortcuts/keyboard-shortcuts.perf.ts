// El rendimiento de los atajos elegidos con 500 filas, el tope (diseño de keyboard-shortcuts, § 9; la
// revisión de performance, «El marco, el arranque y los atajos»): `GET` con una consulta, menos de
// 20 ms y menos de 3 KB comprimido; `PUT` con como mucho dos consultas y menos de 50 ms. Lo que baja
// se mide comprimido con gzip, como lo manda Caddy. Imprime cada medida para anotarla.
import { gzipSync } from 'node:zlib';
import { shortcutsLimits } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTimer } from '../../testing/perf.ts';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';

const { measured, timed } = createTimer();
const path = '/api/me/shortcuts';
const letters = 'ABCDEFGHIJKLMNPQRSTUVWXYZ';

// 500 acciones como las de la aplicación: unas 60 pantallas con unas 8 acciones cada una, con la tecla
// que eligió la persona o «Sin tecla».
const choices = Array.from({ length: shortcutsLimits.choices }, (_, n) => ({
  command: `module-${Math.floor(n / 64)}-screen-${Math.floor(n / 8) % 8}.action${n % 8}`,
  combo: n % 5 === 0 ? null : `Alt+${n % 3 === 0 ? 'Shift+' : ''}${letters[n % letters.length]}`,
}));

describe('el rendimiento de los atajos elegidos, con 500 filas', () => {
  let kit: RolesKit;
  let device: Awaited<ReturnType<RolesKit['person']>>['device'];
  beforeAll(async () => {
    kit = await createRolesKit();
    ({ device } = await kit.person([await kit.role('Con teclado', ['keyboard-shortcuts.use'])]));
  });
  afterAll(async () => {
    console.table(measured);
    await kit.server.close();
  });

  const send = () => device.request(path, { choices }, {}, 'PUT');

  // La meta es como mucho dos (borrar y guardar): es una sola sentencia, atómica sin transacción.
  it('PUT: una consulta y menos de 50 ms', async () => {
    await send();
    expect(await kit.server.countQueries(send)).toBe(1);
    const { value, ms } = await timed('PUT con 500 filas', send);
    expect(value.status).toBe(200);
    expect(ms).toBeLessThan(50);
  });

  it('GET: una consulta, menos de 20 ms y menos de 3 KB comprimido', async () => {
    await send();
    await device.request(path);
    expect(await kit.server.countQueries(() => device.request(path))).toBe(1);
    const { value, ms } = await timed('GET con 500 filas', () => device.request(path));
    const bytes = gzipSync(JSON.stringify(value.body)).length;
    measured['GET comprimido'] = `${(bytes / 1024).toFixed(1)} KB`;
    expect(value.body.choices).toHaveLength(shortcutsLimits.choices);
    expect(ms).toBeLessThan(20);
    expect(bytes).toBeLessThan(3 * 1024);
  });
});
