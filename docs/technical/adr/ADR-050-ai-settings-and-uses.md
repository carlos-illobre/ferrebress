# ADR-050: Los ajustes de la IA son ajustes de Administración, y sus usos, un registro compartido

**Estado:** propuesto

## Contexto

La pantalla IA (Zócalo 10 · R1) tiene el interruptor general, uno por uso, el modelo de cada uso y el
tope del mes. Zócalo 10 · R1.11 dice que se cambian «con las reglas de cualquier ajuste»: se guardan al
tocarlos, con «Deshacer», sin pisar el cambio de otro (06 · R2.3) y con el antes y el después en Quién
hizo qué. Administración ya resuelve todo eso para sus ajustes (`administration.settings`, con versión,
`409 setting-changed` y el valor en memoria), y la arquitectura tiene el registro `SettingDef` para que
cada módulo declare los suyos. El [ADR-031](ADR-031-ai-module.md) dice que `ai` «es dueño de su esquema:
los ajustes»; si los guardara en una tabla propia, repetiría la versión, el `409`, el «Deshacer», la
memoria y la auditoría de un ajuste. Además, la pantalla IA dibuja un renglón por uso, en el
dispositivo, y lo que se registra con `ai.uses.register` en el `index.ts` del servidor no llega a la
aplicación.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Los ajustes de la IA son `SettingDef` que declara `ai`; los guarda Administración** | Un solo mecanismo para guardar un ajuste: versión, `409`, «Deshacer», memoria, auditoría y lo que ve cada versión de Administración; `ai` lee de la fachada sin consultar | `ai` no tiene la fila en su esquema: es dueño de la definición, no de la tabla |
| Una tabla `ai.settings` con su propia versión | El esquema de `ai` lo tiene todo | Repite el guardado de un ajuste; dos formas de «Deshacer» y de `409` en la aplicación |
| Los ajustes en la tabla de la clave | Una fila | Mezcla un secreto con lo que ve cualquiera; el guardado se hace a mano |

Para los usos: registrarlos solo en el servidor (`ai.uses.register`) o declararlos en
`src/shared/contracts/ai-uses/<module>.ts`, como los permisos y los ajustes, para que los lean el
servidor y la aplicación.

## Decisión

- **Los usos se declaran en lo compartido:** cada módulo deja los suyos en
  `src/shared/contracts/ai-uses/<module>.ts` como `AiUseDef { id, name, withoutAi, need, model,
  maxTokens }` y `src/shared/assembly/ai-uses.ts` los junta. `model` es el modelo de arranque del uso,
  el más barato que alcance, y `maxTokens`, el tope de la respuesta con que se reserva el gasto: los dos
  los fija el diseño de cada uso probando con datos reales (06 · R13.3). `ai.uses.register` queda como el
  nombre de la función que valida ese registro al arrancar (ids únicos, el `need` incluye `ai.use`, el
  modelo está en la lista del adaptador): un uso que no cumple no deja arrancar.
- **Los ajustes de la IA son `SettingDef`** que declara `ai` en `src/shared/contracts/settings/ai.ts`,
  en el grupo `ai`, que la pantalla general de Administración no lista porque los muestra la pantalla
  IA:
  - `ai.enabled` (el general, `true`), `ai.cap` (el tope del mes, entero de 1 a 500 dólares, 20) y
    `ai.person-day-cap` (el tope por persona y por día, entero de 1 a 100 dólares, 2; 06 · R13.4), que lo
    cambia quien tiene «Cambiar los ajustes» (`settings.change`), como los demás: con solo `ai.use` no se
    cambia (06 · R13.4), así nadie se sube su propio tope;
  - por cada uso del registro, `ai.use.<id>.enabled` (`true`) y `ai.use.<id>.model` (el `model` del uso;
    uno de la lista del adaptador).
  Se ven con `ai.use` (la pantalla IA, 02 · R9.2) y se cambian con `settings.change`. Los guarda
  `administration` como cualquier otro, con su versión, su `409` y su línea en Quién hizo qué.
- **`ai` es dueño de lo demás:** la clave cifrada (ADR-030), lo gastado y la reserva del mes, y la
  lista de modelos con su precio, que es del adaptador.
- **`ai` se entera de un cambio por la fachada de `administration`:** lee los valores de la memoria en
  cada `ai.run`, sin evento; para cerrar las anomalías del tope al subirlo (Zócalo 10 · R3.2) escucha
  `administration.setting-changed` después de confirmar.

## Consecuencias

- El ADR-031 y la tabla «Los registros» de la arquitectura dicen otra cosa (los ajustes en el esquema de
  `ai`; los usos registrados en el `index.ts`): lo pide el [diseño de `ai`](../modules/ai.md) en «Lo que
  pido a otros módulos», para que la 3d lo corrija con un ADR de la base.
- `administration` publica `administration.setting-changed { key, before, after }` después de confirmar
  cada cambio; hoy no publica eventos.
- Un uso nuevo de la IA suma su archivo en `ai-uses/` y no toca `ai`: sus ajustes aparecen solos.
- Un modelo que el proveedor retira y está guardado en un uso no deja arrancar (como cualquier ajuste
  inválido, diseño de 06, § 2); el adaptador lo saca de su lista solo en una versión que pasa los ajustes
  guardados al modelo nuevo.
