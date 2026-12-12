// «Elegí», el `select` del celular (v15-components.md § 4.3; maqueta, phone-frame.js `FB.choose`): un
// menú de acciones con una opción por valor y la de ahora marcada con «Ahora». Elegir otra cierra la hoja y
// avisa cuál; elegir la de ahora solo cierra. Lo abre el botón «elegí» (`PickButton`).
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Pill } from '../pill/Pill.tsx';
import { MenuSheet } from './MenuSheet.tsx';

export type ChooseOption = {
  value: string;
  label: string;
  small?: string | undefined;
  icon?: IconName | undefined;
};

export type ChooseProps = {
  title: string;
  subtitle?: string | undefined;
  icon?: IconName | undefined;
  options: readonly ChooseOption[];
  current: string | undefined;
  // Lo que dice la de ahora («Ahora»).
  currentLabel: string;
  onPick: (value: string) => void;
  onClose: () => void;
};

export function Choose({ options, current, currentLabel, onPick, ...sheet }: ChooseProps) {
  const items = options.map((option) => {
    const now = option.value === current;
    return {
      ...option,
      end: now && <Pill tone="pine">{currentLabel}</Pill>,
      run: () => {
        if (!now) onPick(option.value);
      },
    };
  });
  return <MenuSheet {...sheet} items={items} />;
}
