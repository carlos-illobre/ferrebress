// Lo que la vista de los atajos pone en otras pantallas (arquitectura, «Los registros»): la sección
// «Atajos de teclado» de Configuración. Se registra al importarse la 1.5; su código se baja recién al
// abrirla (Section.tsx).
import { registerShortcutsSection } from '../../../modules/keyboard-shortcuts/model.ts';
import { Section } from './Section.tsx';

registerShortcutsSection(Section);
