// Los pasos en segmentos que se llenan (v15-components.md § 4.9): un botón por paso, en todas las pantallas
// (la forma de `manual`, también en Recibir mercadería): `div.track[role=group]` con un `button.seg` por paso,
// lleno en los hechos (`done`) y en el de ahora (`on`), que lleva a ese paso. Sus reglas son las de
// `manual.css`, en `track.css`. En qué paso va, cómo se llama cada uno y adónde lleva lo decide el modelo.
import './track.css';

export type TrackProps = {
  count: number;
  // El de ahora, desde 0.
  at: number;
  // El nombre de la fila («Pasos») y el de cada paso («Paso 2: Cuánto llegó»).
  label: string;
  stepLabel: (index: number) => string;
  onStep: (index: number) => void;
};

const segState = (index: number, at: number) => {
  if (index === at) return 'seg on';
  return index < at ? 'seg done' : 'seg';
};

export function Track(props: TrackProps) {
  const steps = Array.from({ length: props.count }, (_, index) => index);
  return (
    // biome-ignore lint/a11y/useSemanticElements: la maqueta lo dibuja con un div (`manual`).
    <div class="track" role="group" aria-label={props.label}>
      {steps.map((index) => (
        <button
          type="button"
          class={segState(index, props.at)}
          key={index}
          aria-label={props.stepLabel(index)}
          aria-current={index === props.at ? 'step' : undefined}
          onClick={() => props.onStep(index)}
        />
      ))}
    </div>
  );
}
