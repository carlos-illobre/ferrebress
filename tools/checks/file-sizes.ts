// El máximo de líneas por archivo de código (ADR-016). Lo copiado de la maqueta que todavía no pasó a la
// biblioteca de la 1.5 no cuenta: se parte al pasarlo a componentes (ADR-034).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { listFiles, readText } from '../files.ts';
import { copyDir } from '../source-code.ts';

export const maxLinesPerFile = 250;
const codeFolders = ['src', 'tools', 'tests'];

export function findLongFiles(root: string): string[] {
  return codeFolders
    .filter((dir) => existsSync(join(root, dir)))
    .flatMap((dir) => listFiles(root, dir, ['.ts', '.tsx', '.css']))
    .filter((path) => !path.startsWith(`${copyDir}/`))
    .map((path) => ({ path, lines: readText(root, path).split('\n').length }))
    .filter(({ lines }) => lines > maxLinesPerFile)
    .map(({ path, lines }) => `${path}: ${lines} líneas (máximo ${maxLinesPerFile})`);
}
