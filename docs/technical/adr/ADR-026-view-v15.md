# ADR-026: La vista 1.5: el marco y el kit como piezas, y el paso de lo hecho

**Estado:** aceptado

## Contexto

La maqueta final es la versión 1.5 (`docs/design/mockups/v15/`): un kit (`common/`, con su paleta, el
modo oscuro, las cuatro paletas, las piezas y el marco) y las pantallas de todos los capítulos, en la
computadora y en el celular. El código de hoy dibuja otra interfaz, la de `src/app/views/basic/`, y los
módulos hechos (01 a 06, 07a y b, 08a y 15a) tienen sus vistas ahí. La lógica ya está separada de la
vista (ADR-019; T134 y T139): una vista nueva se escribe sobre los mismos modelos, sin tocar las reglas
ni el servidor.

Hay que decidir dónde vive la 1.5 en el código, cómo se pasa el kit de la maqueta (HTML, CSS y un
guion que arma el marco) a piezas de la vista, y cómo conviven las dos vistas mientras se pasan los
módulos hechos.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una vista nueva, `views/v15/`, al lado de `basic/`, que la reemplaza entera al terminar** | Es lo que prevé ADR-019: borrar `basic/` es borrar su carpeta; cada pantalla se pasa sin tocar la otra vista; las pruebas de los escenarios siguen iguales y solo cambian los conductores | Mientras dura el paso hay dos vistas en el repositorio |
| Cambiar `basic/` por dentro, pantalla por pantalla | Una sola carpeta | Mezcla dos pieles con tokens distintos en la misma hoja; cada paso rompe las capturas de las pantallas que no se tocaron |
| Usar el kit de la maqueta tal cual (su HTML y su `frame.js`) | Nada que reescribir | El kit arma el HTML con texto y lee la página (prohibido: `pnpm lint`, ADR-019); no tiene modelos ni pruebas |

## Decisión

**La 1.5 es una vista nueva, `src/app/views/v15/`, con la misma forma que cualquier vista (ADR-019):**

```
views/v15/
├── index.tsx        la composición: la entrada, el marco, el manual, los diálogos y las tostadas
├── mockup/          las hojas de la maqueta, copiadas tal cual con la misma ruta (ADR-034)
├── styles/          la hoja de arranque, que carga la base de la maqueta, y lo impreso
├── ui/              las piezas del kit, una carpeta por pieza
├── frame/           el marco: menú lateral, barra de abajo, Más, cabecera, tarjeta de la conexión
├── slots/           los lugares con nombre donde un módulo pone algo en la pantalla de otro
└── <module>/        las pantallas de cada módulo: <Screen>.tsx, el HTML de la maqueta en JSX, y
                     sheets.css, que importa sus hojas de la maqueta (ADR-034)
```

- **Cada pieza del kit es un componente de `ui/`,** con el mismo nombre que su clase en la maqueta, en
  inglés: la ayuda «?» (`help/`), el desplegable (`disclosure/`), las pestañas segmentadas con su
  píldora (`tabs/`), la pastilla con número que filtra (`stat-pill/`), el buscador grande con
  «Escanear» (`search-top/`), la fila de un ajuste (`setting-row/`), la fila que lleva a otra
  pantalla (`go-row/`), el número grande (`hero/`), el encabezado de un grupo (`group-head/`), el «…»
  de la pantalla (`dots/`), la hoja del celular y el diálogo (`sheet/`, `dialog/`), la tostada
  (`toast/`), la pantalla dividida (`split/`), la muestra de colores (`palette-pick/`), las marcas
  «Sin mandar» y «En revisión» (`offline-pill/`), el importe que tapa el ojo (`amount/`) y los íconos
  (`icon/`). Una pieza recibe datos y avisa lo que se toca; no pide nada al servidor ni lee la página.
- **El marco es de la vista y su lógica es del módulo `frame`** (genérico): qué partes y pestañas hay,
  cuáles ve la persona, sus números, «Más», el ojo, «Sin permiso» y «Ya no tenés permiso». Las partes
  del menú no están escritas en `frame`: las registra la ferretería al armar la aplicación (ADR-028).
- **Lo que la maqueta resuelve leyendo la página, el código lo resuelve con datos:** el ojo no busca
  importes en el texto: cada importe sensible llega del modelo marcado (`{ cents, sensitive: true }`) y
  lo dibuja `ui/amount/`, que lee el estado del ojo; «lo que anda sin conexión» no se marca con
  `data-offline`: el modelo dice qué acción anda sin conexión y la vista la deja encendida; lo que va
  al «…» lo dice el modelo de la pantalla, como acciones con nombre (las «Otras cosas» de
  `screens.md`), y la vista decide si una va a la vista o al «…» según el ancho.
- **Un módulo que suma algo a la pantalla de otro lo pone en un lugar con nombre** (`slots/`): la ficha
  del producto ofrece `catalog.product-sheet` y el stock, las compras y los conteos ponen ahí su
  tarjeta, registrándola en el `index.ts` de su carpeta en la vista con su `need` (`{ slot, need,
  card }`); lo que muestra la tarjeta lo trae su propia ruta, con su permiso. Así una pantalla de un
  módulo no importa la de otro y el módulo que llega después no toca al de antes. La lista de los
  lugares (las fichas del producto, del proveedor y del cliente, las pantallas de Administración y de
  Configuración, la acción de una anomalía) y los diálogos compartidos (Cobrar, de `payments`; «Hay N»,
  de `stock`) están en la arquitectura, «Lo que cruza entre módulos».
- **Las paletas y el modo oscuro** son los de la arquitectura («Un módulo de la aplicación»): un juego
  de variables de color, la marca del modo y la de la paleta en la raíz, fijadas antes de dibujar. Los
  colores de los medios de pago (00 · R11.10) son los de la maqueta. Las hojas, el HTML y cómo se pasa
  cada pantalla, en ADR-034.

**El paso de lo hecho, en una sola entrega, con las dos vistas a la vez solo mientras dura:**

- `main.ts` monta `basic` salvo que el dispositivo haya elegido la 1.5 abriendo la aplicación con
  `?view=v15` (la elección se guarda en el dispositivo y `?view=basic` la borra). La elección se lee
  solo en el ambiente de pruebas; en producción va siempre la vista vigente.
- Cada módulo hecho se pasa entero: sus pantallas en `views/v15/<module>/`, sus conductores de prueba
  nuevos y sus capturas nuevas, en claro y oscuro; las de punta a punta corren una vez, porque el modo
  es solo CSS. Las pruebas de los escenarios no cambian (ADR-019, «Las pruebas»).
- Cuando el último módulo hecho está en la 1.5, `main.ts` monta solo la 1.5 y se borra
  `views/basic/` con sus conductores y sus capturas, en el mismo commit.
- Los módulos nuevos (09 en adelante) nacen solo en la 1.5.

## Consecuencias

- Mientras dure el paso, un cambio de regla en un módulo hecho se dibuja en las dos vistas; por eso
  el paso es una sola entrega, la primera de la etapa 4.
- Los controles de ADR-019 valen igual para `views/v15/`: sin `fetch`, sin temporizadores, sin
  `document`, cada `useState` con su `// vista:` y ninguna vista importa otra.
- Las capturas de referencia de las pruebas de captura se rehacen con la 1.5; las del manual, en la
  etapa 5.
- Lo que la maqueta muestra «sin la extensión X» se dibuja «sin el permiso X» (02 · R9.3): el
  mismo estado, con el permiso en lugar de la extensión. «Ya no está instalada» es «Ya no tenés
  permiso» (02 · R7.8). Lo de la tienda (`extension-store`, «Extensiones instaladas», los
  pedidos de extensiones, «Reconectando…») no se construye en esta etapa (ADR-024).
