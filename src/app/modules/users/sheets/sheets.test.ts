import type { RoleRow } from '@ferrebress/shared/contracts/roles';
import type { LostPhone, PersonRow } from '@ferrebress/shared/contracts/users';
import { describe, expect, it } from 'vitest';
import { cutLines, offLines, phoneBits, receiptLines } from './lines.ts';
import { changeOf, emailProblem, locksOf, othersOf, roleOptions } from './options.ts';
import { sheetTexts as t } from './texts.ts';

const row = (id: string, superadmin = false) =>
  ({
    id,
    name: id,
    description: null,
    system: true,
    superadmin,
    version: 1,
    permissions: [],
  }) as RoleRow;
const roleRows = [row('super', true), row('seller')];
const someone = (more: Partial<PersonRow>) =>
  ({
    id: 'ana',
    displayName: 'Ana Gil',
    email: 'ana@example.com',
    active: true,
    neverSignedIn: false,
    roleIds: [],
    ...more,
  }) as PersonRow;
const phone = (sessions: number, passkey: boolean) =>
  ({ id: 'f1', deviceLabel: 'Android', sessions, passkey, lastUsedAt: null }) as LostPhone;

describe('lo que dicen los diálogos de Usuarios en la 1.5 (02 · R3.3, R4.1, R5.7, R7.14, R7.15)', () => {
  it('R4.1: dar de baja nombra sus sesiones y sus celulares solo si tiene (o si se ven)', () => {
    expect(offLines(someone({ sessions: 2, phones: 1 })).map((line) => line.icon)).toEqual([
      'log-out',
      'fingerprint',
      'ban',
      'users',
    ]);
    expect(offLines(someone({ sessions: 0 })).map((line) => line.icon)).toEqual(['ban', 'users']);
  });

  it('R5.7: de cada celular, lo que tiene y lo que se corta; después, lo que se cortó', () => {
    expect(phoneBits(phone(1, true))).toBe('sesión abierta · con huella');
    expect(phoneBits(phone(2, false))).toBe('2 sesiones abiertas');
    expect(cutLines('Android', phone(0, true))).toEqual([
      { icon: 'fingerprint', words: t.cutPrint },
    ]);
    expect(cutLines('Android', phone(2, false))).toEqual([
      { icon: 'log-out', words: t.cutSession('Android', 2) },
    ]);
    expect(t.cutSession('Android', 2).long).toContain('computadoras que hizo entrar');
    const done = { device: 'Android', owner: 'Ana', sessions: 3, passkey: false };
    expect(receiptLines(done)).toEqual([
      'Se cerraron 3 sesiones, también las de las computadoras que hizo entrar con su código.',
    ]);
    expect(receiptLines({ ...done, sessions: 0, passkey: true })).toEqual([t.removedPrint]);
  });

  it('R7.14, R7.15: al autorizar lo cerrado solo se da; en la propia, el Superadministrador lo saca otra persona', () => {
    expect(locksOf(new Set(['seller']), undefined)).toEqual(new Map([['seller', t.closedGive]]));
    const self = someone({ self: true, roleIds: ['super'] });
    expect(locksOf(new Set(), roleRows, self)).toEqual(new Map([['super', t.selfWhy]]));
    expect(locksOf(new Set(['super']), roleRows, self)).toEqual(new Map([['super', t.closedWhy]]));
    expect(locksOf(new Set(), roleRows, someone({ roleIds: ['super'] })).size).toBe(0);
  });

  it('mientras no llegaron los roles con sus permisos, cada rol con un ícono genérico y cero permisos', () => {
    const [option] = roleOptions(
      [{ id: 'seller', name: 'Vendedor', description: null }],
      undefined,
      [],
      new Map(),
    );
    expect(option).toMatchObject({
      icon: 'user-round',
      count: '0 permisos',
      on: false,
      lock: undefined,
    });
    expect(changeOf(undefined, [], ['seller'], 8)).toMatchObject({ total: 0, ownLoss: undefined });
  });

  it('«Igual que alguien»: solo las activas que ya entraron, y nadie mientras no llegó la lista', () => {
    expect(othersOf(undefined, null)).toEqual([]);
    const people = [
      someone({}),
      someone({ id: 'leo', neverSignedIn: true }),
      someone({ id: 'eva', active: false }),
    ];
    expect(othersOf(people, null).map((one) => one.id)).toEqual(['ana']);
    expect(othersOf(people, 'ana')).toEqual([]);
  });

  it('R3.3: el correo que no se puede usar, y de quién es si ya está cargado', () => {
    const people = [
      someone({}),
      someone({ id: 'eva', displayName: 'Eva Ruiz', email: 'eva@example.com', active: false }),
    ];
    expect(emailProblem(undefined, 'ana@example.com', people)).toBeUndefined();
    expect(emailProblem('bad-request', 'ana', people)).toBe(t.badEmail);
    expect(emailProblem('email-taken', ' ANA@example.com', people)?.long).toBe(
      'Ese correo ya está cargado: es de Ana Gil.',
    );
    expect(emailProblem('email-taken', 'eva@example.com', people)?.short).toContain(
      'de baja. Si vuelve, dala de alta.',
    );
    expect(emailProblem('email-taken', 'ana@example.com', people, 'ana')).toBe(t.takenSomeone);
  });

  it('cerrar todas dice que la de este dispositivo sigue solo en la propia; el nombre vacío, qué se ve', () => {
    expect(t.closeAllLead(true).long).toContain('La de esta computadora sigue abierta.');
    expect(t.closeAllLead(false).short).not.toContain('sigue abierta');
    expect(t.nameEmpty(true).long).toBe('Vacío: se ve el correo');
    expect(t.nameEmpty(false).short).toBe('Vacío: el de Google');
    expect(t.closedSessions('Android', 1)).toBe('Se cerró la sesión de Android.');
  });
});
