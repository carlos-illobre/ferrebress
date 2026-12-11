// Arranca el servidor con el .env: arma los módulos (assembly/modules.ts) y corre el arranque
// (assembly/boot.ts), que controla el armado, migra, registra y arma los roles fijos; los adaptadores,
// cuando los haya, solo se conectan acá. Queda fuera de la cobertura: lo que arma se prueba en
// assembly/ y en cada módulo (vitest.config.ts).

// Primero, lo que lo genérico recibe del armado: antes de que cargue cualquier módulo (assembly.md § 6).
import '@ferrebress/shared/assembly/provide';
import { setBusinessTimeZone } from '@ferrebress/shared/time/business';
import { serve } from '@hono/node-server';
import { boot } from './assembly/boot.ts';
import { createModules } from './assembly/modules.ts';
import { readConfig } from './platform/config.ts';

const config = readConfig(process.env);
setBusinessTimeZone(config.BUSINESS_TIME_ZONE, { final: true });
const { http, close } = await boot(config, createModules());
// En IPv4: así la conexión de Caddy llega con su dirección tal cual (platform/http).
const server = serve({ fetch: http.fetch, port: config.PORT, hostname: '0.0.0.0' });

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => server.close(() => void close()));
}
