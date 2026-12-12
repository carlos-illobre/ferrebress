// La cabecera de cada pantalla (frame.md § 7.2): el título, los botones de la pantalla, el ojo y el «…» y,
// debajo, la tira de pestañas de la parte. En el celular suma el sol y la luna (00 · R11.2) y,
// debajo del título, el indicador del vínculo y la luz (`status`, R4.1). Un título largo se corta con «…»
// sin empujar los botones fuera de la pantalla. Sin permiso, la pantalla no pone sus botones.
import type { ComponentChildren } from 'preact';
import type { FrameModel } from '../../../../modules/frame/model.ts';
import { layoutTexts } from '../../../../modules/frame/model.ts';
import type { NamedActionGroup } from '../../ui/dots/action.ts';
import { DotsMenu } from '../../ui/dots/DotsMenu.tsx';
import { Eye } from '../Eye/Eye.tsx';
import { TabStrip } from '../TabStrip/TabStrip.tsx';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.tsx';
import './header.css';

export type HeaderProps = {
  frame: FrameModel;
  phone: boolean;
  title: string;
  // Los botones de la pantalla y lo que va a su «…» (las acciones con nombre de su modelo).
  actions?: ComponentChildren;
  dots?: readonly NamedActionGroup[];
  // En el celular, debajo del título: el vínculo y la luz.
  status?: ComponentChildren;
};

function Actions({ actions, dots }: Pick<HeaderProps, 'actions' | 'dots'>) {
  return (
    <>
      {actions}
      {dots && dots.length > 0 && <DotsMenu label={layoutTexts.screenDots} groups={dots} />}
    </>
  );
}

export function Header(props: HeaderProps) {
  const { frame, phone, title, status } = props;
  if (phone)
    return (
      <>
        <header class="ph-head">
          <div class="ph-title-row">
            <h1 class="t-title">{title}</h1>
            <Eye />
            <ThemeToggle />
            <div class="ph-actions">
              <Actions {...props} />
            </div>
          </div>
          {status && <div class="ph-status">{status}</div>}
        </header>
        <TabStrip frame={frame} phone />
      </>
    );
  return (
    <>
      <header class="header">
        <div class="titles">
          <h1 class="t-title">{title}</h1>
        </div>
        <div class="actions">
          <Eye />
          <Actions {...props} />
        </div>
      </header>
      <TabStrip frame={frame} phone={false} />
    </>
  );
}
