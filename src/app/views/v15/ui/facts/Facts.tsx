// Rótulo y valor de la 1.5 (maqueta, v15.css y phone.css «.facts»; v15-components.md § 4.7): `dl.facts`
// con cada `dt` y su `dd`, el rótulo a la izquierda y el valor a la derecha. En «Sin permiso» es `dl.who`,
// con cada par en su `div` (`look="who"`). Lo que muestra datos personales lleva la marca de lo privado
// (ADR-019, contrato 2).
import type { ComponentChildren } from 'preact';
import { privateProps } from '../../../../platform/view/private.ts';
import { classes } from '../classes.ts';

export type Fact = readonly [label: string, value: ComponentChildren];

export type FactsProps = {
  rows: readonly Fact[];
  look?: 'who';
  privateData?: boolean;
  // Lo que la maqueta le suma en una pantalla (`stacked`, `changes`).
  className?: string | undefined;
};

export function Facts({ rows, look, privateData, className }: FactsProps) {
  const pairs = rows.map(([label, value]) =>
    look ? (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ) : (
      [<dt key={`${label}:t`}>{label}</dt>, <dd key={`${label}:d`}>{value}</dd>]
    ),
  );
  return (
    <dl class={classes(look ?? 'facts', className)} {...(privateData && privateProps())}>
      {pairs}
    </dl>
  );
}
