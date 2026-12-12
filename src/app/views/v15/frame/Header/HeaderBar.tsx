// La cabecera de la computadora, solo el dibujo (maqueta, common/frame.js «buildFrame»; v15-components.md
// § 4.4): `header.header > div.titles` con el título (y, para volver, `crumb`) y `div.actions` con lo que
// le pasen (el ojo, los botones de la pantalla y el «…»). La arma `Header` con el modelo del marco; la
// página de muestra la dibuja sin él.
import type { ComponentChildren } from 'preact';
import { Icon } from '../../ui/icon/Icon.tsx';

export type Crumb = { label: string; href: string; go: () => void };

function CrumbLink({ crumb }: { crumb: Crumb }) {
  return (
    <div class="crumb">
      <a
        href={crumb.href}
        onClick={(event) => {
          event.preventDefault();
          crumb.go();
        }}
      >
        {crumb.label}
      </a>
      <Icon name="chevron-right" size="s" />
    </div>
  );
}

export type HeaderBarProps = {
  title: string;
  crumb?: Crumb | undefined;
  children: ComponentChildren;
};

export function HeaderBar({ title, crumb, children }: HeaderBarProps) {
  return (
    <header class="header">
      <div class="titles">
        {crumb && <CrumbLink crumb={crumb} />}
        <h1 class="t-title" style="margin:0">
          {title}
        </h1>
      </div>
      <div class="actions">{children}</div>
    </header>
  );
}
