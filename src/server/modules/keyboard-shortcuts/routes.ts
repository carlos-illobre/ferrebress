// Las rutas de los atajos elegidos (diseño de keyboard-shortcuts, § 3): verlos y reemplazarlos enteros,
// siempre los de la persona de la sesión (no reciben un identificador de persona, E51) y con «Atajos de
// teclado» (E50). No van a Quién hizo qué (R5.10, E43).
import {
  type MyShortcuts,
  type ShortcutChoice,
  shortcutsBody,
} from '@ferrebress/shared/contracts/keyboard-shortcuts';
import type { Context } from 'hono';
import { bySchema, createGuards, readBody } from '../../platform/guards.ts';
import { fail } from '../../platform/http.ts';
import type { Platform } from '../../platform/modules.ts';
import { sessionOf } from '../../platform/session.ts';
import type { ChoicesData } from './data.ts';
import { invalidRow } from './rules.ts';
import { keyboardShortcutsSettings } from './settings.ts';

export type ChoicesHashes = {
  of(userId: string): string;
  set(userId: string, choices: readonly ShortcutChoice[]): string;
};

export function registerRoutes(platform: Platform, data: ChoicesData, hashes: ChoicesHashes) {
  const { http, sessions, permissions, clock } = platform;
  const allowed = permissions.require('keyboard-shortcuts.use');
  const body = readBody(bySchema(shortcutsBody));
  const { limit } = createGuards(platform, {
    topic: 'keyboard-shortcuts',
    window: keyboardShortcutsSettings.throttledAudit,
  });
  const limited = limit(
    (c) => [`keyboard-shortcuts:session:${sessionOf(c).id}`],
    keyboardShortcutsSettings.changes,
  );
  const reply = (c: Context, choices: ShortcutChoice[]) =>
    c.json<MyShortcuts>({ hash: hashes.of(sessionOf(c).userId), choices });

  http.get('/api/me/shortcuts', sessions.require, allowed, async (c) =>
    reply(c, await data.of(sessionOf(c).userId)),
  );

  http.put('/api/me/shortcuts', sessions.require, allowed, limited, body.step, async (c) => {
    const { choices } = body.of(c);
    const row = invalidRow(choices);
    if (row !== undefined) return fail(c, 400, 'bad-request', { row });
    const { userId } = sessionOf(c);
    await data.replace(userId, choices, clock.now());
    hashes.set(userId, choices);
    return reply(
      c,
      choices.toSorted((a, b) => (a.command < b.command ? -1 : 1)),
    );
  });
}
