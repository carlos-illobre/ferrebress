# ADR-103: Lo guardado sin conexión, cifrado con una llave del dispositivo

**Estado:** propuesto (etapa 3, grupo G7)

## Contexto

Con «Trabajar sin conexión», el dispositivo guarda la copia (productos, clientes) y lo hecho sin
mandar (Zócalo 08 · R6.1). **Todo va cifrado** (R6.7): en el celular, con una clave que solo da la
huella de esa persona; en la computadora, con una clave que le da el servidor cuando entra. Además,
**lo hecho sale solo, sin que nadie toque nada** (R7.1), también cuando la persona fue dada de baja
y el dispositivo ya no la deja entrar (R9.4), y **la copia se pone al día sola por Wi-Fi** (R6.5): ni
mandar ni poner al día pueden pedir la huella.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una llave del dispositivo (un par X25519): lo que se escribe se cifra para su parte pública, que no es secreta; la privada va envuelta, y la abre la huella (PRF de WebAuthn) en el celular o la clave del servidor en la computadora. Lo hecho se cierra además para la llave del servidor** | Escribir no pide la huella (poner al día, encolar); leer sí; mandar no, porque lo que viaja ya está cerrado para el servidor. Un solo formato para los dos dispositivos, con dos formas de abrirlo | Dos cifrados por comando; pide PRF en el celular |
| Una sola llave simétrica abierta por la huella | Más simple | Poner al día y mandar pedirían la huella cada vez (contra R6.5 y R7.1) |
| Sin cifrar lo hecho, solo la copia | Mandar no pide nada | Lo hecho trae nombres e importes: un celular robado los muestra (contra R6.7) |
| La clave guardada por el navegador sin huella (una llave no exportable en IndexedDB) | Ningún toque | Quien tenga el celular desbloqueado la usa: no cumple «solo la huella de esa persona» |

## Decisión

- **El formato** (`src/app/platform/crypto/sealed-store.ts`, genérico): cada registro se cifra con
  AES-GCM con una llave nueva, y esa llave se envuelve con X25519 (ECDH con un par efímero) y HKDF
  para la llave pública del dispositivo de esa persona. Leer necesita la privada.
- **La privada se guarda envuelta** con AES-GCM con una llave que sale, por HKDF, de:
  - **en el celular,** la extensión PRF de WebAuthn evaluada con la huella de esa persona en ese
    celular (la misma credencial de entrar), con un valor fijo por persona. Un celular cuya huella no
    da PRF no prende la opción: «Este celular no puede guardar tus datos de forma segura» (E33). La
    evaluación va en la misma llamada de la entrada sin conexión, así entrar sin conexión abre lo
    guardado con un solo toque;
  - **en la computadora,** una clave que da el servidor (`GET /api/offline/unlock`) solo a esa persona
    con sesión en ese dispositivo y con `offline.work`, derivada de `SECRETS_KEY` con la persona y el
    dispositivo (`derive('offline.computer:v1', personId, deviceId)`, ADR-033), sin guardarla; subir la
    versión la cambia sin tocar `SECRETS_KEY`. La aplicación la tiene en
    `sessionStorage` mientras dura la pestaña.
- **Abierta, la privada queda en la memoria** como `CryptoKey` no exportable, hasta salir o cerrar la
  pestaña.
- **Lo hecho se cierra dos veces:** para la llave del servidor (X25519, derivada de `SECRETS_KEY`; su
  parte pública baja con la copia) y para la del dispositivo. Mandar usa el primero, sin abrir nada;
  las listas y la luz usan el segundo.
- **Separado por persona** dentro de la base `offline` de IndexedDB: cada una con su par.

## Consecuencias

- Hay que probar PRF en el celular de Carlos antes de programar (tarea 1 del diseño), como se hizo con
  la huella sin internet en la etapa a.
- Perder `SECRETS_KEY` deja sin leer lo que esté en la cola sin mandar: se respalda aparte, como dice
  ADR-030. Cambiarla cambia la llave del servidor: el servidor prueba con la anterior mientras haya
  dispositivos con cosas cerradas con ella (dos llaves, la vieja con fecha de baja).
- Un dispositivo cuya opción se apaga sola manda su cola igual: está cerrada para el servidor.
- **Riesgo aceptado:** los navegadores de escritorio pueden guardar `sessionStorage` en el perfil para
  restaurar pestañas, así que la clave de la computadora puede quedar en el mismo disco que lo cifrado.
  Quien se lleva la notebook o copia el perfil podría abrir la copia sin entrar como esa persona. Lo
  protege la cuenta del sistema de la computadora; la alternativa (pedir la clave en cada apertura con
  conexión y guardar solo una envuelta con una llave no exportable) queda para si Carlos lo pide.
- Cifrar y descifrar la copia de los productos lleva menos de un segundo en un celular de gama media;
  se mide en la tarea 1.
