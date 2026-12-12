// La tabla de la computadora de la 1.5 (maqueta, v15.css «Tabla», block.css y las hojas de familia;
// v15-components.md § 4.8): `div.table-wrap > table.table` con la forma de su familia (`dense`,
// `compact`, `tight`), los títulos en `thead`, un `tr[data-row]` por renglón y, a veces, el pie. La
// columna de un número va a la derecha con `r`, en el título y en cada celda (I12). Lo que se abre al
// tocar un renglón es la acción del modelo; el renglón lleva `data-mark`, así la capa de la navegación lo
// recorre con las flechas, lo marca (`.marked`) y Enter hace lo mismo que el toque (ADR-019). En el
// celular no hay tablas: es una `PhoneList`.
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';

export type TableColumn = {
  label: ComponentChildren;
  // Un número: a la derecha.
  end?: boolean;
  // Lo que la maqueta le suma a la columna (`min`, `num`).
  className?: string;
};

export type TableRow = {
  id: string;
  cells: readonly ComponentChildren[];
  onOpen?: (() => void) | undefined;
  selected?: boolean;
  // Los estados de la familia (`is-dim`, `muted`, `tone-red`, `tone-amber`, `is-new`).
  className?: string | undefined;
};

export type TableProps = {
  // El nombre de la tabla para el lector de pantalla.
  label: string;
  columns: readonly TableColumn[];
  rows: readonly TableRow[];
  look?: 'dense' | 'compact' | 'tight';
  // Los renglones del pie, ya armados.
  foot?: ComponentChildren;
  // Lo que la maqueta le suma en una pantalla (a la tabla y a su caja).
  className?: string | undefined;
  wrapClassName?: string | undefined;
};

const cellClass = (column: TableColumn | undefined) =>
  classes(column?.end && 'r', column?.className) || undefined;

function Row({ row, columns }: { row: TableRow; columns: readonly TableColumn[] }) {
  return (
    <tr
      class={classes(row.selected && 'is-selected', row.className) || undefined}
      aria-selected={row.selected}
      data-row=""
      data-mark={row.onOpen ? '' : undefined}
      onClick={row.onOpen}
    >
      {row.cells.map((cell, index) => (
        <td key={index} class={cellClass(columns[index])}>
          {cell}
        </td>
      ))}
    </tr>
  );
}

export function Table({ label, columns, rows, look, foot, className, wrapClassName }: TableProps) {
  return (
    <div class={classes('table-wrap', wrapClassName)}>
      <table class={classes('table', look, className)} aria-label={label}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} class={cellClass(column)}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <Row key={row.id} row={row} columns={columns} />
          ))}
        </tbody>
        {foot && <tfoot>{foot}</tfoot>}
      </table>
    </div>
  );
}
