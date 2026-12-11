// El HTML de una pieza escrito para leerlo al lado del de la maqueta (diseño de los componentes, § 8.2):
// una etiqueta o un texto por renglón, con sangría, sin el interior de los íconos ni los atributos que la
// maqueta agrega con su JS. Así una diferencia de estructura o de clase se ve de un vistazo.

// Los que pone el JS de la maqueta (la tecla ya ubicada, el globo del título), no su HTML.
const dropped = new Set(['data-key-placed', 'data-tip']);
const empty = new Set(['input', 'img', 'br', 'hr', 'source']);
// Por número y no con `instanceof`: las piezas de la maqueta son de otra ventana (la del marco).
const textNode = 3;
const elementNode = 1;

function lines(node: Node, depth: number): string[] {
  const pad = '  '.repeat(depth);
  if (node.nodeType === textNode) {
    const text = String(node.textContent).trim();
    return text ? [`${pad}${text}`] : [];
  }
  if (node.nodeType !== elementNode) return [];
  const element = node as Element;
  const tag = element.localName;
  const attributes = [...element.attributes]
    .filter(({ name }) => !dropped.has(name))
    .map(({ name, value }) => ` ${name}="${value}"`)
    .join('');
  const open = `${pad}<${tag}${attributes}>`;
  if (empty.has(tag)) return [open];
  const inside =
    tag === 'svg' ? [] : [...node.childNodes].flatMap((child) => lines(child, depth + 1));
  return inside.length === 0 ? [`${open}</${tag}>`] : [open, ...inside, `${pad}</${tag}>`];
}

export const htmlText = (elements: Element[]): string =>
  elements.flatMap((element) => lines(element, 0)).join('\n');
