// Los pasos numerados de un proceso (v15-components.md § 4.9 y § 5, I9): la forma del kit del celular
// (phone.css «La barra de pasos», `FB.steps`) en todas las pantallas, también en la computadora:
// `div.steps > span.st > b` con el número en círculo y el nombre, los hechos con `done`, el de ahora con
// `on` (y `aria-current`), y una raya (`span.sep`) entre uno y otro. En qué paso va lo dice el modelo.
export type StepsProps = {
  steps: readonly string[];
  // El de ahora, desde 0.
  at: number;
};

const state = (index: number, at: number) => {
  if (index === at) return 'st on';
  return index < at ? 'st done' : 'st';
};

export function Steps({ steps, at }: StepsProps) {
  return (
    <div class="steps">
      {steps.flatMap((step, index) => [
        index > 0 && <span class="sep" key={`sep-${step}`} />,
        <span class={state(index, at)} aria-current={index === at ? 'step' : undefined} key={step}>
          <b>{index + 1}</b>
          {step}
        </span>,
      ])}
    </div>
  );
}
