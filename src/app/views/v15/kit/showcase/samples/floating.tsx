// Las muestras de lo que se abre con un toque en la computadora (C2): el «…», la ayuda «?» y el número
// que dice de dónde sale, con sus variantes de v15-components.md § 4.2 y § 4.3, como los abre la vitrina
// de la maqueta (common/index.html «Capas»). Cerrados: se abren tocándolos.
import type { NamedActionGroup } from '../../../ui/dots/action.ts';
import { DotsMenu } from '../../../ui/dots/DotsMenu.tsx';
import { Explain } from '../../../ui/explain/Explain.tsx';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { Icon } from '../../../ui/icon/Icon.tsx';
import { none, ok } from '../../sample.ts';
import { Stage } from './stage.tsx';

const action = (id: string, more: Partial<NamedActionGroup['actions'][number]> = {}) => ({
  id,
  label: id,
  run: none,
  ...more,
});

const groups: NamedActionGroup[] = [
  {
    title: 'Filtros',
    actions: [
      action('Solo con stock', { on: true, letter: 'S' }),
      action('Sin precio', { on: false, letter: 'P' }),
    ],
  },
  {
    title: 'Acciones',
    actions: [
      action('Bajar la planilla', { icon: 'download', letter: 'B' }),
      action('Imprimir', { letter: 'I', disabled: true }),
      action('Borrar todo', { icon: 'trash-2', letter: 'T', danger: true }),
    ],
  },
];

export function DotsSample() {
  return (
    <Stage height={360}>
      <div class="kit-showcase-row">
        <DotsMenu label="Más de esta pantalla" groups={groups} />
        <div class="card" style={{ position: 'relative', width: '240px', height: '80px' }}>
          <DotsMenu label="Más de la ficha" groups={[groups[1] as NamedActionGroup]} corner />
        </div>
        <span class="t-detail">Tocá el «…» para abrirlo.</span>
      </div>
    </Stage>
  );
}

export function HelpSample() {
  return (
    <Stage height={260}>
      <div class="kit-showcase-row">
        <span>
          Total{' '}
          <HelpQ
            label="Qué es"
            title="El total"
            body="La suma de los renglones, menos el descuento, más el redondeo."
            ok={ok}
          />
        </span>
        <span>
          Más grande{' '}
          <HelpQ
            label="Qué es"
            title="Con párrafos"
            size="lg"
            ok={ok}
            body={
              <>
                <p>Lo complementario va detrás de un «?».</p>
                <p>
                  Cerca de lo que explica, con <b>lo importante</b> en negrita.
                </p>
              </>
            }
          />
        </span>
        <span>
          Sin título <HelpQ label="Por qué" body="Lo que se le suma al costo." ok={ok} />
        </span>
        <span class="t-detail">Tocá un «?» para abrir su globo.</span>
      </div>
    </Stage>
  );
}

const calc = {
  title: 'Así se calcula',
  lines: [
    { label: 'Suma de los renglones', value: '$ 100.200' },
    { label: 'Redondeo', value: '$ 800' },
  ],
  total: { label: 'Total', value: '$ 101.000' },
};

export function ExplainSample() {
  return (
    <Stage height={260}>
      <div class="kit-showcase-row">
        <div>
          Total <Explain {...calc}>$ 101.000</Explain> (tocalo)
        </div>
        <Explain {...calc} className="t-total" note="Con el redondeo de la lista.">
          $ 101.000
        </Explain>
        <span class="t-detail">
          <Icon name="calculator" size="s" /> El número subrayado abre su cuenta.
        </span>
      </div>
    </Stage>
  );
}
