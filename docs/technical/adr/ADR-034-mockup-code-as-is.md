# ADR-034: La 1.5 toma el código de la maqueta tal cual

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
| **Tomar el HTML y las hojas de la maqueta tal cual, conectar los datos y recién después sacar componentes** | Igual por construcción: las mismas clases con las mismas hojas dan el mismo dibujo; el refactor parte de algo que ya se ve bien | Las clases de la maqueta, en castellano o con otras reglas de nombres, quedan en el código; la maqueta tiene que separar lo que es solo de la maqueta |
| Componentes primero y la pantalla armada con ellos (como se hizo) | Se reutiliza desde el principio | Cada componente se escribe de memoria: es lo que hizo que no se pareciera |
| Reescribir y controlar con una prueba de fidelidad | Deja libre la forma del código | Cara de armar y de mantener, y aprueba diferencias en lugar de evitarlas |

Para cómo llegan las hojas a `src/`:

| Opción | A favor | En contra |
|---|---|---|
| **Una copia con un comando (`pnpm mockup:css`) y un control que la compara byte a byte (`pnpm mockup`)** | `src/` no importa nada de `docs/`; el armado no depende de la documentación; el control es una comparación de archivos, de un segundo | Dos copias en el repositorio; quien cambia la maqueta corre el comando |
| Importar las hojas desde `docs/` con un alias de Vite | Una sola copia | La aplicación dependería de la documentación; el control de importaciones y la imagen del armado tendrían que ver `docs/` |
| Un enlace simbólico | Una sola copia | Se rompe en Windows y en algunas imágenes de Docker; un cambio de la maqueta llega sin que nadie lo mire |

## Decisión

**Cada pantalla de la 1.5 se hace en tres pasos, en este orden:**

1. **Se toma el código de la maqueta tal cual.** El HTML de la pantalla pasa a JSX de Preact sin cambiar la
   estructura, las clases ni los textos. Si la maqueta lo arma con JS (`frame.js`, `phone-frame.js`, el JS de
   la pantalla), se toma el HTML que queda dibujado, sin los datos de demostración. Las hojas se copian sin
   tocar. La computadora y el celular son dos HTML distintos en la maqueta, y lo siguen siendo: la vista
   dibuja uno u otro según el ancho (`useNarrow`, 900 px), como el marco.
2. **Se conecta al servidor.** Los datos de demostración se reemplazan por los del modelo de la pantalla
   (`src/app/modules/<módulo>/`), y los botones y campos llaman a sus acciones. La vista sigue sin lógica
   (ADR-019): qué se muestra, con qué texto y qué hace cada cosa lo decide el modelo. Si la maqueta muestra
   algo que el modelo no da, se frena y se pregunta, como hasta ahora.
3. **Después, un refactor.** Lo que se repite se saca a componentes de Preact (`views/v15/ui/` o el marco),
   para usarlos en las demás pantallas. El HTML que dibujan y sus clases siguen iguales a la maqueta: el
   refactor no cambia cómo se ve. Va después de conectar, no antes, para no reescribir la maqueta de memoria:
   un componente sale de dos pantallas que ya se ven como la maqueta, no de la idea de cómo es la pieza.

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

**El kit de piezas (`views/v15/ui/`)** son los componentes que salen del refactor: dibujan el HTML de la
maqueta con sus clases. Las piezas que ya existen se ajustan para dibujar ese HTML o se reemplazan por las que
salgan del refactor; su CSS propio se borra a medida que la pieza dibuja la clase de la maqueta.

**Las pruebas de captura de la 1.5 (`tests/screens/`)** siguen: guardan cómo se ve la aplicación para que
un cambio sin querer se note. Su referencia se saca de nuevo cuando un paquete rehace una pantalla con este
método, y el paquete dice en su informe por qué cambió. No comparan con la maqueta: lo igual lo asegura el
código tomado tal cual.

## Consecuencias

- La pantalla se parece a la maqueta por construcción; lo que se ve distinto es un dato del modelo o una
  regla, que se pregunta.
- Un cambio de aspecto es un cambio de la maqueta, que elige Carlos, seguido de `pnpm mockup:css`.
- Las hojas de la maqueta pesan más que las reescritas (la base son unos 32 KB comprimidos, cargada una vez
  con la 1.5) y repiten `palette.css` en cada ancho; sigue lejos del tope de `pnpm boot`.
- Los colores de los medios de pago están en `palette.css` de la maqueta, no en una hoja aparte de la
  ferretería: la separación entre lo genérico y lo de la ferretería no llega a las hojas de la 1.5.
- Las hojas propias que reescribían la maqueta se borran a medida que cada pantalla se rehace; mientras
  tanto conviven con la base y la pisan donde definen la misma clase.
