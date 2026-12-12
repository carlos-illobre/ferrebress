// La tarjeta de «Sin permiso» (maqueta, v15.css «.no-permission»; v15-components.md § 4.4): solo dibuja;
// el pedido y las palabras del marco le llegan por props, así la muestra la dibuja sin el modelo del
// marco. La pone `NoPermission`.
import type { NoPermission as Model } from '../../../../modules/frame/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Disclosure } from '../../ui/disclosure/Disclosure.tsx';
import { HelpQ } from '../../ui/help/HelpQ.tsx';
import { addShapes, Icon } from '../../ui/icon/Icon.tsx';
import { phoneShapes } from '../../ui/icon/phone-shapes.tsx';
import './no-permission.css';

addShapes({ 'clipboard-copy': phoneShapes['clipboard-copy'] });

function Who({ who }: { who: NonNullable<Model['who']> }) {
  return (
    <Disclosure summary={who.summary} className="np-who">
      <dl class="who">
        {who.rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd style="margin:0">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Disclosure>
  );
}

// Lo que dice el marco alrededor del pedido: el «?», su botón y los de la tarjeta.
export type NoPermissionWords = {
  why: string;
  understood: string;
  going: string;
  copying: string;
  copy: string;
};

export function NoPermissionCard({ blocked, words }: { blocked: Model; words: NoPermissionWords }) {
  return (
    <div class="card no-permission fade-in">
      <div class="door">
        <Icon name="lock" size="xl" />
      </div>
      <div class="np-body">
        <h2 class="t-section">{blocked.title}</h2>
        <p class="t-body" style="margin:0">
          {blocked.missing} <HelpQ label={words.why} body={blocked.why} ok={words.understood} />
        </p>
        <div class="np-acts">
          {blocked.goTo && (
            <Button doing={words.going} look="primary" onPress={blocked.goTo.go}>
              {blocked.goTo.label}
            </Button>
          )}
          <Button doing={words.copying} icon="clipboard-copy" onPress={blocked.copy}>
            {words.copy}
          </Button>
        </div>
        {blocked.who && <Who who={blocked.who} />}
      </div>
    </div>
  );
}
