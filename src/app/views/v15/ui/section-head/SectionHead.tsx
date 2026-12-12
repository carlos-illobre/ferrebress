// El título de un grupo de la 1.5 (v15-components.md § 4.7 y § 5, I7): la maqueta titula un grupo de cuatro
// maneras, cada una con su tamaño y su peso, y este componente las dibuja con `look`: `group`
// (`div.group-head`, chico y en mayúsculas, del kit), `section` (`div.section-title`, del celular y de
// Negocio), `sec` (`div.sec-title`, de Ventas y Clientes) y `card` (el `h3` de la cabecera de una
// tarjeta, en Caja). Lo de la derecha (`end`) va después de un `span.spacer`, o con el título en un
// `span.grow` en `sec`, como en la maqueta. Es un título para el lector de pantalla: el `div` lleva el
// rol, porque un `h3` le sumaría el margen del navegador donde la maqueta no lo pone.
import type { ComponentChildren } from 'preact';

export type SectionLook = 'group' | 'section' | 'sec' | 'card';

export type SectionHeadProps = {
  look: SectionLook;
  children: ComponentChildren;
  // La «?» que va pegada al título.
  help?: ComponentChildren;
  end?: ComponentChildren;
  level?: 2 | 3 | 4;
};

const classOf = { group: 'group-head', section: 'section-title', sec: 'sec-title' } as const;

function Inside({ look, children, help, end }: SectionHeadProps) {
  if (end === undefined)
    return (
      <>
        {children}
        {help}
      </>
    );
  if (look === 'sec')
    return (
      <>
        <span class="grow">
          {children}
          {help}
        </span>
        {end}
      </>
    );
  return (
    <>
      {children}
      {help}
      <span class="spacer" />
      {end}
    </>
  );
}

export function SectionHead(props: SectionHeadProps) {
  const level = props.level ?? 3;
  if (props.look === 'card') {
    const Tag = `h${level}` as const;
    return (
      <Tag>
        <Inside {...props} />
      </Tag>
    );
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: la maqueta lo dibuja con un div (ver arriba).
    <div class={classOf[props.look]} role="heading" aria-level={level}>
      <Inside {...props} />
    </div>
  );
}
