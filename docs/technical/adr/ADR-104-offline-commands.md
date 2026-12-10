# ADR-104: Los comandos sin conexión: una ruta, firmados, una vez y con revisión

**Estado:** propuesto (etapa 3, grupo G7)

## Contexto

ADR-007 dice que lo hecho sin conexión es un comando con un identificador del dispositivo, que se
manda al volver y que repetirlo no lo duplica. Falta cómo llega: Zócalo 08 pide que salga solo, en
orden, de a una cosa (R7.1, R7.2), que el servidor lo ate a una persona y a una sesión suya (R7.5),
que revise quién, el permiso, la hora y la regla de su capítulo (R8), y que lo que no pasa espere a
que alguien lo acepte o lo rechace (R9, R11). Los comandos son de muchos módulos (ventas, cobros,
caja, compras, conteos) que `offline` no puede nombrar (ADR-028).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una ruta de `offline`, un comando por pedido, sin cookie: la firma de la llave de prueba lo ata a la sesión; cada módulo registra su comando (esquema, permiso, regla, aceptar, rechazar, cómo se ve)** | Un solo lugar para la prueba, la hora, el permiso, la idempotencia y la revisión; cada módulo escribe solo su regla | Un registro más que cada módulo llena |
| Cada módulo recibe su comando en su propia ruta, con la cookie | Nada nuevo | La revisión, la hora y la prueba se repiten en cada módulo; una persona dada de baja no tiene cookie y lo suyo no llegaría (contra R9.1) |
| Todo el envío en un pedido | Menos pedidos | Un error a mitad deja el envío a medias y sin saber qué pasó; R7.2 pide de a una cosa |

## Decisión

- **`POST /api/offline/commands`**, un comando por pedido, cerrado para el servidor (ADR-103) y
  firmado con la llave de prueba de la sesión o de la entrada sin conexión donde se hizo (ECDSA P-256,
  no exportable, ADR-015). Sin cookie: la firma es la prueba. Un comando sin firma válida no se aplica
  ni va a revisión (E60).
- **Una vez:** la tabla `offline.received` guarda el `id`, el dispositivo y la huella del contenido.
  Repetido, contesta lo mismo; el mismo `id` con otro contenido se rechaza y se anota. El `id` es el de
  lo que el comando crea, así la clave de cada módulo también lo frena.
- **El orden lo da el dispositivo:** manda de a uno y no sigue hasta tener respuesta.
- **El permiso que el dispositivo conocía** viaja firmado por el servidor (HMAC, lo da `/api/start`):
  si la persona ya no lo tiene, el servidor sabe sin historia guardada si lo perdió (revisión) o nunca
  lo tuvo (rechazo, R8.4).
- **Cinco resultados:** pasa, pasa con anomalía, va a revisión (con el motivo y el otro lado), se pierde
  con aviso, no vale. La revisión se guarda en `offline.reviews` con el comando ya validado; aceptar
  llama a `accept` de su módulo y rechazar a `reject`, que hace lo que su capítulo dice (R11.5).
- **El registro** `OfflineCommandDef` (diseño de [offline-b](../modules/offline-b.md), § 7.2) en la
  carpeta `offline/` de cada módulo, con su esquema compartido con la aplicación.
- **Con conexión, la pantalla llama a la ruta de su módulo** con el mismo cuerpo y el mismo `id`; si la
  conexión se corta a mitad, encola ese mismo comando.

## Consecuencias

- Cada módulo con algo que se hace sin conexión escribe cuatro funciones más que con conexión:
  aplicar, aceptar, rechazar y describir. Su prueba usa el módulo de prueba de `offline`.
- `sign-in` guarda la llave pública de las sesiones cerradas 30 días: lo que llega después no se puede
  atar a nadie (pregunta 6 del diseño).
- Dos correcciones de lo mismo: se aplica la primera que llega y la otra va a revisión con los dos
  lados, como ya decía ADR-007 (pregunta 4 del diseño).
