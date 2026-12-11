// Abre la página de prueba del kit de la 1.5 (frame.md § 7.10) con lo que pide la dirección: la paleta
// (`palette`, sin ella Lavanda), el modo (`theme`), el ojo cerrado (`eye=hidden`), las animaciones
// apagadas (`motion=off`) y lo que se abre encima (`layer`). Las pruebas de captura la abren así con cada combinación; la aplicación no la usa.
import { h, render } from 'preact';
import { KitPage } from './views/v15/kit/KitPage.tsx';
import type { KitLayer } from './views/v15/kit/layers.tsx';

const asked = new URLSearchParams(location.search);
const root = document.documentElement;
for (const name of ['palette', 'theme', 'eye', 'motion']) {
  const value = asked.get(name);
  if (value) root.dataset[name] = value;
}
const layer = (asked.get('layer') ?? undefined) as KitLayer | undefined;
render(h(KitPage, { layer }), document.getElementById('app') as HTMLElement);
