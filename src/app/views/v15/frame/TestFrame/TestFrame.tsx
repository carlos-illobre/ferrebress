// El ambiente de pruebas (maqueta, common/frame.js «applyEnv»; 00 · R10.1; v15-components.md § 4.4): la
// cinta de obra amarilla y negra alrededor de toda la pantalla (`div.test-frame`) y el cartel arriba, iguales
// en claro y en oscuro (R10.2, E76). El cartel no se esconde del lector: quien no ve la pantalla también
// se entera. En producción no está (E52): lo pone el marco solo en el ambiente de pruebas.
export function TestFrame({ text }: { text: string }) {
  return (
    <div class="test-frame" data-test-tape="">
      <span role="note">{text}</span>
    </div>
  );
}
