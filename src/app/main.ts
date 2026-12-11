// Arranca la aplicación (ADR-019, ADR-020, ADR-026): lo que tiene que estar antes de dibujar, las capas
// enchufables, el armado (assembly/), la vista elegida y el service worker (platform/offline), que permite
// instalarla y abrirla sin conexión. En desarrollo no hay sw.js. Cada vista se baja aparte, así nunca se
// cargan las hojas de las dos: definen las mismas variables.

// Primero, lo que lo genérico recibe del armado: antes de que cargue cualquier módulo (assembly.md § 6).
import './assembly/provide.ts';
import { h, render } from 'preact';
import { assembleApp } from './assembly/index.ts';
import { chooseView, viewFor } from './assembly/view.ts';
import { watchAnomalies } from './modules/anomalies/index.ts';
import { watchPreferences } from './modules/device-settings/index.ts';
import { watchUploads } from './modules/price-lists/index.ts';
import { person } from './modules/sign-in/index.ts';
import { bootTheme } from './platform/appearance/theme.ts';
import { watchInstall } from './platform/install.ts';
import { watchMotion } from './platform/motion.ts';
import { watchPhotoRequest } from './platform/photo-request/photo-request.ts';
import { watchScanner } from './platform/scanner/scanner.ts';

// Antes de dibujar: el movimiento, para que nada arranque y se corte, y el aviso del navegador de que
// se puede instalar, que llega una sola vez y temprano (diseño de 04, § 4).
watchMotion();
watchPreferences();
watchInstall();
// Cuántas anomalías hay abiertas, para el menú (06 · R9.5).
watchAnomalies();
// Las listas que se suben, espejadas con el otro dispositivo (08 · R1.6).
watchUploads();
// El lector de códigos, espejado con el otro dispositivo (03 · R9).
watchScanner();
// El pedido de foto de la computadora al celular, espejado; otra persona lo cierra (03 · R10).
watchPhotoRequest(person, (who) => who?.userId);
// Las capas enchufables (ADR-020) se encuentran solas: cada carpeta con un index.ts que exporta start.
const layers = import.meta.glob<{ start: () => unknown }>('./keyboard/*/index.ts', { eager: true });
for (const layer of Object.values(layers)) layer.start();

// La vista: `?view=v15` la elige en el ambiente de pruebas (assembly/view.ts). Entrar o salir puede
// cambiar la que va: se recarga para montar la otra sin mezclar sus hojas.
chooseView(location.search);
const shown = viewFor(person.get() !== undefined);
person.subscribe((who) => {
  if (viewFor(who !== undefined) !== shown) location.reload();
});
const page = document.getElementById('app') as HTMLElement;
if (shown === 'v15') {
  // El modo antes del primer dibujo, sin parpadeo; la política de seguridad no deja un guion en la página.
  bootTheme();
  const { V15App, checkOfferedSlots } = await import('./views/v15/index.tsx');
  assembleApp({ checkSlots: checkOfferedSlots });
  render(h(V15App, null), page);
} else {
  assembleApp();
  const { App } = await import('./views/index.ts');
  render(h(App, null), page);
}

// Como módulo: el armado le comparte código con la aplicación (`import`), que un service worker
// común no puede cargar. Si no se puede registrar (un navegador que no lo permite), la aplicación
// anda igual, sin guardarse.
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/sw.js', { type: 'module' }).catch(() => undefined);
