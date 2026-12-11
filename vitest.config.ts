// Las pruebas unitarias y su cobertura del 100 % (ADR-005, ADR-016): el servidor, lo compartido y
// los controles corren en Node; la aplicación, en un navegador simulado (src/app/vitest.config.ts).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Sin guardar los archivos transformados entre corridas: el guardado no se entera de los archivos
    // nuevos que trae un import.meta.glob (por ejemplo, los atajos de una pantalla nueva, ADR-019), y
    // una prueba podía seguir con la lista vieja.
    fsModuleCache: false,
    projects: [
      {
        test: {
          name: 'node',
          include: ['tools/**/*.test.ts', 'src/server/**/*.test.ts', 'src/shared/**/*.test.ts'],
          // Una base PGlite por archivo, que arranca desde una ya creada al empezar (es lo que más
          // tarda); en una máquina lenta igual tarda unos segundos.
          globalSetup: ['src/server/testing/pglite-template.ts'],
          setupFiles: ['src/server/testing/setup.ts'],
          hookTimeout: 30_000,
          testTimeout: 30_000,
        },
      },
      'src/app',
      // Las mismas pruebas de los módulos que pasaron a la 1.5, con sus conductores (ADR-026).
      'src/app/vitest.v15.config.ts',
      'packages/*',
    ],
    coverage: {
      provider: 'v8',
      include: ['tools/**/*.ts', 'src/**/*.{ts,tsx}', 'packages/*/src/**/*.ts'],
      // Solo conectan lo que se prueba con el proceso o el navegador (ADR-016): tools/cli.ts elige
      // el control y sale con su resultado; src/server/main.ts lee el .env y abre el puerto;
      // src/app/main.ts monta la aplicación en la página y src/app/google-button.ts, el marco del
      // botón de Google; src/app/kit.ts, la página de prueba del kit, que prueban las capturas; src/app/sw.ts conecta los eventos del service worker con
      // platform/offline/worker.ts; src/server/testing/pglite-template.ts corre antes de las
      // pruebas, fuera de ellas; src/server/assembly/db-types.ts escribe o controla los tipos de las
      // tablas con table-types.ts; src/server/platform/storage/audit/thread.ts conecta el hilo de
      // lectura de la auditoría con query.ts, que se prueba en el mismo hilo (y el hilo, en
      // query.test.ts, sin cobertura: la de otro hilo no se mide); price-lists/reading/process.ts conecta
      // el proceso lector con job.ts, que se prueba en el mismo proceso (y el proceso, en pool.test.ts,
      // sin cobertura: la de otro proceso no se mide), como platform/workers/child.ts, lo que hace todo
      // proceso de un grupo, y platform/images/process.ts, el de las fotos, que conecta con job.ts, y
      // platform/images/serve.ts, la entrada de su contenedor, que conecta con service.ts;
      // src/app/platform/peer/rtc.ts es el
      // adaptador de WebRTC, que solo habla con el navegador: su lógica está en direct.ts, que se
      // prueba con uno de mentira (diseño de 03, § 4.2), y src/app/platform/images/canvas.ts abre y
      // dibuja una foto con el navegador: lo que decide está en shrink.ts, que se prueba con uno de
      // mentira, y el dibujo de verdad, en las capturas (diseño de 07b2b, § 4). Las configuraciones
      // no son código.
      exclude: [
        'tools/cli.ts',
        'src/server/main.ts',
        'src/server/assembly/db-types.ts',
        'src/server/first-administrator.ts',
        'src/app/main.ts',
        'src/app/kit.ts',
        'src/app/sw.ts',
        'src/app/google-button.ts',
        'src/server/testing/pglite-template.ts',
        'src/server/platform/storage/audit/thread.ts',
        'src/server/modules/price-lists/reading/process.ts',
        'src/server/platform/workers/child.ts',
        'src/server/platform/images/process.ts',
        'src/server/platform/images/serve.ts',
        'src/app/platform/peer/rtc.ts',
        'src/app/platform/images/canvas.ts',
        '**/*.config.ts',
        '**/*.test.{ts,tsx}',
        '**/*.perf.ts',
        // Lo usan solo las pruebas de rendimiento, que no cuentan para la cobertura.
        'src/server/testing/perf.ts',
      ],
      thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
    },
  },
});
