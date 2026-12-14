// La fecha en botones juntos (R4.5; maqueta 1.5, «segmented period»): Hoy, Ayer, Esta semana, Este mes
// y Elegir, que abre el desde y el hasta. Al abrir no hay fecha (R4.2) y ninguno va elegido; tocar el
// elegido saca la fecha. En la computadora están a la vista; en el celular, en la hoja de «Fecha», que
// se cierra al elegir.
import type { Range } from '@ferrebress/shared/contracts/audit-log';
import { useState } from 'preact/hooks';
import type { Filters } from './logic.ts';
import { texts } from './texts.ts';

export type DateButton = Range | 'pick';
const ranges = ['today', 'yesterday', 'week', 'month'] as const;

export function useDateButtons(
  filters: Filters,
  filter: (change: Partial<Filters>) => void,
  closeFilter: () => void,
) {
  // local: el desde y el hasta abiertos en este dispositivo.
  const [picking, setPicking] = useState(false);
  const { dates } = filters;
  const range = dates && 'range' in dates ? dates.range : undefined;
  const done = (change: Partial<Filters>) => {
    setPicking(false);
    closeFilter();
    filter(change);
  };
  return {
    dateButtons: [
      ...ranges.map((value) => ({
        value: value as DateButton,
        label: texts.ranges[value],
        selected: !picking && range === value,
      })),
      { value: 'pick' as DateButton, label: texts.pick, selected: picking || (!!dates && !range) },
    ],
    // El desde y el hasta se ven mientras se eligen (con «Elegir» o, en la computadora, Alt + F).
    pickingDates: picking,
    chooseDates(value: DateButton) {
      if (value === 'pick') setPicking(!picking);
      else done({ dates: range === value ? undefined : { range: value } });
    },
    pickDays: (days: { from: string; until: string }) => done({ dates: days }),
  };
}
