import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import Grid from '../components/Grid.jsx';
import { useToast } from '../components/Toast.jsx';
import { usePolling } from '../hooks.js';

const BADGE = {
  PENDING: ['PENDING', 'amber'],
  MARKED: ['MARKED', 'red'],
  DISPATCHED: ['DISPATCHED', 'green'],
  NOT_FOUND: ['NOT IN STORAGE', 'slate'],
};

export default function Retrieval() {
  const { grid } = useOutletContext();
  const toast = useToast();
  const { data: queue, reload } = usePolling(api.today, 3000);
  const [tab, setTab] = useState('upload');
  const [serial, setSerial] = useState('');
  const [matches, setMatches] = useState([]);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    const q = serial.trim();
    if (tab !== 'manual' || q.length < 3) { setMatches([]); return undefined; }
    const id = setTimeout(() => api.engines(q).then((r) => setMatches(r.filter((m) => m.status === 'STORED').slice(0, 6))).catch(() => {}), 250);
    return () => clearTimeout(id);
  }, [serial, tab]);

  const items = queue || [];
  const pending = items.filter((i) => i.status === 'PENDING').length;

  async function uploadFile(file) {
    if (!file) return;
    setBusy(true);
    try {
      const r = await api.uploadDelivery(file);
      setResult(r);
      toast(`${r.added} engine${r.added === 1 ? '' : 's'} added to today's queue`);
      reload();
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function add(value = serial) {
    const sn = value.trim();
    if (!sn) return;
    try {
      await api.addDelivery({ serialNo: sn });
      setSerial('');
      setMatches([]);
      setResult(null);
      reload();
    } catch (e) {
      toast(e.message, 'err');
    }
  }

  async function remove(id) {
    try { await api.removeDelivery(id); reload(); } catch (e) { toast(e.message, 'err'); }
  }

  async function confirm() {
    try {
      const r = await api.confirmDelivery();
      toast(`${r.confirmed} engine${r.confirmed === 1 ? '' : 's'} marked for retrieval`);
      reload();
    } catch (e) {
      toast(e.message, 'err');
    }
  }

  return (
    <div className="page split">
      <section className="console">
        <header>
          <span className="logo">AL</span>
          <div>
            <strong>ASHOK LEYLAND WMS</strong>
            <small>Daily Delivery Planning – Supervisor Console</small>
          </div>
        </header>

        <div className="role-tabs two" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'upload'} className={tab === 'upload' ? 'on' : ''} onClick={() => setTab('upload')}>UPLOAD EXCEL FILE</button>
          <button type="button" role="tab" aria-selected={tab === 'manual'} className={tab === 'manual' ? 'on' : ''} onClick={() => setTab('manual')}>MANUAL SEARCH</button>
        </div>

        {tab === 'upload' && (
          <div
            className={`dropzone ${drag ? 'over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); uploadFile(e.dataTransfer.files?.[0]); }}
            onClick={() => fileRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileRef.current?.click(); }}
          >
            <span className="up" aria-hidden="true">↑</span>
            <strong>{busy ? 'Reading file…' : 'Drag & drop your delivery list (.xlsx)'}</strong>
            <small>or click Browse Files • columns: Engine ID, Zone, Priority</small>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => uploadFile(e.target.files?.[0])} />
          </div>
        )}

        {result && (
          <p className="upload-result">
            Added {result.added} • {result.duplicates} already queued • {result.notFound} not in storage
            {result.notFoundSerials.length > 0 && `: ${result.notFoundSerials.join(', ')}`}
          </p>
        )}

        <div className="or"><span>OR SEARCH MANUALLY</span></div>
        <form className="manual" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <span className="field dark"><i aria-hidden="true">🔍</i>
            <input value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="Engine serial, e.g. TPHM106587" aria-label="Engine serial number" />
          </span>
          <button className="btn cyan">+ ADD</button>
        </form>
        {matches.length > 0 && (
          <ul className="suggest">
            {matches.map((m) => (
              <li key={m.serialNo}>
                <button type="button" onClick={() => add(m.serialNo)}>{m.serialNo} <small>slot {m.location}</small></button>
              </li>
            ))}
          </ul>
        )}

        <h3>TODAY'S DELIVERY QUEUE ({items.length})</h3>
        {items.length === 0 ? (
          <p className="muted dark-note">No engines queued yet. Upload the dispatch list or add serial numbers.</p>
        ) : (
          <ul className="queue">
            {items.map((it) => {
              const [label, tone] = BADGE[it.status];
              return (
                <li key={it.id}>
                  <span className="q-serial">{it.serialNo}{it.location && <small>{it.location}</small>}</span>
                  <span className={`badge ${tone}`}>{label}</span>
                  {it.status !== 'DISPATCHED' && (
                    <button type="button" className="icon-btn" onClick={() => remove(it.id)} aria-label={`Remove ${it.serialNo}`}>✕</button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="fifo">Engines are listed first-in, first-out: the oldest stored engine is picked first.</p>
        <button type="button" className="btn primary wide" onClick={confirm} disabled={pending === 0}>
          ✓ UPDATE DASHBOARD{pending > 0 ? ` (${pending})` : ''}
        </button>
      </section>

      <Grid grid={grid} compact />
    </div>
  );
}
