// La página de prueba del kit de la 1.5 (frame.md § 7.10, tarea 9): todas las piezas con datos de
// muestra, los cuatro medios de pago junto a la acción principal, las señales (bien, aviso, mal) y los
// textos sobre cada fondo. Las pruebas de captura la abren con cada paleta y cada modo: miden el
// contraste y la distancia entre los colores con significado (00 · R11.10; Zócalo 00 · R11.10, R11.11)
// y sacan la captura de cada pieza (T172). No es parte de la aplicación: solo la arma el servidor de
// las capturas. Lo que se abre encima va solo, con `layer`.
import { type KitLayer, layers } from './layers.tsx';
import { AmountsPart, ChargePart, GroundsPart, SignalsPart } from './money-parts.tsx';
import {
  ButtonsPart,
  ChoicesPart,
  HelpPart,
  IconsPart,
  RowsPart,
  SearchPart,
  WaitsPart,
} from './piece-parts.tsx';
import '../styles/index.css';
import './kit.css';

const parts = [
  ChargePart,
  SignalsPart,
  GroundsPart,
  ButtonsPart,
  HelpPart,
  ChoicesPart,
  RowsPart,
  SearchPart,
  AmountsPart,
  WaitsPart,
  IconsPart,
];

export function KitPage({ layer }: { layer?: KitLayer | undefined }) {
  return (
    <main class="kit" aria-label="El kit de la 1.5">
      {parts.map((Piece) => (
        <Piece key={Piece.name} />
      ))}
      {layer && layers[layer]()}
    </main>
  );
}
