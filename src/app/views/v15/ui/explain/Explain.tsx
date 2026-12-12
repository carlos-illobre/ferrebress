// El número que dice de dónde sale (00 · R8.1; v15-components.md § 4.2): subrayado con puntos, se toca y
// abre su cuenta (`Calc`): en la computadora, en un menú flotante debajo; en el celular, en una hoja «Así
// se calcula». `className` es la forma que le da la pantalla: `num` el de siempre, `t-total` en los totales
// grandes, `mp pay-card` en un medio de pago. Es un botón, así se toca también con el teclado.
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Popover } from '../popover/Popover.tsx';
import { Sheet } from '../sheet/Sheet.tsx';
import { type CalcProps, DeskCalc, PhoneCalc } from './Calc.tsx';

export type ExplainProps = CalcProps & {
  // El número, como se ve.
  children: ComponentChildren;
  className?: string | undefined;
  // El nombre del botón, si el número solo no dice qué es.
  label?: string | undefined;
};

export function Explain({ children, className = 'num', label, ...calc }: ExplainProps) {
  // vista: el número, mientras su cuenta está abierta
  const [anchor, setAnchor] = useState<HTMLElement>();
  const phone = useNarrow();
  const close = () => setAnchor(undefined);
  return (
    <>
      <button
        type="button"
        class={`explain ${className}`}
        aria-label={label}
        aria-expanded={anchor !== undefined}
        onClick={(event) => setAnchor(anchor ? undefined : event.currentTarget)}
      >
        {children}
      </button>
      {anchor && !phone && (
        <Popover anchor={anchor} role="dialog" label={calc.title} onClose={close}>
          <DeskCalc {...calc} />
        </Popover>
      )}
      {anchor && phone && (
        <Sheet title={calc.title} icon="calculator" onClose={close}>
          <PhoneCalc {...calc} />
        </Sheet>
      )}
    </>
  );
}
