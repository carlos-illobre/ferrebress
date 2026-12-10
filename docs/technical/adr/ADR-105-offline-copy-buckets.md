# ADR-105: La copia sin conexión, por cubetas con su huella

**Estado:** propuesto (etapa 3, grupo G7)

## Contexto

La copia trae lo mínimo para trabajar sin conexión: los productos (unos 100.000), los clientes
activos, y lo chico de la caja, las compras y los conteos (15 · R6). Se pone al día sola por Wi-Fi
**trayendo solo lo que cambió** (Zócalo 08 · R6.5), sabe cuánto va a bajar antes de empezar (R5.5,
R6.6) y no debe pedir nada sola sin que algo haya cambiado (Zócalo 00 · E23). Cada parte la arma un
módulo distinto, que `offline` no conoce. Los borrados también tienen que llegar.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Cada parte se reparte en cubetas por su identificador (`hash(id) mod N`), y el servidor guarda en la memoria la huella de cada una. El dispositivo manda las huellas que tiene y baja solo las cubetas distintas, enteras** | Ningún cambio en las tablas de los módulos; los borrados llegan solos (la cubeta viene entera); sabe cuánto baja antes; la versión de la cabecera sale de la memoria | Baja una cubeta entera (unos 400 productos) por un cambio; la memoria guarda 8 bytes por cubeta |
| Un cursor por parte (`changed_at` o una versión en cada fila, y una tabla de borrados) | Baja exactamente lo que cambió | Una columna y una tabla de borrados en cada módulo que pone una parte, y su índice; un error en un módulo deja copias viejas sin que se note |
| Bajar la copia entera cada vez | Lo más simple | Unos 5 MB por cada cambio de un precio |

## Decisión

- **El registro** `OfflineCopyPartDef` (diseño de [offline-b](../modules/offline-b.md), § 7.5): la
  parte, su `need`, su esquema estricto, cuántas cubetas, cómo leer sus filas (todas o algunas) y qué
  eventos dicen qué cambió.
- **La memoria:** al arrancar, después de abrir el puerto, cada parte se lee una vez y se guardan las
  huellas de sus cubetas **y la de cada fila** (8 bytes); cada evento de la parte recalcula solo las filas
  de los ids que trae y, con ellas, la huella de su cubeta, sin volver a leer la cubeta entera. El
  arranque y los recálculos corren en tandas de 20 ms (`platform/yielding.ts`).
- **`POST /api/offline/copy`** con las huellas que tiene el dispositivo: con `dryRun`, cuántos bytes
  bajaría **comprimido**; sin él, las cubetas distintas como líneas JSON (`application/x-ndjson`, que Caddy
  comprime), para mostrar el avance. Cada tanda de cubetas se lee entera, se suelta la conexión de la base y
  recién entonces se escribe, respetando `drain`.
- **La versión** (8 letras de la huella de las huellas de las partes que recibe esa persona) viaja en
  la cabecera; la aplicación pide solo cuando cambia, y sola solo por Wi-Fi.
- **256 cubetas para los productos** (unas 400 filas cada una con 100.000) y 16 para lo chico.

## Consecuencias

- Un cambio de un precio baja unos 20 KB por Wi-Fi; una lista de precios grande, casi toda la copia.
- Si un módulo cambia una fila sin publicar el evento, la copia queda vieja: la prueba de cada parte
  cambia una fila por su ruta y mira que la huella cambió.
- La copia de cada persona es la de su permiso: las partes que no puede ver no viajan ni cuentan en
  su versión.
