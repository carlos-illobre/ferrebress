// La sección «Atajos de teclado» de Configuración (21 · R5.1; diseño de keyboard-shortcuts, § 7.5): la
// pone este módulo por el lugar `device-settings.sections`, con el permiso y solo en la computadora
// (E46), haya o no «Configuración completa», con la forma de `SettingsSection` (frame). La vista le
// pasa qué dibujar; el resto lo fija acá.
import type { ComponentType } from 'preact';
import { registerSlot } from '../frame/index.ts';
import { listTexts } from './texts.ts';

export function registerShortcutsSection(section: ComponentType): void {
  registerSlot({
    slot: 'device-settings.sections',
    id: 'keyboard-shortcuts',
    need: 'keyboard-shortcuts.use',
    title: { short: listTexts.title, long: listTexts.title },
    section,
    group: 'preferences',
    desktopOnly: true,
  });
}
