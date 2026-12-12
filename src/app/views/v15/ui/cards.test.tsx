import { fireEvent, render, screen, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button/Button.tsx';
import { Card } from './card/Card.tsx';
import { Disclosure } from './disclosure/Disclosure.tsx';
import { Empty } from './empty/Empty.tsx';
import { Facts } from './facts/Facts.tsx';
import { HelpQ } from './help/HelpQ.tsx';
import { Notice } from './notice/Notice.tsx';
import { SectionHead } from './section-head/SectionHead.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');

describe('las tarjetas, los títulos y los avisos de la 1.5 (C6, v15-components.md § 4.7)', () => {
  it('Card: la tarjeta con su título en la cabecera y el cuerpo, o el contenido directo adentro', () => {
    const { container } = render(
      <>
        <Card head="Ficha" headEnd={<span class="t-detail">Bahco</span>} raised>
          Adentro
        </Card>
        <Card as="aside" label="El detalle" bare className="detail">
          Sin cuerpo
        </Card>
        <Card as="section" head={<span class="tile">M</span>}>
          Con otra cabecera
        </Card>
      </>,
    );
    const [first, second, third] = [...container.children];
    expect(classOf(first)).toBe('card raised');
    expect(within(first as HTMLElement).getByRole('heading', { name: 'Ficha' }).outerHTML).toBe(
      '<h2 class="t-section">Ficha</h2>',
    );
    expect(classOf(first?.firstElementChild)).toBe('card-head');
    expect(classOf(first?.lastElementChild)).toBe('card-body');
    expect(first?.lastElementChild?.textContent).toBe('Adentro');
    const aside = screen.getByRole('complementary', { name: 'El detalle' });
    expect(classOf(aside)).toBe('card detail');
    expect(aside.innerHTML).toBe('Sin cuerpo');
    expect(third?.tagName).toBe('SECTION');
    expect(third?.firstElementChild?.innerHTML).toBe('<span class="tile">M</span>');
    expect(second).toBe(aside);
  });

  it('SectionHead (I7): las cuatro formas de titular un grupo, con su «?» y lo de la derecha', () => {
    render(
      <>
        <SectionHead look="group">Caja</SectionHead>
        <SectionHead look="section" end={<b>3</b>}>
          Los ajustes
        </SectionHead>
        <SectionHead look="sec" end={<button type="button">Ver todo</button>}>
          Qué pide
        </SectionHead>
        <SectionHead look="card" help={<span class="help-q">?</span>}>
          Los movimientos
        </SectionHead>
        <SectionHead look="sec" level={2}>
          Renglones
        </SectionHead>
      </>,
    );
    const [group, section, sec, card, second] = screen.getAllByRole('heading');
    expect(group?.tagName).toBe('DIV');
    expect(classOf(group)).toBe('group-head');
    expect(group?.getAttribute('aria-level')).toBe('3');
    expect(group?.innerHTML).toBe('Caja');
    expect(section?.innerHTML).toBe('Los ajustes<span class="spacer"></span><b>3</b>');
    expect(classOf(section)).toBe('section-title');
    expect(sec?.innerHTML).toBe(
      '<span class="grow">Qué pide</span><button type="button">Ver todo</button>',
    );
    expect(classOf(sec)).toBe('sec-title');
    expect(card?.outerHTML).toBe('<h3>Los movimientos<span class="help-q">?</span></h3>');
    expect(second?.getAttribute('aria-level')).toBe('2');
    expect(second?.innerHTML).toBe('Renglones');
  });

  it('Facts: rótulo y valor, también la forma de «Sin permiso» y la marca de lo privado', () => {
    const { container } = render(
      <>
        <Facts
          rows={[
            ['Costo', '$ 15.000'],
            ['Margen', <b key="m">60 %</b>],
          ]}
          className="stacked"
        />
        <Facts look="who" rows={[['Lo tienen', 'Administrador']]} privateData />
      </>,
    );
    const [facts, who] = [...container.children];
    expect(facts?.outerHTML).toBe(
      '<dl class="facts stacked"><dt>Costo</dt><dd>$ 15.000</dd><dt>Margen</dt><dd><b>60 %</b></dd></dl>',
    );
    expect(classOf(who)).toBe('who');
    expect(who?.hasAttribute('data-private')).toBe(true);
    expect(who?.innerHTML).toBe('<div><dt>Lo tienen</dt><dd>Administrador</dd></div>');
  });

  it('Disclosure: el resumen con el valor, dentro de una tarjeta y con la clase de su pantalla', () => {
    const { rerender } = render(
      <Disclosure summary="Más datos" value="3 cambios" inCard className="fc-disc">
        Adentro
      </Disclosure>,
    );
    const details = screen.getByText('Más datos').parentElement as HTMLDetailsElement;
    expect(details.open).toBe(false);
    expect(details.className).toBe('disclosure in-card fc-disc');
    expect(details.firstElementChild?.innerHTML).toBe(
      'Más datos <span class="sum-val">3 cambios</span>',
    );
    expect(classOf(details.lastElementChild)).toBe('disclosure-body');
    rerender(
      <Disclosure summary="Más datos" open>
        Adentro
      </Disclosure>,
    );
    expect(details.open).toBe(true);
    expect(details.className).toBe('disclosure');
    expect(details.firstElementChild?.innerHTML).toBe('Más datos');
  });

  it('Notice: el tono, el ícono sin envolver (I10), la «?», las acciones y el botón del final', () => {
    const retry = vi.fn();
    const { container } = render(
      <>
        <Notice tone="info" icon="info">
          Aviso informativo.
        </Notice>
        <Notice
          tone="error"
          icon="circle-alert"
          title="No se pudo guardar"
          actions={
            <Button size="sm" doing="Reintentando" onPress={retry}>
              Reintentar
            </Button>
          }
          help={<span class="help-q">?</span>}
          end={<button type="button">Cerrar</button>}
          role="alert"
        >
          Probá de nuevo.
        </Notice>
        <Notice tone="urgent" icon="triangle-alert" inline>
          En el renglón
        </Notice>
        <Notice className="audit-offline">Sin ícono ni tono</Notice>
        <Notice tone="success" actions={<button type="button">Ver</button>}>
          Salió bien.
        </Notice>
      </>,
    );
    const [info, error, inline, plain, done] = [...container.children];
    expect(classOf(info)).toBe('notice info');
    expect(classOf(info?.firstElementChild)).toBe('icon');
    expect(info?.lastElementChild?.outerHTML).toBe('<span class="grow">Aviso informativo.</span>');
    const alert = screen.getByRole('alert');
    expect(alert).toBe(error);
    expect(classOf(alert)).toBe('notice error');
    const grow = alert.children[1] as HTMLElement;
    expect(grow.tagName).toBe('DIV');
    expect(grow.firstElementChild?.outerHTML).toBe('<b>No se pudo guardar</b>');
    expect(grow.children[1]?.outerHTML).toBe('<div>Probá de nuevo.</div>');
    expect(classOf(grow.lastElementChild)).toBe('actions');
    fireEvent.click(within(alert).getByRole('button', { name: 'Reintentar' }));
    expect(retry).toHaveBeenCalledOnce();
    expect(alert.children[2]?.outerHTML).toBe('<span class="help-q">?</span>');
    expect(alert.lastElementChild?.textContent).toBe('Cerrar');
    expect(classOf(inline)).toBe('notice urgent inline');
    expect(classOf(inline?.firstElementChild)).toBe('icon-s');
    expect(inline?.lastChild?.textContent).toBe('En el renglón');
    expect(plain?.outerHTML).toBe(
      '<div class="notice audit-offline"><span class="grow">Sin ícono ni tono</span></div>',
    );
    expect(done?.innerHTML).toBe(
      '<div class="grow">Salió bien.<div class="actions"><button type="button">Ver</button></div></div>',
    );
  });

  it('00 · E78, I5: el vacío con su título, el «?» directo en él, la acción que lo llena y el ícono a 32 px', () => {
    const add = vi.fn();
    const why = 'Acá aparecen los productos debajo del mínimo; ahora no hay ninguno.';
    const { container } = render(
      <Empty
        title="No hay nada para comprar"
        icon="package"
        help={<HelpQ label="Por qué está vacía" body={why} ok="Entendido" />}
        line="Te avisamos acá."
        action={
          <Button doing="Agregando" onPress={add}>
            Agregar un producto
          </Button>
        }
      />,
    );
    const empty = container.firstElementChild as HTMLElement;
    expect(classOf(empty)).toBe('empty');
    const badge = empty.firstElementChild;
    expect(classOf(badge)).toBe('badge');
    expect(badge?.tagName).toBe('DIV');
    expect(classOf(badge?.firstElementChild)).toBe('icon-xl');
    const title = screen.getByRole('heading', { name: /No hay nada para comprar/ });
    expect(classOf(title)).toBe('t-section');
    expect(within(title).getByRole('button', { name: 'Por qué está vacía' })).toBeTruthy();
    expect(screen.queryByText(why)).toBeNull();
    expect(screen.getByText('Te avisamos acá.').tagName).toBe('P');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar un producto' }));
    expect(add).toHaveBeenCalledOnce();
  });

  it('Empty: sin acción, sin línea ni explicación, solo el título', () => {
    render(<Empty title="Sin avisos" icon="check" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('heading').textContent).toBe('Sin avisos');
    expect(document.querySelector('p')).toBeNull();
  });
});
