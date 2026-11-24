import { useState } from 'react';

const FILTERS = [
  { key: 'ALL', label: 'All', count: (s) => s.total, dot: 'gray' },
  { key: 'OCCUPIED', label: 'Occupied', count: (s) => s.occupied, dot: 'green' },
  { key: 'AVAILABLE', label: 'Available', count: (s) => s.available, dot: 'slate' },
  { key: 'PENDING', label: 'Pending', count: (s) => s.pending, dot: 'amber' },
  { key: 'TARGET', label: 'Target Retrieval', count: null, dot: 'red' },
];

function matches(filter, slot) {
  if (filter === 'ALL') return true;
  if (filter === 'OCCUPIED') return slot.status !== 'AVAILABLE';
  return slot.status === filter;
}

export default function Grid({ grid, highlight, selected, onSelect, compact = false, title = 'WAREHOUSE STORAGE GRID' }) {
  const [filter, setFilter] = useState('ALL');
  const [zoom, setZoom] = useState(100);

  if (!grid) return <section className="grid-card"><p className="muted pad">Loading storage grid…</p></section>;

  const { rows, cols, slots, stats } = grid;
  const byRow = Object.fromEntries(rows.map((r) => [r, []]));
  slots.forEach((s) => byRow[s.row].push(s));
  const template = { gridTemplateColumns: `30px repeat(${cols}, minmax(calc(84px * var(--z)), 1fr))` };

  return (
    <section className="grid-card" style={{ '--z': zoom / 100 }}>
      <header className="grid-head">
        <div className="grid-title">
          <span className="grid-icon" aria-hidden="true">▦</span>
          <strong>{title}</strong>
          <span className="bay">Bay 04 (A1 Entrance)</span>
          <span className="zoom">
            <button type="button" onClick={() => setZoom((z) => Math.max(60, z - 10))} aria-label="Zoom out">−</button>
            <span>{zoom}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(150, z + 10))} aria-label="Zoom in">+</button>
          </span>
        </div>
        <div className="legend">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`chip ${f.dot} ${filter === f.key ? 'on' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.dot !== 'gray' && <i className={`dot ${f.dot}`} />}
              {f.label}
              {f.key === 'TARGET' ? ' (Red)' : ` (${f.count(stats)})`}
            </button>
          ))}
        </div>
      </header>

      <div className="gate-row">
        <span className="gate">▲ GATE 1: STORAGE ROOM INTAKE &amp; DISPATCH ENTRANCE (A1)</span>
        <span className="aisle-note">⇄ MAIN FORKLIFT ACCESS AISLE (COL 1)</span>
      </div>

      <div className={`grid-scroll ${compact ? 'compact' : ''}`}>
        <div className="grid-cols" style={template}>
          <span />
          {Array.from({ length: cols }, (_, i) => (
            <span key={i} className="col-label">
              COL {i + 1}
              {i === 0 && <small>(AISLE)</small>}
            </span>
          ))}
        </div>
        {rows.map((r) => (
          <div key={r} className="grid-row" style={template}>
            <span className="row-label">{r}</span>
            {byRow[r].map((s) => (
              <button
                type="button"
                key={s.code}
                onClick={() => onSelect?.(s)}
                className={[
                  'tile',
                  s.status.toLowerCase(),
                  s.justUpdated ? 'fresh' : '',
                  highlight === s.code ? 'hl' : '',
                  selected === s.code ? 'sel' : '',
                  matches(filter, s) ? '' : 'dim',
                ].join(' ')}
                aria-label={`Slot ${s.code} ${s.status.toLowerCase()}${s.serialNo ? ' ' + s.serialNo : ''}`}
              >
                <span className="t-code">{s.code}</span>
                {s.serialNo ? <span className="t-serial">{s.serialNo}</span> : <span className="t-empty">EMPTY</span>}
                <span className="t-state">
                  {s.justUpdated ? '● JUST UPDATED' : s.status === 'AVAILABLE' ? 'AVAILABLE'
                    : s.status === 'TARGET' ? 'TARGET RETRIEVAL' : s.status === 'PENDING' ? 'PENDING' : 'OCCUPIED'}
                </span>
                {s.status !== 'AVAILABLE' && <i className="t-led" />}
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
