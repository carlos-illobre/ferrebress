// El aviso en el lugar de la 1.5 (maqueta, v15.css y phone.css «Avisos en el lugar»; v15-components.md
// § 4.7): `div.notice` con su tono (el nombre de la maqueta), el ícono directo, sin envolver (I10), y el
// texto en `span.grow`; con título o acciones, `div.grow` con el `b`, el texto y `div.actions`. Después,
// la «?» y, a veces, un botón al final. `inline` es el aviso chico de un renglón: el ícono chico y el texto
// suelto. Los botones los da la pantalla; el aviso no decide nada.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { classes } from '../classes.ts';
import { Icon } from '../icon/Icon.tsx';

export type NoticeTone = 'info' | 'urgent' | 'error' | 'success';

export type NoticeProps = {
  children: ComponentChildren;
  tone?: NoticeTone;
  icon?: IconName;
  title?: ComponentChildren;
  actions?: ComponentChildren;
  help?: ComponentChildren;
  end?: ComponentChildren;
  inline?: boolean;
  // Para el lector de pantalla: `status` lo que cambia solo, `alert` lo que salió mal.
  role?: 'status' | 'alert';
  // Lo que la maqueta le suma en una pantalla.
  className?: string | undefined;
};

function Grow({ title, children, actions }: NoticeProps) {
  if (title === undefined && actions === undefined) return <span class="grow">{children}</span>;
  return (
    <div class="grow">
      {title !== undefined ? (
        <>
          <b>{title}</b>
          <div>{children}</div>
        </>
      ) : (
        children
      )}
      {actions !== undefined && <div class="actions">{actions}</div>}
    </div>
  );
}

export function Notice(props: NoticeProps) {
  const { tone, icon, inline } = props;
  return (
    <div class={classes('notice', tone, inline && 'inline', props.className)} role={props.role}>
      {icon && <Icon name={icon} size={inline ? 's' : 'm'} />}
      {inline ? props.children : <Grow {...props} />}
      {props.help}
      {props.end}
    </div>
  );
}
