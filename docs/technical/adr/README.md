# Decisiones técnicas (ADR)

Una decisión técnica que afecta a más de un módulo, con las opciones consideradas y el porqué.
Cada ADR describe la decisión vigente, con sus opciones y el porqué. Si cambia, se reescribe; la
historia está en los commits.

Cada tecnología elegida tiene su ADR, con las opciones, los pros, los contras y el porqué.

**Las decisiones genéricas son de Zócalo** ([sus ADR](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/README.md)), en pausa y como están en su `main` (ADR-025): los ADR 001 a 020 de
Ferrebress solo apuntan al de Zócalo con el mismo número, salvo el 011 y el 014, que además dicen cómo
se despliega Ferrebress; el 024 apunta al ADR-021 de Zócalo y dice cómo lo toma Ferrebress. Los de la
ferretería (021 a 023) y del 025 en adelante son de Ferrebress.

| ADR | Decisión | Estado |
|---|---|---|
| [ADR-001](ADR-001-one-modular-server.md) | Un solo servidor partido en módulos | Aceptado |
| [ADR-002](ADR-002-one-responsive-app.md) | Una sola aplicación, una pantalla para el celular y la computadora | Aceptado |
| [ADR-003](ADR-003-realtime-connections.md) | Las conexiones en un solo módulo, con cuatro formas | Aceptado |
| [ADR-004](ADR-004-audit-log-in-sqlite.md) | La auditoría en SQLite, aparte de PostgreSQL | Aceptado |
| [ADR-005](ADR-005-fast-tests.md) | Pruebas rápidas, sin Docker y con cobertura total | Aceptado |
| [ADR-006](ADR-006-sign-in-without-passwords.md) | Entrar sin contraseñas | Aceptado |
| [ADR-007](ADR-007-offline-and-server-time.md) | Sin conexión, solo para atender, y la hora del servidor | Aceptado |
| [ADR-008](ADR-008-typescript-and-node.md) | TypeScript sobre Node, con pnpm | Aceptado |
| [ADR-009](ADR-009-postgresql.md) | PostgreSQL para el estado actual | Aceptado |
| [ADR-010](ADR-010-docker-compose.md) | Contenedores con Docker Compose, solo para correr el sistema | Aceptado |
| [ADR-011](ADR-011-caddy.md) | Caddy como puerta de entrada | Aceptado |
| [ADR-012](ADR-012-server-libraries.md) | Hono, Kysely y Zod en el servidor | Aceptado |
| [ADR-013](ADR-013-app-libraries.md) | Preact, Vite y CSS sin herramientas en la aplicación | Aceptado |
| [ADR-014](ADR-014-hosting-and-deployment.md) | Dónde corre y cómo se despliega | Aceptado |
| [ADR-015](ADR-015-sessions-not-jwt.md) | Sesiones propias guardadas en el servidor, no JWT | Aceptado |
| [ADR-016](ADR-016-checks-before-pushing.md) | Qué controla `pnpm check` y con qué herramientas | Aceptado |
| [ADR-017](ADR-017-realtime-channel-and-mirror.md) | Un canal con temas para lo que llega del servidor, y un espejo de valores con nombre | Aceptado |
| [ADR-018](ADR-018-generated-table-types.md) | Los tipos de las tablas, generados desde las migraciones | Aceptado |
| [ADR-019](ADR-019-swappable-views.md) | La vista, aparte e intercambiable | Aceptado |
| [ADR-020](ADR-020-pluggable-layers.md) | Lo transversal, en capas enchufables | Aceptado |
| [ADR-021](ADR-021-reading-price-lists.md) | Leer las listas de precios: SheetJS para abrir, lectores encerrados en QuickJS | Aceptado |
| [ADR-022](ADR-022-catalog-search.md) | Buscar en el catálogo con un índice en la memoria del servidor | Aceptado |
| [ADR-023](ADR-023-product-photos.md) | Las fotos se achican en el servidor, con sharp en un proceso aparte | Aceptado |
| [ADR-024](ADR-024-one-installation-per-store-and-extensions.md) | Una instalación por ferretería; las extensiones, fuera de esta etapa | Aceptado |
| [ADR-025](ADR-025-zocalo-platform.md) | Zócalo en pausa; Ferrebress, un monolito con lo genérico separado | Aceptado |
| [ADR-026](ADR-026-view-v15.md) | La vista 1.5: el marco y el kit como piezas, y el paso de lo hecho | Aceptado |
| [ADR-027](ADR-027-role-permissions.md) | Los permisos de rol en el código, en lugar de las extensiones | Aceptado |
| [ADR-028](ADR-028-module-contract.md) | Entre módulos: fachada hacia atrás, puertos y eventos hacia adelante, y los registros | Aceptado |
| [ADR-029](ADR-029-documents.md) | Los documentos que salen: PDF con pdfmake, planillas con SheetJS y enlaces que vencen | Aceptado |
| [ADR-030](ADR-030-business-secrets.md) | Los secretos que carga el negocio, cifrados en la base | Aceptado |
| [ADR-031](ADR-031-ai-module.md) | La IA, un módulo genérico con el gasto medido y topeado | Aceptado |
| [ADR-032](ADR-032-arca.md) | ARCA directo, con un adaptador propio | Aceptado |

**Los números que siguen están repartidos** para que los grupos del diseño técnico trabajen en
paralelo sin chocar ([plan de la etapa 3](../design-plan.md)): del 032 al 039, la base; y diez por
grupo, del 040 en adelante. Cada grupo suma solo sus filas, en su rango.
