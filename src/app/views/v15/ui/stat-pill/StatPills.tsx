// Las pastillas con número que filtran (Zócalo 00 · R3.7): el modelo da cada filtro con su número y su
// tono; la pastilla que vale 0 no se dibuja, salvo la elegida, que se sigue viendo hasta que se la
// suelte. Tocar una avisa cuál; elegir o soltar lo decide el modelo.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';
import './stat-pill.css';

export type StatFilter = {
  id: string;
  label: string;
  count: number;
  tone?: 'urgent' | 'error' | 'success';
  icon?: IconName;
};

export type StatPillsProps = {
  label: string;
  filters: readonly StatFilter[];
  selected?: string | undefined;
  onPick: (id: string) => void;
};

export function StatPills({ label, filters, selected, onPick }: StatPillsProps) {
  const shown = filters.filter((filter) => filter.count > 0 || filter.id === selected);
  return (
    <fieldset class="stat-pills" aria-label={label}>
      {shown.map((filter) => (
        <button
          key={filter.id}
          type="button"
          class={`stat-pill ${filter.tone ?? ''}`.trim()}
          aria-pressed={filter.id === selected}
          onClick={() => onPick(filter.id)}
        >
          {filter.icon && <Icon name={filter.icon} size="small" />}
          {filter.label}
          <b class="n">{filter.count}</b>
        </button>
      ))}
    </fieldset>
  );
}
