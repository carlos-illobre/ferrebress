// El logo del menú, la F de cintas (00 · R13.2; frame.md § 7.11): agrandado, la F con el nombre; con el
// menú minimizado, el isotipo. Cada uno en su versión para fondo claro y oscuro, que elige el modo con
// CSS. Sus colores son los de la marca, fijos: no son variables de la paleta (E127).
import { product } from '@ferrebress/shared/contracts/product';
import { brandColors, ribbons, screw, wordmark } from './shapes.ts';
import './brand.css';

// Las medidas de la maqueta: el logo, 40 px de alto con su proporción; el isotipo, 34.
export const versions = [
  { class: 'logo logo-light', ink: brandColors.green, named: true, width: 112, height: 40 },
  { class: 'logo logo-dark', ink: brandColors.cream, named: true, width: 112, height: 40 },
  { class: 'iso iso-light', ink: brandColors.green, named: false, width: 34, height: 34 },
  { class: 'iso iso-dark', ink: brandColors.cream, named: false, width: 34, height: 34 },
];

function Mark({ version }: { version: (typeof versions)[number] }) {
  return (
    <svg
      class={version.class}
      viewBox={version.named ? '94 376 641.2 228' : '50 376 228 228'}
      width={version.width}
      height={version.height}
      role="img"
      aria-label={product.name}
    >
      <g fill={version.ink}>
        {ribbons.map((d) => (
          <path key={d} d={d} />
        ))}
        {version.named && <path d={wordmark} />}
      </g>
      <g
        fill={brandColors.orange}
        stroke={brandColors.orange}
        stroke-width="2.4"
        stroke-linejoin="round"
      >
        {screw.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <>
      {versions.map((version) => (
        <Mark key={version.class} version={version} />
      ))}
    </>
  );
}
