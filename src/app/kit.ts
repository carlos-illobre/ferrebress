// Abre la página del kit de la 1.5 con lo que pide la dirección: la paleta (`palette`, sin ella
// Lavanda), el modo (`theme`), el ojo cerrado (`eye=hidden`), las animaciones apagadas (`motion=off`) y
// lo que se abre encima (`layer`). En el servidor de desarrollo es la página de muestra de la biblioteca,
// con la maqueta al lado (diseño de los componentes, § 8); armada, es la página de prueba del kit que
// miden las pruebas de captura (frame.md § 7.10), sin nada de la maqueta. La aplicación no la usa.
// Primero, lo que lo genérico recibe del armado: el marco del celular de la página de muestra lee el modelo
// del marco, que lo necesita al cargarse (assembly.md § 6).
import './assembly/provide.ts';
import { h, render } from 'preact';
import { KitPage } from './views/v15/kit/KitPage.tsx';
import type { KitLayer } from './views/v15/kit/layers.tsx';
import type { Look } from './views/v15/kit/showcase/Showcase.tsx';

const asked = new URLSearchParams(location.search);
const root = document.documentElement;
for (const name of ['palette', 'theme', 'eye', 'motion']) {
  const value = asked.get(name);
  if (value) root.dataset[name] = value;
}
const app = document.getElementById('app') as HTMLElement;

if (import.meta.env.DEV) {
  // Se baja aparte y solo acá: así el armado no la trae.
  const { Showcase } = await import('./views/v15/kit/showcase/Showcase.tsx');
  const look = {
    theme: root.dataset.theme ?? 'light',
    palette: root.dataset.palette ?? 'lavender',
  };
  const onLook = (chosen: Look) => Object.assign(root.dataset, chosen);
  render(h(Showcase, { mockup: import.meta.env.VITE_MOCKUP, look: look as Look, onLook }), app);
} else {
  const layer = (asked.get('layer') ?? undefined) as KitLayer | undefined;
  render(h(KitPage, { layer }), app);
}
