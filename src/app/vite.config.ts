// Arma la aplicación (ADR-013): Preact con Vite; en desarrollo, /api va al servidor local. El manual
// se arma desde docs/manual/ con tools/manual/ (diseño del manual, § 2): en /manual/ del armado y,
// en desarrollo, servido desde la memoria. Con MANUAL_MEDIA=pending no se arma (para sacar sus
// capturas, que no lo muestran); con MANUAL_DIR, se arma otro manual (el de prueba).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import preact from '@preact/preset-vite';
import { defineConfig, type Plugin } from 'vite';
import { buildManual } from '../../tools/manual/build.ts';
import { serveManual } from '../../tools/manual/serve.ts';
import { mockupPrefix, serveMockup } from '../../tools/mockup/serve.ts';
import { manualIcons } from './modules/manual/icons.ts';

const version = process.env.VERSION ?? 'dev';

// MANUAL_DIR: otro manual (el de prueba de las capturas de referencia).
const manualDir = () => join(import.meta.dirname, '../..', process.env.MANUAL_DIR ?? 'docs/manual');

function manual(): Plugin {
  const files = () => {
    const built = buildManual(manualDir(), version, new Set(Object.keys(manualIcons)));
    if (built.problems.length > 0) throw new Error(`El manual:\n${built.problems.join('\n')}`);
    return built.files;
  };
  return {
    name: 'ferrebress-manual',
    generateBundle() {
      if (process.env.MANUAL_MEDIA === 'pending') return;
      for (const [name, source] of files())
        this.emitFile({ type: 'asset', fileName: `manual/${name}`, source });
    },
    configureServer(server) {
      // Se arma una vez y de nuevo cuando cambia algo del manual, no en cada pedido.
      let built: Map<string, Buffer> | undefined;
      server.watcher.add(manualDir());
      server.watcher.on('all', (_, path) => {
        if (path.startsWith(manualDir())) built = undefined;
      });
      server.middlewares.use(serveManual(() => (built ??= files())));
    },
  };
}

// El manifiesto del ambiente de pruebas, armado desde el de producción: la aplicación instalada desde
// ahí se llama «Ferrebress pruebas» (04 · R4.7). Caddy sirve uno u otro según el ambiente.
function testingManifest(): Plugin {
  return {
    name: 'ferrebress-testing-manifest',
    generateBundle() {
      const path = join(import.meta.dirname, 'public/manifest.webmanifest');
      const manifest = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
      const named = { ...manifest, name: 'Ferrebress pruebas', short_name: 'Ferrebress pruebas' };
      this.emitFile({
        type: 'asset',
        fileName: 'manifest-testing.webmanifest',
        source: JSON.stringify(named, null, 2),
      });
    },
  };
}

// La maqueta de la 1.5, al lado de la biblioteca en la página de muestra (`/kit.html`; diseño de los
// componentes, § 8): solo el servidor de desarrollo la sirve, en /__mockup/, y la página la encuentra
// en `VITE_MOCKUP`. El armado no la conoce, así `src/` no depende de `docs/` (ADR-034).
export const mockupFolder = join(import.meta.dirname, '../../docs/design/mockups/v15');

function mockupInDev(): Plugin {
  return {
    name: 'ferrebress-mockup',
    apply: 'serve',
    config: () => ({ define: { 'import.meta.env.VITE_MOCKUP': JSON.stringify(mockupPrefix) } }),
    configureServer(server) {
      server.middlewares.use(serveMockup(mockupFolder));
    },
  };
}

// El orden de las capas de CSS (views/basic/styles/base.css), al principio de cada hoja armada. Vite parte el
// CSS en archivos por pedazo, y la página puede cargar primero uno compartido (el de los botones y
// las hojas) que nombra una capa antes que base.css: esa capa quedaría primera y perdería contra
// todas. Repetir el orden en cada archivo no cambia nada y lo deja fijo pase lo que pase.
const layerOrder = '@layer base, pieces, screens, widths;';

function layersFirst(): Plugin {
  return {
    name: 'ferrebress-layers-first',
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle))
        if (file.type === 'asset' && file.fileName.endsWith('.css'))
          file.source = `${layerOrder}${String(file.source)}`;
    },
  };
}

export default defineConfig({
  plugins: [preact(), manual(), testingManifest(), layersFirst(), mockupInDev()],
  define: { 'import.meta.env.VITE_APP_VERSION': JSON.stringify(version) },
  // Dos páginas: la aplicación y el marco del botón de Google. El service worker se arma aparte, como
  // /sw.js: su dirección no puede cambiar con cada versión. Con KIT_PAGE, también la página de prueba
  // del kit de la 1.5, que solo usan las capturas (frame.md § 7.10).
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2022',
    rollupOptions: {
      input: {
        main: 'index.html',
        google: 'google-button.html',
        sw: 'sw.ts',
        ...(process.env.KIT_PAGE && { kit: 'kit.html' }),
      },
      output: {
        // En el orden de los import aunque el código quede en pedazos compartidos: `main.ts` da primero
        // lo que lo genérico recibe del armado (assembly.md § 6), y un pedazo que lo lee al cargarse
        // (`settingList`) no puede correr antes.
        strictExecutionOrder: true,
        entryFileNames: (chunk) => (chunk.name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js'),
        // El código del manual vive en /manual/, que el service worker no guarda (diseño del
        // manual, § 4).
        chunkFileNames: (chunk) =>
          chunk.facadeModuleId?.includes('/views/basic/manual/Manual/')
            ? 'manual/app-[hash].js'
            : 'assets/[name]-[hash].js',
        assetFileNames: (asset) =>
          asset.names.includes('Manual.css')
            ? 'manual/app-[hash][extname]'
            : 'assets/[name]-[hash][extname]',
      },
    },
  },
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
