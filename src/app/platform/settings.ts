// Los tiempos y topes de la plataforma de la aplicación: todos con nombre, en un lugar. Cada módulo
// tiene los suyos en su `settings.ts`; las pruebas los cambian acá para no esperar de verdad.
const second = 1000;
const minute = 60 * second;

export const platformSettings = {
  // Sin conexión, cuándo vuelve a probar con la pantalla a la vista: a los 2, 4, 8, 16 y 32 s y
  // después cada minuto (01 · R2.8, 03 · R3.4).
  reconnect: {
    delaysMs: [2 * second, 4 * second, 8 * second, 16 * second, 32 * second],
    everyMs: minute,
  },
  // Lo que tarda: la marca de espera a los 300 ms, qué se está haciendo pasado 1 s y, al terminar,
  // «Listo» lo que dura en la maqueta (`FB.busy`, 700 ms) (00 · R7.2, R7.3).
  waiting: { markAfterMs: 300, barAfterMs: second, doneMs: 700 },
  // Cada cuánto se mueve una cuenta regresiva (countdown.ts).
  countdownTickMs: second,
  // Con un 429 que no dice cuánto esperar, un minuto.
  retryAfterMs: minute,
  // El canal en tiempo real: sin nada del servidor en 55 s (el latido es cada 40 s), está cortado.
  realtime: { silenceMs: 55 * second },
  // El medidor (diseño de 05, § 8.1): el último minuto en casillas de un segundo, cuánto suma la
  // conexión (TCP y TLS) a cada trozo que llega y cada cuánto se vuelve a dibujar.
  meter: { windowSeconds: 60, overheadBytes: 80, redrawMs: 5 * second },
  // El respaldo por el servidor junta lo de 50 ms en un pedido, de a uno por vez, y cada pedido lleva
  // como mucho 100 mensajes y 60 KB: el servidor no acepta más (diseño de 03, § 4.3 y § 10.2). Con
  // «muchos pedidos», vuelve a mandar el lote hasta 3 veces (diseño de 07b2b, § 4).
  relayed: { batchMs: 50, maxMessages: 100, maxBytes: 60 * 1024, retries: 3 },
  // El que sigue espera que el otro le mande lo que pidió antes de pedirlo él (§ 5.3); lo que cambia
  // en el espejo por el servidor se junta 150 ms, de cada clave el último (§ 4.3).
  mirror: { followerWaitMs: 3 * second, coalesceMs: 150 },
  // El directo: cuánto espera para abrir, cuánto sin respuesta lo da por perdido, cuánto espera
  // candidatos de más y el tope para juntarlos (diseño de 03, § 4.2).
  direct: { openWithinMs: 5 * second, lostAfterMs: 5 * second, quietMs: 300, capMs: second },
  // Cada cuánto mira la cámara si hay un código, y cuánto puede quedar abierta.
  camera: { scanEveryMs: 250, openMaxMs: 2 * minute },
  // Un pedido del lector que espera al otro dispositivo se cierra solo a los 10 minutos (03 · R9.6), y
  // un código, leído o tipeado, tiene hasta 64 caracteres imprimibles (R9.1).
  scanner: { waitMs: 10 * minute, codeMax: 64 },
  // El pedido de foto (03 · R10; diseño de 07b2b, § 4): la foto viaja en partes de 44 KB, que con el
  // sobre entran en un lote del respaldo (60 KB), y como mucho 45 (1,9 MB). Sin una parte nueva en 20 s,
  // o a los 2 minutos de la primera parte (aunque cambie de envío), no llegó; un pedido sin foto espera
  // 10 minutos. El celular abre fotos de hasta 50 MP, las achica a lo que pida la pantalla (de 320 a
  // 2.048 px) en JPEG con calidad 0,85, que baja de a 0,1 hasta 0,5 si no entra; y muestra hasta 160
  // letras de para qué es.
  photoRequest: {
    partBytes: 44 * 1024,
    maxParts: 45,
    quietMs: 20 * second,
    travelMaxMs: 2 * minute,
    waitMs: 10 * minute,
    side: { min: 320, max: 2048 },
    maxSourcePixels: 50_000_000,
    quality: { start: 0.85, step: 0.1, min: 0.5 },
    whatMax: 160,
  },
};
