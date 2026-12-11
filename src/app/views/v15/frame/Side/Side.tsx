// El menú de la computadora (00 · R1; frame.md § 7.2): 232 px con el logo, el sol y la luna, el
// botón de minimizar, las partes con su número, Más y, al pie, la persona y la luz de la conexión.
// Minimizado queda con solo los íconos, y cada uno dice su nombre al pasar el mouse o al llegar con Tab
// (R1.6, E03b); el sol y la luna siguen a la vista (R11.2). Con el teclado, el menú es una región con
// letras propias: las flechas recorren las partes y Más, y cada una se abre con su letra sola, que se ve
// mientras la marca está en el menú (21 · R2.7).
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { FrameModel, ShownPart } from '../../../../modules/frame/model.ts';
import { texts } from '../../../../modules/frame/model.ts';
import { useOutside } from '../../../../platform/view/page.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { MenuKey } from '../../ui/mark/MenuKey.tsx';
import { Logo } from '../brand/Logo.tsx';
import { MorePop } from '../More/More.tsx';
import { Avatar, PersonMenu } from '../PersonMenu/PersonMenu.tsx';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.tsx';
import { Marks } from './Marks.tsx';
import './side.css';

function Part({ part, frame }: { part: ShownPart; frame: FrameModel }) {
  const open = part.id === frame.openId;
  return (
    <button
      type="button"
      class={open ? 'nav-part is-active' : 'nav-part'}
      aria-current={open ? 'page' : undefined}
      aria-disabled={part.closed}
      data-mark=""
      data-key={frame.letters.parts[part.id]}
      onClick={() => frame.openPart(part)}
    >
      <Icon name={part.icon} />
      <span class="label">{part.name.short}</span>
      <Marks mark={part.mark} />
      <MenuKey letter={frame.letters.parts[part.id]} />
    </button>
  );
}

function MoreButton({ frame }: { frame: FrameModel }) {
  const open = frame.moreActive(false);
  return (
    <div class="side-anchor" data-more="">
      <button
        type="button"
        class={open ? 'nav-part is-active' : 'nav-part'}
        aria-haspopup="menu"
        aria-expanded={frame.moreMenu.open}
        data-mark=""
        data-key={frame.letters.more}
        onClick={frame.moreMenu.toggle}
      >
        <Icon name="ellipsis" />
        <span class="label">{texts.more}</span>
        <Marks mark={frame.moreMark} />
        <MenuKey letter={frame.letters.more} />
      </button>
      <MorePop frame={frame} />
    </div>
  );
}

function Person({ frame }: { frame: FrameModel }) {
  const [open, setOpen] = useState(false); // vista: el menú de la persona, que solo tiene la computadora
  useOutside(open, '[data-person]', () => setOpen(false));
  return (
    <div class="side-anchor person-anchor" data-person="">
      <button
        type="button"
        class="person"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-mark=""
        data-key={frame.letters.person}
        onClick={() => setOpen(!open)}
      >
        <Avatar initials={frame.person.initials} />
        <span class="txt">
          <span class="name">{frame.person.name}</span>
          <span class="roles">{frame.person.roles.join(' · ')}</span>
        </span>
        <MenuKey letter={frame.letters.person} />
      </button>
      {open && <PersonMenu frame={frame} onDone={() => setOpen(false)} />}
    </div>
  );
}

// `card` y `light`: la tarjeta y la luz de la conexión, que pone el marco (ConnectionCard/).
export function Side({
  frame,
  card,
  light,
}: {
  frame: FrameModel;
  card?: ComponentChildren;
  light?: ComponentChildren;
}) {
  const label = frame.minimized ? texts.expand : texts.collapse;
  return (
    <nav class="sidebar" aria-label={texts.menu} data-letters="">
      <div class="brand">
        <Logo />
        <ThemeToggle letter={frame.letters.theme} />
        <button
          type="button"
          class="collapse"
          aria-label={label}
          aria-expanded={!frame.minimized}
          title={label}
          data-mark=""
          data-key={frame.letters.collapse}
          onClick={frame.minimize}
        >
          <Icon name={frame.minimized ? 'panel-left-open' : 'panel-left-close'} />
          <MenuKey letter={frame.letters.collapse} />
        </button>
      </div>
      {frame.parts.map((part) => (
        <Part key={part.id} part={part} frame={frame} />
      ))}
      <MoreButton frame={frame} />
      <div class="sidebar-foot">
        {card}
        <div class="foot-row">
          <Person frame={frame} />
          {light}
        </div>
      </div>
    </nav>
  );
}
