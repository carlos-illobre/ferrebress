# Diseño

Cómo se ve Ferrebress. La interfaz es lo que más va a cambiar: todo lo de acá se puede rehacer sin
tocar las reglas, que mandan sobre cualquier maqueta (constitución, principio I).

| Dónde | Qué tiene |
|---|---|
| [visual-language.md](visual-language.md) | El lenguaje visual «Barrio»: la guía que sigue el código, con los valores de la maqueta final |
| [mockups/v15/](mockups/v15/) | **La maqueta final:** la versión 1.5, la que eligió Carlos |
| [common/brand/](common/brand/) | El logo de la marca, el mismo en todas las paletas y en las dos versiones del kit |
| [index.html](index.html) | El visor: muestra cada pantalla funcionando, en la computadora y en el celular. Se publica en https://carlos-illobre.github.io/ferrebress/ con cada subida a `main` |

## La maqueta final: la versión 1.5

La versión que eligió Carlos es la maqueta final, en su carpeta y sin copia (constitución, etapa
2b): el maquetador la revisa pantalla por pantalla contra las reglas y corrige las diferencias ahí
mismo. Lo que Carlos toma de las otras versiones se suma a ella, y un cambio de interfaz posterior
se hace sobre ella. Es la que vale para programar.

| En `mockups/v15/` | Qué tiene |
|---|---|
| `desktop/<id>/` y `phone/<id>/` | Cada pantalla, en la computadora (1366 × 768) y en el celular (390 × 844), con `index.html`, `screenshot.png` (claro) y `screenshot-dark.png` (oscuro). `ready.js` dice a qué pantallas lleva el menú; `soon/` es la que muestra «Pronto» |
| `common/` | El kit: la paleta (`palette.css`), el modo oscuro (`theme-dark.css`), las otras tres paletas (`palettes/`), las piezas de la computadora (`v15.css`, `block.css`) y del celular (`phone.css`), los dos marcos (`frame.js`, `phone-frame.js`), el modo y la paleta (`theme.js`), los íconos, las letras, las fotos y el logo. Sus muestrarios: `index.html` (computadora) y `phone.html` (celular) |
| [`screens.md`](mockups/v15/screens.md) | El inventario: cada pantalla con su id, su sección del `screens.md` del capítulo y dónde vive (su carpeta, otra pantalla o el kit) |
| [`design-notes.md`](mockups/v15/design-notes.md) | Las notas de diseño: el sistema (paleta, letra, forma, modo oscuro, paletas, logo, piezas, movimiento, marco) y, por capítulo, la tarea de cada pantalla y lo que se achicó |
| `changes.md` | Lo que se corrigió en la revisión contra las reglas, pantalla por pantalla, y por qué |
| [`palettes/`](mockups/v15/palettes/index.html) | La hoja para comparar las cuatro paletas, con la muestra de colores y capturas |
| [`logo/`](mockups/v15/logo/index.html) | Las propuestas de logo que no se eligieron, junto al actual: consulta |

En el visor, cada versión tiene su sección; la de la 1.5 es la que vale. Cada pantalla abre con un
caso armado y tiene el panel «Estados», al borde derecho, para recorrer sus casos sin servidor
(quién entró, la conexión, el vínculo, los avisos del marco, el modo y la paleta); el panel no es
parte del diseño. `mockups/index.json` es el índice del visor.

## Consulta

Todo lo demás de `mockups/` es consulta: no se modifica y no vale para programar, salvo lo que la
1.5 no cubre (abajo). Si algo de ahí contradice a la 1.5 o a las reglas, mandan ellas.

- **Las versiones 1, 2 y 3** (`v1/`, `v2/`, `v3/`), cada una con sus notas de diseño y su
  inventario. De ahí puede tomar Carlos lo que quiera sumar a la 1.5.
- **Las carpetas por pantalla** (`sign-in*/`, `app-frame/`, `app-notices/`, `users-*/`,
  `device-*/`, `administration-settings/` y las demás): las maquetas aprobadas antes de la 1.5, con
  las variantes del director de arte (`variant-<n>-<idea>/`), sus notas (`art-director-notes.md`),
  las finales del maquetador (`final/`, con su `changes.md`) y unas `v2/` más viejas. El
  código que ya existe se hizo sobre ellas, y su diseño técnico las nombra; los pedidos de Carlos
  sobre ellas están en el `screens.md` de cada capítulo. De esos pedidos, los de funcionamiento
  (qué hay en la pantalla, dónde va y cómo se usa) siguen valiendo para la 1.5; los de aspecto
  (medidas, colores, relieves) ceden ante ella.
- **`common/`** (salvo `brand/`): el kit del lenguaje anterior (`common.css`, sus íconos, su letra,
  sus fotos y sus dos marcos), que usan esas carpetas. El de la 1.5 está en `mockups/v15/common/`.
- **`mockups/v15/desktop/sign-in-landing/` y `phone/sign-in-landing/`**: la entrada como portada,
  que no se eligió.

**El manual:** la maqueta del manual en la 1.5 está en preparación. Hasta que Carlos la apruebe,
la anterior, [`mockups/manual/final/`](mockups/manual/final/), con su diseño técnico
(`docs/technical/modules/manual.md`), es la referencia de lo que tiene.

## Cómo se trabaja con las maquetas

- **Las referencias a reglas dentro de las maquetas** (sus notas, sus `changes.md` y sus
  comentarios) usan la numeración de cuando se hicieron; la vigente es la de los capítulos.
- **Las maquetas no llevan pruebas:** se abre cada una, en claro y en oscuro, y se mira que la
  consola no tenga errores.
- Las rutas son relativas al kit de la versión; cada pantalla usa solo las variables del kit, nunca
  un color suelto.
- Un cambio en una pantalla se hace en la 1.5 y se anota en su `changes.md` (etapa 2b; el agente
  `mockup-builder`).
