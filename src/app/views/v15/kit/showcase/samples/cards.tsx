// Las muestras de las tarjetas, los títulos y los avisos de la biblioteca (C6): la tarjeta, el título de un
// grupo con sus cuatro formas, rótulo y valor, el desplegable, el aviso y el vacío, con cada variante de
// v15-components.md § 4.7, como los dibuja la vitrina de la maqueta (common/index.html y common/phone.html).
// `sec-title` es de la hoja de Ventas y Clientes, que llega con su familia (C9b): acá se ve sin ella.
import { Button } from '../../../ui/button/Button.tsx';
import { Card } from '../../../ui/card/Card.tsx';
import { Disclosure } from '../../../ui/disclosure/Disclosure.tsx';
import { Empty } from '../../../ui/empty/Empty.tsx';
import { Facts } from '../../../ui/facts/Facts.tsx';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { Notice } from '../../../ui/notice/Notice.tsx';
import { Pill } from '../../../ui/pill/Pill.tsx';
import { SectionHead } from '../../../ui/section-head/SectionHead.tsx';
import { none, ok } from '../../sample.ts';

const product = [
  ['Costo', '$ 15.000'],
  ['Margen', '60 %'],
  ['Ubicación', 'Pasillo 2 · Herramientas'],
] as const;

export function CardSample() {
  return (
    <div class="kit-showcase-rows">
      <Card
        head="Tabla con la marca del teclado"
        headEnd={<span class="t-detail">↑ ↓ y Enter</span>}
      >
        Con su cabecera y su cuerpo.
      </Card>
      <Card as="section" label="Levantada" raised>
        Levantada, sin cabecera.
      </Card>
      <Card bare>
        <p class="t-body" style="margin:0;padding:16px 20px">
          Sin cuerpo: la pantalla pone su contenido directo adentro.
        </p>
      </Card>
    </div>
  );
}

export function SectionHeadSample() {
  return (
    <div class="kit-showcase-rows">
      <SectionHead look="group">El grupo del kit</SectionHead>
      <SectionHead
        look="section"
        help={<HelpQ label="Los ajustes" body="Valen para todos." ok={ok} />}
        end={<span class="t-detail">3</span>}
      >
        Los ajustes
      </SectionHead>
      <SectionHead look="sec" end={<Pill tone="urgent">2</Pill>}>
        Ventas impagas
      </SectionHead>
      <div class="cash-list-head">
        <SectionHead look="card">Los movimientos</SectionHead>
      </div>
    </div>
  );
}

export function FactsSample() {
  return (
    <div class="kit-showcase-rows">
      <Facts rows={product} />
      <Facts look="who" rows={[['Lo tienen', 'Administrador (Lucía Ferreyra)']]} />
    </div>
  );
}

export function DisclosureSample() {
  return (
    <div class="kit-showcase-rows">
      <Disclosure summary="Datos">
        <Facts rows={product} />
      </Disclosure>
      <Disclosure summary="Abierto" open>
        Lo que se puede consultar pero no es la tarea.
      </Disclosure>
      <div class="card" style="padding:16px 20px 4px">
        <Disclosure summary="Medios electrónicos" value="$ 412.000" inCard>
          <Facts
            rows={[
              ['Débito', '$ 212.000'],
              ['Transferencia', '$ 200.000'],
            ]}
          />
        </Disclosure>
      </div>
    </div>
  );
}

export function NoticeSample() {
  return (
    <div class="kit-showcase-rows">
      <Notice tone="info" icon="info">
        Aviso informativo.
      </Notice>
      <Notice
        tone="urgent"
        icon="clock"
        help={<HelpQ label="Por qué" body="ARCA no contestó todavía." ok={ok} />}
      >
        Atención: la factura está <b>pendiente</b>.
      </Notice>
      <Notice
        tone="error"
        icon="circle-alert"
        title="No se pudo guardar"
        actions={
          <Button size="sm" doing="Reintentando" onPress={none}>
            Reintentar
          </Button>
        }
      >
        Probá de nuevo.
      </Notice>
      <Notice
        tone="success"
        icon="check"
        end={
          <Button size="sm" doing="Viendo" onPress={none}>
            Ver
          </Button>
        }
      >
        Salió bien.
      </Notice>
      <Notice>Sin tono: lo neutro.</Notice>
      <div class="kit-showcase-row">
        <Notice tone="urgent" icon="triangle-alert" inline>
          En el renglón
        </Notice>
      </div>
    </div>
  );
}

export function EmptySample() {
  return (
    <div class="kit-showcase-rows">
      <Card bare>
        <Empty
          title="No hay productos con «xyz»"
          icon="search-x"
          line="Probá con otra palabra, la marca o el código."
          action={
            <Button doing="Mostrando" onPress={none}>
              Ver todo
            </Button>
          }
        />
      </Card>
      <Card bare>
        <Empty
          title="Todavía no pasó nada"
          icon="banknote"
          help={<HelpQ label="Por qué está vacía" body="Las ventas aparecen solas." ok={ok} />}
        />
      </Card>
    </div>
  );
}
