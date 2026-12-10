// Lo de «Otras cosas» que además se ve a la vista (Zócalo 00 · R2.14): una acción principal, como botón
// menos destacado que la acción principal de la pantalla; un filtro de un toque, como interruptor. Los
// dos hacen lo mismo que su opción del «…», porque son la misma acción del modelo.
import type { NamedActionGroup } from './action.ts';
import './dots.css';

export function DotsShown({ groups }: { groups: readonly NamedActionGroup[] }) {
  return (
    <>
      {groups
        .flatMap((group) => group.actions)
        .filter((action) => action.alsoShown)
        .map((action) =>
          action.on === undefined ? (
            <button
              key={action.id}
              type="button"
              class="shown-action"
              disabled={action.disabled}
              onClick={action.run}
            >
              {action.label}
            </button>
          ) : (
            <button
              key={action.id}
              type="button"
              class="shown-filter"
              role="switch"
              aria-checked={action.on}
              disabled={action.disabled}
              onClick={action.run}
            >
              <span class="shown-switch" aria-hidden="true" />
              {action.label}
            </button>
          ),
        )}
    </>
  );
}
