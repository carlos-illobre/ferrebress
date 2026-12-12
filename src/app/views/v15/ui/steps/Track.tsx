// Los pasos en segmentos que se llenan (v15-components.md § 4.9), con los dos dibujos de la maqueta. El
// del kit (phone.css, `FB.track`; `receive-goods`): un solo botón (`button.track`) que abre los pasos, con
// un `span.seg` por paso y su relleno (`b`), lleno en los hechos y a medias en el de ahora. El de
// `manual`: `div.track` con un botón por paso (`button.seg`, `done` y `on`) que lleva a ese paso; sus
// reglas son de la hoja de esa pantalla. En qué paso va y adónde lleva lo decide el modelo.
type Common = {
  count: number;
  // El de ahora, desde 0.
  at: number;
};

export type TrackProps = Common &
  (
    | { label: string; onPress: () => void }
    | { stepLabel: (index: number) => string; onStep: (index: number) => void }
  );

const fill = (index: number, at: number) => {
  if (index === at) return 0.5;
  return index < at ? 1 : 0;
};

const segState = (index: number, at: number) => {
  if (index === at) return 'seg on';
  return index < at ? 'seg done' : 'seg';
};

export function Track(props: TrackProps) {
  const steps = Array.from({ length: props.count }, (_, index) => index);
  if ('onPress' in props)
    return (
      <button type="button" class="track" aria-label={props.label} onClick={props.onPress}>
        {steps.map((index) => (
          <span class="seg" key={index}>
            <b style={{ transform: `scaleX(${fill(index, props.at)})` }} />
          </span>
        ))}
      </button>
    );
  return (
    <div class="track">
      {steps.map((index) => (
        <button
          type="button"
          class={segState(index, props.at)}
          key={index}
          aria-label={props.stepLabel(index)}
          onClick={() => props.onStep(index)}
        />
      ))}
    </div>
  );
}
