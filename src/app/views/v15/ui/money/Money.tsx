// Un importe de la 1.5 (maqueta, v15.css «.num», «.peso»; v15-components.md § 4.1): las cifras tabulares
// y, en los grandes, el «$» chico arriba. Si el modelo lo marcó sensible, el ojo cerrado lo tapa con
// «$ ••••» sin mover nada (00 · R1.13), como `Amount` (amount.css); la maqueta lo hace cambiando el texto.
// Si el modelo lo marca privado, la captura de un aviso lo tapa (00 · R9.4).
import type { Amount } from '@ferrebress/shared/contracts/amount';
import type { ComponentChildren } from 'preact';
import { privateProps } from '../../../../platform/view/private.ts';
import { mask } from '../amount/Amount.tsx';
import '../amount/amount.css';

export type MoneyProps = {
  // Sin importe, nada: lo que el permiso no deja ver no llega (00 · R1.15).
  amount: Amount | undefined;
  // El formato del importe (money/format.ts): «$ 1.234», «− $ 1.234».
  format: (cents: bigint) => string;
  // El grande, con el «$» chico.
  big?: boolean;
  private?: boolean;
};

// El «$» del formato pasa a ser el chico de la maqueta; el signo queda adelante.
const peso = /^(−\s?)?\$\s?/;

function Shown({ text, big }: { text: string; big: boolean | undefined }): ComponentChildren {
  const sign = big && text.match(peso);
  if (!sign) return text;
  return (
    <>
      {sign[1] && '− '}
      <span class="peso">$</span>
      {text.slice(sign[0].length)}
    </>
  );
}

export function Money({ amount, format, big, private: isPrivate }: MoneyProps) {
  if (!amount) return null;
  const marks = isPrivate ? privateProps() : {};
  const text = <Shown text={format(amount.cents)} big={big} />;
  if (!amount.sensitive)
    return (
      <span class="num" {...marks}>
        {text}
      </span>
    );
  return (
    <span class="num amount" data-sensitive {...marks}>
      <span class="amount-value">{text}</span>
      <span class="amount-mask">
        <Shown text={mask} big={big} />
      </span>
    </span>
  );
}
