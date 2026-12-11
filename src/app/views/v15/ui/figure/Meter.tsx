// La barra que se llena (maqueta, v15.css «.meter»): `part` es la parte llena, de 0 a 1, que el modelo ya
// calculó. `inline`, la de un renglón (`span`), con su tono.
export type MeterProps = {
  part: number;
  tone?: 'success' | 'urgent' | 'error';
  inline?: boolean;
};

export function Meter({ part, tone, inline }: MeterProps) {
  const fill = <b style={{ width: `${Math.round(part * 100)}%` }} />;
  const classes = tone ? `meter ${tone}` : 'meter';
  return inline ? (
    <span class={classes} aria-hidden="true">
      {fill}
    </span>
  ) : (
    <div class={classes} aria-hidden="true">
      {fill}
    </div>
  );
}
