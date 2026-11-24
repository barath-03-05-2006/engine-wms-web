import { useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import { dateTime, loc } from '../format.js';
import { usePolling } from '../hooks.js';

const STEPS = [
  ['Engine pickup', 'Forklift picks up the engine from its source location.'],
  ['Barcode & IR scan', 'IR confirms presence; camera reads the barcode.'],
  ['Database validation', 'Checks new vs. existing engine, adds it to the database.'],
  ['Engine placement', 'Forklift moves and places the engine into an assigned slot.'],
  ['Location capture', 'UWB + IR calculate and confirm the final stored location.'],
  ['Dashboard sync', 'Engine ID, slot and timestamp update live.'],
];

export default function Dashboard() {
  const { grid } = useOutletContext();
  const { data: logs } = usePolling(() => api.logs(8), 4000);
  const { data: queue } = usePolling(api.today, 4000);
  const s = grid?.stats;
  const q = queue || [];

  const cards = s ? [
    ['Engines in storage', s.occupied, `of ${s.total} slots`],
    ['Free slots', s.available, 'ready for intake'],
    ['Occupancy', `${s.occupancyPct}%`, 'live from the grid'],
    ['Awaiting confirmation', s.pending, 'pending in today\'s queue'],
    ['Marked for retrieval', s.target, 'red slots on the grid'],
    ['Dispatched today', s.deliveredToday, 'staged for packaging'],
  ] : [];

  return (
    <div className="page dash">
      <h1 className="page-title">Warehouse overview</h1>
      <div className="kpis">
        {cards.map(([label, value, note]) => (
          <div className="kpi" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
      </div>

      <div className="two-col">
        <section className="panel">
          <h2>Today's delivery queue</h2>
          {q.length === 0 ? <p className="muted">Nothing queued. Open Intelligent Retrieval to upload today's dispatch list.</p> : (
            <table className="table">
              <thead><tr><th>Serial no</th><th>Slot</th><th>Status</th></tr></thead>
              <tbody>
                {q.map((i) => (
                  <tr key={i.id}><td>{i.serialNo}</td><td>{i.location || '–'}</td><td><span className={`badge ${i.status === 'MARKED' ? 'red' : i.status === 'DISPATCHED' ? 'green' : i.status === 'PENDING' ? 'amber' : 'slate'}`}>{i.status.replace('_', ' ')}</span></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="panel">
          <h2>Latest movements</h2>
          <ul className="feed">
            {(logs || []).map((l) => (
              <li key={l.id}>
                <span className={`badge ev-${l.eventType.toLowerCase()}`}>{l.eventType}</span>
                <strong>{l.serialNo}</strong>
                <span>{l.fromSlot ? loc(l.fromSlot) : '–'} → {l.toSlot ? loc(l.toSlot) : '–'}</span>
                <small>{dateTime(l.createdAt)}</small>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel">
        <h2>How an engine gets stored</h2>
        <ol className="steps">
          {STEPS.map(([t, d]) => (<li key={t}><strong>{t}</strong><span>{d}</span></li>))}
        </ol>
        <p className="muted note">Manual search today takes about 68 minutes to identify 10 engines. With live slot tracking, the lookup is a single search.</p>
      </section>
    </div>
  );
}
