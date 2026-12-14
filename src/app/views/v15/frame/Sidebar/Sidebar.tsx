// El menú de la computadora (maqueta, common/frame.js «buildFrame»; v15-components.md § 4.4): `nav.sidebar`
// con la marca, el sol y la luna y el botón de minimizar arriba, una `button.nav-part` por parte y, al pie,
// la tarjeta de la conexión, la persona y la luz. Minimizado (`collapsed`) quedan los íconos, y cada uno
// dice su nombre en el globo (`div.tip`) al pasar el mouse o al llegar con Tab (00 · R1.6, E03b); su nombre
// accesible sigue siendo el de la parte. Es una región con letras propias para el teclado (21 · R2.7):
// cada botón lleva su letra (`letter`) y la marca (`data-mark`). Qué parte está abierta, su número y qué
// hace cada botón lo da quien lo usa.
import type { ComponentChildren, Ref } from 'preact';
import { useState } from 'preact/hooks';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Key } from '../../ui/key/Key.tsx';
import { Tip } from '../../ui/layer/Tip.tsx';

// Lo que lleva cada botón del menú para el teclado: su letra y la marca.
const lettered = (letter: string | undefined) =>
  letter ? { 'data-mark': '', 'data-key': letter } : { 'data-mark': '' };

export type NavPartProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
  // No se abre: «Pronto», o sin conexión (00 · R1.3, R4.4).
  closed?: boolean;
  // El número, «Pronto» o «Sin conexión», ya dibujado (`Count`, `Soon`).
  mark?: ComponentChildren;
  letter?: string | undefined;
  // Si abre un menú (Más) y si está abierto.
  menu?: { open: boolean };
  // Minimizado, el nombre no se ve: lo lleva el botón.
  collapsed?: boolean;
  // El botón, para abrir su menú al lado.
  buttonRef?: Ref<HTMLButtonElement>;
};

export function NavPart(props: NavPartProps) {
  const { icon, label, active, closed, mark, letter, menu, collapsed } = props;
  return (
    <button
      {...(props.buttonRef && { ref: props.buttonRef })}
      type="button"
      class={active ? 'nav-part is-active' : 'nav-part'}
      aria-current={active && !menu ? 'page' : undefined}
      aria-disabled={closed}
      aria-label={collapsed ? label : undefined}
      aria-haspopup={menu ? 'menu' : undefined}
      aria-expanded={menu?.open}
      data-tip={label}
      {...lettered(letter)}
      onClick={props.onPress}
    >
      <Icon name={icon} />
      <span class="label">{label}</span>
      {mark}
      <Key letter={letter} scope="menu" />
    </button>
  );
}

export type PersonButtonProps = {
  initials: string;
  name: string;
  roles: readonly string[];
  open: boolean;
  onPress: () => void;
  letter?: string | undefined;
  collapsed?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
};

// La persona que entró, al pie: abre su menú (00 · R1.10).
export function PersonButton(props: PersonButtonProps) {
  const { initials, name, roles, open, letter, collapsed } = props;
  return (
    <button
      {...(props.buttonRef && { ref: props.buttonRef })}
      type="button"
      class="person"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={collapsed ? name : undefined}
      data-tip={name}
      {...lettered(letter)}
      onClick={props.onPress}
    >
      <Avatar initials={initials} />
      <span class="txt">
        <span class="name" style="display:block">
          {name}
        </span>
        <span class="roles" style="display:block">
          {roles.join(' · ')}
        </span>
      </span>
      <Key letter={letter} scope="menu" />
    </button>
  );
}

export type CollapseProps = { label: string; onPress: () => void; letter?: string | undefined };

// Minimizar o agrandar el menú: su nombre dice qué hace.
function Collapse({ label, collapsed, onPress, letter }: CollapseProps & { collapsed: boolean }) {
  return (
    <button
      type="button"
      class="btn btn-plain btn-icon sm collapse"
      aria-label={label}
      aria-expanded={!collapsed}
      data-tip={label}
      {...lettered(letter)}
      onClick={onPress}
    >
      <Icon name={collapsed ? 'panel-left-open' : 'panel-left-close'} />
      <Key letter={letter} scope="menu" />
    </button>
  );
}

type Shown = { text: string | undefined; at?: { left: number; top: number } };

// El globo del menú minimizado, al lado de lo que está debajo del mouse o tiene el foco.
function useTip(collapsed: boolean) {
  const [tip, setTip] = useState<Shown>({ text: undefined }); // vista: el globo, solo de este dibujo
  const show = (event: Event) => {
    const over = (event.target as HTMLElement).closest<HTMLElement>('[data-tip]');
    if (!collapsed || !over) return;
    const box = over.getBoundingClientRect();
    setTip({
      text: over.dataset.tip,
      at: { left: box.right + 10, top: box.top + box.height / 2 - 14 },
    });
  };
  const hide = () => setTip({ text: undefined });
  return {
    tip,
    events: { onMouseOver: show, onFocusIn: show, onMouseOut: hide, onFocusOut: hide },
  };
}

export type SidebarProps = {
  label: string;
  collapsed: boolean;
  // El logo (`brand/Logo`) y el sol y la luna (`ThemeToggle`).
  logo: ComponentChildren;
  theme: ComponentChildren;
  collapse: CollapseProps;
  // Las partes (`NavPart`), con Más al final.
  children: ComponentChildren;
  // Al pie: la tarjeta de la conexión (`StatusCard`), la persona (`PersonButton`) y la luz (`ConnLight`).
  card?: ComponentChildren;
  person: ComponentChildren;
  light?: ComponentChildren;
};

export function Sidebar(props: SidebarProps) {
  const { tip, events } = useTip(props.collapsed);
  return (
    <nav class="sidebar" aria-label={props.label} data-letters="" {...events}>
      <div class="brand">
        {props.logo}
        {props.theme}
        <Collapse {...props.collapse} collapsed={props.collapsed} />
      </div>
      {props.children}
      <div class="sidebar-foot">
        {props.card}
        <div class="foot-row">
          {props.person}
          {props.light}
        </div>
      </div>
      <Tip text={tip.text} at={tip.at} />
    </nav>
  );
}
