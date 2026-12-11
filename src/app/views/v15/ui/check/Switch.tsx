// La llave de la 1.5 (maqueta, v15.css y phone.css «.switch»; block.css; v15-components.md § 4.6). Con
// acción es `button.switch[role=switch]`, apretable, con su nombre y su letra con Alt; sin acción es el
// dibujo (`span.switch`) que va dentro de otro botón que la prende, como «Actualizar solo». Prendida,
// `is-on`. Lo que pasa al tocarla lo decide el modelo. En el celular no hay teclas (00 · R2).
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { classes } from '../classes.ts';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';

export type SwitchProps = {
  on: boolean;
  onPress?: (() => void) | undefined;
  label?: string | undefined;
  shortcut?: Shortcut | undefined;
  disabled?: boolean;
};

export function Switch(props: SwitchProps) {
  const phone = useNarrow();
  const look = classes('switch', props.on && 'is-on');
  if (!props.onPress) return <span class={look} aria-hidden="true" />;
  return (
    <button
      type="button"
      class={look}
      role="switch"
      aria-checked={props.on}
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.onPress}
    >
      {!phone && props.shortcut && <ShortcutKey {...props.shortcut} />}
    </button>
  );
}
