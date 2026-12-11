// La maqueta de la 1.5 en el servidor de desarrollo, para la página de muestra (diseño de los componentes,
// § 8): lo de /__mockup/… sale tal cual de su carpeta. Vite no la sirve él mismo porque transforma lo que
// sirve (el HTML no lo deja pasar y cada hoja la vuelve JS), y la maqueta tiene que verse como es. Nada
// sale de la carpeta: `..` o `%2e%2e` no llegan a otro archivo.
import { existsSync, readFileSync, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join, relative } from 'node:path';

export const mockupPrefix = '/__mockup/';

const types: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

// El archivo de la maqueta que se pide, o nada si no es un archivo de su carpeta.
function fileOf(folder: string, path: string): string | undefined {
  const file = join(folder, decodeURIComponent(path));
  const inside = !relative(folder, file).startsWith('..');
  return inside && existsSync(file) && statSync(file).isFile() ? file : undefined;
}

export function serveMockup(folder: string) {
  return (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    const [path] = String(request.url).split('?') as [string];
    if (!path.startsWith(mockupPrefix)) return next();
    const file = fileOf(folder, path.slice(mockupPrefix.length));
    response.statusCode = file ? 200 : 404;
    if (file)
      response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    response.setHeader('Cache-Control', 'no-store');
    response.end(file && readFileSync(file));
  };
}
