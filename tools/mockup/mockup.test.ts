import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import config, { mockupFolder } from '../../src/app/vite.config.ts';
import { findMockupInBuild } from '../checks/mockup-in-build.ts';
import { mockupPrefix, serveMockup } from './serve.ts';

function folder(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'ferrebress-mockup-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, dirname(path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

type Answer = { status: number; type: string | undefined; body: string; next: boolean };

function ask(root: string, url: string): Answer {
  const answer: Answer = { status: 0, type: undefined, body: '', next: false };
  const response = {
    set statusCode(status: number) {
      answer.status = status;
    },
    setHeader: (name: string, value: string) => {
      if (name === 'Content-Type') answer.type = value;
    },
    end: (body?: Buffer) => {
      answer.body = body?.toString() ?? '';
    },
  } as unknown as ServerResponse;
  serveMockup(root)({ url } as IncomingMessage, response, () => {
    answer.next = true;
  });
  return answer;
}

describe('la maqueta en el servidor de desarrollo (diseño de los componentes, § 8)', () => {
  const root = folder({
    'common/index.html': '<title>Kit</title>',
    'common/v15.css': '.btn{}',
    'common/frame.js': 'var FB;',
    'common/fonts/kanit.woff2': 'w',
    'changes.md': '# Cambios',
  });

  it('E1a.59: sirve cada archivo de la maqueta tal cual, con su tipo, sin pasar por Vite', () => {
    expect(ask(root, `${mockupPrefix}common/index.html?theme=dark`)).toEqual({
      status: 200,
      type: 'text/html',
      body: '<title>Kit</title>',
      next: false,
    });
    expect(ask(root, `${mockupPrefix}common/v15.css`).type).toBe('text/css');
    expect(ask(root, `${mockupPrefix}common/frame.js`).type).toBe('text/javascript');
    expect(ask(root, `${mockupPrefix}common/fonts/kanit.woff2`).type).toBe('font/woff2');
    expect(ask(root, `${mockupPrefix}changes.md`).type).toBe('application/octet-stream');
  });

  it('lo que no es de la maqueta sigue de largo, y nada sale de su carpeta', () => {
    expect(ask(root, '/kit.html').next).toBe(true);
    expect(ask(root, `${mockupPrefix}common/nada.html`).status).toBe(404);
    expect(ask(root, `${mockupPrefix}common`).status).toBe(404);
    expect(ask(root, `${mockupPrefix}../../etc/passwd`).status).toBe(404);
    expect(ask(root, `${mockupPrefix}%2e%2e/%2e%2e/etc/passwd`).status).toBe(404);
  });

  it('E1a.59: solo el servidor de desarrollo la sirve, desde docs/design/mockups/v15/', () => {
    const plugin = (config.plugins as { name: string; apply?: string }[]).find(
      (one) => one.name === 'ferrebress-mockup',
    );
    expect(plugin?.apply).toBe('serve');
    expect(mockupFolder.endsWith(join('docs', 'design', 'mockups', 'v15'))).toBe(true);
  });
});

describe('findMockupInBuild', () => {
  it('E1a.59: la aplicación armada no tiene nada de docs/ ni de la página de muestra', () => {
    const clean = folder({ 'index.html': '<div id="app">', 'assets/kit-a.js': 'render(KitPage)' });
    expect(findMockupInBuild(clean)).toEqual([]);
    const leaked = folder({
      'index.html': '<div id="app">',
      'assets/kit-a.js': 'const at = "/__mockup/common/index.html";',
      'assets/kit-b.css': '.kit-showcase{}',
      'assets/c.js': '"docs/design/mockups/v15/x"',
    });
    expect(findMockupInBuild(leaked)).toEqual([
      'El armado trae la maqueta o la página de muestra: assets/c.js',
      'El armado trae la maqueta o la página de muestra: assets/kit-a.js',
      'El armado trae la maqueta o la página de muestra: assets/kit-b.css',
    ]);
  });
});
