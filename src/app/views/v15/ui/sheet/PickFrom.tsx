// «Elegí de la lista», del celular (v15-components.md § 4.3; maqueta, phone-frame.js `FB.pickFrom`): una
// hoja con una línea que explica, un buscador y la lista; el elegido ahora lleva «El de ahora». Elegir uno
// cierra la hoja y avisa cuál. Lo que se busca y qué queda en la lista lo decide el modelo: la hoja muestra
// lo que recibe y avisa lo que se escribe.
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';
import { Pill } from '../pill/Pill.tsx';
import { MenuItem, MenuList } from '../popover/MenuList.tsx';
import { Sheet } from './Sheet.tsx';

export type PickItem = {
  value: string;
  label: string;
  small?: string | undefined;
  icon?: IconName | undefined;
  end?: ComponentChildren;
};

export type PickFromProps = {
  title: string;
  subtitle?: string | undefined;
  icon?: IconName | undefined;
  intro?: string | undefined;
  // El buscador: lo que dice vacío, lo escrito y qué hacer al escribir.
  search?: { placeholder: string; query: string; onQuery: (query: string) => void } | undefined;
  items: readonly PickItem[];
  // Lo que dice la lista sin nada.
  nothing: string;
  current?: string | undefined;
  currentLabel?: string | undefined;
  onPick: (value: string) => void;
  onClose: () => void;
};

// Más de seis, la hoja arranca más alta, como en la maqueta.
const tallFrom = 7;

function Search({ search }: { search: NonNullable<PickFromProps['search']> }) {
  return (
    <label class="search">
      <Icon name="search" />
      <input
        placeholder={search.placeholder}
        autocomplete="off"
        value={search.query}
        onInput={(event) => search.onQuery(event.currentTarget.value)}
      />
    </label>
  );
}

export function PickFrom(props: PickFromProps) {
  const { title, subtitle, icon = 'list', intro, search, items, nothing, onClose } = props;
  const [tall] = useState(items.length >= tallFrom); // vista: el alto con que abrió, que no cambia al buscar
  const pick = (value: string) => {
    onClose();
    props.onPick(value);
  };
  return (
    <Sheet
      title={title}
      subtitle={subtitle}
      icon={icon}
      size={tall ? 'tall' : undefined}
      onClose={onClose}
    >
      <div class="stack">
        {intro && (
          <p class="t-body" style={{ margin: 0 }}>
            {intro}
          </p>
        )}
        {search && <Search search={search} />}
        <div class="list">
          <MenuList label={title}>
            {items.map((item) => (
              <MenuItem
                key={item.value}
                icon={item.icon}
                small={item.small}
                onPick={() => pick(item.value)}
                end={[
                  item.value === props.current && (
                    <Pill key="now" tone="pine" size="sm">
                      {props.currentLabel}
                    </Pill>
                  ),
                  item.end,
                ]}
              >
                {item.label}
              </MenuItem>
            ))}
            {items.length === 0 && (
              <div class="t-detail" style={{ padding: '14px 16px' }}>
                {nothing}
              </div>
            )}
          </MenuList>
        </div>
      </div>
    </Sheet>
  );
}
