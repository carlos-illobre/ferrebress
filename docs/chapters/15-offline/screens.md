# 15 · Sin conexión: pantallas

| # | Pantalla | Qué se tiene que poder hacer | Maqueta |
|---|---|---|---|
| 1 | La entrada del celular sin conexión | Entrar con la huella sin conexión y ver hasta cuándo se puede; ver por qué no, si no se puede | **Aprobada**: los estados «Sin conexión, con la huella» y «No se pudo confirmar» de [`mockups/v15/phone/sign-in/`](../../design/mockups/v15/phone/sign-in/), con la piel de la versión 1.5. Sin conexión no hay «Entrando»: se pasa directo al marco |
| 2 | La opción en Configuración del celular | Prender y apagar «Trabajar sin conexión» (sin la huella vinculada, apagada y dice por qué) | La de Configuración, en el [capítulo 04](../04-device-settings/screens.md) |

## Etapa b: trabajar sin conexión

Qué se tiene que poder hacer en cada pantalla, por su funcionalidad; las reglas, en
[rules.md](rules.md). Valen en el celular y en la computadora, con las mismas reglas; se espejan
con los dos vinculados; si solo uno tiene la opción, lo hecho se guarda en ese (R7.9). **Maqueta:** la de la versión 1.5; dónde vive cada pantalla, en el
[inventario de la versión 1.5](../../design/mockups/v15/screens.md).

| # | Pantalla | Qué se tiene que poder hacer | Maqueta |
|---|---|---|---|
| 3 | La opción en Configuración, en el celular y en la computadora | Prenderla y apagarla; ver el avance de la copia al prenderla y cuánto pesa (con datos móviles, pregunta antes); ver de cuándo es la copia, cuánto ocupa lo guardado, cuántas cosas hay sin mandar y hasta cuándo se puede trabajar sin conexión; «Ponerla al día con datos»; ver por qué no se puede prender (en el celular, sin huella o si no cifra; en los dos, sin lugar); la computadora no pide huella (R1.3, R5, R6, R10.6) | **Versión 1.5:** [computadora](../../design/mockups/v15/desktop/device-settings/) y [celular](../../design/mockups/v15/phone/device-settings/), en «Trabajar sin conexión» |
| 4 | La luz de conexión y lo que está por enviar | Ver cuánto hay por enviar y, al tocarla, cada cosa con qué es, de cuándo y quién la hizo; verla en rojo con «buscá internet» cuando algo lleva demasiado sin mandarse; ver «Enviando…» (R10.1, R10.3) | **Versión 1.5**, en su kit: el marco de cualquier pantalla ([computadora](../../design/mockups/v15/desktop/soon/), [celular](../../design/mockups/v15/phone/soon/)) y los muestrarios ([computadora](../../design/mockups/v15/common/index.html), [celular](../../design/mockups/v15/common/phone.html)) |
| 5 | La copia en las pantallas que la usan (Vender, el catálogo, recibir, contar, los clientes) | Ver de cuándo es la copia; con una copia vieja, el aviso y «Ponerla al día con datos», con cuánto va a bajar; seguir trabajando igual (R6.2, R6.6) | **Versión 1.5**, en cada pantalla que la usa (Vender, el catálogo, recibir, contar, los clientes) |
| 6 | Las marcas en las listas | Ver «Sin mandar» en lo propio que no salió y «En revisión» en lo que espera una decisión; ver lo de los demás con la hora del último contacto (R10.2, R10.5) | **Versión 1.5**, en cada lista, con las pastillas del kit |
| 7 | Pasado el tope de horas | Ver gris lo que se podía hacer sin conexión, con por qué y que hace falta internet, sin perder lo que estaba a medio hacer (R4.4) | **Versión 1.5**, en su kit: el marco de cualquier pantalla ([computadora](../../design/mockups/v15/desktop/soon/), [celular](../../design/mockups/v15/phone/soon/)) y los muestrarios ([computadora](../../design/mockups/v15/common/index.html), [celular](../../design/mockups/v15/common/phone.html)), y en cada pantalla que vende o guarda |
| 8 | El aviso al salir con cosas sin mandar | Ver cuántas hay y que quedan guardadas; salir igual o quedarse (R7.8) | **Versión 1.5**, en su kit: el marco de cualquier pantalla ([computadora](../../design/mockups/v15/desktop/soon/), [celular](../../design/mockups/v15/phone/soon/)) y los muestrarios ([computadora](../../design/mockups/v15/common/index.html), [celular](../../design/mockups/v15/common/phone.html)) |
| 9 | El aviso de algo rechazado o perdido | Ver qué fue, por qué no pasó y qué hizo el sistema; lo contado en un conteo ya cerrado, con sus productos (R8.7); cerrarlo con «Entendido»; si hay varios, uno debajo del otro (R10.4) | **Versión 1.5**, en su kit: el marco de cualquier pantalla ([computadora](../../design/mockups/v15/desktop/soon/), [celular](../../design/mockups/v15/phone/soon/)) y los muestrarios ([computadora](../../design/mockups/v15/common/index.html), [celular](../../design/mockups/v15/common/phone.html)) |
| 10 | «Hecho sin conexión», en Más → Administración → Anomalías | Ver cada envío con su dispositivo, su persona y sus dos horas, y «hora no confirmada» en la que la lleva (R7.6); abrirlo y ver cada cosa con por qué no pasó y, si chocó con otro dispositivo, los dos lados; «Aceptar» y «Rechazar» cada cosa o el envío entero, con confirmación al rechazar; ver por qué una aceptada no se pudo aplicar (R11) | **Versión 1.5:** [computadora](../../design/mockups/v15/desktop/anomalies/) y [celular](../../design/mockups/v15/phone/anomalies/), en «Hecho sin conexión» |

**Estados de siempre:** la pantalla 10 necesita conexión (gris con «Reintentar», 06 · R9.6) y solo
la ve quien tiene «Revisar las anomalías». Las demás existen justamente sin conexión.

**Teclado (computadora):** en la pantalla 10, ↑ ↓ recorren las cosas del envío; dos letras fijas
aceptan y rechazan la elegida; aceptar y rechazar el envío entero están a la vista en el envío, sin
letra, y en «Otras cosas» del envío (00 · R2.14). Los avisos 8 y 9 se cierran con Enter o Esc (00 · R2.7).
