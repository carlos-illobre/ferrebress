// La luz (maqueta, v15.css «.dot»): un punto de color; `live` late, como lo que está en vivo. Lo que
// significa lo dice el texto de al lado.
export type DotTone = 'success' | 'urgent' | 'error' | 'off';

export function Dot({ tone, live }: { tone?: DotTone; live?: boolean }) {
  const classes = ['dot', tone, live && 'live'].filter(Boolean).join(' ');
  return <span class={classes} aria-hidden="true" />;
}
