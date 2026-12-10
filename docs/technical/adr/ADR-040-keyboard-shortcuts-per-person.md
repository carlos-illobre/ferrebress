# ADR-040: Los atajos de arranque, en cada módulo; los elegidos, de la persona en el servidor

**Estado:** propuesto

## Contexto

Zócalo 13 deja que cada persona cambie sus atajos (R5): valen en todas sus computadoras (R5.7), andan
sin conexión (R5.8), una versión nueva que cambia un atajo de arranque se lo cambia solo a quien no lo
había tocado, y si choca con uno elegido gana el de la persona (R5.9). En Ferrebress es el permiso
«Atajos de teclado», un «Para vos» (02 · R9.2, R9.5): lo elegido queda si se lo sacan y vuelve si se lo
dan.

Hoy los atajos de arranque están todos en un archivo, `src/app/keyboard/shortcuts/keymap.ts`, con las
teclas de todos los módulos (genéricos y de la ferretería) mezcladas, y no hay nada guardado por
persona.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Las de arranque, en cada módulo (`shortcuts/keys.ts`); las elegidas, solo lo que se aparta, en una tabla del servidor por persona, con una copia en el dispositivo** | Un módulo nuevo trae sus teclas sin tocar un archivo común; lo genérico no nombra a la ferretería; R5.9 sale solo: lo que no se tocó no se guarda, así que sigue al arranque | Una tabla y dos rutas nuevas; la regla de choques corre en la aplicación, que es la que conoce las pantallas |
| Un mapa entero por persona, guardado en el servidor | Una sola lectura | Una versión nueva no le llega a nadie (R5.9 no se cumple); el mapa crece con cada pantalla |
| Lo elegido solo en el dispositivo (`localStorage`) | Sin servidor | No vale en las otras computadoras (R5.7) |
| El mapa único de hoy, más lo elegido | Nada que mover | Rompe «Lo genérico y lo de la ferretería» (T152) |

## Decisión

- **Cada módulo trae sus atajos de arranque** en `src/app/modules/<module>/shortcuts/keys.ts`, con el
  nombre de cada acción en su declaración (`defineShortcuts`). Los de toda la aplicación (Zócalo 13 ·
  R3.5), en `keyboard-shortcuts`. La capa los junta con un glob (ADR-020). El mapa único se borra.
- **Lo elegido se guarda en `keyboard_shortcuts.choices (user_id, command, combo)`**, solo lo que se
  aparta del arranque; `combo` nulo es «Sin tecla». Se cambia con un `PUT` de la lista entera, siempre de
  la persona de la sesión.
- **La regla de choques corre en la aplicación** (`resolveKeymap` en `packages/keyboard`), que tiene el
  mapa de la versión; el servidor solo valida la forma y las teclas reservadas.
- **Otra computadora se entera por la cabecera** (`k`, la huella de lo elegido) con su próximo pedido, y
  guarda una copia en `localStorage` para andar sin conexión.
- Diseño: [keyboard-shortcuts.md](../modules/keyboard-shortcuts.md).

## Consecuencias

- Mover el mapa de hoy a los `keys.ts` de cada módulo es una tarea de una vez; la prueba que hoy
  controla el mapa pasa a controlar los `keys.ts` (las 8 letras por pantalla, R3.1).
- Un comando que una versión nueva saca queda en la tabla y se ignora; no hace falta limpiarlo.
- Dos acciones de una pantalla con la misma tecla elegida no las frena la base: si pasara, la aplicación
  aplica R5.9.
