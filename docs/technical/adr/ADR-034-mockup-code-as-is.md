# ADR-034: La 1.5 se arma con componentes tomados de la copia de la maqueta

**Estado:** aceptado

## Contexto

La maqueta final es la 1.5 (`docs/design/mockups/v15/`): el kit de la computadora (`common/v15.css`), el del
celular (`common/phone.css`), la paleta, el modo oscuro y las tres paletas (`palette.css`, `theme-dark.css`,
`palettes/`), y en la carpeta de cada pantalla, su HTML, sus hojas y el JS que la arma con datos de
demostración (`*-data.js`, `frame.js`, `phone-frame.js`).

La vista `views/v15/` (ADR-026) se escribió reescribiendo de memoria el CSS y el HTML de la maqueta: unas
6.000 líneas de hojas propias con otros valores, otras clases y otra estructura. La pantalla programada no se
parecía a su maqueta (la letra, los tamaños, las piezas que faltaban), y ninguna prueba lo podía ver: las de
los escenarios corren sin hojas y las de captura comparan la aplicación con ella misma. Una prueba de
fidelidad que midiera las dos pantallas caja por caja costaba una herramienta, un adaptador de datos por
pantalla y una lista de diferencias aprobadas, y seguía comparando dos cosas armadas por separado.

Hay que decidir cómo pasa la maqueta al código para que la pantalla sea igual por construcción, y no por
control.

## Opciones

Para el orden:

| Opción | A favor | En contra |
|---|---|---|
| **Un catálogo de lo común a todas las pantallas, una biblioteca de componentes hecha con el HTML y el CSS de la maqueta, y las pantallas armadas con ella** | Igual por construcción: las mismas clases con las mismas reglas dan el mismo dibujo; cada pieza común se toma una vez, mirando todas las pantallas que la usan | Las clases de la maqueta, en castellano o con otras reglas de nombres, quedan en el código; las pantallas esperan a la biblioteca |
| Cada pantalla tomada tal cual y conectada, y los componentes sacados después | Cada pantalla se ve igual desde el primer día | Lo común se repite en cada pantalla hasta el refactor, que parte de pantallas sueltas |
| Componentes escritos de memoria y la pantalla armada con ellos (como se hizo) | Se reutiliza desde el principio | Es lo que hizo que no se pareciera |

Para cómo llega el código de la maqueta a `src/`:

| Opción | A favor | En contra |
|---|---|---|
| **Una copia, una sola vez, que pasa a ser el código de la aplicación** | La maqueta queda como estaba; la copia se limpia, se parte y se pasa a componentes como cualquier código | Un cambio posterior de la maqueta se pasa a mano |
| Copiar con un comando y controlar que la copia sea igual byte a byte | El aspecto se cambia en un solo lugar | La copia no se podría limpiar ni partir: obligaría a cambiar la maqueta por lo que es solo del código |
| Importar las hojas desde `docs/` | Una sola copia | La aplicación dependería de la documentación |

## Decisión

**La maqueta (`docs/design/mockups/`) no se modifica para la aplicación.** Su HTML y su CSS se copian **una
sola vez** a `src/app/views/v15/`, y **esa copia es el código de la aplicación**. Todo lo demás se hace en la
copia: sacar lo que es solo de la maqueta, partir las hojas, pasar el HTML a Preact y sacar los componentes.
Si después Carlos cambia la maqueta, el cambio se pasa a mano a la copia, en el paquete que corresponda.

**La 1.5 se hace en tres pasos, en este orden:**

1. **El catálogo.** Un análisis de todas las pantallas de la maqueta, en la computadora y en el celular,
   encuentra lo que tienen en común (las piezas, el marco, las capas, las filas, los estados) y lo escribe
   en `docs/technical/v15-components.md`: cada componente con las pantallas que lo usan, su HTML, sus clases
   y sus variantes.
2. **La biblioteca.** Cada componente del catálogo es un componente de Preact de `views/v15/ui/` (o del marco,
   `views/v15/frame/`) que dibuja el HTML de la maqueta: la misma estructura y las mismas clases, con lo que
   cambia (los textos, los datos, las variantes) como propiedades. Si la maqueta arma el HTML con JS
   (`frame.js`, `phone-frame.js`, el JS de la pantalla), se toma el HTML que queda dibujado. Sus reglas de CSS
   salen de la copia y van a la hoja del componente. No tiene lógica: recibe datos y avisa lo que se toca
   (ADR-019).
3. **Las pantallas.** Cada pantalla se arma con los componentes de la biblioteca siguiendo el HTML de su
   maqueta; lo que es solo de esa pantalla se copia de su HTML y su CSS, en JSX y en su hoja. Se conecta al
   servidor: los datos de demostración se reemplazan por los del modelo de la pantalla
   (`src/app/modules/<módulo>/`) y los botones y campos llaman a sus acciones. La vista sigue sin lógica: qué
   se muestra, con qué texto y qué hace cada cosa lo decide el modelo. Si la maqueta muestra algo que el modelo
   no da, se frena y se pregunta.

**Pasar a componentes, partir y limpiar no cambia cómo se ve:** las reglas se mudan con sus valores, y lo que
dibuja el componente es el HTML de la maqueta. La computadora y el celular son dos HTML y dos kits distintos
en la maqueta (`v15.css` y `phone.css`), y lo siguen siendo: un componente o una pantalla dibuja uno u otro
según el ancho (`useNarrow`, 900 px), y sus reglas valen desde 900 px o por debajo. Entre 430 y 899 px (una
tableta, una ventana angosta) se usa el diseño del celular, como en la maqueta: no hay un tercer diseño
intermedio.

**La copia de la base.** El kit común de la maqueta está copiado en `views/v15/mockup/common/` (`v15.css`,
`phone.css`, `palette.css` con los colores generales y los de los medios de pago, `theme-dark.css`, `palettes/`
y la letra), sin la pastilla «Estados», y lo carga
`views/v15/styles/index.css`: `palette.css` y `theme-dark.css` para todos los anchos, `v15.css` desde 900 px,
`phone.css` por debajo, y las tres paletas. `mockup/` es lo copiado que todavía no pasó a la biblioteca: cada
paquete de la biblioteca o de una pantalla muda de ahí las reglas que toma, y la carpeta se vacía. Hasta que
se vacía, queda fuera de los controles de forma: el formato (`biome`), el largo (el tope de líneas y de
archivos por carpeta) y los repetidos (`jscpd`); lo que sale de ahí, a un componente o a una pantalla, los
cumple. La hoja de una pantalla se copia recién en
el paquete que la hace.

**Qué se saca en la copia,** porque es solo de la maqueta: el panel «Estados», los datos de demostración
(`*-data.js`), el JS de la maqueta (el comportamiento lo dan el modelo y las capas: el teclado, sin
conexión), los selectores por id (un componente no fija ids, que se repiten: se cambian por una clase en la
hoja y en el JSX) y lo que una hoja tiene de una demostración (la captura de mentira `mock-shot`).

**Lo que una regla pide y la maqueta no dibuja** (plegado, detrás de «?», sin conexión, lo impreso) va en
hojas propias y chicas de la carpeta del componente, de la pantalla o de `styles/` (`print.css`): usan los
mismos tokens y las clases de la maqueta para su HTML, y **nunca pisan una regla tomada de la maqueta**.

**Las clases se llaman como en la maqueta**, aunque estén en castellano o no sigan las reglas de nombres del
código (constitución, X y XII): son las del diseño que eligió Carlos, y cambiarlas sería reescribirlo. Las
pruebas buscan por rol y por texto, como siempre, no por clase.

**El kit de piezas que ya existe (`views/v15/ui/`)** se reemplaza por los componentes del catálogo o se rehace
para dibujar su HTML. Su CSS propio se borra cuando nadie lo usa: si una pantalla que todavía no se rehízo lo
usa, lo borra el paquete que rehace esa pantalla. La página del kit (`kit.html`) muestra la biblioteca.

**Las pruebas de captura de la 1.5 (`tests/screens/`)** siguen: guardan cómo se ve la aplicación para que un
cambio sin querer se note, también al pasar a componentes. Su referencia se saca de nuevo cuando un paquete
rehace una pantalla o un componente, y el paquete dice en su informe por qué cambió. **No hay prueba de
fidelidad ni control de que la copia sea igual a la maqueta:** lo igual lo asegura el código tomado de ella.

## Consecuencias

- Las pantallas de la 1.5 esperan al catálogo y a la biblioteca; a cambio, cada pieza común se toma una sola
  vez, mirando todas las pantallas que la usan.
- La pantalla se parece a la maqueta por construcción; lo que se ve distinto es un dato del modelo o una
  regla, que se pregunta.
- Un cambio de aspecto que pide Carlos se hace en la maqueta y se pasa a mano a la aplicación: nada avisa si
  se olvida.
- La base copiada pesa más que la reescrita (unos 32 KB comprimidos, cargada una vez con la 1.5, con
  `palette.css` en cada ancho); sigue lejos del tope de `pnpm boot`.
- Los colores de los medios de pago quedan en el `palette.css` copiado, junto con los generales, no en una
  hoja aparte de la ferretería: la separación entre lo genérico y lo de la ferretería no llega a las hojas de la 1.5.
- Las hojas propias que reescribían la maqueta conviven con la base hasta que se rehace su pantalla, y la pisan
  donde definen la misma clase.
