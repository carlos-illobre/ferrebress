// Cada tipo de acción que anota el servidor está en el catálogo de Quién hizo qué (diseño de 05,
// § 4): así ninguno se muestra como «Otra acción». Recorre el código del servidor buscando lo que se
// anota.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { catalog as permissionCatalog } from '@ferrebress/shared/assembly/permissions';
import { catalog, type Entry, type Piece } from '@ferrebress/shared/audit-log/index';
import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import { supplierFields } from '@ferrebress/shared/contracts/price-lists';
import { describe, expect, it } from 'vitest';

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? sources(join(dir, entry.name))
      : entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')
        ? [join(dir, entry.name)]
        : [],
  );

// Un campo con importe es uno que el texto escribe con «$»: se le da a cada campo que lee el texto,
// solo, un número como los que anotan los módulos (en número o en texto, como un `bigint`). No cubre
// los tipos cuyo texto depende de una clave (`settings.changed` escribe el valor según `data.key`, y un
// número como clave no es ninguna): esos los prueba quien los tapa (E1a.24, con cada clave real).
const samples = [123_456, '123456'];
const fieldsRead = (read: Set<string>, part: string, value: (key: string) => unknown) =>
  new Proxy({} as Record<string, never>, {
    get: (_, key) => {
      if (typeof key !== 'string') return undefined;
      read.add(`${part}.${key}`);
      return value(key);
    },
  });
const sayWith = (entry: Entry, read: Set<string>, value: (path: string) => unknown): string =>
  entry
    .says({
      id: '2026:1',
      at: '2026-11-04T13:00:00.000Z',
      type: 'probe',
      tone: 'plain',
      actor: { kind: 'person', id: 'u-1', name: 'Marcos' },
      targets: [],
      data: fieldsRead(read, 'data', (key) => value(`data.${key}`)),
      changes: fieldsRead(read, 'changes', (key) => {
        const one = value(`changes.${key}`);
        return one === undefined ? undefined : { before: one, after: one };
      }),
    } as AuditView)
    .map((piece: Piece) => ('text' in piece ? piece.text : 'thing' in piece ? piece.thing : ''))
    .join('');
function amountFields(entry: Entry): string[] {
  const read = new Set<string>();
  for (const sample of samples) sayWith(entry, read, () => sample);
  return [...read].filter((path) =>
    samples.some((sample) =>
      sayWith(entry, new Set(), (asked) => (asked === path ? sample : undefined)).includes('$'),
    ),
  );
}
const declared = (entry: Entry, path: string) =>
  Object.keys(entry.shownWith ?? {}).some((one) => one === path || one.startsWith(`${path}.`));

// Los datos personales de alguien de afuera (13 · R12.3), como los nombra el código: de un cliente, el
// nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el correo y la nota; de un
// proveedor, además, el contacto de su vendedor.
const outsiderData = ['name', 'phone', 'taxId', 'legalName', 'address', 'email', 'note', 'seller'];
// Los campos de `data` que un tipo guarda para mostrar o para escribir su texto.
function dataFields(entry: Entry): string[] {
  const read = new Set<string>();
  for (const sample of samples) sayWith(entry, read, () => sample);
  const said = [...read].filter((path) => path.startsWith('data.')).map((path) => path.slice(5));
  return [...new Set([...entry.shows, ...said])];
}
// Los tipos de Clientes y Compras que guardan en `data` un dato personal (diseño de 05, § 14.6).
const personalInData = (entries: Record<string, Entry>) =>
  Object.entries(entries).flatMap(([type, entry]) =>
    ['customers', 'purchases'].includes(entry.group)
      ? dataFields(entry)
          .filter((field) => outsiderData.includes(field))
          .map((field) => `${type} data.${field}`)
      : [],
  );

// Los datos personales de un proveedor que hoy son campos suyos (08 · R9.1): la nota y el contacto de
// su vendedor. El nombre es el del negocio, no de una persona.
const supplierPersonal = supplierFields.filter(
  (field) => field !== 'name' && outsiderData.includes(field),
);

describe('el catálogo y lo que anota el servidor', () => {
  it('cada tipo que se anota está en el catálogo', () => {
    const recorded = new Set<string>();
    for (const file of sources(join(import.meta.dirname))) {
      const code = readFileSync(file, 'utf8');
      // Un permiso que aparece en la misma línea no es una acción.
      for (const match of code.matchAll(
        /(?:record\(c, |recordOnce\(c, [^;]*?|done\(c, |type: |const type = [^;]*?|answer\([^;]*?|\? )'([a-z-]+\.[a-z.-]+|sign-out)'/g,
      ))
        if (!permissionCatalog.isPermission(match[1])) recorded.add(match[1] as string);
    }
    expect(recorded.size).toBeGreaterThan(28);
    expect([...recorded].filter((type) => !(type in catalog))).toEqual([]);
  });

  // El paso `reauth` anota `<tema>.rejected` con un texto armado, que la búsqueda de arriba no ve: el
  // tema es el de las marcas (`createGuards`) del módulo que usa el paso.
  it('el rechazo del paso `reauth` de cada módulo que lo usa está en el catálogo', () => {
    const modules = join(import.meta.dirname, 'modules');
    const reauthTypes = readdirSync(modules).flatMap((module) => {
      const code = sources(join(modules, module)).map((file) => readFileSync(file, 'utf8'));
      if (!code.some((one) => /\.reauth\b/.test(one))) return [];
      return code.flatMap((one) =>
        [...one.matchAll(/createGuards\([^;]*?topic: '([a-z-]+)'/g)].map(
          (match) => `${match[1]}.rejected`,
        ),
      );
    });
    expect(reauthTypes.filter((type) => !(type in catalog))).toEqual([]);
  });

  it('05 · R3.1, R3.2: todo campo con importe declara su `shownWith`', () => {
    const missing = Object.entries(catalog).flatMap(([type, entry]) =>
      amountFields(entry)
        .filter((path) => !declared(entry, path))
        .map((path) => `${type} ${path}`),
    );
    expect(missing).toEqual([]);
  });

  it('08 · R9.1, 13 · R12.3: ningún tipo de proveedores guarda un dato personal con su valor, ni en `data` ni en `changes`', () => {
    expect(supplierPersonal).toEqual(['seller', 'phone', 'email', 'note']);
    const suppliers = Object.entries(catalog).filter(([type]) => type.startsWith('suppliers.'));
    expect(
      suppliers.flatMap(([type, entry]) =>
        dataFields(entry)
          .filter((field) => outsiderData.includes(field))
          .map((field) => `${type} data.${field}`),
      ),
    ).toEqual([]);
    // Lo que cambió va en `changes`: de lo personal, `privateFields` deja solo que cambió.
    expect(catalog['suppliers.changed']?.privateFields).toEqual(
      expect.arrayContaining(supplierPersonal),
    );
  });

  it('05 · R2.5, 13 · R12.3: ningún tipo de Clientes ni de Compras guarda en `data` un dato personal', () => {
    expect(personalInData(catalog)).toEqual([]);
    const probe: Entry = {
      group: 'customers',
      tone: 'plain',
      icon: 'probe',
      name: 'Prueba',
      shows: ['phone'],
      says: (e) => [{ text: `Cambió ${String(e.data.address)} y ${String(e.data.total)}` }],
    };
    expect(
      personalInData({ 'customer.probe': probe, 'role.probe': { ...probe, group: 'roles' } }),
    ).toEqual(['customer.probe data.phone', 'customer.probe data.address']);
  });
});
