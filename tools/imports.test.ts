// El control de qué importa a qué (`pnpm imports`, .dependency-cruiser.cjs): lo genérico no importa el
// armado de la ferretería, y solo un `main.ts` o una prueba lo importa (T152; assembly.md § 6).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { cruise, type IConfiguration, type ICruiseResult } from 'dependency-cruiser';
import { describe, expect, it } from 'vitest';

const config = createRequire(import.meta.url)('../.dependency-cruiser.cjs') as IConfiguration;

// Un proyecto de mentira con los archivos dados (cada uno, lo que importa) y lo que el control rechaza
// en él, como «desde → hacia».
async function refused(files: Record<string, readonly string[]>): Promise<string[]> {
  const root = mkdtempSync(join(tmpdir(), 'ferrebress-imports-'));
  for (const [path, imports] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    const lines = imports.map(
      (one, i) => `import { x${i} } from '${one}';\nexport const y${i} = x${i};`,
    );
    writeFileSync(full, [...lines, 'export const x = 1;'].join('\n'));
  }
  const { output } = await cruise(['src'], {
    baseDir: root,
    validate: true,
    ruleSet: { forbidden: config.forbidden ?? [] },
  });
  return (output as ICruiseResult).summary.violations.map(
    (one) => `${one.rule.name}: ${one.from} → ${one.to}`,
  );
}

const permissions = 'src/shared/assembly/permissions.ts';

describe('pnpm imports, el armado (T152)', () => {
  it('rechaza que un módulo genérico importe el armado', async () => {
    expect(
      await refused({
        [permissions]: [],
        'src/app/modules/users/roles.ts': ['../../../shared/assembly/permissions.ts'],
      }),
    ).toEqual([`el-armado-solo-desde-main: src/app/modules/users/roles.ts → ${permissions}`]);
  });

  it('rechaza que un módulo de la ferretería o un contrato compartido importe el armado', async () => {
    expect(
      (
        await refused({
          [permissions]: [],
          'src/server/modules/catalog/changes.ts': ['../../../shared/assembly/permissions.ts'],
          'src/shared/contracts/can.ts': ['../assembly/permissions.ts'],
        })
      ).sort(),
    ).toEqual([
      `el-armado-solo-desde-main: src/server/modules/catalog/changes.ts → ${permissions}`,
      `el-armado-solo-desde-main: src/shared/contracts/can.ts → ${permissions}`,
    ]);
  });

  it('deja que lo importen los main.ts, el propio armado y las pruebas', async () => {
    expect(
      await refused({
        [permissions]: [],
        'src/shared/assembly/provide.ts': ['./permissions.ts'],
        'src/server/assembly/modules.ts': ['../../shared/assembly/permissions.ts'],
        'src/server/main.ts': ['./assembly/modules.ts', '../shared/assembly/provide.ts'],
        'src/app/main.ts': ['../shared/assembly/provide.ts'],
        'src/app/testing/setup.ts': ['../../shared/assembly/provide.ts'],
      }),
    ).toEqual([]);
  });
});
