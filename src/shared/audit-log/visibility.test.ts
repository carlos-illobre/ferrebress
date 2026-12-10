import { afterEach, describe, expect, it } from 'vitest';
import type { AuditView } from '../contracts/audit-log.ts';
import type { Need } from '../contracts/can.ts';
import { hidden } from '../visibility/hide.ts';
import { catalog, hiddenFor, privateFieldsOf } from './index.ts';
import { text } from './kinds.ts';

// Un tipo de prueba con un importe que se ve con «Ver costos» y datos personales.
const testType = 'test.cost-changed';
const view = (type: string): AuditView => ({
  id: '2026:1',
  at: '2026-11-04T13:00:00.000Z',
  type,
  tone: 'plain',
  actor: { kind: 'person', id: 'u-marcos', name: 'Marcos' },
  targets: [],
  changes: { cost: { before: '80000', after: '90000' }, phone: { changed: true } },
  data: { total: '125000' },
});
const grants =
  (...ids: string[]) =>
  (need: Need) =>
    typeof need === 'string' && ids.includes(need);

describe('el catálogo: lo tapado y lo personal de cada tipo', () => {
  afterEach(() => {
    delete catalog[testType];
  });
  const withTestType = () => {
    catalog[testType] = {
      group: 'other',
      tone: 'plain',
      icon: 'test-icon',
      name: 'Prueba',
      shows: ['total'],
      says: () => [text('Prueba')],
      shownWith: {
        'changes.cost.before': 'price-lists.costs',
        'changes.cost.after': 'price-lists.costs',
      },
      privateFields: ['phone'],
    };
  };

  it('los datos personales de un tipo, para sacarlos al anotar; uno sin ellos, ninguno', () => {
    withTestType();
    expect(privateFieldsOf(testType)).toEqual(['phone']);
    expect(privateFieldsOf('user.renamed')).toEqual([]);
    expect(privateFieldsOf('no.existe')).toEqual([]);
  });

  it('la acción como la puede ver quien pide: sin el permiso de su `shownWith`, tapado', () => {
    withTestType();
    expect(hiddenFor(view(testType), grants()).changes.cost).toEqual({
      before: hidden,
      after: hidden,
    });
    expect(hiddenFor(view(testType), grants('price-lists.costs'))).toEqual(view(testType));
    const plain = view('user.renamed');
    expect(hiddenFor(plain, grants())).toBe(plain);
  });
});
