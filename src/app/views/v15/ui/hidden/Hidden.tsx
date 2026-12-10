// Un importe que la persona no tiene permiso de ver (05 · R3.1, R3.2): el servidor no lo mandó, y
// esto va en su lugar, en la misma letra. Lo usan Quién hizo qué y las anomalías; el ojo, que tapa
// lo que sí se puede ver, es otra pieza (`amount/`).
import './hidden.css';

type Props = {
  // Lo que oye quien no ve la pantalla: que está tapado y con qué permiso se ve.
  label: string;
};

export function Hidden({ label }: Props) {
  return (
    <span class="hidden-amount" role="img" aria-label={label}>
      $ •••
    </span>
  );
}
