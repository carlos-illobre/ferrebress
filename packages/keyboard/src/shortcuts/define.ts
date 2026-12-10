// Cómo declara una pantalla sus atajos: cada comando tiene lo que hace sobre el modelo de la pantalla y
// el nombre de la acción, el mismo texto de su botón, para la lista de los atajos. No dice ninguna
// tecla: las pone el mapa de teclas. Un comando que en ese momento no se puede usar (el botón no está,
// o está apagado) devuelve false, y la tecla sigue de largo. La pantalla «app» declara los que valen en
// toda la aplicación.
export type Command<M> = (model: M) => unknown;
export type Action<M> = { run: Command<M>; name: string };

export type ScreenShortcuts = {
  screen: string;
  commands: Record<string, Command<never>>;
  names: Record<string, string>;
  // 'screen': las flechas y Alt + ↑ ↓ son de la pantalla (un dibujo que se recorre), no de la lista.
  arrows?: 'screen';
};

export function defineShortcuts<M>(
  screen: string,
  actions: Record<string, Action<M>>,
  options: { arrows?: 'screen' } = {},
): ScreenShortcuts {
  const entries = Object.entries(actions);
  return {
    screen,
    commands: Object.fromEntries(entries.map(([id, { run }]) => [id, run as Command<never>])),
    names: Object.fromEntries(entries.map(([id, { name }]) => [id, name])),
    ...options,
  };
}
