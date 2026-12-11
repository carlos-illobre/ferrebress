// Punto de entrada de los controles propios de pnpm check. Queda fuera de la cobertura
// (vitest.config.ts): solo elige el control y sale con su resultado; los controles se prueban.
// El del plan de trabajo, con --route, imprime además la ruta crítica. El del arranque arma antes la
// aplicación con Vite, en una carpeta temporal (con la página del kit), y mira además que no traiga la
// maqueta; el del manual arma docs/manual/ en la memoria.
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { manualIcons } from '../src/app/modules/manual/icons.ts';
import { findHeavyBoot } from './checks/boot-size.ts';
import { findBrokenLinks } from './checks/doc-links.ts';
import { findLongFiles } from './checks/file-sizes.ts';
import { findCrowdedFolders } from './checks/folder-sizes.ts';
import { findFilesWithoutHeader } from './checks/header-comments.ts';
import { findUnmarkedState } from './checks/local-state.ts';
import { findLooseTimes } from './checks/loose-times.ts';
import { findLooseManual } from './checks/manual-code.ts';
import { findMockupInBuild } from './checks/mockup-in-build.ts';
import { findRawHtml } from './checks/raw-html.ts';
import { findHtmlInTests, pendingTests } from './checks/test-selectors.ts';
import { findLogicInViews, pendingViews } from './checks/view-logic.ts';
import { workPlanRoute } from './checks/work-plan/route.ts';
import { findWorkPlanProblems } from './checks/work-plan/rules.ts';
import { buildManual } from './manual/build.ts';

const root = process.cwd();
const checks: Record<string, () => string[]> = {
  links: () => findBrokenLinks(root, ['.']),
  plan: () => {
    // Con --route, además, la ruta crítica; no cuenta como problema.
    if (process.argv.includes('--route')) for (const line of workPlanRoute(root)) console.log(line);
    return findWorkPlanProblems(root);
  },
  sizes: () => [...findLongFiles(root), ...findCrowdedFolders(root)],
  headers: () => findFilesWithoutHeader(root),
  html: () => [...findRawHtml(root), ...findLooseTimes(root)],
  local: () => findUnmarkedState(root),
  views: () => [...findLogicInViews(root, pendingViews), ...findHtmlInTests(root, pendingTests)],
  manual: () =>
    buildManual(join(root, 'docs/manual'), 'check', new Set(Object.keys(manualIcons))).problems,
  boot: () => {
    const dist = join(mkdtempSync(join(tmpdir(), 'ferrebress-boot-')), 'app');
    const vite = join(root, 'src/app/node_modules/vite/bin/vite.js');
    // Con la página del kit, para mirar que tampoco ella traiga la maqueta.
    execFileSync(process.execPath, [vite, 'build', '--manifest', '--outDir', dist], {
      cwd: join(root, 'src/app'),
      env: { ...process.env, KIT_PAGE: '1' },
      stdio: 'ignore',
    });
    return [...findHeavyBoot(dist), ...findLooseManual(dist), ...findMockupInBuild(dist)];
  },
};

const problems = checks[process.argv[2] ?? '']?.() ?? [`control desconocido: ${process.argv[2]}`];
for (const problem of problems) console.error(problem);
process.exitCode = problems.length > 0 ? 1 : 0;
