// El código de barras cargado a mano (07 · R7.1): sin espacios ni signos ASCII («AB-123.4» es
// «AB1234») y, lo que queda, de 4 a 32 letras y números sin tilde. Lo usan el servidor, que guarda lo
// que devuelve, y la aplicación, que avisa antes de mandar. El de una lista no pasa por acá.
const signs = /[\s!-/:-@[-`{-~]/g;
// Lo que queda después de sacar los signos.
export const barcodeShape = /^[A-Za-z0-9]{4,32}$/;

// Un texto de más de esto no se mira: un código no es tan largo, aunque tenga signos.
export const barcodeInputMax = 64;

export function barcodeOf(text: string): string | undefined {
  if (text.length > barcodeInputMax) return undefined;
  const code = text.replace(signs, '');
  return barcodeShape.test(code) ? code : undefined;
}
