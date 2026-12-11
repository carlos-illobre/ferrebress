# @ferrebress/keyboard

El teclado de una aplicación web, en dos capas independientes (ADR-019 y ADR-020 de Ferrebress):

- **La navegación** (`startNavigation`): las flechas, Enter, Esc, `/` y las páginas, con las mismas
  reglas en toda la aplicación, sobre lo que la vista marca en su HTML (las capas, lo que se recorre,
  la caja principal, lo que hace Enter en una caja, los grupos de opciones y las regiones con letras
  propias, como un menú). La lista de marcas está al principio de `navigation/navigation.ts` y
  `navigation/boxes.ts`. Ninguna vista escucha teclas. Con `toMenu` («Alt+0»), esa combinación lleva
  la marca al menú; con `toDots` («Alt+.»), la otra abre «Otras cosas» del renglón marcado, de la ficha o
  de la pantalla. Las flechas se reparten por zonas: el menú, las pestañas y los renglones
  (`navigation/zones.ts`).
- **Los atajos** (`startShortcuts`): cada pantalla declara sus comandos sobre su modelo, cada uno con
  el nombre de su acción (`defineShortcuts(screen, { command: { run, name } })`), y un mapa de teclas
  les pone la combinación. La aplicación le pasa sus comandos, su mapa, qué pantalla está arriba y
  dónde publicar las teclas para que la vista las muestre. La pantalla `app` declara los que valen en
  toda la aplicación: `app.<comando>` hace el comando de ese nombre de la pantalla de arriba si lo
  tiene, o si no el de `app`. Una pantalla con `{ arrows: 'screen' }` se queda con las flechas. Los
  atajos escuchan antes que la navegación, y una tecla que usó un atajo ya no navega.

Un servidor que controla las teclas que elige cada persona importa `@ferrebress/keyboard/combos`
(`normalizeCombo` y `reservedKind`), sin la navegación ni el motor de los atajos.

No sabe nada del negocio ni de la aplicación que lo usa: todo lo que necesita se lo pasan al
prenderlo.
