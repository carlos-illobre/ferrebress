// La cabecera de la página de un detalle en el celular (maqueta, sc.css «.dh»; v15-components.md § 4.12, la
// familia de Ventas y Clientes): qué es arriba, chico (`div.kicker`); después quién, con su teléfono o
// quién lo cobró (`div.dh-who`), y a la derecha el importe (`div.amount.num`) o una pastilla; abajo, las
// pastillas y una línea apagada. Lo que no es de una persona (un producto) lleva su nombre grande en un
// `h2`, sin la fila de arriba. Los textos los da el modelo.
import type { ComponentChildren } from 'preact';

export type DetailHeadProps = {
  kicker: ComponentChildren;
  title: ComponentChildren;
  // Lo de abajo de quién: el teléfono, quién lo cobró.
  subtitle?: ComponentChildren;
  amount?: ComponentChildren;
  // Lo de la derecha que no es un importe (una pastilla).
  end?: ComponentChildren;
  pills?: ComponentChildren;
  detail?: ComponentChildren;
  // El nombre grande, sin quién: un producto.
  big?: boolean | undefined;
};

function Who(props: DetailHeadProps) {
  if (props.big) return <h2>{props.title}</h2>;
  return (
    <div class="top">
      <div class="grow">
        <div class="dh-who">
          <span class="t-row">{props.title}</span>
          {props.subtitle !== undefined && <span class="t-detail">{props.subtitle}</span>}
        </div>
      </div>
      {props.amount !== undefined && <div class="amount num">{props.amount}</div>}
      {props.end}
    </div>
  );
}

export function DetailHead(props: DetailHeadProps) {
  return (
    <div class="dh">
      <div class="kicker">{props.kicker}</div>
      <Who {...props} />
      {props.pills !== undefined && <div class="pills">{props.pills}</div>}
      {props.detail !== undefined && <div class="t-detail">{props.detail}</div>}
    </div>
  );
}
