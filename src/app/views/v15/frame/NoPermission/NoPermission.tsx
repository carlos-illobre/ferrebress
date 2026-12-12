// «Sin permiso» en el lugar de la pantalla (maqueta, common/frame.js «Sin permiso»; 02 · R7.7;
// v15-components.md § 4.4; frame.md § 7.7): la puerta con el candado, qué falta (su porqué en la «?»), «Ir
// a» la primera opción y «Copiar el pedido». Quién lo tiene y quién lo da, en un desplegable cerrado, si el
// modelo lo trae (solo con «Ver las personas», 02 · R9.2). En la computadora dibuja `NoPermissionCard` con
// las palabras del marco; en el celular, su dibujo (`PhoneNoPermission`).
import type { NoPermission as Model } from '../../../../modules/frame/model.ts';
import { layoutTexts, noPermissionWords } from '../../../../modules/frame/model.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { NoPermissionCard } from './NoPermissionCard.tsx';
import { PhoneNoPermission } from './PhoneNoPermission.tsx';

const words = {
  why: layoutTexts.why,
  understood: layoutTexts.understood,
  going: noPermissionWords.going,
  copying: noPermissionWords.copying,
  copy: noPermissionWords.copy,
};

export function NoPermission({ blocked }: { blocked: Model }) {
  if (useNarrow()) return <PhoneNoPermission blocked={blocked} />;
  return <NoPermissionCard blocked={blocked} words={words} />;
}
