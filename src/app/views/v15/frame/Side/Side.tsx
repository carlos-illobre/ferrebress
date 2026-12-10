// El menú de la computadora (Zócalo 00 · R1; frame.md § 7.2): 232 px con el logo, el sol y la luna, el
// botón de minimizar, las partes con su número, Más y, al pie, la persona y la luz de la conexión.
// Minimizado queda con solo los íconos, y cada uno dice su nombre al pasar el mouse o al llegar con Tab
// (R1.6, E03b); el sol y la luna siguen a la vista (R11.2).
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { FrameModel, ShownPart } from '../../../../modules/frame/model.ts';
import { texts } from '../../../../modules/frame/model.ts';
import { useOutside } from '../../../../platform/view/page.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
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
      aria-disabled={part.soon || part.off}
      onClick={() => frame.openPart(part)}
    >
      <Icon name={part.icon} />
      <span class="label">{part.name.short}</span>
      <Marks item={part} />
    </button>
  );
}

function MoreButton({ frame }: { frame: FrameModel }) {
  const open = frame.moreMenu.open || frame.more.some((option) => option.id === frame.openId);
  return (
    <div class="side-anchor" data-more="">
      <button
        type="button"
        class={open ? 'nav-part is-active' : 'nav-part'}
        aria-haspopup="menu"
        aria-expanded={frame.moreMenu.open}
        onClick={frame.moreMenu.toggle}
      >
        <Icon name="ellipsis" />
        <span class="label">{texts.more}</span>
        <Marks item={{ soon: false, off: false, number: frame.moreCount }} />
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
        onClick={() => setOpen(!open)}
      >
        <Avatar initials={frame.person.initials} />
        <span class="txt">
          <span class="name">{frame.person.name}</span>
          <span class="roles">{frame.person.roles.join(' · ')}</span>
        </span>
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
    <nav class="sidebar" aria-label={texts.menu}>
      <div class="brand">
        <Logo />
        <ThemeToggle />
        <button
          type="button"
          class="collapse"
          aria-label={label}
          aria-expanded={!frame.minimized}
          title={label}
          onClick={frame.minimize}
        >
          <Icon name={frame.minimized ? 'panel-left-open' : 'panel-left-close'} />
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
