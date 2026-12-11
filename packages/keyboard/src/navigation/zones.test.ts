import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startNavigation } from './navigation.ts';

const press = (key: string, extra: KeyboardEventInit = {}, target: EventTarget = window) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }));
const alt = (key: string, code: string, target: EventTarget = window) =>
  press(key, { altKey: true, code }, target);

// La pantalla de abajo es una capa, como la del marco.
function page(html: string) {
  document.body.innerHTML = `<div data-layer>${html}</div>`;
  const clicks: string[] = [];
  for (const button of document.querySelectorAll('button'))
    button.addEventListener('click', () => clicks.push(button.id));
  return clicks;
}

const markedId = () => document.querySelector('.marked')?.id;
const tick = () => new Promise((resolve) => setTimeout(resolve));
const box = () => document.querySelector('input') as HTMLInputElement;

// El marco: el menú, las pestañas de la parte y una pantalla con su caja y sus renglones.
const frame = (tabs = '<button id="t1" role="tab">Uno</button><button id="t2" role="tab" aria-selected="true">Dos</button>') => `
  <nav data-letters>
    <button id="sell" data-mark>Vender</button>
    <button id="catalog" data-mark aria-current="page">Catálogo</button>
  </nav>
  <div data-tabs>${tabs}</div>
  <main>
    <input aria-label="Buscar" />
    <ul><li id="r1" data-mark>Uno</li><li id="r2" data-mark>Dos</li></ul>
  </main>`;

describe('las flechas por zonas', () => {
  let stop: () => void;
  beforeEach(() => {
    stop = startNavigation({ toMenu: 'Alt+0', toDots: 'Alt+.' });
  });
  afterEach(() => stop());

  it('↑ ↓ desde la caja recorren los renglones, no el menú', () => {
    page(frame());
    press('ArrowDown', {}, box());
    expect(markedId()).toBe('r1');
    press('ArrowDown', {}, box());
    press('ArrowDown', {}, box());
    expect(markedId()).toBe('r2');
    press('ArrowUp', {}, box());
    expect(markedId()).toBe('r1');
    press('Escape');
    press('ArrowUp');
    expect(markedId()).toBe('r2');
  });

  it('← sale de la caja a la pestaña elegida y, desde la primera, al menú; ↑ ↓ ahí recorren las partes', () => {
    page(frame());
    press('ArrowLeft', {}, box());
    expect(markedId()).toBe('t2');
    press('ArrowLeft', {}, box());
    expect(markedId()).toBe('t1');
    press('ArrowUp');
    expect(markedId()).toBe('t1');
    press('ArrowLeft');
    expect(markedId()).toBe('catalog');
    press('ArrowUp');
    expect(markedId()).toBe('sell');
    press('ArrowUp');
    press('ArrowLeft');
    expect(markedId()).toBe('sell');
    press('ArrowRight');
    expect(markedId()).toBe('t2');
    press('ArrowRight');
    expect(markedId()).toBe('t2');
    press('ArrowDown');
    expect(markedId()).toBe('r1');
  });

  it('con un renglón marcado, ← y → salen al menú; sin pestañas, ← desde la caja va al menú', () => {
    page(frame(''));
    press('ArrowDown');
    press('ArrowRight');
    expect(markedId()).toBe('catalog');
    press('ArrowRight');
    expect(markedId()).toBe('catalog');
    press('Escape');
    press('ArrowDown');
    press('ArrowLeft');
    expect(markedId()).toBe('catalog');
    press('Escape');
    press('ArrowRight', {}, box());
    expect(markedId()).toBe('catalog');
  });

  it('21 · E16: con cajones en lugar de pestañas, → pasa al siguiente como entre pestañas', () => {
    page(frame('<button id="d1" data-mark>Uno</button><button id="d2" data-mark aria-current="true">Dos</button><button id="d3" data-mark>Tres</button>'));
    press('ArrowLeft');
    expect(markedId()).toBe('d2');
    press('ArrowRight');
    expect(markedId()).toBe('d3');
  });

  it('con la marca en una fila de una grilla y el cursor en la caja, ← sale al menú, no a las pestañas', () => {
    page(`${frame()}<table><tr id="row" data-mark><td>Fila</td></tr></table>`);
    press('ArrowUp', {}, box());
    expect(markedId()).toBe('row');
    box().value = 'mapa';
    box().setSelectionRange(2, 2);
    press('ArrowLeft', {}, box());
    expect(markedId()).toBe('row');
    box().setSelectionRange(0, 0);
    press('ArrowLeft', {}, box());
    expect(markedId()).toBe('catalog');
  });

  it('Alt 0 desde la caja saca el cursor de ella, así la letra sola es del menú', () => {
    page(frame());
    box().focus();
    press('0', { altKey: true, code: 'Digit0' }, box());
    expect(markedId()).toBe('catalog');
    expect(document.activeElement).not.toBe(box());
  });

  it('sin pestañas, → en el menú no se mueve; sin menú, ← desde la primera pestaña tampoco', () => {
    page('<nav data-letters><button id="a" data-mark>A</button></nav>');
    press('ArrowDown');
    press('ArrowRight');
    expect(markedId()).toBe('a');
    page('<div data-tabs><button id="t1" role="tab">Uno</button></div>');
    press('ArrowLeft');
    press('ArrowLeft');
    expect(markedId()).toBe('t1');
  });

  it('sin renglones, ↑ ↓ recorren todo lo marcable; en el menú, → abre lo que abre algo', () => {
    const clicks = page(
      `<nav data-letters><button id="a" data-mark>A</button><button id="more" data-mark aria-expanded="false">Más</button></nav>`,
    );
    press('ArrowUp');
    expect(markedId()).toBe('more');
    press('ArrowRight');
    expect(clicks).toEqual(['more']);
  });
});

describe('«Otras cosas» con Alt + .', () => {
  let stop: () => void;
  beforeEach(() => {
    stop = startNavigation({ toMenu: 'Alt+0', toDots: 'Alt+.' });
  });
  afterEach(() => stop());

  // «Otras cosas» como lo dibuja la vista: un botón data-dots que, al tocarlo, agrega su capa.
  function dots(id: string) {
    const button = document.getElementById(id) as HTMLElement;
    button.addEventListener('click', () =>
      document.body.insertAdjacentHTML(
        'beforeend',
        `<div id="${id}-menu" data-layer data-letters>
          <button id="${id}-a" data-mark data-key="a">Actualizar</button>
          <button id="${id}-b" data-mark data-key="b">Borrar</button>
          <button id="${id}-close" hidden data-close></button>
        </div>`,
      ),
    );
    for (const one of ['a', 'b', 'close'])
      document.addEventListener('click', (event) => {
        if ((event.target as Element).id === `${id}-${one}`) document.getElementById(`${id}-menu`)?.remove();
      });
  }

  const screen = `
    <nav data-letters><button id="sell" data-mark aria-current="page">Vender</button></nav>
    <main>
      <input aria-label="Buscar" />
      <button id="screen-dots" data-dots>…</button>
      <div data-card><button id="card-dots" data-dots>…</button></div>
      <ul>
        <li id="r1" data-mark>Uno <button id="row-dots" data-dots>…</button></li>
        <li id="r2" data-mark>Dos</li>
      </ul>
    </main>`;

  it('abre el del renglón marcado con su primera opción marcada, aunque el cursor esté en la caja', async () => {
    page(screen);
    for (const id of ['screen-dots', 'card-dots', 'row-dots']) dots(id);
    box().value = 'mapa';
    box().focus();
    press('ArrowDown', {}, box());
    alt('.', 'Period', box());
    await tick();
    expect(markedId()).toBe('row-dots-a');
    expect(box().value).toBe('mapa');
    // Las teclas son de lo abierto, aunque el cursor siga en la caja.
    press('ArrowDown', {}, box());
    expect(markedId()).toBe('row-dots-b');
    press('a', { code: 'KeyA' }, box());
    expect(document.getElementById('row-dots-menu')).toBeNull();
  });

  it('Esc lo cierra y la marca vuelve a donde estaba; Enter hace la marcada', async () => {
    const clicks = page(screen);
    for (const id of ['screen-dots', 'card-dots', 'row-dots']) dots(id);
    press('ArrowDown', {}, box());
    alt('.', 'Period');
    await tick();
    press('Escape', {}, box());
    await tick();
    expect(document.getElementById('row-dots-menu')).toBeNull();
    expect(markedId()).toBe('r1');
    alt('.', 'Period');
    await tick();
    // Con «Otras cosas» abierto, Alt + . no abre otro.
    alt('.', 'Period');
    press('Enter', {}, box());
    expect(clicks).toEqual(['row-dots', 'row-dots']);
    expect(document.getElementById('row-dots-menu')).toBeNull();
  });

  it('sin renglón marcado, o si el renglón no tiene, el de la ficha; sin ficha, el de la pantalla', async () => {
    page(screen);
    for (const id of ['screen-dots', 'card-dots', 'row-dots']) dots(id);
    press('ArrowDown');
    press('ArrowDown');
    alt('.', 'Period');
    await tick();
    expect(markedId()).toBe('card-dots-a');
    press('Escape');
    await tick();
    expect(markedId()).toBe('r2');
    document.querySelector('[data-card]')?.remove();
    press('Escape');
    alt('.', 'Period');
    await tick();
    expect(markedId()).toBe('screen-dots-a');
    press('Escape');
    await tick();
    expect(markedId()).toBeUndefined();
  });

  it('sin «Otras cosas», o sin la combinación, Alt + . no hace nada', () => {
    page('<main><button id="a" data-mark>A</button></main>');
    expect(alt('.', 'Period')).toBe(true);
    stop();
    stop = startNavigation();
    page(screen);
    dots('screen-dots');
    alt('.', 'Period');
    expect(document.getElementById('screen-dots-menu')).toBeNull();
  });
});
