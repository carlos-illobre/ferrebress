// Los atajos que elige cada persona, en el servidor (Zócalo 13 · R5; diseño de keyboard-shortcuts,
// §§ 2 a 4 y 8): `GET` y `PUT /api/me/shortcuts` sobre la persona de la sesión, y la huella en el
// campo `k` de la cabecera, para que otra computadora suya se entere sin recargar.

import { parseServerHeader } from '@ferrebress/shared/contracts/header/server-header';
import { shortcutsField } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import type { Context } from 'hono';
import { type Kysely, sql } from 'kysely';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Platform } from '../../platform/modules.ts';
import { createDevice } from '../../testing/sign-in/sign-in-server.ts';
import { createRolesKit, type RolesKit } from '../../testing/users/roles-kit.ts';
import { choicesData, type KeyboardShortcutsTables } from './data.ts';
import { create as createKeyboardShortcutsModule } from './index.ts';

type Device = ReturnType<typeof createDevice>;

const path = '/api/me/shortcuts';
const put = (device: Device, body: unknown) => device.request(path, body, {}, 'PUT');
const hashIn = (header: string | null) => parseServerHeader(header)?.fields?.[shortcutsField];
const save = { command: 'catalog-products.save', combo: 'Alt+Y' };

describe('los atajos elegidos, en el servidor', () => {
  let kit: RolesKit;
  let typist: string;

  beforeAll(async () => {
    kit = await createRolesKit();
    typist = await kit.role('Con teclado', ['keyboard-shortcuts.use']);
  });
  afterAll(() => kit.server.close());
  beforeEach(async () => {
    await sql`delete from keyboard_shortcuts.choices`.execute(kit.server.platform.db);
  });

  it('keyboard-shortcuts-E39: lo que elige en una computadora vale en otra suya, y no para otra persona', async () => {
    const first = await kit.person([typist]);
    const saved = await put(first.device, { choices: [save] });
    expect(saved.status).toBe(200);
    expect(saved.body.choices).toEqual([save]);
    // La otra computadora de la misma persona se entera con su próximo pedido, por la huella.
    const other = createDevice(kit.server);
    // El kit entra a `personaN@…` con el pase `sub-N`.
    const sub = first.email.replace(/^persona(\d+)@.*$/, 'sub-$1');
    await other.signInWithGoogle({ sub, email: first.email });
    const seen = await other.request(path);
    expect(seen.body).toEqual({ hash: saved.body.hash, choices: [save] });
    expect(hashIn(seen.header)).toBe(saved.body.hash);
    expect(hashIn((await other.request('/api/administration')).header)).toBe(saved.body.hash);
    // Otra persona en la primera computadora: lo de arranque, sin nada elegido.
    const second = await kit.person([typist]);
    const hers = await second.device.request(path);
    expect(hers.body.choices).toEqual([]);
    expect(hers.body.hash).not.toBe(saved.body.hash);
    expect(hashIn(hers.header)).toBe(hers.body.hash);
  });

  it('keyboard-shortcuts-E39: la lista reemplaza a la anterior, entera; «Sin tecla» es nulo y vacía vuelve a como viene', async () => {
    const { device } = await kit.person([typist]);
    const none = { command: 'app.menu', combo: null };
    const before = (await device.request(path)).body.hash;
    await put(device, { choices: [save] });
    const swapped = await put(device, { choices: [none, { ...save, combo: 'Alt+Shift+Y' }] });
    expect(swapped.body.choices).toEqual([none, { ...save, combo: 'Alt+Shift+Y' }]);
    // Mandar lo mismo otra vez deja lo mismo, con la misma huella.
    expect(
      (await put(device, { choices: [none, { ...save, combo: 'Alt+Shift+Y' }] })).body,
    ).toEqual(swapped.body);
    const reset = await put(device, { choices: [] });
    expect(reset.body).toEqual({ hash: before, choices: [] });
    expect((await device.request(path)).body).toEqual(reset.body);
  });

  it('keyboard-shortcuts-E43: cambiar un atajo no va a Quién hizo qué', async () => {
    const { device } = await kit.person([typist]);
    const events = kit.server.platform.audit.read(2026).length;
    await put(device, { choices: [save] });
    await put(device, { choices: [] });
    expect(kit.server.platform.audit.read(2026)).toHaveLength(events);
  });

  it('keyboard-shortcuts-E50: sin «Atajos de teclado», el servidor no los da ni los cambia, ni manda la huella', async () => {
    const { device } = await kit.person([await kit.role('Sin teclado', ['users.view'])]);
    for (const reply of [await device.request(path), await put(device, { choices: [save] })]) {
      expect(reply.status).toBe(403);
      expect(reply.body).toMatchObject({
        error: 'forbidden',
        permission: 'keyboard-shortcuts.use',
      });
      expect(hashIn(reply.header)).toBeUndefined();
    }
  });

  it('keyboard-shortcuts-E48: sacarle el permiso no borra lo que eligió; con el permiso, vuelve', async () => {
    const person = await kit.person([typist]);
    const saved = await put(person.device, { choices: [save] });
    const other = await kit.role('Solo Usuarios', ['users.view']);
    await kit.setRoles(person.id, [other]);
    expect((await person.device.request(path)).status).toBe(403);
    await kit.setRoles(person.id, [typist]);
    expect((await person.device.request(path)).body).toEqual(saved.body);
  });

  it('keyboard-shortcuts-E51: no se pueden mandar los atajos de otra persona; cada una cambia solo los suyos', async () => {
    const owner = await kit.person([typist]);
    const intruder = await kit.person([typist]);
    const sent = await put(intruder.device, { userId: owner.id, choices: [save] });
    expect(sent.status).toBe(400);
    expect((await owner.device.request(path)).body.choices).toEqual([]);
    // Ninguna ruta lleva a los de otra persona.
    expect((await intruder.device.request(`/api/users/${owner.id}/shortcuts`)).status).toBe(404);
    expect((await intruder.device.request(`${path}?userId=${owner.id}`)).body.choices).toEqual([]);
  });

  it('lo que no tiene forma de atajo se rechaza con el renglón, sin cambiar nada', async () => {
    const { device } = await kit.person([typist]);
    await put(device, { choices: [save] });
    const rejected = [
      [{ ...save, combo: 'Ctrl+W' }],
      [save, { ...save, combo: 'Alt+U' }],
      [save, { command: 'sin-punto', combo: 'Alt+U' }],
      [save, { command: 'app.menu', combo: 'alt+u' }],
    ];
    const rows = [];
    for (const choices of rejected) {
      const reply = await put(device, { choices });
      expect(reply.status).toBe(400);
      rows.push(reply.body.row);
    }
    expect(rows).toEqual([0, 1, 1, 1]);
    const tooMany = Array.from({ length: 501 }, (_, n) => ({ command: `s.c${n}`, combo: null }));
    expect((await put(device, { choices: tooMany })).status).toBe(400);
    expect((await put(device, { choices: [{ ...save, combo: '' }] })).status).toBe(400);
    expect((await device.request(path)).body.choices).toEqual([save]);
  });

  it('la respuesta viene ordenada por acción, como la de GET', async () => {
    const { device } = await kit.person([typist]);
    const [b, a, c] = ['b.save', 'a.save', 'c.save'].map((command) => ({ command, combo: null }));
    const saved = await put(device, { choices: [b, c, a] });
    expect(saved.body.choices).toEqual([a, b, c]);
    expect((await device.request(path)).body).toEqual(saved.body);
  });

  it('los de todas las personas, juntos por persona: de ahí sale la huella al arrancar', async () => {
    const first = await kit.person([typist]);
    const second = await kit.person([typist]);
    const none = { command: 'app.menu', combo: null };
    await put(first.device, { choices: [save, none] });
    await put(second.device, { choices: [none] });
    const all = await choicesData(kit.server.platform.db as Kysely<KeyboardShortcutsTables>).all();
    expect([...all.keys()].sort()).toEqual([first.id, second.id].sort());
    expect(all.get(first.id)).toEqual(expect.arrayContaining([save, none]));
    expect(all.get(second.id)).toEqual([none]);
  });

  it('al arrancar, la huella de cada persona sale de lo que tiene guardado', async () => {
    const person = await kit.person([typist]);
    const saved = await put(person.device, { choices: [save] });
    // El módulo, armado otra vez sobre la misma base, como al reiniciar el servidor: la cabecera y las
    // rutas, de mentira, para leer el campo que suma.
    const fields = new Map<string, (c: Context) => string | undefined>();
    const restarted = {
      ...kit.server.platform,
      header: { contribute: (letter: string, field: never) => void fields.set(letter, field) },
      http: { get: () => {}, put: () => {} },
    } as unknown as Platform;
    await createKeyboardShortcutsModule().register(restarted);
    const asking = (permissions: string[]) =>
      ({
        get: (key: string) => ({ permissions, session: { userId: person.id } })[key],
      }) as unknown as Context;
    const field = fields.get(shortcutsField);
    expect(field?.(asking(['keyboard-shortcuts.use']))).toBe(saved.body.hash);
    expect(field?.(asking(['users.view']))).toBeUndefined();
  });
});
