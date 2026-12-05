// Qué lectura se toma (03 · R9.1; diseño de 07b1, § 5): solo de un formato pedido, y solo texto ASCII
// imprimible (ni caracteres de control ni los que dan vuelta el texto), hasta un largo: el que pide
// quien lee o, si no dice, el de cada tipo. Code 39 no tiene dígito de control: se toma cuando dos cuadros seguidos leen lo
// mismo. Los otros lo tienen y se toman al primero.
import { formats, type Read, type ScanKind } from './detectors.ts';

// Lo más largo que se toma de cada tipo, si quien lee no dice otra cosa.
export const longest: Record<ScanKind, number> = { qr: 2000, linear: 64 };
const printable = /^[\x20-\x7e]+$/;

// Un texto como lo toma un lector, leído o tipeado: de 1 a `max` caracteres imprimibles.
export const isPrintable = (text: string, max: number) =>
  text.length <= max && printable.test(text);

export function accepter(
  kind: ScanKind,
  max = longest[kind],
): (read: Read | undefined) => string | undefined {
  let last: string | undefined;
  return (read) => {
    const ok =
      read !== undefined && formats[kind].includes(read.format) && isPrintable(read.text, max);
    if (!ok) {
      last = undefined;
      return undefined;
    }
    const before = last;
    last = read.format === 'code_39' ? read.text : undefined;
    return read.format !== 'code_39' || before === read.text ? read.text : undefined;
  };
}
