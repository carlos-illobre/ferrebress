# ADR-041: Las teclas en los textos con una marca, y una sola puerta que prende el teclado

**Estado:** propuesto

## Contexto

El manual y las ayudas tienen que mostrar las teclas de la persona: las que eligió o las de arranque;
las de arranque sin haber entrado; ninguna sin el permiso «Atajos de teclado» ni con el manual en
«Celular» (Zócalo 13 · R6.2). Sin el permiso, el teclado hace solo lo del navegador (00 · R12.2;
Zócalo 13 · R1.3), y el permiso puede cambiar con la aplicación abierta (02 · R9.5).

Hoy las capas del teclado se prenden siempre (`main.ts`, con un glob), las ayudas escriben las teclas a
mano y el manual no las muestra. El manual no lee la sesión ni pide nada a `/api` (00 · E53).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una marca en el texto (`[[pantalla.comando]]` y `{{con teclas\|\|con el mouse}}`) que resuelve una función de la plataforma; la capa de atajos la llena; las dos capas del teclado se prenden con `enabled()` por el permiso** | Un solo lugar decide qué tecla se ve; el manual no lee la sesión; un comando que no existe frena el armado | El lector del manual suma una marca; los textos de las ayudas se escriben con la marca |
| Escribir la tecla en el texto | Sin nada nuevo | Miente cuando la persona la cambió o no tiene el permiso (R6.2) |
| Dos textos por ayuda (con y sin teclas) | Simple de leer | Se duplica cada ayuda; la tecla sigue escrita a mano |

## Decisión

- **Los textos nombran la acción, nunca la tecla:** `[[sales.charge]]` y `{{con teclas||con el mouse}}`.
  Los resuelve `platform/view/keys-in-text.ts` (`keysInText(text, resolve)`), genérica y sin evaluar
  nada.
- **`resolve` lo llena la capa de atajos** al prenderse, con las teclas de la persona. Sin la capa, no
  hay teclas y se usa la forma «con el mouse». El manual sin sesión usa `defaultKeys()` de la fachada de
  `keyboard-shortcuts`.
- **Una sola puerta, `keyboardOn(person, device)`,** prende o apaga las dos capas (`shortcuts/` y
  `navigation/`) con `enabled()` (ADR-020, ADR-027), y se vuelve a mirar al cambiar la persona o la
  huella de los permisos. En la entrada está cerrada.
- Diseño: [keyboard-shortcuts.md](../modules/keyboard-shortcuts.md) § 7.1 y § 7.4;
  [manual.md](../modules/manual.md) § 12.3.

## Consecuencias

- Las ayudas que hoy escriben teclas pasan a la marca; el lector del manual la acepta y frena las rotas.
- Las capturas del manual se sacan sin la capa de atajos, así no muestran letras de nadie.
- Quien no tiene el permiso no baja el código de la capa ni de su pantalla.
