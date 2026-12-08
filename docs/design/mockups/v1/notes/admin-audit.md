# Notas del bloque «administración y auditoría» (v1, computadora)

Pantallas hechas: `audit-log` y `audit-tape` (05); `administration`, `anomalies` (con «Hecho sin
conexión» adentro), `list-files` y `ai-settings` (06); `readers` (08 · 5); `tickets`, `ticket`,
`all-tickets` y `unreported-errors` (12); `processes`, `process` y `process-editor` (17). Cada una
tiene su `screenshot.png` en su carpeta y abre sola, con rutas relativas y sin internet.

**Para que se pueda navegar**, `desktop/ready.js` tiene que sumar los catorce ids de arriba (no lo
toqué: lo editan otros diseñadores). Mientras no estén, el menú y las migas dicen «todavía no está en
esta maqueta».

Lo que quedó afuera:

- `new-ticket`: ya es del kit (`FB.newTicket`). «Mis avisos» lo abre con «Nuevo aviso».
- Lo del capítulo 15 que vive en otras pantallas (la luz de conexión, el aviso de algo que no pasó):
  es del marco. Lo de 15 que es mío es «Hecho sin conexión», adentro de `anomalies`.
- Las pantallas del celular: esta vuelta es solo computadora.

Hoy es martes 8 de diciembre de 2026, 11:47; la versión en uso es la 1.9.2. Entró Lucía Ferreyra
(Administrador). Con «Estados» → «Quién entró» → Vendedor se ve cada pantalla sin permisos.

## Piezas que sumé (el kit no se tocó)

- **`administration/block.css`**: lo que comparten las pantallas del bloque.
  - Lista y detalle lado a lado (`.split`, `.detail-pane`) y el ícono de un tipo (`.type-ico`).
  - Las filas con franja de color (`tr.tone-red`, `tr.tone-amber`) y la que llega nueva (`tr.is-new`).
  - Filtros (`.filters`, `.active-filters`), el aviso «N nuevas» (`.new-banner`) y el interruptor con
    teclado (`button.switch`).
  - Los ajustes (`.settings`, `.group-nav`, `.setting`) y las tarjetas que llevan a otra pantalla
    (`.door-card`).
  - El medidor grande (`.usage`, `.meter`), la conversación (`.thread`, `.msg`, `.event`) y la
    captura tapada de mentira (`.mock-shot`).
  - `.error-text` fuera de un `.field`: el kit solo lo pinta adentro.
- **`administration/icons-more.js`**: unos 70 íconos de Lucide 0.460 que el kit no tenía. Se suman a
  `window.ICONS` sin tocar `common/icons.js`.
- **`audit-log/audit-data.js`** (`window.AUDIT`): las acciones de la semana, las personas y los tipos.
  **`audit-tape/audit-tape.js`** (`window.AUDIT_TAPE`): la cinta, que también abre la lista.
- **`tickets/tickets-data.js`** (`window.TICKETS`) y **`tickets/tickets.css`**: los avisos, los errores
  sin aviso y lo que comparten las cuatro pantallas de 12. Suma además el número junto a «Todos» y a
  «Errores sin aviso» en las pestañas, porque el kit las arma sin número.
- **`processes/flow.js`** y **`processes/flow.css`** (`window.FLOW`): el dibujo de un proceso.
  - Acomoda las cajas solo, de arriba hacia abajo, y recorre el dibujo con las flechas del teclado.
  - Los cinco colores de los roles son propios: los del kit están tomados por los medios de pago.
    Cada rol lleva además su sigla, así no depende solo del color.

## Lo que Carlos tiene que mirar

### Quién hizo qué (`audit-log`, `audit-tape`)

- **Arriba, tres números:** las acciones de hoy, los intentos rechazados (`Alt R`) y lo que se borró o
  se sacó (`Alt B`). Los dos últimos filtran.
- **La tira de los 7 días** (`Alt D`) abre la cinta en el día y la acción más cercana.
- **Los filtros:** Hecho por (`Alt H`), Hecho a (`Alt A`), Fecha (`Alt F`: Hoy, Ayer, Esta semana,
  Este mes o Elegir) y Tipo (`Alt T`, agrupado). «Sacar los filtros» es `Alt X`.
- **La lista:** de a 20, con `PageUp`/`PageDown`. El detalle a la derecha sigue a la marca del teclado.
- **«Actualizar solo»** (`Alt U`), con cuántos KB por minuto gasta:
  - arriba de todo, la acción nueva entra en la lista;
  - más abajo, aparece «N nuevas» para no mover lo que se está leyendo.
- **La cinta (`audit-tape`)** es una línea de tiempo del día, un carril por persona.
  - `←` `→` van de acción en acción; `Inicio` y `Fin` van a la primera y a la última.
  - «Reproducir el día» (`Alt R` o Espacio) la recorre en unos 14 segundos.
  - Tocar un carril deja solo a esa persona; `Esc` sale de a un paso.
  - Un día de más de 2.000 acciones no se dibuja: se dice y se ofrece la lista.
- Estados: lista normal, vacía, sin resultados, la cinta abierta y la cinta con demasiadas acciones.

### Administración (`administration`)

- **Los ajustes de todos los capítulos, por grupo.** Cada grupo tiene su tecla en la columna de la
  izquierda: Precios `R`, Listas `L`, IA `A`, Vender `V`, La factura `F`, Depósito `D`, Compras `C`,
  Clientes `T`, Caja y negocio `J`, El negocio `N`, Acceso `S`, Sin conexión `X`, Mejoras y procesos
  `M`.
- **Dentro de un grupo:** `↑` `↓` recorren los ajustes, Enter va al campo y `←` `→` cambian la opción
  marcada.
- **Cada ajuste se guarda al tocarlo,** con su rango escrito al lado, el error en el lugar y
  «Deshacer».
- **Los que cambian muchos precios piden confirmar con el número:** el dólar y el redondeo
  («Cambiar 1.284 precios»). El redondeo muestra ejemplos y no tiene «Deshacer».
- **Arriba, tarjetas a las otras pantallas de Administración:** Anomalías (`Alt Y`), IA (`Alt I`),
  Archivos de listas (`Alt H`) y Lectores (`Alt E`).
- **Sin «Cambiar los ajustes»** se ve todo, sin poder tocarlo, y lo dice arriba.
- Estados: en uso, instalación nueva (lo que falta cargar), Superadministrador (CUIT, certificado y
  clave) y «dos a la vez» (Marcos cambió los días del vínculo antes).

### Anomalías (`anomalies`)

- **Las 14 anomalías:** abiertas, revisadas y cerradas, con chips `1` `2` `3` y el tipo por capítulo
  (`Alt T`).
- **Revisar y reabrir:** «Marcar revisada» (`Alt R`, con nota) y «Volver a abrir» (`Alt V`).
- **Cada tipo trae su arreglo:** «Hay N» en el stock, «Emitir con la fecha de hoy», «Unir los dos
  clientes», las filas salteadas (con el precio solo con «Ver costos») y el medidor de la IA.
- **«Hecho sin conexión»** (`Alt E` o Enter) abre el envío entero.
  - Se acepta o se rechaza cada cosa con `A` y `R` sobre la marcada, o todas juntas con `Alt T` y
    `Alt X`.
  - Rechazar pide confirmar. Con todo decidido, la anomalía se cierra sola.
- **Los tres envíos de ejemplo:**
  - el de Carla, que ya está dada de baja;
  - el de Martín, con una cosa en conflicto que falla al aceptar y un permiso que ya no tiene;
  - el de Lucía, que no puede decidir ella misma.

### Archivos de listas (`list-files`)

- **Cuánto ocupan contra el tope** (80 MB de 100), con un medidor.
- **Cada archivo:** «Bajar» (`Alt B`) y «Borrar» (`Alt X`) con «Deshacer».
- **El de una lista que se lee o se aplica** tiene el borrado apagado y dice por qué.

### IA (`ai-settings`)

- **Arriba, «Usar la IA»** (`Alt G`), con lo gastado en el mes frente al tope: US$ 6,40 de US$ 20.
- **Las cinco funcionalidades**, cada una con su interruptor, lo gastado y el modelo. Con
  Duplicados apagado se lee su camino sin IA.
  - Con el general apagado, las cinco se ven como estaban, sin poder tocarlas.
  - `↑` `↓` recorren y Espacio prende o apaga la marcada. Cada cambio tiene «Deshacer».
- **La clave** muestra solo sus 4 últimos caracteres.
  - Cambiar (`Alt C`), Probar (`Alt P`) y Quitar aparecen solo para el Superadministrador.
  - Probar dice uno de cuatro resultados.
- **A la derecha, el tope** (entero de 1 a 500) **y los intentos** (de 1 a 10), con el error en el
  lugar.
- Estados: en uso, pasó el 80 %, se alcanzó el tope, apagada, sin clave (instalación nueva), Claude
  rechazó la clave, Superadministrador y el resultado de «Probar».

### Lectores (`readers`)

- **Los lectores, agrupados por proveedor,** con un buscador por proveedor (`Alt B`).
- **De cada lector:** de dónde salió (de un programador, automático o generado por IA), desde
  cuándo, la última lista que leyó y si está activo.
- **El grupo «Sin proveedor todavía»** tiene el lector de un programador que todavía nadie usó.
- **El detalle** muestra, del generado por IA, lo conversado y cuánto costó (con «Ver costos»).
- **Activar y desactivar** van con el interruptor o `Alt D`, con «Deshacer».

### Mejoras y errores (`tickets`, `ticket`, `all-tickets`, `unreported-errors`)

- **Mis avisos:**
  - Arriba, los que cambiaron desde la última vez.
  - El «Sin mandar» va primero, con fondo ámbar, y tiene «Cambiar» y «Descartar».
  - «Igual al 98» dice cómo está el 98.
  - **Sin conexión**, la lista va gris pero el «Sin mandar» y «Nuevo aviso» (`Alt N`) siguen andando.
    No uso el gris del marco porque apagaría también lo que tiene que andar.
- **El aviso:** a la izquierda, lo que mandó la persona; a la derecha, los mensajes y los cambios de
  estado en orden, con la caja para escribir (`Alt M`, `Ctrl Enter` manda).
  - Quien atiende: «Cambiar el estado» (`Alt E`, teclas `1` a `4`; Resuelto pide la versión y No se
    hace el motivo), «Igual al…» (`Alt I`) o «Separar» (`Alt S`) y «Bajar» (`Alt B`).
  - «Reabrir» (`Alt A`) pide el mensaje a quien lo mandó. `Esc` vuelve a la lista.
  - Estados: siete avisos distintos y «dos a la vez» (Marcos lo resuelve antes).
- **Todos:**
  - Tres números que filtran (teclas `1` `2` `3`) y los filtros, que se combinan: Tipo `Alt T`,
    Estado `Alt E`, Persona `Alt P` y «Me frena el trabajo» `Alt F`.
  - De arranque no se ven los terminados ni los unidos.
  - Espacio elige para bajar; «Bajar los N elegidos» (`Alt B`) avisa cuáles quedaron «En el plan».
- **Errores sin aviso:** los que más pasaron primero, con una barra. La marca «En la entrada» y
  «Pasar a aviso» (Enter).

### Procesos (`processes`, `process`, `process-editor`)

- **La lista:**
  - El buscador ya está con el cursor, filtra sin acentos ni mayúsculas y resalta lo encontrado.
  - Muestra «Viene con la aplicación», «Sin publicar» y «Borrador con cambios».
  - «Crear un proceso» (`Alt N`) avisa si el nombre está repetido o si se llegó al tope.
- **El proceso:**
  - El nombre y para qué es se cambian en el lugar, con «Deshacer».
  - Arriba se avisa si hay un borrador con cambios y de quién.
  - Las flechas recorren el dibujo; `+`, `−` y `0` lo agrandan, lo achican o lo hacen entrar entero.
  - «Bajar» (`Alt B`) como imagen o PDF; «Dibujar» (`Alt D`); «Borrar», que confirma con el nombre.
- **El editor:**
  - Arriba: borrador, «Se guardó a las…», «Ver el que trae la aplicación» (en un proceso del
    sistema adaptado) y «9 de 60».
  - Las herramientas: paso (`Alt A`), decisión (`Alt D`), antes y después (`Alt ↑` `↓`) y borrar
    (`Supr`).
  - A la derecha, lo que falta para publicar (cada cosa lleva a su caja) y lo elegido, con sus
    campos. «Quién lo hace» sugiere los roles que ya se usan.
  - Borrar una decisión confirma con «Borrar la decisión y sus 2 pasos».
  - Deshacer y rehacer van con `Ctrl Z` y `Ctrl Y`, y «Ver la vigente» con `Alt V`.
  - Publicar (`Alt P`) queda apagado mientras falte algo; «Descartar el borrador», o «Borrar el
    proceso» si nunca se publicó, es `Alt X`.
  - Estados: completo con cambios, incompleto, recién creado, no se pudo guardar (con
    «Reintentar»), dos a la vez y el tope de pasos.

## Reglas que me parecieron malas para el diseño

- **06 · R1.8, una tecla por ajuste:** con unos 60 ajustes no alcanzan las letras. Puse una tecla por
  grupo y `↑` `↓` adentro.
- **El kit esconde Administración a quien no tiene «admin»**, y la regla dice que la ve cualquiera
  con sesión. Además el número de «Más → Administración» está fijo en 4, y las anomalías abiertas
  son 9.
- **Quién hizo qué, en el kit, cuelga de la pestaña con el permiso «users»:** habría que revisarlo
  contra 05.
- **La tira de días de la cinta** muestra los últimos 7. La regla no dice cuántos, y más no entran
  en el ancho.
- **El tipo de anomalía como lista larga** (más de 30 tipos): la agrupé por capítulo; aun así es
  larga para elegir.
- **Las teclas de «Hecho sin conexión»** (`A` y `R` sobre lo marcado) las elegí yo. Conviene que
  Carlos las confirme, porque es la decisión más delicada de la pantalla.
- **«Hay N» y los diálogos de arreglo de Anomalías** los armé acá. Si los capítulos de stock o de
  ventas tienen el suyo, tiene que ser el mismo.
- **12 · pantalla 1, el paso a «Todos» y a «Errores sin aviso»:** ya están en las pestañas. Les sumé
  el número en vez de repetirlos en la pantalla.
- **12 · R1.6 con el gris del marco:** el marco apaga la pantalla entera sin conexión, y en «Mis
  avisos» tienen que seguir andando el «Sin mandar» y «Nuevo aviso». Lo resolví en la pantalla.
- **17 · R5.7, comparar la vigente «al lado o en su lugar»:** en 1366 de ancho, dos dibujos lado a
  lado no se leen. Lo hice en su lugar, con un fondo distinto.
- **17 · R4.1, mover un paso antes o después:** solo se puede entre dos pasos seguidos; al lado de
  una decisión no hay un «antes» claro, y lo dice.
- **17 · R4.2, borrar una decisión:** se van los pasos de sus salidas hasta donde se vuelven a juntar.
  Lo de después queda unido a lo que venía antes. Conviene confirmarlo.
- **17 · R3.4, los colores de los roles:** los colores con significado del kit están tomados (medios
  de pago, señales). Puse cinco propios más una sigla. Con más de cinco roles se repiten, así que
  conviene un tope de roles por dibujo.
- **08 · R11.5, el modelo de cada uso:** la regla no fija los modelos. Puse tres nombres genéricos
  (Haiku, Sonnet y Opus) como ejemplo.
