// El menú de acciones del celular (v15-components.md § 4.3; maqueta, phone-frame.js `FB.menu`): una hoja
// con la lista de opciones, cada una con su ícono, su texto, su línea chica (o por qué está apagada) y lo
// del final. Elegir una cierra la hoja y hace lo suyo. Es lo que abre el «…» en el celular.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { MenuItem, MenuList, MenuSep } from '../popover/MenuList.tsx';
import { Sheet } from './Sheet.tsx';

export type MenuSheetItem = {
  label: string;
  run: () => void;
  icon?: IconName | undefined;
  small?: string | undefined;
  end?: ComponentChildren;
  danger?: boolean | undefined;
  disabled?: boolean | undefined;
  on?: boolean | undefined;
};

export type MenuSheetProps = {
  title: string;
  subtitle?: string | undefined;
  icon?: IconName | undefined;
  // Las opciones, en orden; `sep` separa grupos.
  items: readonly (MenuSheetItem | 'sep')[];
  onClose: () => void;
};

export function MenuSheet({ title, subtitle, icon, items, onClose }: MenuSheetProps) {
  return (
    <Sheet title={title} subtitle={subtitle} icon={icon} onClose={onClose}>
      <MenuList label={title}>
        {items.map((item, index) =>
          item === 'sep' ? (
            <MenuSep key={index} />
          ) : (
            <MenuItem
              key={item.label}
              icon={item.icon}
              small={item.small}
              end={item.end}
              danger={item.danger}
              disabled={item.disabled}
              on={item.on}
              onPick={() => {
                onClose();
                item.run();
              }}
            >
              {item.label}
            </MenuItem>
          ),
        )}
      </MenuList>
    </Sheet>
  );
}
