import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bootFiles, findHeavyBoot, maxBootBytes } from './checks/boot-size.ts';
import { findBrokenLinks } from './checks/doc-links.ts';
import { findLongFiles, maxLinesPerFile } from './checks/file-sizes.ts';
import { findCrowdedFolders, maxFilesPerFolder } from './checks/folder-sizes.ts';
import { findFilesWithoutHeader } from './checks/header-comments.ts';
import { findLooseTimes } from './checks/loose-times.ts';
import { findLooseManual } from './checks/manual-code.ts';
import { findRawHtml } from './checks/raw-html.ts';

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'ferrebress-tools-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, dirname(path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('findBrokenLinks', () => {
  it('avisa solo los enlaces relativos a archivos que no existen', () => {
    const root = project({
      'docs/a.md': '[bien](b.md) [con ancla](b.md#x) [afuera](https://x.org) [mal](c.md)',
      'docs/b.md': '',
      'docs/notes.txt': '[no es markdown](nada.md)',
      'node_modules/x/README.md': '[roto](nada.md)',
    });
    expect(findBrokenLinks(root, ['.'])).toEqual(['docs/a.md: c.md']);
  });
});

describe('findLongFiles', () => {
  it('avisa los archivos de código que pasan el máximo de líneas', () => {
    const long = 'x\n'.repeat(maxLinesPerFile);
    const root = project({
      'src/long.ts': long,
      'src/short.ts': 'x',
      'tools/a.css': 'x',
      // Las hojas de la maqueta se copian tal cual (ADR-034).
      'src/app/views/v15/mockup/common/v15.css': long,
    });
    expect(findLongFiles(root)).toEqual([
      `src/long.ts: ${maxLinesPerFile + 1} líneas (máximo ${maxLinesPerFile})`,
    ]);
  });
});

describe('findCrowdedFolders', () => {
  it('avisa las carpetas de código con más archivos que el máximo, sin contar las pruebas', () => {
    const files: Record<string, string> = { 'docs/a.md': '' };
    for (let i = 0; i <= maxFilesPerFolder; i++) {
      files[`src/big/f${i}.ts`] = '';
      files[`src/app/views/v15/mockup/common/f${i}.css`] = '';
    }
    for (let i = 0; i < maxFilesPerFolder; i++) {
      files[`src/ok/f${i}.ts`] = '';
      files[`src/ok/f${i}.test.ts`] = '';
    }
    expect(findCrowdedFolders(project(files))).toEqual([
      `src/big: ${maxFilesPerFolder + 1} archivos (máximo ${maxFilesPerFolder}): agrupalos por concepto`,
    ]);
  });
});

describe('findFilesWithoutHeader', () => {
  it('avisa el código que no empieza con un comentario; las pruebas y la documentación no', () => {
    const root = project({
      'vitest.config.ts': '// configura las pruebas\nexport {};',
      'package.json': '{}',
      'src/a.ts': '// se encarga de a\nexport {};',
      'src/b.ts': 'export {};',
      'src/b.test.ts': 'export {};',
      'src/empty.ts': '',
      'src/c.css': '/* los colores */',
      'deploy/x.sh': '#!/bin/bash\n# despliega\necho',
      'deploy/server.Dockerfile': '# syntax=docker/dockerfile:1\nFROM node',
      'deploy/page.html': '<!doctype html>\n<!-- la página vacía -->',
      'docs/sin.md': 'nada',
    });
    expect(findFilesWithoutHeader(root)).toEqual([
      'src/b.ts: falta el comentario que dice de qué se encarga',
      'src/empty.ts: falta el comentario que dice de qué se encarga',
      'deploy/server.Dockerfile: falta el comentario que dice de qué se encarga',
    ]);
  });
});

describe('findHeavyBoot', () => {
  const page =
    '<script type="module" src="/assets/main.js"></script><link rel="stylesheet" href="/assets/main.css"><link rel="modulepreload" href="/assets/main.js"><link rel="icon" href="/icons/i.png">';

  it('cuenta los scripts y estilos que la página carga de entrada, una vez cada uno', () => {
    expect(bootFiles(page)).toEqual(['assets/main.js', 'assets/main.css']);
  });

  it('avisa si lo de entrada pasa el máximo con gzip, y si no, nada', () => {
    const light = project({ 'index.html': page, 'assets/main.js': 'x', 'assets/main.css': 'y' });
    expect(findHeavyBoot(light)).toEqual([]);
    // Bytes al azar: gzip casi no los achica.
    const noise = randomBytes(maxBootBytes * 2).toString('base64');
    const heavy = project({ 'index.html': page, 'assets/main.js': noise, 'assets/main.css': '' });
    expect(findHeavyBoot(heavy)[0]).toMatch(
      /El arranque con la página pesa .* KB con gzip \(máximo 256\.0 KB\)/,
    );
  });

  it('suma lo que baja cada vista al arrancar, con lo que importa y su hoja, y no lo que se baja después', () => {
    const noise = randomBytes(maxBootBytes * 2).toString('base64');
    // `_shared.js` vuelve a la 1.5 (un ciclo) y `_gone.js` no está: los dos se saltan.
    const manifest = {
      'index.html': {
        file: 'assets/main.js',
        dynamicImports: ['views/index.ts', 'views/v15/index.tsx'],
      },
      'views/index.ts': { file: 'assets/basic.js' },
      'views/v15/index.tsx': {
        file: 'assets/v15.js',
        css: ['assets/v15.css'],
        imports: ['_shared.js', '_gone.js'],
        dynamicImports: ['screens/Heavy.tsx'],
      },
      '_shared.js': { file: 'assets/shared.js', imports: ['views/v15/index.tsx'] },
      'screens/Heavy.tsx': { file: 'assets/heavy.js' },
    };
    const built = (v15css: string) =>
      project({
        'index.html': page,
        '.vite/manifest.json': JSON.stringify(manifest),
        'assets/main.js': 'x',
        'assets/main.css': 'y',
        'assets/basic.js': 'b',
        'assets/shared.js': 's',
        'assets/v15.js': 'v',
        'assets/v15.css': v15css,
        'assets/heavy.js': noise,
      });
    expect(findHeavyBoot(built('z'))).toEqual([]);
    expect(findHeavyBoot(built(noise))).toEqual([
      expect.stringMatching(/^El arranque con views\/v15\/index\.tsx pesa/),
    ]);
  });
});

describe('findLooseManual', () => {
  it('app-E39: el código del manual va en manual/, no en assets/, y no pasa su tope', () => {
    const apart = { 'manual/app-a.js': 'x', 'manual/app-a.css': 'y', 'assets/main.js': 'z' };
    expect(findLooseManual(project(apart))).toEqual([]);
    const loose = project({ 'manual/index.json': '{}', 'assets/main.js': '"manual-page"' });
    expect(findLooseManual(loose)).toEqual([
      'Falta el código del manual en manual/app-*.js',
      'Falta el código del manual en manual/app-*.css',
      'El código del manual quedó en assets/main.js',
    ]);
    const noise = randomBytes(30 * 1024).toString('base64');
    const heavy = project({ ...apart, 'manual/app-a.js': noise });
    expect(findLooseManual(heavy)[0]).toMatch(
      /El código del manual pesa .* KB con gzip \(máximo 20 KB\)/,
    );
  });
});

describe('findRawHtml', () => {
  it('avisa HTML armado con texto y estilos puestos en el HTML, salvo en las pruebas', () => {
    const root = project({
      'src/app/a.ts': 'el.innerHTML = x;\nok();\nel.setAttribute("style", "left:0");',
      'src/app/b.tsx': "box.insertAdjacentHTML('beforeend', x); el.style.setProperty('--x', '1');",
      'src/app/c.test.tsx': 'document.body.innerHTML = html;',
      'src/app/d.ts': 'el.setAttribute("aria-label", "x");\ndocument.writeln(x);',
      'src/app/e.ts': [
        'frame.srcdoc = x;',
        'range.createContextualFragment(x);',
        'el.setHTMLUnsafe(x);',
        'new DOMParser().parseFromString(x, "text/html");',
        'el.style.cssText = x;',
        'el.setAttribute(`style`, x);',
      ].join('\n'),
    });
    const problem = (where: string) => `${where}: no se arma HTML con texto ni estilos en el HTML`;
    expect(findRawHtml(root).sort()).toEqual(
      [
        'a.ts:1',
        'a.ts:3',
        'b.tsx:1',
        'd.ts:2',
        'e.ts:1',
        'e.ts:2',
        'e.ts:3',
        'e.ts:4',
        'e.ts:5',
        'e.ts:6',
      ].map((where) => problem(`src/app/${where}`)),
    );
  });
});

describe('findLooseTimes', () => {
  it('avisa las horas escritas fuera de platform/time.ts, salvo en las pruebas', () => {
    const root = project({
      'src/app/platform/time.ts':
        "new Intl.DateTimeFormat('es-AR', { hour: 'numeric', hourCycle: 'h23' });",
      'src/app/a.ts': 'const h = at.getHours();\nok();\nat.toLocaleTimeString();',
      'src/app/b.tsx': "format({ hour: '2-digit' });",
      'src/app/c.test.ts': 'at.getUTCHours();',
    });
    expect(findLooseTimes(root)).toEqual([
      'src/app/a.ts:1: las horas se escriben con platform/time.ts',
      'src/app/a.ts:3: las horas se escriben con platform/time.ts',
      'src/app/b.tsx:1: las horas se escriben con platform/time.ts',
    ]);
  });
});
