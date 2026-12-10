// Un importe en la pantalla (frame.md § 7.4): si el modelo lo marcó sensible, lleva al lado «$ ••••»,
// que el ojo cerrado muestra en su lugar con la misma letra y sin mover nada (Zócalo 00 · R1.13). La
// pieza no lee el ojo ni los permisos: lo decide el atributo `data-eye` de <html>, en amount.css. Si
// el modelo lo marca privado, la captura de un aviso lo tapa (00 · R9.4; frame.md § 7.9).
import type { Amount as AmountValue } from '@ferrebress/shared/contracts/amount';
import { privateProps } from '../../../../platform/view/private.ts';
import './amount.css';

export const mask = '$ ••••';

type AmountProps = {
  // Sin importe, nada: lo que el permiso no deja ver no llega (Zócalo 00 · R1.15, E103).
  amount: AmountValue | undefined;
  // El formato del importe: de precio, de costo, de deuda o exacto (money/format.ts).
  format: (cents: bigint) => string;
  // Lo que pide un permiso para verse, tenga o no el permiso quien lo mira: la captura lo tapa.
  private?: boolean;
};

export function Amount({ amount, format, private: isPrivate }: AmountProps) {
  if (!amount) return null;
  const marks = isPrivate ? privateProps() : {};
  if (!amount.sensitive)
    return (
      <span class="amount" {...marks}>
        {format(amount.cents)}
      </span>
    );
  return (
    <span class="amount" data-sensitive {...marks}>
      <span class="amount-value">{format(amount.cents)}</span>
      <span class="amount-mask">{mask}</span>
    </span>
  );
}
