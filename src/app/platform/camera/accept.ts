// Qué lectura se toma (03 · R9.1; diseño de 07b1, § 5): solo de un formato pedido, y solo texto ASCII
// imprimible (ni caracteres de control ni los que dan vuelta el texto), hasta 64 caracteres para un
// código de artículo. Code 39 no tiene dígito de control: se toma cuando dos cuadros seguidos leen lo
// mismo. Los otros lo tienen y se toman al primero.
import { formats, type Read, type ScanKind } from './detectors.ts';

const longest: Record<ScanKind, number> = { qr: 2000, products: 64 };
const printable = /^[\x20-\x7e]+$/;

// Un código de artículo como lo toma el lector, leído o tipeado: de 1 a 64 caracteres imprimibles.
export const productCodeMax = longest.products;
export const isProductCode = (text: string) =>
  text.length <= productCodeMax && printable.test(text);

export function accepter(kind: ScanKind): (read: Read | undefined) => string | undefined {
  let last: string | undefined;
  return (read) => {
    const ok =
      read !== undefined &&
      formats[kind].includes(read.format) &&
      read.text.length <= longest[kind] &&
      printable.test(read.text);
    if (!ok) {
      last = undefined;
      return undefined;
    }
    const before = last;
    last = read.format === 'code_39' ? read.text : undefined;
    return read.format !== 'code_39' || before === read.text ? read.text : undefined;
  };
}
