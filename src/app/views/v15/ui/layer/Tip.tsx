// El globo con el nombre de un botón del menú minimizado (v15-components.md § 4.3, `div.tip`): se
// muestra al lado del botón (`at`, en píxeles de la ventana) mientras el mouse o la marca están encima. Va
// en `LayerRoot`; qué nombre y dónde lo dice el marco.
export type TipProps = { text: string | undefined; at?: { left: number; top: number } | undefined };

export function Tip({ text, at }: TipProps) {
  return (
    <div
      class={text ? 'tip is-in' : 'tip'}
      style={at && { left: `${at.left}px`, top: `${at.top}px` }}
      aria-hidden="true"
    >
      {text}
    </div>
  );
}
