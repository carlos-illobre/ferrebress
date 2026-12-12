// La pestaña Quién hizo qué de la 1.5 (capítulo 05; maqueta desktop/audit-log y phone/audit-log): arriba
// «Actualizar solo» y, en el celular, «Ver el día»; el resumen con la tira, los filtros, la lista por
// páginas y el detalle, al costado en la computadora y en una hoja en el celular. Sin conexión se ve
// gris, con lo último que trajo, y sale del gris sin pedir nada al volver (R5.1). La cinta se abre
// encima (R4.11). Viaja con Usuarios, que la baja al abrir la pestaña, con sus íconos.
import {
  AuditLogContext,
  hasFilters,
  summaryDay,
  texts,
  useAuditLog,
  useAuditLogContext,
} from '../../../modules/audit-log/model.ts';
import { Button } from '../ui/button/Button.tsx';
import { Empty } from '../ui/empty/Empty.tsx';
import { auditLogShapes } from '../ui/icon/audit-log-shapes.tsx';
import { catalogShapes } from '../ui/icon/catalog-shapes.tsx';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { priceListsShapes } from '../ui/icon/price-lists-shapes.tsx';
import { Sheet } from '../ui/sheet/Sheet.tsx';
import { Split } from '../ui/split/Split.tsx';
import { DetailBody } from './Detail.tsx';
import { Filters } from './Filters.tsx';
import { Ledger, Pager } from './Ledger.tsx';
import { LiveSwitch, NewOnes } from './Live.tsx';
import { Summary } from './Summary.tsx';
import { Tape } from './tape/Tape.tsx';
import './audit-log.css';
// Lo del celular, después de todo lo demás: lo pisa.
import './phone.css';

addShapes(auditLogShapes);
addShapes(priceListsShapes);
addShapes(catalogShapes);

function Nothing() {
  const log = useAuditLogContext();
  if (!hasFilters(log.filters))
    return <Empty title={texts.empty} icon="history" line={texts.emptyDetail} />;
  return (
    <Empty
      title={texts.noMatch}
      icon="search"
      action={
        <Button icon="x" doing={texts.clearFilters} onPress={log.clear}>
          {texts.clearFilters}
        </Button>
      }
    />
  );
}

// El detalle: en la computadora, siempre al costado; en el celular, en una hoja al tocar una acción.
function Detail() {
  const log = useAuditLogContext();
  const event = log.chosenDetail;
  const close = () => log.select(undefined);
  if (log.wide)
    return (
      <aside class="detail-pane" aria-label={texts.title}>
        {event ? (
          <DetailBody lines={event} />
        ) : (
          <p class="dp-none">
            <Icon name="mouse-pointer-2" />
            {texts.pickOne}
          </p>
        )}
      </aside>
    );
  if (!event) return null;
  return (
    <Sheet
      title={texts.title}
      onClose={close}
      foot={
        <Button closes doing={texts.close} onPress={close}>
          {texts.close}
        </Button>
      }
    >
      <DetailBody lines={event} />
    </Sheet>
  );
}

// Mientras llega la primera página, o si no llegó.
function Waiting() {
  const log = useAuditLogContext();
  if (!log.failed) return <p class="audit-wait t-detail">{texts.loading}</p>;
  return (
    <div class="audit-wait">
      <p>{texts.loadFailed}</p>
      <Button icon="refresh-cw" doing={texts.retry} onPress={log.retry}>
        {texts.retry}
      </Button>
    </div>
  );
}

function Body() {
  const log = useAuditLogContext();
  if (!log.page) return <Waiting />;
  return (
    <Split
      className="audit-split"
      list={
        <>
          <Summary today={log.page.today} />
          <Filters />
          <div class="log-card">
            <NewOnes />
            {log.page.total === 0 ? <Nothing /> : <Ledger />}
          </div>
          <Pager />
        </>
      }
    >
      <Detail />
    </Split>
  );
}

function Tools() {
  const log = useAuditLogContext();
  const page = log.page;
  return (
    <div class="audit-tools">
      {!log.wide && page && (
        <Button
          look="dark"
          size="sm"
          icon="play"
          doing={texts.seeDay}
          onPress={() => log.openTape(summaryDay(log.filters.dates, page.today))}
          disabled={!log.online}
        >
          {texts.seeDay}
        </Button>
      )}
      <LiveSwitch />
    </div>
  );
}

export function AuditLog() {
  const log = useAuditLog();
  return (
    <AuditLogContext.Provider value={log}>
      {log.tape && <Tape />}
      <section class="audit" aria-label={texts.title} data-off={log.online ? undefined : ''}>
        <Tools />
        {!log.online && (
          <p class="notice urgent audit-offline" role="status">
            <Icon name="cloud-off" />
            {texts.offline}
          </p>
        )}
        <div class="audit-content" inert={!log.online}>
          <Body />
        </div>
      </section>
    </AuditLogContext.Provider>
  );
}
