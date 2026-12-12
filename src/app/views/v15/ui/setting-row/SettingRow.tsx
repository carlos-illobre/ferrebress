// La fila de un ajuste de la 1.5 (Configuración, Administración): el nombre con su «?», el rango corto que
// puede tomar y el control a la derecha, que da la pantalla.
import type { ComponentChildren } from 'preact';
import { HelpQ } from '../help/HelpQ.tsx';
import './setting-row.css';

export type SettingRowProps = {
  name: string;
  // La forma larga del nombre, para su «?».
  help?: string | undefined;
  ok: string;
  // Lo que puede valer, corto («de 1 a 30 días»).
  range?: string;
  children: ComponentChildren;
};

export function SettingRow({ name, help, ok, range, children }: SettingRowProps) {
  return (
    <div class="setting">
      <span class="s-name">
        {name}
        <HelpQ label={name} body={help} ok={ok} />
      </span>
      {range && <span class="s-range">{range}</span>}
      <span class="s-ctl">{children}</span>
    </div>
  );
}
