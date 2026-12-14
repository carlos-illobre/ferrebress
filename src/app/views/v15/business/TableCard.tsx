// La tarjeta de Negocio con una tabla (14 · R9.8; v15-components.md § 4.12): el título con su «?», de dónde
// sale y, a la derecha, lo que se hace con ella («Bajar planilla»); debajo, la tabla o los renglones. Dos
// dibujos, el de cada hoja: en la computadora `section.tcard[.is-chosen] > div.tcard-head` (business.css),
// la elegida (`chosen`) es la que baja «Bajar planilla» con su letra; en el celular `section.card.bz-card >
// div.bz-card-head` (la hoja de Negocio del celular). `chart` es la del gráfico (`ChartCard`).
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { classes } from '../ui/classes.ts';

export type TableCardProps = {
  title: string;
  help?: ComponentChildren;
  // De dónde sale («Del 01/12 al 08/12 contra del 01/11 al 08/11»).
  line?: string | undefined;
  tools?: ComponentChildren;
  chosen?: boolean;
  chart?: boolean;
  children: ComponentChildren;
};

export function TableCard({ title, help, line, tools, chosen, chart, children }: TableCardProps) {
  const phone = useNarrow();
  const look = phone
    ? 'card bz-card'
    : classes('tcard', chart && 'chart-card', chosen && 'is-chosen');
  return (
    <section class={look}>
      <div class={phone ? 'bz-card-head' : 'tcard-head'}>
        <div class="titles">
          <h3>
            {title}
            {help !== undefined && [' ', help]}
          </h3>
          {line !== undefined && <p>{line}</p>}
        </div>
        {tools}
      </div>
      {children}
    </section>
  );
}
