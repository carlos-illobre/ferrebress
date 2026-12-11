// «Sin permiso» en el lugar de la pantalla (maqueta, common/frame.js, «Sin permiso»; Zócalo 02 · R7.7;
// frame.md § 7.7): la puerta con el candado, qué falta (su porqué en la «?»), «Ir a» la primera opción y
// «Copiar el pedido». Quién lo tiene y quién lo da, en un desplegable cerrado, si el modelo lo trae
// (solo con «Ver las personas», 02 · R9.2).
import type { NoPermission as Model } from '../../../../modules/frame/model.ts';
import { layoutTexts, noPermissionWords } from '../../../../modules/frame/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Disclosure } from '../../ui/disclosure/Disclosure.tsx';
import { Help } from '../../ui/help/Help.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import './no-permission.css';

export function NoPermission({ blocked }: { blocked: Model }) {
  return (
    <div class="card no-permission">
      <div class="door">
        <Icon name="lock" size="huge" />
      </div>
      <div class="np-body">
        <h2>{blocked.title}</h2>
        <p>
          {blocked.missing}{' '}
          <Help label={layoutTexts.why} text={blocked.why} ok={layoutTexts.understood} />
        </p>
        <div class="np-acts">
          {blocked.goTo && (
            <Button doing={noPermissionWords.going} primary onPress={blocked.goTo.go}>
              {blocked.goTo.label}
            </Button>
          )}
          <Button doing={noPermissionWords.copying} icon="copy" onPress={blocked.copy}>
            {noPermissionWords.copy}
          </Button>
        </div>
        {blocked.who && (
          <div class="np-who">
            <Disclosure summary={blocked.who.summary}>
              <dl class="who">
                {blocked.who.rows.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </Disclosure>
          </div>
        )}
      </div>
    </div>
  );
}
