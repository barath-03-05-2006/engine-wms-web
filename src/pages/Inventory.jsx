import { useState } from 'react';
import { api } from '../api.js';
import { dateTime, loc } from '../format.js';
import { usePolling } from '../hooks.js';

export default function Inventory() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('ALL');
  const { data, error } = usePolling(() => api.engines(q.trim()), 5000, [q]);
  const rows = (data || []).filter((e) => status === 'ALL' || e.status === status);

  return (
    <div className="page">
      <h1 className="page-title">Engine inventory</h1>
      <div className="toolbar">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search serial number" aria-label="Search serial number" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="ALL">All statuses</option>
          <option value="STORED">Stored</option>
          <option value="IN_TRANSIT">In transit</option>
          <option value="DISPATCHED">Dispatched</option>
        </select>
        <span className="muted">{rows.length} engine{rows.length === 1 ? '' : 's'}</span>
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Serial no</th><th>Part no</th><th>Status</th><th>Slot</th><th>Stored</th><th>Dispatched</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.serialNo}>
                <td>{e.serialNo}</td><td>{e.partNo}</td>
                <td><span className={`badge ${e.status === 'STORED' ? 'green' : e.status === 'DISPATCHED' ? 'slate' : 'amber'}`}>{e.status.replace('_', ' ')}</span></td>
                <td>{e.slotCode ? loc(e.slotCode) : '–'}</td><td>{dateTime(e.storedAt)}</td><td>{dateTime(e.dispatchedAt)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="6" className="muted">No engines match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
