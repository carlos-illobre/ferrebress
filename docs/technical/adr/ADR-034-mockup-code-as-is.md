# ADR-034: La 1.5 se arma con componentes tomados de la maqueta tal cual

**Estado:** aceptado

## Contexto

La maqueta final es la 1.5 (`docs/design/mockups/v15/`): el kit de la computadora (`common/v15.css`), el del
celular (`common/phone.css`), la paleta, el modo oscuro y las tres paletas (`palette.css`, `theme-dark.css`,
`palettes/`), y en la carpeta de cada pantalla, su HTML, sus hojas y el JS que la arma con datos de
demostración (`*-data.js`, `frame.js`, `phone-frame.js`).

La vista `views/v15/` (ADR-026) se escribió reescribiendo de memoria el CSS y el HTML de la maqueta:
unas 6.000 líneas de hojas propias con otros valores, otras clases y otra estructura. La pantalla programada
no se parecía a su maqueta (la letra, los tamaños, las piezas que faltaban), y ninguna prueba lo podía ver:
las de los escenarios corren sin hojas y las de captura comparan la aplicación con ella misma. Una prueba
de fidelidad que midiera las dos pantallas caja por caja costaba una herramienta, un adaptador de datos por
pantalla y una lista de diferencias aprobadas, y seguía comparando dos cosas armadas por separado.

Hay que decidir cómo se pasa una pantalla de la maqueta al código para que sea igual por construcción, y
no por control.

## Opciones

Para cómo se arma cada pantalla:

| Opción | A favor | En contra |
|---|---|---|
| **Un catálogo de lo común a todas las pantallas, una biblioteca de componentes con el HTML y las hojas de la maqueta tal cual, y las pantallas armadas con ella** | Igual por construcción: las mismas clases con las mismas hojas dan el mismo dibujo; cada pieza común se toma una vez, mirando todas las pantallas que la usan | Las clases de la maqueta, en castellano o con otras reglas de nombres, quedan en el código; la maqueta tiene que separar lo que es solo de la maqueta; las pantallas esperan a la biblioteca |
| Cada pantalla tomada tal cual y conectada, y los componentes sacados después | Cada pantalla se ve igual desde el primer día | Lo común se copia en cada pantalla hasta el refactor, y el refactor parte de pantallas sueltas, no de todas |
| Componentes escritos de memoria y la pantalla armada con ellos (como se hizo) | Se reutiliza desde el principio | Es lo que hizo que no se pareciera |
| Reescribir y controlar con una prueba de fidelidad | Deja libre la forma del código | Cara de armar y de mantener, y aprueba diferencias en lugar de evitarlas |

Para cómo llegan las hojas a `src/`:

| Opción | A favor | En contra |
|---|---|---|
| **Una copia con un comando (`pnpm mockup:css`) y un control que la compara byte a byte (`pnpm mockup`)** | `src/` no importa nada de `docs/`; el armado no depende de la documentación; el control es una comparación de archivos, de un segundo | Dos copias en el repositorio; quien cambia la maqueta corre el comando |
| Importar las hojas desde `docs/` con un alias de Vite | Una sola copia | La aplicación dependería de la documentación; el control de importaciones y la imagen del armado tendrían que ver `docs/` |
| Un enlace simbólico | Una sola copia | Se rompe en Windows y en algunas imágenes de Docker; un cambio de la maqueta llega sin que nadie lo mire |

## Decisión

**La 1.5 se hace en tres pasos, en este orden:**

1. **El catálogo.** Un análisis de todas las pantallas de la maqueta, en la computadora y en el celular,
   encuentra lo que tienen en común (las piezas, el marco, las capas, las filas, los estados) y lo escribe
   en `docs/technical/v15-components.md`: cada componente con las pantallas que lo usan, su HTML, sus
   clases y sus variantes.
2. **La biblioteca.** Cada componente del catálogo es un componente de Preact de `views/v15/ui/` (o del marco,
   `views/v15/frame/`) que dibuja el HTML de la maqueta tal cual: la misma estructura y las mismas clases, con
   lo que cambia (los textos, los datos, las variantes) como propiedades. Si la maqueta arma el HTML con JS
   (`frame.js`, `phone-frame.js`, el JS de la pantalla), se toma el HTML que queda dibujado, sin los datos de
   demostración. Su aspecto lo dan las hojas de la maqueta, copiadas sin tocar: la biblioteca no cambia cómo
   se ve. No tiene lógica: recibe datos y avisa lo que se toca (ADR-019).
3. **Las pantallas.** Cada pantalla se arma con los componentes de la biblioteca siguiendo el HTML de su
   maqueta; lo que es solo de esa pantalla se toma de su HTML tal cual, en JSX. Se conecta al servidor: los
   datos de demostración se reemplazan por los del modelo de la pantalla (`src/app/modules/<módulo>/`) y los
   botones y campos llaman a sus acciones. La vista sigue sin lógica: qué se muestra, con qué texto y qué hace
   cada cosa lo decide el modelo. Si la maqueta muestra algo que el modelo no da, se frena y se pregunta.

La computadora y el celular son dos HTML distintos en la maqueta, y lo siguen siendo: un componente o una
pantalla dibuja uno u otro según el ancho (`useNarrow`, 900 px), como el marco.

**Las hojas de la maqueta se copian tal cual a `src/app/views/v15/mockup/`,** con la misma ruta que en
`docs/design/mockups/v15/` (`mockup/common/v15.css`, `mockup/desktop/audit-log/audit-log.css`):

- `pnpm mockup:css <ruta>…` copia las hojas nombradas con todo lo que nombran (sus `@import` y sus `url()`:
  otras hojas, la letra) y vuelve a copiar las que ya están; sin rutas, solo vuelve a copiar. Lo arma
  `tools/checks/mockup-sheets.ts`.
- `pnpm mockup`, en `pnpm check`, falla si una copia no es igual byte a byte a la de la maqueta, si no
  tiene original o si nombra algo que no se copió. Es una comparación de archivos, no una prueba de
  pantallas: **no hay prueba de fidelidad**.
- **Para cambiar el aspecto, se cambia la maqueta** y se corre `pnpm mockup:css`. Una copia no se edita.

**Cómo se cargan.** La base va en `views/v15/styles/index.css`: `palette.css` y `theme-dark.css` para todos
los anchos, `v15.css` con `(min-width: 900px)`, `phone.css` con `(max-width: 899px)` y las tres paletas.
Cada pantalla importa sus hojas de la maqueta con la misma condición, desde una hoja propia de su carpeta
que solo tiene esos `@import` (`views/v15/audit-log/sheets.css`).

**Qué se separa de la maqueta.** La copia es tal cual, así que lo que es solo de la maqueta sale de sus
hojas, **en la maqueta**, partiendo la hoja y sin cambiar cómo se ve:

- **El panel «Estados»**: sus reglas están en `common/mock-states.css` y `common/phone-mock-states.css`, que
  cargan `frame.js` y `phone-frame.js` al armar el panel.
- **Los datos de demostración y el JS de la maqueta** no se copian: los datos los da el modelo y el
  comportamiento, el modelo y las capas (el teclado, sin conexión).
- **Los selectores por id** (`#f-by`): un componente no puede fijar ids, que se repiten. Antes de copiar la
  hoja de una pantalla que los tiene, la maqueta los cambia por una clase, en su hoja y en su HTML o JS.
- **Una hoja que mezcla piezas de la pantalla con las de una demostración** (por ejemplo `block.css`, con la
  captura de mentira `mock-shot`) se parte en la maqueta antes de copiarla.

**Lo que una regla pide y la maqueta no dibuja** (plegado, detrás de «?», sin conexión, lo impreso) va en
hojas propias y chicas de la carpeta de la pantalla o de `styles/` (`print.css`): usan los mismos tokens y
las clases de la maqueta para su HTML, y **nunca redefinen una regla de la maqueta**. Si hace falta cambiar
cómo se ve algo que la maqueta dibuja, se cambia la maqueta.

**Las clases se llaman como en la maqueta**, aunque estén en castellano o no sigan las reglas de nombres del
código (constitución, X y XII): las reglas de nombres valen para lo que se escribe, no para lo copiado. Los
controles no miran las copias: `biome`, `jscpd`, el tope de líneas y de archivos por carpeta y el comentario
de arriba excluyen `views/v15/mockup/`. Las pruebas buscan por rol y por texto, como siempre, no por clase.

**El kit de piezas (`views/v15/ui/`) es la biblioteca.** Las piezas que ya existen se reemplazan por los
componentes del catálogo o se rehacen para dibujar su HTML; su CSS propio se borra cuando la pieza dibuja la
clase de la maqueta, y no antes, para no romper las pantallas que todavía la usan. La página del kit
(`kit.html`) muestra los componentes de la biblioteca.

**Las pruebas de captura de la 1.5 (`tests/screens/`)** siguen: guardan cómo se ve la aplicación para que
un cambio sin querer se note. Su referencia se saca de nuevo cuando un paquete rehace una pantalla o un componente
con este método, y el paquete dice en su informe por qué cambió. No comparan con la maqueta: lo igual lo asegura el
código tomado tal cual.

## Consecuencias

- Las pantallas de la 1.5 esperan al catálogo y a la biblioteca; a cambio, cada pieza común se toma una
  sola vez, mirando todas las pantallas que la usan.
- La pantalla se parece a la maqueta por construcción; lo que se ve distinto es un dato del modelo o una
  regla, que se pregunta.
- Un cambio de aspecto es un cambio de la maqueta, que elige Carlos, seguido de `pnpm mockup:css`.
- Las hojas de la maqueta pesan más que las reescritas (la base son unos 32 KB comprimidos, cargada una vez
  con la 1.5) y repiten `palette.css` en cada ancho; sigue lejos del tope de `pnpm boot`.
- Los colores de los medios de pago están en `palette.css` de la maqueta, no en una hoja aparte de la
  ferretería: la separación entre lo genérico y lo de la ferretería no llega a las hojas de la 1.5.
- Las hojas propias que reescribían la maqueta se borran a medida que cada pantalla se rehace; mientras
  tanto conviven con la base y la pisan donde definen la misma clase.
