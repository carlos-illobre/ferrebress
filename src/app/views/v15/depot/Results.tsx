// El buscador del depósito con los resultados que se abren debajo, en la computadora (v15-components.md
// § 4.12; depot.css «.dp-find» y «.results»): sumar un renglón a un pedido o a lo que llegó. `div.dp-find`
// con el buscador (`Search`, que pone la pantalla) y `div.results[.is-open]`: un `div.result` por lo
// encontrado (la foto o el ícono, el nombre, la línea de abajo y lo de la derecha), el marcado con
// `is-marked`; si no hay nada, `div.results-empty`; al pie, una nota (`div.results-foot`). Qué se encontró,
// cuál va marcado (las flechas del buscador) y qué hace elegirlo lo decide el modelo.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../platform/view/icon-name.ts';
import { classes } from '../ui/classes.ts';
import { Thumb } from '../ui/figure/Thumb.tsx';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { peopleShapes } from '../ui/icon/people-shapes.tsx';

addShapes({ search: peopleShapes.search });

export type Found = {
  key: string;
  name: string;
  meta: string;
  photo?: string | undefined;
  icon?: IconName | undefined;
  end?: ComponentChildren;
  marked?: boolean;
};

export type ResultsProps = {
  // El buscador.
  children: ComponentChildren;
  label: string;
  // Sin lista, cerrado.
  found?: readonly Found[] | undefined;
  onPick: (key: string) => void;
  // Lo que dice cuando no encontró nada.
  none: string;
  foot?: { icon: IconName; text: string } | undefined;
};

function Item({ item, onPick }: { item: Found; onPick: (key: string) => void }) {
  return (
    <div
      class={classes('result', item.marked && 'is-marked')}
      role="option"
      aria-selected={item.marked === true}
      tabIndex={-1}
      // Con el mouse, sin sacarle el cursor al buscador.
      onMouseDown={(event) => {
        event.preventDefault();
        onPick(item.key);
      }}
    >
      <Thumb {...(item.icon ? { photo: item.photo, icon: item.icon } : { photo: item.photo })} />
      <div style={{ minWidth: 0 }}>
        <div class="name">{item.name}</div>
        <div class="meta">{item.meta}</div>
      </div>
      <span>{item.end}</span>
    </div>
  );
}

function List({ found, onPick, none }: ResultsProps & { found: readonly Found[] }) {
  if (found.length === 0)
    return (
      <div class="results-empty">
        <Icon name="search" />
        {none}
      </div>
    );
  return (
    <>
      {found.map((item) => (
        <Item item={item} onPick={onPick} key={item.key} />
      ))}
    </>
  );
}

export function Results(props: ResultsProps) {
  const { found, foot } = props;
  return (
    <div class="dp-find">
      {props.children}
      <div
        class={classes('results', found && 'is-open')}
        role="listbox"
        aria-label={props.label}
        aria-hidden={found ? undefined : true}
      >
        {found && <List {...props} found={found} />}
        {found && foot && (
          <div class="results-foot">
            <Icon name={foot.icon} size="s" />
            {foot.text}
          </div>
        )}
      </div>
    </div>
  );
}
