# ADR-042: El armado, con listas escritas a mano; los globs, solo para las capas

**Estado:** propuesto

## Contexto

ADR-028 fija que cada módulo registra lo suyo y la ferretería lo junta en un `assembly/` por lado. Falta
decidir cómo se junta: los registros tienen orden (los grupos de permisos, las partes del menú, las
secciones de Configuración), cruzan lo genérico y lo de la ferretería, y T152 tiene que poder controlar
quién importa qué. Las capas enchufables (el teclado) ya se encuentran solas con un glob (ADR-020).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una lista escrita a mano por registro, en `assembly/`; un glob solo para las capas que se ponen o se sacan enteras** | El orden se ve y se cambia moviendo un renglón; `pnpm imports` ve cada import; lo que no está en la lista no entra | Un módulo nuevo suma un renglón en cada lista donde registra |
| Un glob por registro (`contracts/permissions/*.ts`) | Un módulo nuevo no toca nada | El orden sale del nombre del archivo; un archivo de más entra sin que nadie lo decida; el control de T152 no ve la dependencia |
| Un manifiesto por módulo con todo lo suyo | Un solo archivo por módulo | Mezcla lo compartido, el servidor y la aplicación; arrastra al arranque lo que debería bajarse después |

## Decisión

- **Cada registro tiene su lista escrita a mano** en `src/shared/assembly/`, `src/server/assembly/` o
  `src/app/assembly/`, con el orden en que se muestra. Solo los `main.ts` y las pruebas importan
  `assembly/`.
- **Cada módulo del servidor exporta `create` y `register`;** `modules.ts` los llama en el orden de la
  arquitectura.
- **Los globs quedan para las capas enchufables** (ADR-020), cada una con su `enabled()`.
- **Un control al arrancar** (`checkRegistries`) falla con un identificador repetido, un `need` que no
  existe, una letra de la cabecera repetida o un lugar que nadie ofrece.
- Diseño: [assembly.md](../modules/assembly.md).

## Consecuencias

- `src/server/modules.ts` pasa a `src/server/assembly/modules.ts`.
- Cada grupo dice en su diseño qué renglones suma en cada lista.
- `pnpm imports` (T152) suma la regla de quién importa `assembly/`.
