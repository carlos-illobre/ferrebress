// La cabecera de cada pantalla (frame.md § 7.2; maqueta, common/frame.js «buildFrame»; v15-components.md
// § 4.4): el título (y, para volver, `crumb`), el ojo, los botones de la pantalla y el «…» y, debajo, la
// tira de pestañas de la parte. La pantalla abierta pone sus botones en su lugar, al lado del ojo
// (`ScreenActions`, T184). En el celular suma el sol y la luna (00 · R11.2) y,
// debajo del título, el indicador del vínculo y la luz (`status`, R4.1). Un título largo se corta con «…»
// sin empujar los botones fuera de la pantalla. Sin permiso, la pantalla no pone sus botones. En el celular
// la dibujan las piezas de su marco (`PhHead`, `PhoneTabs`).
import type { ComponentChildren } from 'preact';
import type { FrameModel } from '../../../../modules/frame/model.ts';
import { layoutTexts } from '../../../../modules/frame/model.ts';
import type { NamedActionGroup } from '../../ui/dots/action.ts';
import { DotsMenu } from '../../ui/dots/DotsMenu.tsx';
import { Eye } from '../Eye/Eye.tsx';
import { PhHead } from '../phone/PhHead.tsx';
import { PhoneTabs } from '../phone/PhoneTabs.tsx';
import { TabStrip } from '../TabStrip/TabStrip.tsx';
import { type Crumb, HeaderBar } from './HeaderBar.tsx';

export type HeaderProps = {
  frame: FrameModel;
  phone: boolean;
  title: string;
  // Los botones de la pantalla y lo que va a su «…» (las acciones con nombre de su modelo).
  actions?: ComponentChildren;
  dots?: readonly NamedActionGroup[];
  // En el celular, debajo del título: el vínculo y la luz.
  status?: ComponentChildren;
  // Arriba del título, adónde vuelve (la pantalla de la que se vino).
  crumb?: Crumb;
  // Dónde pone la pantalla abierta sus botones (ScreenActions.tsx).
  spot?: ((element: HTMLElement | null) => void) | undefined;
};

// El lugar de los botones de la pantalla: no ocupa lugar, sus botones van en la fila de la cabecera.
function Spot({ spot }: Pick<HeaderProps, 'spot'>) {
  return spot ? <span class="screen-actions" style="display:contents" ref={spot} /> : null;
}

function Actions({ actions, dots, spot }: Pick<HeaderProps, 'actions' | 'dots' | 'spot'>) {
  return (
    <>
      <Spot spot={spot} />
      {actions}
      {dots && dots.length > 0 && <DotsMenu label={layoutTexts.screenDots} groups={dots} />}
    </>
  );
}

export function Header(props: HeaderProps) {
  const { frame, phone, title, status, crumb } = props;
  if (phone)
    return (
      <>
        <PhHead title={title} actions={<Actions {...props} />} status={status} />
        <PhoneTabs frame={frame} />
      </>
    );
  return (
    <>
      <HeaderBar title={title} crumb={crumb}>
        <Eye />
        <Actions {...props} />
      </HeaderBar>
      <TabStrip frame={frame} />
    </>
  );
}
