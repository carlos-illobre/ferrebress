// El ambiente de pruebas (Zócalo 00 · R10; maqueta, v15.css y phone.css «.test-frame»): el marco magenta fijo
// alrededor de toda la pantalla y el cartel arriba, iguales en claro y en oscuro (E76). En producción no
// está (E52): lo pone el marco solo con `testing`.
import { layoutTexts } from '../../../../modules/frame/model.ts';
import './test-ribbon.css';

export function TestRibbon() {
  return (
    <div class="test-frame" aria-hidden="true">
      <span>{layoutTexts.testing}</span>
    </div>
  );
}
