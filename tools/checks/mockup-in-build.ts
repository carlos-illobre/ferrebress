// La aplicación armada no trae la maqueta ni la página de muestra (ADR-034; diseño de los componentes,
// § 8): la página de muestra pone la maqueta al lado solo en el servidor de desarrollo, y `src/` no
// depende de `docs/`. Busca en cada archivo del armado la dirección de la maqueta, su carpeta y la
// clase que solo tiene la página de muestra.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const marks = ['/__mockup/', 'design/mockups', 'kit-showcase'];

export function findMockupInBuild(dist: string): string[] {
  return readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((file) => {
      const text = readFileSync(file, 'utf8');
      return marks.some((mark) => text.includes(mark));
    })
    .map(
      (file) => `El armado trae la maqueta o la página de muestra: ${file.slice(dist.length + 1)}`,
    )
    .sort();
}
