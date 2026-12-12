// Cuántas hay, al pie de una lista de la 1.5 (v15-components.md § 4.8 y § 5, I8): `div.list-foot` con la
// cuenta y su «?», de Ventas y Clientes, y con `look` la clase de las familias que lo dicen igual
// (`pl-count` de las listas, `tk-count` de Mejoras, `cn-count` de Conteo, `rc-order-foot` de Recibir). Las
// que van arriba siguen en la barra de la lista. Sus reglas son de la hoja de cada familia.
import type { ComponentChildren } from 'preact';

export type ListFootProps = {
  children: ComponentChildren;
  look?: 'list-foot' | 'pl-count' | 'tk-count' | 'cn-count' | 'rc-order-foot';
  help?: ComponentChildren;
};

export function ListFoot({ children, look = 'list-foot', help }: ListFootProps) {
  return (
    <div class={look}>
      {children}
      {help}
    </div>
  );
}
