# ADR-052: Los avisos sin mandar se guardan cifrados con una clave de la persona que da el servidor

**Estado:** propuesto

## Contexto

Un aviso se puede escribir sin conexión en cualquier dispositivo, tenga o no prendido «Trabajar sin
conexión», y sale solo al volver la conexión (Zócalo 09 · R4.1). Lo guardado en un dispositivo sin la
opción va cifrado «con una clave que el servidor le da a esa persona cuando entra, así que sin entrar
como ella no se puede leer» (R4.5); si se toca «Salir», queda guardado y sale cuando esa persona vuelve a
entrar ahí, y otra persona que entre no lo ve ni lo manda (R4.3). En un dispositivo con la opción, lo
cifra lo de sin conexión (Zócalo 08 · R6.7), que es de `offline` ([diseño de 15](../modules/offline.md)).
Lo guardado ya está tapado (R4.5): el cifrado cuida el texto, las fotos y lo que se ve en la captura.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una clave por persona derivada en el servidor de `SECRETS_KEY`, que llega con la sesión y vive solo en la pestaña** | Sin tabla nueva; la misma persona recibe siempre la misma clave, en cualquier dispositivo; sin sesión no hay clave | Cambiar `SECRETS_KEY` sin `SECRETS_KEY_OLD` deja ilegibles los avisos sin mandar |
| Una clave al azar por persona guardada en la base | Independiente de `SECRETS_KEY` | Una tabla y una consulta más en cada entrada |
| La clave guardada en el dispositivo (IndexedDB, no exportable) | Se lee sin conexión aunque la pestaña se cierre | Otra persona en ese navegador la puede usar: no cumple R4.3 |
| Sin cifrar | Simple | No cumple R4.5 |

## Decisión

- **La clave:** `HKDF-SHA-256` de `SECRETS_KEY` (ADR-030), con el identificador de la persona como sal y
  `ferrebress:pending-reports:v1` como información: 32 bytes, distintos para cada persona y cada
  ambiente. La arma `platform/secrets.ts` (`derive(purpose, userId)`, ADR-033), que también la arma con
  `SECRETS_KEY_OLD` mientras exista.
- **Cómo llega:** `/api/start` con persona y las respuestas de entrar la suman como `pendingKey` (y
  `pendingKeyOld` mientras haya una clave vieja), en base64, con `Cache-Control: no-store`, como el resto
  de esas respuestas. Nunca va en la cabecera ni en otra ruta.
- **Dónde vive:** en la memoria de la aplicación y en `sessionStorage` de la pestaña, para que una recarga
  sin conexión no la pierda. Se borra al tocar «Salir», cuando la sesión vence o se cierra, y al entrar
  otra persona. Nunca en `localStorage` ni en IndexedDB.
- **Lo guardado:** cada aviso sin mandar es un registro de IndexedDB (`tickets-outbox`) con el
  identificador de la persona en claro (para saber de quién es) y lo demás cifrado con AES-GCM de
  WebCrypto, con un nonce al azar por escritura. Sin la clave de esa persona en la pestaña, la aplicación
  no lo lista ni lo manda.
- **En un dispositivo con «Trabajar sin conexión»,** el aviso va en la cola cifrada de `offline` en lugar
  de `tickets-outbox`, como un comando más (ADR-007).
- **El error de la entrada** (R4.4) no lleva datos de nadie y se guarda sin cifrar, uno por código y
  pantalla, con cuántas veces pasó.

## Consecuencias

- Cambiar `SECRETS_KEY` se hace con `SECRETS_KEY_OLD` puesta hasta que salgan los avisos pendientes; un
  aviso que no se puede abrir con ninguna de las dos se borra al entrar y lo dice («Un aviso sin mandar no
  se pudo recuperar»).
- Sin sesión y con la pestaña cerrada, los avisos sin mandar quedan en el dispositivo sin que nadie los
  pueda leer hasta que entre su autor.
- La clave sale de `platform/secrets.ts`, `derive("tickets.pending", userId)` (ADR-033): la base no suma otra función.
