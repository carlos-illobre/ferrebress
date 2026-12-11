// La forma del registro del menú (frame.md § 7.1; arquitectura, «Los registros»): lo que la aplicación
// le da al marco por cada parte, pestaña y opción de Más. Aparte de registry.ts para que el control y
// las reglas la usen sin depender de quien guarda el menú.
import type { Need } from '@ferrebress/shared/contracts/can';
import type { ComponentType } from 'preact';
import type { IconName } from '../../../platform/view/icon-name.ts';
import type { Words } from '../../../platform/view/words.ts';

// Lo que pide una pestaña: un permiso o una condición (ADR-027), o 'session' si alcanza con haber
// entrado. Lo declara siempre, así la prueba del catálogo ve que nadie se lo olvidó.
export type TabNeed = Need<string> | 'session';

export type MenuTab = {
  // Único en toda la aplicación: lo usan el menú, la dirección y los atajos.
  id: string;
  name: Words;
  // Sin dirección, todavía no existe: «Pronto» (00 · R1.3).
  path?: string;
  need: TabNeed;
  // El prefijo de las pantallas que son de esta pestaña: de ahí sacan los atajos «Parte · Pantalla».
  screens: readonly string[];
  // El campo de la cabecera con su número; `toPart: false` no lo suma a la parte (§ 7.3).
  count?: { field: string; toPart?: boolean };
  offline: 'works' | 'needs-internet';
  // La pantalla, que se baja recién al abrirla (platform/lazy.ts).
  lazy: () => Promise<ComponentType>;
};

export type MenuPart = {
  id: string;
  name: Words;
  icon: IconName;
  // En el celular, su primera pestaña va al lado de la primera de esta parte (00 · R1.1).
  pinnedBeside?: string;
  // Su letra sola en el menú, para el teclado (21 · R2.7); sin ella, la elige el marco de su nombre.
  letter?: string;
  tabs: readonly MenuTab[];
};

export type MoreOption = MenuPart & {
  detail: Words;
  tone: 'urgent' | 'neutral';
  // Se abre encima de lo demás (el manual): no cuenta como la primera opción (00 · R1.4).
  over?: boolean;
};

export type Menu = { parts: readonly MenuPart[]; more: readonly MoreOption[] };
