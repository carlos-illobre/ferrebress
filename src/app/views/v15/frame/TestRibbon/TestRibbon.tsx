// El ambiente de pruebas (Zócalo 00 · R10.1): una cinta de obra amarilla y negra fija alrededor de toda la
// pantalla y el cartel «Ambiente de prueba · nada de esto es real» arriba, iguales en claro y en oscuro y
// sea cual sea el diseño (R10.2, E76). El cartel no se esconde del lector: quien no ve la pantalla también
// se entera. En producción no está (E52): lo pone el marco solo con `testing`.
import { layoutTexts } from '../../../../modules/frame/model.ts';
import './test-ribbon.css';

export function TestRibbon() {
  return (
    <div class="test-frame">
      <div class="test-tape" data-test-tape="" />
      <p class="test-sign" role="note">
        {layoutTexts.testing}
      </p>
    </div>
  );
}
