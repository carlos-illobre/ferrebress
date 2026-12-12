// El menú de abajo del celular (v15-components.md § 4.5; maqueta, phone-frame.js `buildFrame`): una
// `button.nav-part` por parte, con su ícono en la píldora (`span.pip`) y lo que la acompaña arriba (su
// número, «Pronto» o «Sin conexión», ya elegido por el modelo), y el nombre debajo. La abierta va marcada
// (`is-active`); la que no se abre lo dice (`aria-disabled`).
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { classes } from '../../ui/classes.ts';
import { Icon } from '../../ui/icon/Icon.tsx';

export type NavMark = { kind: 'count' | 'soon' | 'off'; text: string };

export type NavPart = {
  id: string;
  name: string;
  icon: IconName;
  mark?: NavMark | undefined;
  on: boolean;
  closed?: boolean;
  onPress: () => void;
};

function Mark({ mark }: { mark: NavMark | undefined }) {
  if (!mark) return null;
  return <span class={mark.kind === 'count' ? 'count' : 'soon'}>{mark.text}</span>;
}

export function PhNav({ label, parts }: { label: string; parts: readonly NavPart[] }) {
  return (
    <nav class="ph-nav" aria-label={label}>
      {parts.map((part) => (
        <button
          key={part.id}
          type="button"
          class={classes('nav-part', part.on && 'is-active')}
          data-part-id={part.id}
          aria-current={part.on ? 'page' : undefined}
          aria-disabled={part.closed}
          onClick={part.onPress}
        >
          <span class="pip">
            <Icon name={part.icon} size="l" />
            <Mark mark={part.mark} />
          </span>
          {part.name}
        </button>
      ))}
    </nav>
  );
}
