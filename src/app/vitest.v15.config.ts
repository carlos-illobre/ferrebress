// Las pruebas de los escenarios de los módulos que ya pasaron a la 1.5, con sus conductores (ADR-026,
// «Pasar un módulo hecho a la 1.5»): las mismas pruebas que corren con la vista básica, con el
// conductor de la 1.5 en lugar del básico. Cada módulo que pasa suma su carpeta y su conductor; cuando
// se borra la vista básica, las pruebas importan el de la 1.5 y esta configuración se va.
import { fileURLToPath } from 'node:url';
import { defineProject } from 'vitest/config';
import app from './vitest.config.ts';

// De cada módulo que pasó, su conductor: en la 1.5 tiene el mismo nombre y el mismo lugar.
const passed: Record<string, string> = { 'audit-log': 'audit-log/audit-test-kit.tsx' };

export default defineProject({
  ...app,
  resolve: {
    alias: Object.values(passed).map((kit) => ({
      find: new RegExp(`^.*/views/basic/${kit.replaceAll('.', '\\.')}$`),
      replacement: fileURLToPath(new URL(`./views/v15/${kit}`, import.meta.url)),
    })),
  },
  test: {
    ...app.test,
    name: 'app-v15',
    include: Object.keys(passed).map((module) => `modules/${module}/**/*.test.{ts,tsx}`),
  },
});
