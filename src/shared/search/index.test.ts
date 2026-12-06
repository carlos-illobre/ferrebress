import { describe, expect, it } from 'vitest';
import { createSearchIndex, type SearchDoc } from './index.ts';

const doc = (id: string, description: string, more: Partial<SearchDoc> = {}): SearchDoc => ({
  id,
  description,
  brand: null,
  codes: [],
  priced: true,
  photo: true,
  ...more,
});

const index = () =>
  createSearchIndex([
    doc('t1', 'Tornillo autoperforante 8 x 1', { brand: 'Fischer', codes: ['T-81'] }),
    doc('t2', 'Torno de banco', { brand: 'Bremen', priced: false, photo: false }),
    doc('a1', 'Arandela A12 plana', { codes: ['ARA-9'], photo: false }),
    doc('c1', 'Clavo punta paris', { codes: ['A-1.2', '7790001000017'], brand: 'fischer' }),
    doc('m1', 'Martillo carpintero', { brand: 'Bremen', priced: false }),
  ]);
const ids = (text: string, more = {}) => index().search({ text, ...more }).ids;

describe('el índice para buscar productos', () => {
  it('catalog-E12: palabras empezadas, en cualquier orden, sin mayúsculas, y con un error', () => {
    expect(ids('autoperf torn')).toEqual(['t1']);
    expect(ids('TORNILLO')).toEqual(['t1']);
    expect(ids('tornilo')).toEqual(['t1']);
    expect(ids('torn')).toEqual(['t1', 't2']);
  });

  it('catalog-E24: el error solo en palabras de 4 letras o más, escritas enteras', () => {
    // «tornu» está a una letra de «torno», no de «tornillo».
    expect(ids('tornu')).toEqual(['t2']);
    expect(ids('tor')).toEqual(['t1', 't2']);
    expect(ids('trn')).toEqual([]);
  });

  it('las que tienen todas sus palabras sin error van antes que las que tienen alguno', () => {
    const typos = createSearchIndex([doc('x', 'Martilo chico'), doc('y', 'Martillo grande')]);
    expect(typos.search({ text: 'martillo' }).ids).toEqual(['y', 'x']);
  });

  it('catalog-E13: el código escrito entero va primero, aunque tenga signos', () => {
    expect(ids('A12')).toEqual(['c1', 'a1']);
    expect(ids('a-1.2')).toEqual(['c1', 'a1']);
  });

  it('catalog-E14: el código de barras entero, primero; empezado, también encuentra', () => {
    expect(ids('7790001000017')).toEqual(['c1']);
    expect(ids('779000')).toEqual(['c1']);
    // Sin palabras de 2 letras, lo escrito se busca como el principio de un código.
    expect(ids('t-8')).toEqual(['t1']);
    expect(ids('8')).toEqual([]);
  });

  it('catalog-E51: un UPC-A y el EAN-13 con un 0 adelante son el mismo código entero', () => {
    const upc = createSearchIndex([
      doc('u1', 'Pila AA', { codes: ['0036000291452'] }),
      doc('u2', 'Pila AAA', { codes: ['036000291469'] }),
      doc('u3', 'Pila 9V', { codes: ['7012345678901'] }),
    ]);
    expect(upc.search({ text: '036000291452' })).toMatchObject({ byCode: 1, byCodeId: 'u1' });
    expect(upc.search({ text: '0036000291469' })).toMatchObject({ byCode: 1, byCodeId: 'u2' });
    // Solo al buscarlo entero: «07» no trae como empezado el UPC-A que empieza con 7.
    expect(upc.search({ text: '012345678901' }).byCode).toBe(0);
    expect(upc.search({ text: '00' }).ids).toEqual(['u1']);
  });

  it('catalog-E55: cuántos tienen el código entero no depende de los filtros', () => {
    const found = index().search({ text: '7790001000017', brand: 'Bremen', noPrice: true });
    expect(found).toMatchObject({ ids: [], byCode: 1, byCodeId: 'c1' });
    // Con varios, cuántos, sin cuál; los cambiados también cuentan, una sola vez.
    const two = index();
    two.replace(
      [
        doc('c2', 'Clavo largo', { codes: ['7790001000017'] }),
        doc('c1', 'Clavo', { codes: ['A-1.2', '7790001000017'] }),
      ],
      [],
    );
    const both = two.search({ text: '7790001000017' });
    expect(both.byCode).toBe(2);
    expect(both.byCodeId).toBeUndefined();
    expect(ids('a12')).toEqual(['c1', 'a1']);
  });

  it('catalog-E16: sin nada escrito, todos en orden alfabético, con los números', () => {
    expect(index().search({ text: '' })).toEqual({
      ids: ['a1', 'c1', 'm1', 't1', 't2'],
      total: 5,
      noPrice: 2,
      noPhoto: 2,
      byCode: 0,
    });
  });

  it('catalog-R3.4: por marca (sin mayúsculas) y «Sin precio»; los números, de la marca', () => {
    expect(index().search({ text: '', brand: 'FISCHER' })).toEqual({
      ids: ['c1', 't1'],
      total: 2,
      noPrice: 0,
      noPhoto: 0,
      byCode: 0,
    });
    expect(index().search({ text: '', noPrice: true })).toEqual({
      ids: ['m1', 't2'],
      total: 5,
      noPrice: 2,
      noPhoto: 2,
      byCode: 0,
    });
    expect(index().brands()).toEqual(['Bremen', 'Fischer']);
  });

  it('catalog-E64: «Sin foto» solo y con «Sin precio»; la cuenta, de la marca, sin mirar los filtros', () => {
    expect(ids('', { noPhoto: true })).toEqual(['a1', 't2']);
    expect(ids('', { noPhoto: true, noPrice: true })).toEqual(['t2']);
    expect(ids('ara', { noPhoto: true })).toEqual(['a1']);
    for (const filters of [{}, { noPhoto: true }, { noPrice: true, noPhoto: true }]) {
      const found = index().search({ text: 'torn', brand: 'Bremen', ...filters });
      expect([found.total, found.noPrice, found.noPhoto]).toEqual([2, 2, 1]);
    }
  });

  it('se pone al día: productos nuevos, cambiados y dados de baja; y si tienen precio', () => {
    const one = index();
    one.replace([doc('n1', 'Abrazadera'), doc('t2', 'Tenaza')], ['m1']);
    expect(one.search({ text: '' }).ids).toEqual(['n1', 'a1', 'c1', 't2', 't1']);
    expect(one.size()).toBe(5);
    one.replace([doc('t2', 'Tenaza', { priced: true })], []);
    expect(one.search({ text: '', noPrice: true }).ids).toEqual([]);
    one.replace([doc('t1', 'Tornillo', { brand: 'Fischer', photo: false })], []);
    expect(one.search({ text: '', noPhoto: true }).ids).toEqual(['a1', 't1']);
    expect(one.search({ text: '' }).noPhoto).toBe(2);
    expect(one.brands()).toEqual(['Fischer']);
    // Las que empiezan con lo escrito, sin mayúsculas, como mucho las pedidas.
    expect(index().brands('BR')).toEqual(['Bremen']);
    expect(index().brands('', 1)).toEqual(['Bremen']);
    expect(index().brands('z')).toEqual([]);
  });

  it('con muchos cambios juntos busca en el de antes mientras arma el nuevo, de a pedazos', async () => {
    let pauses = 0;
    const pause = async () => {
      pauses++;
    };
    const one = createSearchIndex([doc('a', 'Alicate')], { changedMax: 2, pause });
    one.replace([doc('b', 'Broca'), doc('c', 'Cincel'), doc('d', 'Destornillador')], ['a']);
    // Todavía el de antes.
    expect(one.search({ text: '' }).ids).toEqual(['a']);
    // Uno más mientras se arma: entra con lo que cambió mientras tanto.
    one.replace([doc('e', 'Escuadra')], []);
    await one.settled();
    expect(one.search({ text: '' }).ids).toEqual(['b', 'c', 'd', 'e']);
    expect(pauses).toBeGreaterThan(0);
    expect(one.search({ text: '' }).total).toBe(4);
  });

  it('si lo cambiado mientras se armaba también es mucho, se vuelve a armar', async () => {
    let calls = 0;
    const one = createSearchIndex([], {
      changedMax: 1,
      pause: async () => {
        calls++;
        if (calls === 1) one.replace([doc('x', 'Xilografía'), doc('y', 'Yunque')], []);
      },
    });
    one.replace([doc('a', 'Alicate'), doc('b', 'Broca')], []);
    await one.settled();
    expect(one.search({ text: '' }).ids).toEqual(['a', 'b', 'x', 'y']);
  });

  it('sin decir cómo ceder el turno, cede con un temporizador', async () => {
    const one = createSearchIndex([], { changedMax: 0 });
    one.replace([doc('a', 'Alicate')], []);
    await one.settled();
    expect(one.search({ text: '' }).ids).toEqual(['a']);
  });

  it('una palabra repetida, dos con la misma descripción y un código sin letras', () => {
    const odd = createSearchIndex([
      doc('b', 'Tornillo tornillo', { codes: ['-'] }),
      doc('a', 'Tornillo tornillo'),
    ]);
    expect(odd.search({ text: 'tornillo' }).ids).toEqual(['a', 'b']);
  });

  it('como mucho 8 palabras: lo demás no cuenta', () => {
    expect(ids('torn auto 8 x 1 a b c d e f g h i')).toEqual(['t1']);
  });

  it('con muchos productos, armarlo de a pedazos cede el turno varias veces', async () => {
    const many = Array.from({ length: 10_001 }, (_, i) => doc(`d${i}`, `Producto ${i}`));
    let pauses = 0;
    const one = createSearchIndex([], {
      changedMax: 0,
      pause: async () => {
        pauses++;
      },
    });
    one.replace(many, []);
    await one.settled();
    expect(pauses).toBeGreaterThan(4);
    expect(one.search({ text: 'producto 10000' }).ids[0]).toBe('d10000');
  });

  it('dónde sigue una lista después de un producto, aunque ya no esté en ella', () => {
    const one = index();
    const all = one.search({ text: '' }).ids;
    const after = (id: string, at: number) => ({ id, at });
    expect(one.positionAfter(all, after('c1', 1), true)).toBe(2);
    // «Clavo» ya no está en la lista: sigue desde el primero que va después de él.
    expect(one.positionAfter(['a1', 'm1', 't1'], after('c1', 1), true)).toBe(1);
    expect(one.positionAfter(['a1'], after('t2', 1), true)).toBe(1);
    // Uno que ya no existe, o una lista que no va en orden (con algo escrito): desde donde estaba.
    expect(one.positionAfter(all, after('nadie', 2), true)).toBe(2);
    expect(one.positionAfter(['t1', 'a1'], after('c1', 1), false)).toBe(1);
    expect(one.positionAfter(['a1'], after('c1', 9), false)).toBe(1);
    // Un producto de la lista que se dio de baja después de buscar cuenta como de antes.
    one.replace([], ['a1']);
    expect(one.positionAfter(['a1', 'm1', 't1'], after('c1', 1), true)).toBe(1);
  });

  it('busca el último cerca de donde estaba: con muchos, no recorre la lista entera', () => {
    const many = Array.from({ length: 200_000 }, (_, n) => `p${n}`);
    const one = index();
    const started = performance.now();
    for (let n = 0; n < 120; n++) one.positionAfter(many, { id: 'p199999', at: 3 }, false);
    expect(performance.now() - started).toBeLessThan(100);
    expect(one.positionAfter(many, { id: 'p60', at: 50 }, false)).toBe(61);
  });

  it('las marcas se vuelven a armar solo si cambió alguna', () => {
    const one = index();
    expect(one.brands()).toEqual(['Bremen', 'Fischer']);
    one.replace(
      [doc('t1', 'Tornillo autoperforante 8 x 1', { brand: 'Fischer', priced: false })],
      [],
    );
    one.replace([doc('t9', 'Tarugo', { brand: 'Acme' })], ['m1']);
    expect(one.brands()).toEqual(['Acme', 'Bremen', 'Fischer']);
  });
});
