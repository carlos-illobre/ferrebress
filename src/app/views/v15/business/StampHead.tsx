// De qué hora son los números de Negocio, en la cabecera de la computadora, antes de «Actualizar» (14 · R9.5;
// v15-components.md § 4.12; business.css «.stamp-head»). En el celular lo dice la barra del período
// (`PeriodBar`, `period-stamp`). La hora llega escrita («Números de las 11:32»).
import { Icon } from '../ui/icon/Icon.tsx';

export function StampHead({ children }: { children: string }) {
  return (
    <span class="stamp-head">
      <Icon name="clock" size="s" />
      {children}
    </span>
  );
}
