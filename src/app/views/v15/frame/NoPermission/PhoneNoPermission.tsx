// «Sin permiso» en el celular (v15-components.md § 4.5; maqueta, phone-frame.js `noPermission`; 02 · R7.7):
// la misma puerta que la computadora, en una columna: qué falta (su porqué en la «?»), «Ir a» la primera
// opción y «Copiar el pedido», a lo ancho, y quién lo tiene y quién lo da, en un desplegable cerrado, si
// el modelo lo trae (solo con «Ver las personas», 02 · R9.2). El desplegable lleva la clase de la maqueta
// (`np-who`) en el `details`, que `Disclosure` todavía no recibe.
import type { NoPermission as Model } from '../../../../modules/frame/model.ts';
import { layoutTexts, noPermissionWords } from '../../../../modules/frame/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { HelpQ } from '../../ui/help/HelpQ.tsx';
import { addShapes, Icon } from '../../ui/icon/Icon.tsx';
import { phoneShapes } from '../../ui/icon/phone-shapes.tsx';

addShapes({ 'clipboard-copy': phoneShapes['clipboard-copy'] });

const flat = { margin: 0 };

function Who({ who }: { who: NonNullable<Model['who']> }) {
  return (
    <details class="disclosure np-who">
      <summary>{who.summary}</summary>
      <div class="disclosure-body">
        <dl class="who">
          {who.rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd style={flat}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}

export function PhoneNoPermission({ blocked }: { blocked: Model }) {
  return (
    <div class="card no-permission fade-in">
      <div class="door">
        <Icon name="lock" size="xl" />
      </div>
      <h2 class="t-section" style={flat}>
        {blocked.title}
      </h2>
      <p class="t-body" style={flat}>
        {blocked.missing}{' '}
        <HelpQ label={layoutTexts.why} body={blocked.why} ok={layoutTexts.understood} />
      </p>
      {blocked.goTo && (
        <Button doing={noPermissionWords.going} look="primary" block onPress={blocked.goTo.go}>
          {blocked.goTo.label}
        </Button>
      )}
      <Button
        doing={noPermissionWords.copying}
        icon="clipboard-copy"
        iconSize="s"
        block
        onPress={blocked.copy}
      >
        {noPermissionWords.copy}
      </Button>
      {blocked.who && <Who who={blocked.who} />}
    </div>
  );
}
