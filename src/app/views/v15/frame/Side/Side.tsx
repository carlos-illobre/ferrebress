// El menú de la computadora, conectado al modelo del marco (00 · R1; frame.md § 7.2): la biblioteca
// (`Sidebar/`) con las partes de la persona, su número o su marca, Más con su menú flotante, la persona
// con el suyo y, al pie, la tarjeta y la luz de la conexión (`ConnectionCard/`). Con el teclado, cada
// botón se abre con su letra sola, que se ve mientras la marca está en el menú (21 · R2.7).
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { FrameModel, ShownPart } from '../../../../modules/frame/model.ts';
import { texts } from '../../../../modules/frame/model.ts';
import { useOutside } from '../../../../platform/view/page.ts';
import { Logo } from '../brand/Logo.tsx';
import { MorePop } from '../More/More.tsx';
import { PersonMenu } from '../PersonMenu/PersonMenu.tsx';
import { NavPart, PersonButton, Sidebar } from '../Sidebar/Sidebar.tsx';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.tsx';
import { Marks } from './Marks.tsx';
import './side.css';

function Part({ part, frame }: { part: ShownPart; frame: FrameModel }) {
  return (
    <NavPart
      icon={part.icon}
      label={part.name.short}
      active={part.id === frame.openId}
      closed={part.closed}
      mark={<Marks mark={part.mark} collapsed={frame.minimized} />}
      letter={frame.letters.parts[part.id]}
      collapsed={frame.minimized}
      onPress={() => frame.openPart(part)}
    />
  );
}

function MoreButton({ frame }: { frame: FrameModel }) {
  return (
    <div class="side-anchor" data-more="">
      <NavPart
        icon="ellipsis"
        label={texts.more}
        active={frame.moreActive(false)}
        mark={<Marks mark={frame.moreMark} collapsed={frame.minimized} />}
        letter={frame.letters.more}
        menu={{ open: frame.moreMenu.open }}
        collapsed={frame.minimized}
        onPress={frame.moreMenu.toggle}
      />
      <MorePop frame={frame} />
    </div>
  );
}

function Person({ frame }: { frame: FrameModel }) {
  const [open, setOpen] = useState(false); // vista: el menú de la persona, que solo tiene la computadora
  useOutside(open, '[data-person]', () => setOpen(false));
  const { initials, name, roles } = frame.person;
  return (
    <div class="side-anchor person-anchor" data-person="">
      <PersonButton
        initials={initials}
        name={name}
        roles={roles}
        open={open}
        letter={frame.letters.person}
        collapsed={frame.minimized}
        onPress={() => setOpen(!open)}
      />
      {open && <PersonMenu frame={frame} onDone={() => setOpen(false)} />}
    </div>
  );
}

// `card` y `light`: la tarjeta y la luz de la conexión, que pone el marco (ConnectionCard/).
export function Side(props: {
  frame: FrameModel;
  card?: ComponentChildren;
  light?: ComponentChildren;
}) {
  const { frame } = props;
  return (
    <Sidebar
      label={texts.menu}
      collapsed={frame.minimized}
      logo={<Logo />}
      theme={<ThemeToggle letter={frame.letters.theme} />}
      collapse={{
        label: frame.minimized ? texts.expand : texts.collapse,
        onPress: frame.minimize,
        letter: frame.letters.collapse,
      }}
      card={props.card}
      person={<Person frame={frame} />}
      light={props.light}
    >
      {frame.parts.map((part) => (
        <Part key={part.id} part={part} frame={frame} />
      ))}
      <MoreButton frame={frame} />
    </Sidebar>
  );
}
