// El menú de la persona (Zócalo 00 · R1.10; frame.md § 7.2): quién entró, con sus roles, «Avisar» y
// «Salir», en cualquier pantalla y tenga los permisos que tenga (E01d). En la computadora se abre al
// tocar su nombre, al pie del menú; en el celular, lo mismo va en la hoja de Más.
import type { FrameModel } from '../../../../modules/frame/model.ts';
import { layoutTexts, texts } from '../../../../modules/frame/model.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import '../../ui/dots/dots.css';
import './person-menu.css';

export function Avatar({ initials, large }: { initials: string; large?: boolean }) {
  return (
    <span class={large ? 'avatar avatar-large' : 'avatar'} aria-hidden="true">
      {initials}
    </span>
  );
}

export function Roles({ roles }: { roles: readonly string[] }) {
  return (
    <div class="pills">
      {roles.map((role) => (
        <span key={role} class="pill">
          {role}
        </span>
      ))}
    </div>
  );
}

type Actions = { frame: FrameModel; onDone: () => void };

// «Avisar» (sin permiso) y «Salir». Elegir una cierra el menú, como en la maqueta.
export function PersonActions({ frame, onDone }: Actions) {
  const pick = (run: () => void) => () => {
    onDone();
    run();
  };
  return (
    <div class="menu-list" role="menu" aria-label={layoutTexts.person}>
      <button type="button" role="menuitem" class="menu-item" onClick={pick(frame.report)}>
        <Icon name="message-circle" />
        <span class="grow">
          {layoutTexts.report}
          <small>{layoutTexts.reportDetail}</small>
        </span>
      </button>
      <button type="button" role="menuitem" class="menu-item danger" onClick={pick(frame.signOut)}>
        <Icon name="log-out" />
        <span class="grow">{texts.signOut.short}</span>
      </button>
    </div>
  );
}

export function PersonMenu({ frame, onDone }: Actions) {
  return (
    <div class="side-pop person-pop" role="dialog" aria-label={layoutTexts.person} data-person="">
      <div class="person-head">
        <Avatar initials={frame.person.initials} />
        <b>{frame.person.name}</b>
      </div>
      <Roles roles={frame.person.roles} />
      <div class="menu-sep" />
      <PersonActions frame={frame} onDone={onDone} />
    </div>
  );
}
