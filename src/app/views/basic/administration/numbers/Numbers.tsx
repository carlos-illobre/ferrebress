// Los números de un panel de Administración (la entrada, las listas, las fotos): en partes con su título, cada uno
// con qué cambia y su valor de arranque. Se escriben y se guardan al salir de la caja o con Enter, como
// los márgenes.
import {
  initialOf,
  type NumberSetting,
  names,
  numberUnits,
  texts,
  thousands,
  what,
} from '../../../../modules/administration/model.ts';
import { Said, Subhead } from '../Heading.tsx';
import { locked, type PanelProps } from '../look.ts';

// Un ajuste que se escribe como un número, con qué cambia y su valor de arranque.
export function NumberField({ view, settings, name }: PanelProps & { name: NumberSetting }) {
  const now = settings[name];
  return (
    <div class="admin-list-setting">
      <label class="admin-margin">
        <span class="admin-list-name">{names[name]}</span>
        <input
          key={now}
          inputMode="numeric"
          aria-label={names[name]}
          defaultValue={thousands(now)}
          readOnly={locked(view)}
          onBlur={(event) => view.typeSetting(name, (event.target as HTMLInputElement).value)}
          data-commit=""
        />
        <span>{numberUnits[name]}</span>
      </label>
      <p class="admin-detail">{what[name].long}</p>
      <p class="admin-detail">{texts.lists.initial(initialOf(name))}</p>
      <Said note={view.said} keys={[name]} />
    </div>
  );
}

// Los números de un panel, en sus partes, cada una con su título.
export function NumberParts({
  view,
  settings,
  parts,
}: PanelProps & { parts: { title: string; keys: NumberSetting[] }[] }) {
  return (
    <>
      {parts.map((part) => (
        <section key={part.title}>
          <Subhead>{part.title}</Subhead>
          <div class="admin-two">
            {part.keys.map((name) => (
              <NumberField key={name} view={view} settings={settings} name={name} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
