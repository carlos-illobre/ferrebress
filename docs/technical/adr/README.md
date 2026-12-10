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
| [ADR-033](ADR-033-shared-platform-pieces.md) | Piezas comunes de la plataforma: el día del negocio, las claves derivadas, lo tapado, las letras y el actor | Aceptado |
| [ADR-040](ADR-040-keyboard-shortcuts-per-person.md) | Los atajos de arranque, en cada módulo; los elegidos, de la persona en el servidor | Propuesto |
| [ADR-041](ADR-041-keys-in-texts-and-layer-gate.md) | Las teclas en los textos con una marca, y una sola puerta que prende el teclado | Propuesto |
| [ADR-042](ADR-042-explicit-assembly-lists.md) | El armado, con listas escritas a mano; los globs, solo para las capas | Propuesto |
| [ADR-050](ADR-050-ai-settings-and-uses.md) | Los ajustes de la IA son ajustes de Administración, y sus usos, un registro compartido | Propuesto |
| [ADR-051](ADR-051-screen-capture-and-error-code.md) | La captura de un aviso se saca y se tapa en el dispositivo, y el código de un error sale del error | Propuesto |
| [ADR-052](ADR-052-pending-reports-encrypted-per-person.md) | Los avisos sin mandar se guardan cifrados con una clave de la persona que da el servidor | Propuesto |
| [ADR-053](ADR-053-tickets-export-zip.md) | Los avisos que se bajan para quien programa van en un `.zip` armado con fflate | Propuesto |
| [ADR-060](ADR-060-merge-confirmed-after-undo.md) | Unir dos productos se confirma pasado el «Deshacer», como una unión pendiente | Propuesto |
| [ADR-061](ADR-061-price-history-from-audit.md) | La historia del precio sale de lo que anota el catálogo en Quién hizo qué | Propuesto |
| [ADR-062](ADR-062-pdf-text.md) | El texto de un PDF con pdf.js, dentro del proceso lector, como una planilla | Propuesto |
| [ADR-063](ADR-063-preferred-supplier-in-price-lists.md) | El costo de cada proveedor y el proveedor en uso se deciden en las listas | Propuesto |
| [ADR-064](ADR-064-ai-written-readers.md) | La IA escribe el código del lector, que se prueba encerrado y se corrige con los errores | Propuesto |
| [ADR-065](ADR-065-business-day-pass.md) | Lo que vence por fecha se resuelve en una pasada al cambiar el día del negocio | Propuesto |
| [ADR-070](ADR-070-stock-quantities.md) | Las cantidades, en centésimos enteros de la unidad | Propuesto |
| [ADR-071](ADR-071-stock-levels-and-memory.md) | El stock, una fila por producto en la base y su espejo en la memoria del servidor | Propuesto |
| [ADR-072](ADR-072-stock-undo.md) | «Deshacer» en el depósito: lo hecho guarda sus efectos unos segundos | Propuesto |
| [ADR-073](ADR-073-count-expected-quantity.md) | El esperado de un conteo es el stock del momento en que se contó | Propuesto |
| [ADR-074](ADR-074-abc-classes-computed.md) | Las letras A, B y C se calculan una vez por día, en memoria, sin guardarse | Propuesto |
| [ADR-080](ADR-080-sale-arithmetic-once.md) | La cuenta de la venta, una sola vez en `src/shared/`, para la aplicación y el servidor | Propuesto |
| [ADR-081](ADR-081-customer-account-ledger.md) | La cuenta del cliente, movimientos que se aplican unos a otros | Propuesto |
| [ADR-082](ADR-082-invoice-queue.md) | La factura se emite de fondo, por una cola en la base | Propuesto |
| [ADR-083](ADR-083-held-sales-and-counter.md) | Las ventas en espera, en el servidor por dispositivo, y «Pasar a la caja», un tema temporal | Propuesto |
| [ADR-084](ADR-084-sale-changes-and-money-movements.md) | Lo que le pasa a una venta: cambios que se guardan y dinero que no se pisa | Propuesto |
| [ADR-085](ADR-085-arca-key-born-on-server.md) | La clave del certificado de ARCA nace en el servidor | Propuesto |
| [ADR-090](ADR-090-cash-register-by-time-windows.md) | La caja se arma leyendo a los demás por ventanas de tiempo, y el cierre guarda su foto | Propuesto |
| [ADR-091](ADR-091-accounts-allocation.md) | La deuda con proveedores, por comprobante, con imputaciones guardadas | Propuesto |
| [ADR-092](ADR-092-previous-version-from-audit-log.md) | «Ver lo que había» de una compra corregida sale de Quién hizo qué | Propuesto |
| [ADR-093](ADR-093-voucher-photo.md) | La foto del comprobante se achica en el servidor, se lee con un solo pedido a la IA y no se guarda | Propuesto |
| [ADR-100](ADR-100-mcp-server.md) | El servidor MCP: el SDK oficial, por HTTP y sin estado, dentro del servidor | Propuesto |
| [ADR-101](ADR-101-mcp-authorization.md) | La autorización de una IA conectada: OAuth propio, con Google cada vez y sin renovar | Propuesto |
| [ADR-102](ADR-102-process-editor.md) | El editor de procesos, un paquete aparte que acomoda solo y baja PNG y PDF sin bibliotecas | Propuesto |
| [ADR-103](ADR-103-offline-storage-encryption.md) | Lo guardado sin conexión, cifrado con una llave del dispositivo que abre la huella o el servidor | Propuesto |
| [ADR-104](ADR-104-offline-commands.md) | Los comandos sin conexión: una ruta, firmados, una vez y con revisión | Propuesto |
| [ADR-105](ADR-105-offline-copy-buckets.md) | La copia sin conexión, por cubetas con su huella | Propuesto |

**Los números que siguen están repartidos** para que los grupos del diseño técnico trabajen en
paralelo sin chocar ([plan de la etapa 3](../design-plan.md)): del 032 al 039, la base; y diez por
grupo, del 040 en adelante. Cada grupo suma solo sus filas, en su rango.
