# ADR-016: Qué controla `pnpm check` y con qué herramientas

**Estado:** aceptado. **Es una decisión de Zócalo:** está en el [ADR-016 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-016-checks-before-pushing.md), con
sus opciones y el porqué, y Ferrebress la toma tal cual, porque sus decisiones genéricas están en Zócalo, en pausa
([ADR-025](ADR-025-zocalo-platform.md)). Se conserva este número para que las referencias de
Ferrebress sigan valiendo.

**Lo que suma Ferrebress:** un control más en `pnpm imports`, que el código de los módulos que vienen
de capítulos de Zócalo no importe nada de los módulos propios de la ferretería (ADR-025; la
[arquitectura](../architecture.md), «Lo genérico y lo de la ferretería»).
