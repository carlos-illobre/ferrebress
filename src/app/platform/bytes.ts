// Bytes a texto y de vuelta, en base64 (diseño de 07b2b, § 4), una sola vez para toda la aplicación.
// Por tramos: `String.fromCharCode(...bytes)` con una foto entera se pasaría de los argumentos que
// acepta una llamada. `url` es la forma que va en una dirección: sin `+`, `/` ni relleno.
const chunk = 0x8000;

export function toBase64(bytes: Uint8Array, options: { url?: boolean } = {}): string {
  let binary = '';
  for (let at = 0; at < bytes.length; at += chunk)
    binary += String.fromCharCode(...bytes.subarray(at, at + chunk));
  const text = btoa(binary);
  return options.url ? text.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : text;
}

// Acepta las dos formas; un texto que no es base64 tira.
export function fromBase64(text: string): Uint8Array {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

// Cuántas letras ocupan tantos bytes, con relleno.
export const base64Length = (bytes: number) => Math.ceil(bytes / 3) * 4;
