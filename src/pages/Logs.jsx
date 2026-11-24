import { useState } from 'react';
import { api } from '../api.js';
import { dateTime, loc } from '../format.js';
import { usePolling } from '../hooks.js';

export default function Logs() {
  const [q, setQ] = useState('');
  const { data, error } = usePolling(() => api.logs(300), 4000);
  const rows = (data || []).filter((l) => !q.trim() || l.serialNo.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="page">
      <h1 className="page-title">Movement logs</h1>
      <div className="toolbar">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by serial number" aria-label="Filter by serial number" />
        <span className="muted">Latest {rows.length} events</span>
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Time</th><th>Event</th><th>Serial no</th><th>From</th><th>To</th><th>UWB position</th><th>By</th><th>Note</th></tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td>{dateTime(l.createdAt)}</td>
                <td><span className={`badge ev-${l.eventType.toLowerCase()}`}>{l.eventType}</span></td>
                <td>{l.serialNo}</td>
                <td>{l.fromSlot ? loc(l.fromSlot) : '–'}</td>
                <td>{l.toSlot ? loc(l.toSlot) : '–'}</td>
                <td>{l.posX != null ? `${l.posX.toFixed(1)}, ${l.posY.toFixed(1)} m` : '–'}</td>
                <td>{l.operator || '–'}</td>
                <td>{l.note || ''}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="8" className="muted">No movements recorded.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
