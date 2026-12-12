// Qué puede importar a qué (ADR-016, arquitectura).

// El armado (assembly.md): donde la ferretería junta lo que registra cada módulo.
const assembly = '^src/(shared|server|app)/assembly/';

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // Lo genérico no conoce el armado de la ferretería (ADR-025, T152): lo que necesita de él se lo da
    // el `main.ts` de cada lado al arrancar, y las pruebas, desde su `testing/` (assembly.md § 6). La página
    // del kit (`kit.ts`) arranca como `main.ts`: el marco de su muestra lee el modelo del marco.
    {
      name: 'el-armado-solo-desde-main',
      severity: 'error',
      from: { pathNot: [assembly, '^src/(server|app)/main\\.ts$', '^src/app/kit\\.ts$', '/testing/'] },
      to: { path: assembly },
    },
    { name: 'sin-ciclos', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'app-y-server-solo-comparten-shared',
      severity: 'error',
      from: { path: '^src/(app|shared)/' },
      to: { path: '^src/server/' },
    },
    {
      name: 'server-no-importa-la-app',
      severity: 'error',
      from: { path: '^src/(server|shared)/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'shared-sin-nada-de-afuera',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { dependencyTypes: ['npm', 'core'], pathNot: '/node_modules/zod/' },
    },
    {
      // Las capas que sirven para otros proyectos (ADR-020) no saben nada de Ferrebress.
      name: 'paquetes-sin-la-aplicacion',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^src/' },
    },
    {
      // Del teclado, el servidor usa solo escribir y controlar una tecla (`combos.ts`): no carga la
      // navegación ni el motor de los atajos, que son del navegador.
      name: 'el-servidor-usa-solo-las-teclas',
      severity: 'error',
      from: { path: '^src/server/' },
      to: {
        path: ['^@ferrebress/keyboard', 'packages/keyboard/src/'],
        pathNot: [
          '^@ferrebress/keyboard/combos$',
          'packages/keyboard/src/(combos|shortcuts/combo|shortcuts/reserved)\\.ts$',
        ],
      },
    },
    // «Vía IA» lo pone solo `mcp` y la hora de lo hecho sin conexión solo `offline` (diseño de 05,
    // § 14.6; ADR-033): nadie más importa lo que los suma al actor.
    {
      name: 'via-ia-solo-desde-mcp',
      severity: 'error',
      from: { pathNot: '^src/server/modules/mcp/' },
      to: { path: '^src/server/platform/actor/via-ai\\.ts$' },
    },
    {
      name: 'sin-conexion-solo-desde-offline',
      severity: 'error',
      from: { pathNot: '^src/server/modules/offline/' },
      to: { path: '^src/server/platform/actor/offline\\.ts$' },
    },
    {
      name: 'platform-sin-negocio',
      severity: 'error',
      from: { path: '^src/(server|app)/platform/' },
      to: { path: '^src/(server|app)/modules/' },
    },
    {
      name: 'entre-modulos-solo-la-fachada',
      severity: 'error',
      from: { path: '^src/(server|app)/modules/([^/]+)/' },
      to: {
        path: '^src/$1/modules/([^/]+)/',
        pathNot: ['^src/$1/modules/$2/', '^src/$1/modules/[^/]+/index\\.tsx?$'],
      },
    },
    {
      name: 'nadie-importa-un-adaptador',
      severity: 'error',
      from: { pathNot: ['^src/server/main\\.ts$', '^src/server/adapters/'] },
      to: { path: '^src/server/adapters/' },
    },
    // La vista separada de la lógica (ADR-019): la lógica no conoce ninguna vista, ni sus piezas.
    {
      name: 'la-logica-no-importa-vistas',
      severity: 'error',
      from: { path: '^src/app/(modules|platform|shell)/', pathNot: '-kit\\.tsx$' },
      to: { path: ['^src/app/(views|ui|styles)/', '\\.(tsx|css)$'] },
    },
    {
      name: 'la-vista-solo-usa-el-modelo',
      severity: 'error',
      from: { path: '^src/app/views/', pathNot: 'kit\\.tsx$' },
      to: {
        path: '^src/app/(modules|shell)/',
        pathNot: ['^src/app/modules/[^/]+/model\\.ts$', '^src/app/shell/model\\.ts$'],
      },
    },
    {
      // De la plataforma, la vista usa solo su contrato (platform/view).
      name: 'la-vista-solo-usa-el-contrato',
      severity: 'error',
      from: { path: '^src/app/views/', pathNot: 'kit\\.tsx$' },
      to: { path: '^src/app/platform/', pathNot: '^src/app/platform/view/' },
    },
    {
      // Las capas del teclado se encuentran solas (ADR-020): nadie las importa.
      name: 'nadie-importa-el-teclado',
      severity: 'error',
      from: { path: '^src/app/', pathNot: ['^src/app/keyboard/', '^src/app/testing/'] },
      to: { path: ['^src/app/keyboard/', '^src/app/modules/[^/]+/shortcuts/'] },
    },
    {
      name: 'reglas-sin-tecnologia',
      severity: 'error',
      from: { path: '/rules\\.ts$' },
      to: { dependencyTypes: ['npm', 'core'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '\\.test\\.tsx?$' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.base.json' },
  },
};
