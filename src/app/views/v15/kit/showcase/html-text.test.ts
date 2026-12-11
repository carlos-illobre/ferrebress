import { describe, expect, it } from 'vitest';
import { htmlText } from './html-text.ts';

const parsed = (html: string) => {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  return [...holder.children];
};

describe('el HTML de una pieza para leerlo al lado de otro', () => {
  it('una etiqueta por renglón, con sangría, sin el interior de los íconos ni los atributos de la maqueta', () => {
    const html =
      '<label class="search" data-tip="Buscar"><svg class="icon"><path d="M1"/></svg>' +
      '<input placeholder="Buscá"><span class="key" data-key-placed="1">B</span><!-- nota --> <i></i></label>' +
      '<br>';
    expect(htmlText(parsed(html))).toBe(
      [
        '<label class="search">',
        '  <svg class="icon"></svg>',
        '  <input placeholder="Buscá">',
        '  <span class="key">',
        '    B',
        '  </span>',
        '  <i></i>',
        '</label>',
        '<br>',
      ].join('\n'),
    );
  });
});
